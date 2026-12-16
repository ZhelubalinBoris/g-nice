"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useGNice } from "@/lib/store";
import { ROLE_LABEL, type PublicUser, type TrackSubmission } from "@/lib/auth/types";
import { AD_REQUESTS, SCHEDULE } from "@/lib/demo-data";
import { chartScore } from "@/lib/domain.mjs";
import { formatDuration, formatTime } from "@/lib/format";
import { Artwork } from "@/components/Artwork";
import {
	ArrowUpRight,
	HeartIcon,
	PauseIcon,
	PlayIcon,
} from "@/components/icons";
import { asset } from "@/lib/asset";

const STATUS_LABEL: Record<string, string> = {
	rotation: "в ротации",
	probation: "проба",
	review: "на модерации",
	archive: "архив",
	rejected: "отклонён",
};

export default function AdminPage() {
	const {
		tracks,
		setTrackStatus,
		resetDemo,
		liked,
		toggleLike,
		favorites,
		current,
		playing,
		playTrack,
	} = useGNice();
	const [users, setUsers] = useState<PublicUser[]>([]);
	const [serverTracks, setServerTracks] = useState<TrackSubmission[]>([]);

	useEffect(() => {
		fetch(asset("/api/admin/users"), { cache: "no-store" })
			.then((res) => (res.ok ? res.json() : null))
			.then((data) => {
				if (data?.users) setUsers(data.users);
			})
			.catch(() => undefined);
		fetch(asset("/api/tracks"), { cache: "no-store" })
			.then((res) => (res.ok ? res.json() : null))
			.then((data) => {
				if (data?.submissions) setServerTracks(data.submissions);
			})
			.catch(() => undefined);
	}, []);

	const review = tracks.filter((t) => t.status === "review");
	const probation = tracks.filter((t) => t.status === "probation");
	const rotation = tracks.filter((t) => t.status === "rotation");
	const rejected = tracks.filter(
		(t) => t.status === "rejected" || t.status === "archive",
	);
	const avgScore =
		tracks.length > 0
			? (
					tracks.reduce(
						(acc, t) =>
							acc +
							chartScore({
								likes: t.likes,
								uniquePlays: t.uniquePlays,
								skips: t.skips,
							}),
						0,
					) / tracks.length
				).toFixed(1)
			: "0.0";

	return (
		<div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-8 md:pt-14">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<div className="eyebrow">
						<span className="h-px w-6 bg-[var(--lime)]" /> редакция g-nice
					</div>
					<h1 className="mt-3 text-4xl font-bold tracking-[-0.05em] md:text-6xl">
						Пульт эфира
					</h1>
					<p className="mt-3 max-w-xl text-[14px] leading-relaxed text-[var(--muted)]">
						Модерация заявок, управление статусами и сетка вещания. Доступ есть
						только у роли «Админ». Аккаунты и заявки артистов хранятся на
						сервере; статусы каталога ниже — демо-слой прототипа.
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<span className="chip chip-lime">RBAC · админ</span>
					<button
						type="button"
						onClick={() => {
							if (
								window.confirm(
									"Сбросить все изменения прототипа: лайки, избранное и заявки?",
								)
							)
								resetDemo();
						}}
						className="btn btn-ghost h-10 text-[12px]"
					>
						Сбросить демо
					</button>
				</div>
			</div>

			<div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				{[
					[
						"в эфире",
						String(rotation.length),
						"треков в ротации",
						"text-[var(--lime)]",
					],
					[
						"на модерации",
						String(review.length),
						"ждут решения",
						"text-[var(--violet)]",
					],
					[
						"проба",
						String(probation.length),
						"проходят пробу",
						"text-[var(--aqua)]",
					],
					["средний балл", avgScore, "по каталогу", "text-white"],
				].map(([k, v, note, color]) => (
					<div key={k} className="card p-5">
						<div className="mono text-[10px] uppercase tracking-[0.16em] text-white/35">
							{k}
						</div>
						<div
							className={`mt-2 text-3xl font-bold tracking-[-0.04em] ${color}`}
						>
							{v}
						</div>
						<div className="mt-1 text-[11px] text-[var(--muted)]">{note}</div>
					</div>
				))}
			</div>

			{/* MODERATION */}
			<section className="card mt-6 overflow-hidden">
				<div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
					<div>
						<h2 className="text-[18px] font-semibold">Очередь модерации</h2>
						<p className="mt-0.5 text-[12px] text-[var(--muted)]">
							Принять в пробу, сразу в ротацию или отклонить. Изменения видны в
							чарте и в кабинете артиста.
						</p>
					</div>
					<span className="chip">SLA 72 ч</span>
				</div>

				{review.length === 0 && (
					<div className="px-5 py-10 text-center text-[13px] text-[var(--muted)]">
						Очередь пуста. Новые заявки появляются здесь после отправки формы на
						странице «Артистам».
					</div>
				)}

				{review.map((t) => (
					<div
						key={t.id}
						className="flex flex-wrap items-center gap-4 border-b border-white/[0.05] px-5 py-4 last:border-b-0"
					>
						<Artwork
							track={t}
							detailed={false}
							className="h-12 w-12 shrink-0 rounded-[2px]"
						/>
						<div className="min-w-0 flex-1">
							<div className="flex flex-wrap items-center gap-2">
								<span className="truncate text-[15px] font-medium">
									{t.title}
								</span>
								<span className="status-pill status-review">на модерации</span>
								{t.isUser && (
									<span className="chip chip-aqua">новая заявка</span>
								)}
							</div>
							<div className="mt-0.5 truncate text-[11px] text-[var(--muted)]">
								{t.artist} · {t.genre} · {formatDuration(t.durationSec)}
								{t.isUser ? " · оферта принята" : " · из каталога"}
							</div>
						</div>
						<div className="flex flex-wrap items-center gap-2">
							<button
								type="button"
								onClick={() => setTrackStatus(t.id, "probation")}
								className="btn btn-ghost h-9 px-3.5 text-[12px]"
							>
								В пробу
							</button>
							<button
								type="button"
								onClick={() => setTrackStatus(t.id, "rotation")}
								className="btn btn-lime h-9 px-3.5 text-[12px]"
							>
								В ротацию
							</button>
							<button
								type="button"
								onClick={() => setTrackStatus(t.id, "rejected")}
								className="btn h-9 px-3.5 text-[12px] text-[var(--coral)]"
								style={{
									borderColor: "rgba(255,138,91,0.3)",
									background: "rgba(255,138,91,0.06)",
								}}
							>
								Отклонить
							</button>
						</div>
					</div>
				))}
			</section>

			{/* ALL TRACKS */}
			<section className="card mt-5 overflow-hidden">
				<div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
					<h2 className="text-[18px] font-semibold">Каталог и статусы</h2>
					<span className="chip">{tracks.length} треков</span>
				</div>
				<div className="overflow-x-auto">
					<table className="w-full min-w-[760px] text-left text-[13px]">
						<thead>
							<tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.16em] text-white/35">
								<th className="px-5 py-3 font-medium">трек</th>
								<th className="px-3 py-3 font-medium">жанр</th>
								<th className="px-3 py-3 text-right font-medium">лайки</th>
								<th className="px-3 py-3 text-right font-medium">уник.</th>
								<th className="px-3 py-3 text-right font-medium">балл</th>
								<th className="px-3 py-3 font-medium">статус</th>
								<th className="px-5 py-3 text-right font-medium">действия</th>
							</tr>
						</thead>
						<tbody>
							{tracks.map((t) => {
								const isLiked = liked.includes(t.id);
								const score = chartScore({
									likes: t.likes,
									uniquePlays: t.uniquePlays,
									skips: t.skips,
								});
								return (
									<tr
										key={t.id}
										className="border-b border-white/[0.04] last:border-b-0 hover:bg-white/[0.02]"
									>
										<td className="px-5 py-3">
											<div className="flex items-center gap-3">
												<Artwork
													track={t}
													detailed={false}
													className="h-9 w-9 shrink-0 rounded-lg"
												/>
												<div className="min-w-0">
													<div className="max-w-[220px] truncate font-medium">
														{t.title}
													</div>
													<div className="max-w-[220px] truncate text-[11px] text-[var(--muted)]">
														{t.artist}
													</div>
												</div>
											</div>
										</td>
										<td className="px-3 py-3 text-[12px] text-[var(--muted)]">
											{t.genre}
										</td>
										<td className="mono px-3 py-3 text-right">
											<button
												type="button"
												onClick={() => toggleLike(t.id)}
												className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-[12px] transition ${
													isLiked
														? "border-[var(--lime)]/50 text-[var(--lime)]"
														: "border-white/10 text-white/75 hover:border-white/25"
												}`}
												aria-pressed={isLiked}
											>
												<HeartIcon size={11} filled={isLiked} /> {t.likes}
											</button>
										</td>
										<td className="mono px-3 py-3 text-right text-white/65">
											{t.uniquePlays}
										</td>
										<td className="mono px-3 py-3 text-right text-[var(--lime)]">
											{score}
										</td>
										<td className="px-3 py-3">
											<span className={`status-pill status-${t.status}`}>
												{STATUS_LABEL[t.status] ?? t.status}
											</span>
										</td>
										<td className="px-5 py-3">
											<div className="flex flex-wrap items-center justify-end gap-1.5">
												{t.status !== "rotation" && (
													<button
														type="button"
														onClick={() => setTrackStatus(t.id, "rotation")}
														className="rounded-[2px] border border-white/10 px-2.5 py-1 text-[11px] text-white/70 transition hover:border-[var(--lime)]/40 hover:text-[var(--lime)]"
													>
														ротация
													</button>
												)}
												{t.status !== "probation" && (
													<button
														type="button"
														onClick={() => setTrackStatus(t.id, "probation")}
														className="rounded-[2px] border border-white/10 px-2.5 py-1 text-[11px] text-white/70 transition hover:border-[var(--aqua)]/40 hover:text-[var(--aqua)]"
													>
														проба
													</button>
												)}
												{t.status !== "archive" && (
													<button
														type="button"
														onClick={() => setTrackStatus(t.id, "archive")}
														className="rounded-[2px] border border-white/10 px-2.5 py-1 text-[11px] text-white/70 transition hover:border-white/30 hover:text-white"
													>
														архив
													</button>
												)}
												<button
													type="button"
													onClick={() => playTrack(t.id)}
													className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-[var(--lime)] text-[var(--lime-ink)]"
													aria-label={`Слушать ${t.title}`}
												>
													{current.id === t.id && playing ? (
														<PauseIcon size={10} />
													) : (
														<PlayIcon size={10} />
													)}
												</button>
											</div>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</section>

			<div className="mt-5 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
				<section className="card overflow-hidden">
					<div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
						<div>
							<div className="mono text-[10px] uppercase tracking-[0.16em] text-white/35">
								сервер · auth_users
							</div>
							<h2 className="mt-1 text-[18px] font-semibold">Пользователи и роли</h2>
						</div>
						<span className="chip chip-lime">{users.length}</span>
					</div>
					{users.length === 0 ? (
						<div className="px-5 py-6 text-[13px] text-[var(--muted)]">
							Загружаем аккаунты…
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="table-grid w-full">
								<thead>
									<tr>
										<th>Пользователь</th>
										<th>Роль</th>
										<th>Создан</th>
									</tr>
								</thead>
								<tbody>
									{users.map((u) => (
										<tr key={u.id}>
											<td>
												<div className="font-semibold text-white">{u.displayName}</div>
												<div className="mt-0.5 text-[11px] text-[var(--muted)]">{u.email}</div>
											</td>
											<td>
												<span
													className={`status-pill ${
														u.role === "admin"
															? "status-rotation"
															: u.role === "artist"
																? "status-probation"
																: "status-archive"
													}`}
												>
													{ROLE_LABEL[u.role]}
												</span>
											</td>
											<td className="mono text-[11px] text-[var(--muted)]">
												{new Date(u.createdAt).toLocaleDateString("ru-RU")}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</section>

				<section className="card overflow-hidden">
					<div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
						<div>
							<div className="mono text-[10px] uppercase tracking-[0.16em] text-white/35">
								сервер · заявки артистов
							</div>
							<h2 className="mt-1 text-[18px] font-semibold">Очередь модерации</h2>
						</div>
						<span className="chip chip-violet">{serverTracks.length}</span>
					</div>
					{serverTracks.length === 0 ? (
						<div className="px-5 py-6 text-[13px] text-[var(--muted)]">
							Серверных заявок пока нет. Отправьте трек из кабинета артиста.
						</div>
					) : (
						<div className="max-h-[330px] divide-y divide-white/10 overflow-y-auto">
							{serverTracks.map((t) => (
								<div key={t.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
									<div className="min-w-0">
										<div className="truncate text-[14px] font-semibold">{t.title}</div>
										<div className="mt-0.5 truncate text-[11px] text-[var(--muted)]">
											{t.artist} · {t.genre} · {t.email}
										</div>
									</div>
									<span className="status-pill status-review shrink-0">review</span>
								</div>
							))}
						</div>
					)}
				</section>
			</div>

			<div className="mt-5 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
				{/* SCHEDULE */}
				<section className="card overflow-hidden">
					<div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
						<h2 className="text-[18px] font-semibold">Сетка вещания</h2>
						<span className="chip">24/7</span>
					</div>
					{SCHEDULE.map((s) => {
						const t = tracks.find((x) => x.id === s.trackId);
						return (
							<div
								key={s.id}
								className="flex items-center gap-4 border-b border-white/[0.04] px-5 py-3.5 last:border-b-0"
							>
								<span className="mono w-24 shrink-0 text-[12px] text-[var(--muted)]">
									{formatTime(s.start)}–{formatTime(s.end)}
								</span>
								<div className="min-w-0 flex-1">
									<div className="truncate text-[14px] font-medium">
										{s.title}
									</div>
									<div className="truncate text-[11px] text-[var(--muted)]">
										{s.format}
									</div>
								</div>
								<span className="hidden truncate text-[11px] text-white/45 sm:block">
									{t ? `${t.artist} · ${t.title}` : "—"}
								</span>
							</div>
						);
					})}
				</section>

				<div className="space-y-5">
					{/* ADS */}
					<section className="card p-5">
						<div className="flex items-center justify-between">
							<h2 className="text-[18px] font-semibold">Заявки на рекламу</h2>
							<span className="chip chip-aqua">{AD_REQUESTS.length}</span>
						</div>
						<div className="mt-3 space-y-2.5">
							{AD_REQUESTS.map((a) => (
								<div
									key={a.id}
									className="flex items-center justify-between rounded-[2px] border border-white/[0.07] bg-black/20 px-4 py-3"
								>
									<div>
										<div className="text-[13px] font-medium">{a.brand}</div>
										<div className="mt-0.5 text-[11px] text-[var(--muted)]">
											{a.format} · {a.period} · {a.budget}
										</div>
									</div>
									<span
										className={`status-pill ${a.status === "approved" ? "status-rotation" : "status-review"}`}
									>
										{a.status === "approved" ? "согласовано" : "новая"}
									</span>
								</div>
							))}
						</div>
						<div className="mt-3 text-[11px] text-white/30">
							Маркировка ОРД и договор — на этапе Ф2.
						</div>
					</section>

					{/* INFO */}
					<section className="card p-5">
						<h2 className="text-[18px] font-semibold">Аудит и доступ</h2>
						<ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-[var(--muted)]">
							<li>• все действия редакции пишутся в audit_log;</li>
							<li>• RBAC на API, 2FA для администраторов;</li>
							<li>• удаление трека — archive + revoked_at;</li>
							<li>• жалобы на права скрывают трек автоматически;</li>
							<li>
								• в прототипе {favorites.length} треков в избранном у слушателя.
							</li>
						</ul>
						<Link
							href="/artist"
							className="mt-4 inline-flex items-center gap-1.5 text-[12px] text-[var(--lime)]"
						>
							Открыть кабинет артиста <ArrowUpRight size={13} />
						</Link>
					</section>
				</div>
			</div>
		</div>
	);
}
