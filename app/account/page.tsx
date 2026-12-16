"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-client";
import { ROLE_LABEL, ROLE_RIGHTS, type TrackSubmission } from "@/lib/auth/types";
import { ArrowUpRight } from "@/components/icons";
import { asset } from "@/lib/asset";

export default function AccountPage() {
	const router = useRouter();
	const { user, loading, logout } = useAuth();
	const [submissions, setSubmissions] = useState<TrackSubmission[]>([]);

	useEffect(() => {
		if (!loading && !user) router.replace("/login?next=/account");
	}, [loading, user, router]);

	useEffect(() => {
		if (!user || (user.role !== "artist" && user.role !== "admin")) return;
		fetch(asset("/api/tracks"), { cache: "no-store" })
			.then((res) => (res.ok ? res.json() : null))
			.then((data) => {
				if (data?.submissions) setSubmissions(data.submissions);
			})
			.catch(() => undefined);
	}, [user]);

	if (loading || !user) {
		return (
			<div className="mx-auto max-w-7xl px-5 py-16 text-[13px] text-[var(--muted)] md:px-8">
				Загружаем профиль…
			</div>
		);
	}

	return (
		<div className="mx-auto max-w-7xl px-5 pb-10 pt-10 md:px-8 md:pt-14">
			<div className="eyebrow">
				<span className="urban-rule" /> личный кабинет
			</div>
			<div className="mt-4 grid items-end gap-6 lg:grid-cols-[1.2fr_0.8fr]">
				<div>
					<h1 className="text-4xl leading-[0.95] font-black tracking-[-0.05em] md:text-6xl">
						{user.displayName}
					</h1>
					<div className="mt-4 flex flex-wrap items-center gap-2">
						<span className="chip chip-lime">роль · {ROLE_LABEL[user.role]}</span>
						<span className="chip">{user.email}</span>
					</div>
				</div>
				<div className="flex flex-wrap gap-2 lg:justify-end">
					{user.role === "admin" && (
						<Link href="/admin" className="btn btn-lime h-11">
							Открыть пульт <ArrowUpRight size={14} />
						</Link>
					)}
					{user.role === "artist" && (
						<Link href="/artist#submit" className="btn btn-lime h-11">
							Отправить трек <ArrowUpRight size={14} />
						</Link>
					)}
					<button
						type="button"
						onClick={async () => {
							await logout();
							router.replace("/");
							router.refresh();
						}}
						className="btn btn-ghost h-11"
					>
						Выйти
					</button>
				</div>
			</div>

			<div className="mt-9 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
				<div className="card p-5 md:p-6">
					<div className="mono text-[10px] uppercase tracking-[0.16em] text-white/35">
						права роли
					</div>
					<h2 className="mt-3 text-2xl font-bold">Что доступно</h2>
					<ul className="mt-5 space-y-3">
						{ROLE_RIGHTS[user.role].map((right) => (
							<li key={right} className="flex items-start gap-3 text-[13px] text-white/75">
								<span className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-[var(--lime)]" />
								{right}
							</li>
						))}
					</ul>
					<div className="mt-6 border-t border-white/10 pt-4 text-[12px] leading-relaxed text-[var(--muted)]">
						{user.role === "listener" &&
							"Хотите отправлять треки? Зарегистрируйте отдельный аккаунт артиста или войдите под артистским."}
						{user.role === "artist" &&
							"Заявки сохраняются на сервере и получают статус «на модерации». Решения принимает редакция в пульте."}
						{user.role === "admin" &&
							"Админ видит пользователей, все заявки и пульт управления статусами."}
					</div>
				</div>

				<div className="card overflow-hidden">
					<div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
						<div>
							<div className="mono text-[10px] uppercase tracking-[0.16em] text-white/35">
								серверные заявки
							</div>
							<h2 className="mt-1 text-xl font-bold">Мои треки на модерации</h2>
						</div>
						<span className="chip">{submissions.length}</span>
					</div>
					{user.role === "listener" ? (
						<div className="px-5 py-8 text-[13px] text-[var(--muted)]">
							Слушательская роль не создаёт заявки. Лайки и избранное доступны в
							эфире и личной коллекции.
						</div>
					) : submissions.length === 0 ? (
						<div className="px-5 py-8 text-[13px] leading-relaxed text-[var(--muted)]">
							Пока нет заявок.{" "}
							<Link href="/artist#submit" className="text-[var(--lime)] underline underline-offset-4">
								Отправить первый трек
							</Link>
						</div>
					) : (
						<div className="divide-y divide-white/10">
							{submissions.map((s) => (
								<div key={s.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
									<div className="min-w-0">
										<div className="truncate text-[14px] font-semibold">
											{s.title}
										</div>
										<div className="mt-0.5 truncate text-[11px] text-[var(--muted)]">
											{s.artist} · {s.genre} · {s.durationSec} сек
										</div>
									</div>
									<span className="status-pill status-review shrink-0">
										на модерации
									</span>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
