"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/asset";
import { SERVICES } from "@/lib/demo-data";
import { useGNice } from "@/lib/store";
import { useAuth } from "@/lib/auth-client";
import { ROLE_LABEL } from "@/lib/auth/types";
import { Equalizer } from "./Artwork";
import { ArrowUpRight } from "./icons";

const NAV_BEFORE = [
	{ href: "/", label: "Эфир" },
	{ href: "/chart", label: "Чарт" },
	{ href: "/favorites", label: "Избранное" },
	{ href: "/news", label: "Лента" },
];

const ARTIST_LINKS = [
	{
		href: "/artist#submit",
		title: "Отправить трек",
		note: "бесплатно · в ротацию",
	},
	{
		href: "/artist#analysis",
		title: "Тех-анализ",
		note: "что услышит эфирный лимитер",
	},
	{
		href: "/artist#article",
		title: "Статья от артиста",
		note: "рассказать о релизе и сцене",
	},
];

function normalizePath(pathname: string): string {
	let p = pathname;
	if (BASE_PATH && p.startsWith(BASE_PATH)) p = p.slice(BASE_PATH.length);
	p = p.replace(/\/+$/, "");
	return p || "/";
}

function Chevron({ open = false }: { open?: boolean }) {
	return (
		<svg
			width="10"
			height="10"
			viewBox="0 0 12 12"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="square"
			className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
			aria-hidden="true"
		>
			<path d="M2.5 4.5 6 8l3.5-3.5" />
		</svg>
	);
}

function ArtistMenuContent({ onNavigate }: { onNavigate?: () => void }) {
	return (
		<div>
			<div className="mono px-3 pb-2 pt-1 text-[9px] uppercase tracking-[0.2em] text-white/40">
				кабинет артиста · бесплатно
			</div>
			{ARTIST_LINKS.map((item, i) => (
				<Link
					key={item.href}
					href={item.href}
					onClick={onNavigate}
					className="group flex items-center justify-between gap-3 border-t border-white/10 px-3 py-3 transition hover:bg-white/[0.05]"
				>
					<span className="min-w-0">
						<span className="block text-[13px] font-semibold text-white/90 transition group-hover:text-[var(--lime)]">
							<span className="mono mr-2 text-[10px] text-white/30">
								0{i + 1}
							</span>
							{item.title}
						</span>
						<span className="mt-0.5 block pl-[22px] text-[11px] text-[var(--muted)]">
							{item.note}
						</span>
					</span>
					<ArrowUpRight
						size={13}
						className="shrink-0 text-white/30 transition group-hover:text-[var(--lime)]"
					/>
				</Link>
			))}

			<div className="mono border-t border-white/10 px-3 pb-2 pt-3 text-[9px] uppercase tracking-[0.2em] text-white/40">
				услуги · платно
			</div>
			{SERVICES.map((s) => (
				<Link
					key={s.id}
					href={`/services/#${s.id}`}
					onClick={onNavigate}
					className="group flex items-center justify-between gap-3 px-3 py-2.5 transition hover:bg-white/[0.05]"
				>
					<span className="min-w-0">
						<span className="block truncate text-[13px] text-white/85 transition group-hover:text-[var(--lime)]">
							{s.title}
						</span>
					</span>
					<span className="mono shrink-0 border border-[var(--lime)]/50 px-1.5 py-1 text-[9px] uppercase tracking-[0.04em] text-[var(--lime)]">
						{s.price}
					</span>
				</Link>
			))}
			<div className="border-t border-white/10 px-3 pt-3">
				<Link
					href="/services"
					onClick={onNavigate}
					className="flex items-center justify-between text-[12px] text-white/70 transition hover:text-[var(--lime)]"
				>
					<span>Все услуги и условия</span>
					<ArrowUpRight size={13} />
				</Link>
				<p className="mt-2 text-[10px] leading-relaxed text-[var(--muted)]">
					Стоимость индивидуальна. Качество гарантируем.
				</p>
			</div>
		</div>
	);
}

export function Logo({ compact = false }: { compact?: boolean }) {
	return (
		<span className="flex items-center gap-2.5">
			<span className="relative flex h-9 w-9 items-center justify-center bg-[var(--lime)] text-[var(--lime-ink)]">
				<svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true">
					<rect x="1" y="8" width="2.2" height="4" fill="currentColor" />
					<rect x="5" y="5" width="2.2" height="10" fill="currentColor" />
					<rect x="9" y="2" width="2.2" height="16" fill="currentColor" />
					<rect x="13" y="6" width="2.2" height="8" fill="currentColor" />
					<rect x="17" y="9" width="2" height="2" fill="currentColor" />
				</svg>
				<span className="absolute -bottom-1 -right-1 h-1.5 w-1.5 bg-[var(--coral)]" />
			</span>
			<span className="leading-none">
				<span className="block font-[var(--font-display)] text-[17px] font-black tracking-[-0.04em]">
					G-NICE
				</span>
				{!compact && (
					<span className="mono block pt-1.5 text-[8px] uppercase tracking-[0.2em] text-[var(--muted)]">
						98.4 fm · urban radio
					</span>
				)}
			</span>
		</span>
	);
}

export function SiteHeader() {
	const pathname = usePathname();
	const router = useRouter();
	const active = normalizePath(pathname);
	const { playing, togglePlay } = useGNice();
	const { user, loading, logout } = useAuth();
	const [open, setOpen] = useState(false);
	const [artistOpen, setArtistOpen] = useState(false);
	const [mobileArtistOpen, setMobileArtistOpen] = useState(false);
	const artistRef = useRef<HTMLDivElement | null>(null);

	const artistActive = active === "/artist" || active === "/services";
	const navItems = [
		...NAV_BEFORE,
		...(user?.role === "admin"
			? [{ href: "/admin", label: "Пульт" }]
			: []),
	];

	useEffect(() => {
		setArtistOpen(false);
		setOpen(false);
	}, [pathname]);

	useEffect(() => {
		if (!artistOpen) return;
		const onPointerDown = (e: PointerEvent) => {
			if (artistRef.current && !artistRef.current.contains(e.target as Node)) {
				setArtistOpen(false);
			}
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setArtistOpen(false);
		};
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [artistOpen]);

	async function handleLogout() {
		await logout();
		setOpen(false);
		router.push("/");
		router.refresh();
	}

	return (
		<header className="header-blur sticky top-0 z-40">
			<div className="urban-tape h-[3px] w-full" aria-hidden="true" />
			<div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between gap-3 px-4 md:px-8">
				<Link
					href="/"
					aria-label="G-Nice — на главную"
					onClick={() => setOpen(false)}
				>
					<Logo />
				</Link>

				<nav
					className="hidden items-center gap-0.5 lg:flex"
					aria-label="Основная навигация"
				>
					{NAV_BEFORE.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							data-active={active === item.href}
							className="nav-link"
						>
							{item.label}
						</Link>
					))}

					<div
						ref={artistRef}
						className="relative"
						onMouseEnter={() => setArtistOpen(true)}
						onMouseLeave={() => setArtistOpen(false)}
					>
						<button
							type="button"
							aria-haspopup="true"
							aria-expanded={artistOpen}
							data-active={artistActive}
							onClick={() => setArtistOpen(true)}
							className="nav-link flex items-center gap-1.5"
						>
							Для артистов
							<Chevron open={artistOpen} />
						</button>

						{artistOpen && (
							<div className="absolute right-0 top-full z-50 pt-3">
								<div className="w-[390px] border border-[var(--lime)]/40 bg-[#0d0c0a] p-2 shadow-[8px_8px_0_rgba(255,90,31,0.22)]">
									<ArtistMenuContent onNavigate={() => setArtistOpen(false)} />
								</div>
							</div>
						)}
					</div>

					{user?.role === "admin" && (
						<Link
							href="/admin"
							data-active={active === "/admin"}
							className="nav-link"
						>
							Пульт
						</Link>
					)}
				</nav>

				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={togglePlay}
						className="btn btn-ghost hidden h-10 gap-2 px-3 text-[11px] sm:inline-flex"
						aria-label={playing ? "Пауза эфира" : "Слушать эфир"}
					>
						<Equalizer on={playing} />
						<span>{playing ? "В эфире" : "Слушать"}</span>
					</button>

					{!loading &&
						(user ? (
							<Link
								href="/account"
								className="btn btn-ghost hidden h-10 items-center gap-2 px-3 text-[10px] md:inline-flex"
								aria-label="Личный кабинет"
							>
								<span className="h-1.5 w-1.5 bg-[var(--lime)]" />
								<span className="max-w-[110px] truncate normal-case">
									{user.displayName}
								</span>
								<span className="border-l border-white/15 pl-2 text-[9px] uppercase text-[var(--muted)]">
									{ROLE_LABEL[user.role]}
								</span>
							</Link>
						) : (
							<Link
								href="/login"
								className="btn btn-ghost hidden h-10 px-4 text-[11px] md:inline-flex"
							>
								Войти
							</Link>
						))}

					<Link
						href="/artist#submit"
						className="btn btn-lime hidden h-10 px-4 text-[11px] md:inline-flex"
					>
						В ротацию <ArrowUpRight size={13} />
					</Link>

					<button
						type="button"
						className="icon-btn h-10 w-10 lg:hidden"
						aria-label="Открыть меню"
						aria-expanded={open}
						onClick={() => setOpen((v) => !v)}
					>
						{open ? (
							<svg
								width="16"
								height="16"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.7"
								strokeLinecap="square"
							>
								<path d="M3 3l10 10M13 3 3 13" />
							</svg>
						) : (
							<svg
								width="16"
								height="16"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.7"
								strokeLinecap="square"
							>
								<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h7" />
							</svg>
						)}
					</button>
				</div>
			</div>

			{open && (
				<div className="border-t border-white/10 bg-[#0b0b0a] px-4 pb-4 pt-3 lg:hidden">
					<nav
						className="grid grid-cols-2 gap-2"
						aria-label="Мобильная навигация"
					>
						{navItems.map((item) => (
							<Link
								key={item.href}
								href={item.href}
								onClick={() => setOpen(false)}
								data-active={active === item.href}
								className="nav-link px-4 py-3 text-center"
							>
								{item.label}
							</Link>
						))}
					</nav>

					<button
						type="button"
						onClick={() => setMobileArtistOpen((v) => !v)}
						aria-expanded={mobileArtistOpen}
						className={`nav-link mt-2 flex w-full items-center justify-between px-4 py-3 text-[11px] ${
							artistActive && !mobileArtistOpen ? "text-[var(--lime)]" : ""
						}`}
					>
						Для артистов
						<Chevron open={mobileArtistOpen} />
					</button>
					{mobileArtistOpen && (
						<div className="mt-2 border border-white/10 bg-[#0d0c0a] p-2">
							<ArtistMenuContent
								onNavigate={() => {
									setMobileArtistOpen(false);
									setOpen(false);
								}}
							/>
						</div>
					)}

					<div className="mt-3 border-t border-white/10 pt-3">
						{user ? (
							<div className="flex flex-wrap items-center gap-2">
								<Link
									href="/account"
									onClick={() => setOpen(false)}
									className="btn btn-ghost h-10 flex-1 justify-between normal-case"
								>
									<span className="truncate">{user.displayName}</span>
									<span className="mono text-[9px] uppercase text-white/45">
										{ROLE_LABEL[user.role]}
									</span>
								</Link>
								<button
									type="button"
									onClick={handleLogout}
									className="btn btn-ghost h-10"
								>
									Выйти
								</button>
							</div>
						) : (
							<div className="grid grid-cols-2 gap-2">
								<Link
									href="/login"
									onClick={() => setOpen(false)}
									className="btn btn-ghost h-10"
								>
									Войти
								</Link>
								<Link
									href="/login?mode=register"
									onClick={() => setOpen(false)}
									className="btn btn-lime h-10"
								>
									Регистрация
								</Link>
							</div>
						)}
					</div>

					<Link
						href="/artist#submit"
						onClick={() => setOpen(false)}
						className="btn btn-lime mt-2 w-full h-11"
					>
						Отправить трек <ArrowUpRight size={14} />
					</Link>
				</div>
			)}
		</header>
	);
}
