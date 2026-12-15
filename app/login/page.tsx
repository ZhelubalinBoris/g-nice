"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-client";
import { ROLE_LABEL, type Role } from "@/lib/auth/types";
import { ArrowUpRight } from "@/components/icons";

const DEMO_ACCOUNTS: Array<{ role: Role; email: string; password: string }> = [
	{ role: "listener", email: "listener@gnice.local", password: "listener12345" },
	{ role: "artist", email: "artist@gnice.local", password: "artist12345" },
	{ role: "admin", email: "admin@gnice.local", password: "admin12345" },
];

function LoginForm() {
	const router = useRouter();
	const params = useSearchParams();
	const { user, login, register } = useAuth();
	const [mode, setMode] = useState<"login" | "register">("login");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [displayName, setDisplayName] = useState("");
	const [role, setRole] = useState<"listener" | "artist">("listener");
	const [offer, setOffer] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);
	const devMode = process.env.NODE_ENV !== "production";
	const next = params.get("next");
	const wantsAdmin = next?.startsWith("/admin") ?? false;

	useEffect(() => {
		if (params.get("mode") === "register") setMode("register");
	}, [params]);

	useEffect(() => {
		// При регистрации редирект выполняет onSubmit: слушатель → /account,
		// артист → /artist#submit. Этот эффект — для уже авторизованных.
		if (!user || mode === "register") return;
		const target =
			next ||
			(user.role === "admin"
				? "/admin"
				: user.role === "artist"
					? "/artist"
					: "/");
		router.replace(target);
	}, [user, mode, next, router]);

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		setError(null);
		setBusy(true);
		const result =
			mode === "login"
				? await login(email, password)
				: await register({
						email,
						password,
						displayName,
						role,
						offerAccepted: role === "artist" ? offer : true,
					});
		setBusy(false);
		if (!result.ok) {
			setError(result.error);
			return;
		}
		// registration: new artists go to submission form, listeners to account
		if (mode === "register") {
			router.replace(result.user.role === "artist" ? "/artist#submit" : "/account");
		}
	}

	function fillDemo(acc: (typeof DEMO_ACCOUNTS)[number]) {
		setMode("login");
		setEmail(acc.email);
		setPassword(acc.password);
		setError(null);
	}

	return (
		<div className="auth-shell border-b border-white/10">
			<section className="relative flex flex-col justify-between overflow-hidden bg-[var(--lime)] px-6 py-10 text-[var(--lime-ink)] md:px-12 md:py-14">
				<div
					className="urban-tape pointer-events-none absolute right-0 top-0 h-full w-4 opacity-80"
					aria-hidden="true"
				/>
				<div>
					<div className="mono text-[11px] font-semibold uppercase tracking-[0.22em]">
						G-NICE · RADIO ECOSYSTEM · 98.4 FM
					</div>
					<h1 className="mt-8 max-w-[11ch] text-[clamp(2.8rem,6.4vw,5.8rem)] leading-[0.86] font-black tracking-[-0.06em]">
						Вход в эфир
					</h1>
					<p className="mt-6 max-w-md text-[14px] leading-relaxed text-black/75">
						Три роли — один город. Слушатель слушает и собирает избранное,
						артист отправляет треки, админ управляет пультом и модерацией.
					</p>
				</div>
				<div className="mt-10 grid grid-cols-3 gap-0 border-t-2 border-black/80">
					{(["listener", "artist", "admin"] as Role[]).map((r, i) => (
						<div
							key={r}
							className={`border-black/25 py-4 ${i > 0 ? "border-l pl-4" : ""}`}
						>
							<div className="mono text-[10px] font-semibold uppercase tracking-[0.16em]">
								0{i + 1} / роль
							</div>
							<div className="mt-2 text-[15px] font-bold">
								{ROLE_LABEL[r]}
							</div>
						</div>
					))}
				</div>
			</section>

			<section className="flex items-center justify-center px-5 py-10 md:px-10 md:py-14">
				<div className="w-full max-w-[460px]">
					<div className="flex border border-white/15">
						<button
							type="button"
							onClick={() => {
								setMode("login");
								setError(null);
							}}
							className={`flex-1 px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
								mode === "login"
									? "bg-[var(--lime)] text-[var(--lime-ink)]"
									: "text-white/50 hover:text-white"
							}`}
						>
							Вход
						</button>
						<button
							type="button"
							onClick={() => {
								setMode("register");
								setError(null);
							}}
							className={`flex-1 px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
								mode === "register"
									? "bg-[var(--lime)] text-[var(--lime-ink)]"
									: "text-white/50 hover:text-white"
							}`}
						>
							Регистрация
						</button>
					</div>

					<form onSubmit={onSubmit} className="mt-6">
						{mode === "register" && (
							<>
								<label htmlFor="displayName" className="field-label">
									Как вас зовут
								</label>
								<input
									id="displayName"
									className="field"
									value={displayName}
									onChange={(e) => setDisplayName(e.target.value)}
									placeholder="Имя или ник"
									autoComplete="name"
									required
								/>
								<div className="mt-5">
									<span className="field-label">Роль в системе</span>
									<div className="grid gap-3 sm:grid-cols-2">
										<button
											type="button"
											data-selected={role === "listener"}
											onClick={() => setRole("listener")}
											className="role-card"
										>
											<span className="block text-[15px] font-bold text-white">
												Слушатель
											</span>
											<span className="mt-1 block text-[11px] leading-relaxed text-white/45">
												Эфир, лайки, избранное и журнал
											</span>
										</button>
										<button
											type="button"
											data-selected={role === "artist"}
											onClick={() => setRole("artist")}
											className="role-card"
										>
											<span className="block text-[15px] font-bold text-white">
												Артист
											</span>
											<span className="mt-1 block text-[11px] leading-relaxed text-white/45">
												Заявки в ротацию, услуги, статьи
											</span>
										</button>
									</div>
								</div>
							</>
						)}

						<label htmlFor="email" className="field-label mt-5">
							Email
						</label>
						<input
							id="email"
							type="email"
							className="field"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							placeholder="you@example.com"
							autoComplete="email"
							required
						/>

						<label htmlFor="password" className="field-label mt-5">
							Пароль
						</label>
						<input
							id="password"
							type="password"
							className="field"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							placeholder={mode === "register" ? "Минимум 8 символов" : "••••••••"}
							autoComplete={mode === "register" ? "new-password" : "current-password"}
							required
						/>

						{mode === "register" && role === "artist" && (
							<label className="mt-5 flex cursor-pointer items-start gap-3 border border-white/10 bg-black/25 p-4 text-[12px] leading-relaxed text-[var(--muted)]">
								<input
									type="checkbox"
									checked={offer}
									onChange={(e) => setOffer(e.target.checked)}
									className="mt-0.5 h-4 w-4 accent-[var(--lime)]"
								/>
								<span>
									Принимаю публичную оферту и даю безвозмездную лицензию на
									трансляцию и ротацию трека.
								</span>
							</label>
						)}

						{error && (
							<div
								role="alert"
								className="mt-5 border border-[var(--coral)]/50 bg-[var(--coral)]/10 px-4 py-3 text-[13px] text-[#ffb4ad]"
							>
								{error}
							</div>
						)}

						<button
							type="submit"
							disabled={busy}
							className="btn btn-lime mt-6 h-12 w-full text-[13px]"
						>
							{busy
								? "Проверяем…"
								: mode === "login"
									? "Войти в аккаунт"
									: "Создать аккаунт"}
							<ArrowUpRight size={15} />
						</button>
						{wantsAdmin && mode === "register" && (
							<p className="mt-3 text-[12px] text-[var(--muted)]">
								Пульт доступен только администратору — войдите под админским
								аккаунтом.
							</p>
						)}
					</form>

					{devMode && (
						<div className="mt-7 border border-dashed border-white/15 p-4">
							<div className="mono text-[10px] uppercase tracking-[0.16em] text-white/35">
								демо-аккаунты (dev)
							</div>
							<div className="mt-3 flex flex-wrap gap-2">
								{DEMO_ACCOUNTS.map((acc) => (
									<button
										key={acc.role}
										type="button"
										onClick={() => fillDemo(acc)}
										className="btn btn-ghost h-8 px-2.5 text-[10px]"
									>
										{ROLE_LABEL[acc.role]}
									</button>
								))}
							</div>
							<p className="mono mt-3 text-[10px] leading-relaxed text-white/30">
								пароль: role12345 · например artist@gnice.local
							</p>
						</div>
					)}

					<p className="mt-6 text-[12px] leading-relaxed text-[var(--muted)]">
						Слушатели и артисты регистрируются сами.{" "}
						<Link href="/" className="underline decoration-white/25 underline-offset-4 hover:text-white">
							Вернуться в эфир
						</Link>
					</p>
				</div>
			</section>
		</div>
	);
}

export default function LoginPage() {
	return (
		<Suspense
			fallback={
				<div className="mx-auto max-w-7xl px-5 py-16 text-[13px] text-[var(--muted)]">
					Загружаем форму входа…
				</div>
			}
		>
			<LoginForm />
		</Suspense>
	);
}
