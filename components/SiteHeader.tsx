"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/asset";
import { SERVICES } from "@/lib/demo-data";
import { useGNice } from "@/lib/store";
import { Equalizer } from "./Artwork";
import { ArrowUpRight } from "./icons";

const NAV_BEFORE = [
	{ href: "/", label: "Эфир" },
	{ href: "/chart", label: "Чарт" },
	{ href: "/favorites", label: "Избранное" },
	{ href: "/news", label: "Лента" },
];

const NAV_AFTER = [{ href: "/admin", label: "Пульт" }];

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
			width="11"
			height="11"
			viewBox="0 0 12 12"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
			aria-hidden="true"
		>
			<path d="M2.5 4.5 6 8l3.5-3.5" />
		</svg>
	);
}

function ArtistMenuContent({ onNavigate }: { onNavigate?: () => void }) {
	return (
		<>
			<div className="mono px-3 pb-1.5 pt-1 text-[10px] uppercase tracking-[0.18em] text-white/35">
				кабинет артиста · бесплатно
			</div>
			{ARTIST_LINKS.map((item) => (
				<Link
					key={item.href}
					href={item.href}
					onClick={onNavigate}
					className="group flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-white/[0.06]"
				>
					<span className="min-w-0">
						<span className="block text-[13px] font-medium text-white/90 transition group-hover:text-[var(--lime)]">
							{item.title}
						</span>
						<span className="mt-0.5 block text-[11px] text-[var(--muted)]">
							{item.note}
						</span>
					</span>
					<ArrowUpRight
						size={13}
						className="shrink-0 text-white/30 transition group-hover:text-[var(--lime)]"
					/>
				</Link>
			))}

			<div className="my-2 h-px bg-white/[0.07]" />

			<div className="mono px-3 pb-1.5 pt-1 text-[10px] uppercase tracking-[0.18em] text-white/35">
				услуги
			</div>
			{SERVICES.map((s) => (
				<Link
					key={s.id}
					href={`/services/#${s.id}`}
					onClick={onNavigate}
					className="group flex items-start justify-between gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-white/[0.06]"
				>
					<span className="min-w-0">
						<span className="block text-[13px] font-medium text-white/90 transition group-hover:text-[var(--lime)]">
							{s.title}
						</span>
						<span className="mt-0.5 block text-[11px] leading-snug text-[var(--muted)]">
							{s.short}
						</span>
					</span>
					<span className="mono shrink-0 rounded-full border border-[var(--lime)]/30 bg-[var(--lime)]/[0.07] px-2 py-1 text-[10px] font-semibold text-[var(--lime)]">
						{s.price}
					</span>
				</Link>
			))}

			<div className="mx-3 mt-2 rounded-xl border border-white/[0.07] bg-black/25 px-3 py-2 text-[11px] leading-snug text-[var(--muted)]">
				Стоимость индивидуальна. Качество гарантируем.
			</div>
			<Link
				href="/services"
				onClick={onNavigate}
				className="mt-2 flex items-center justify-between rounded-2xl bg-[var(--lime)] px-3.5 py-2.5 text-[12px] font-semibold text-[var(--lime-ink)] transition hover:bg-[#d6ff74]"
			>
				Все услуги и условия
				<ArrowUpRight size={13} />
			</Link>
		</>
	);
}

export function Logo() {
	return (
		<span className="flex items-center gap-3">
			<span className="relative flex h-9 w-9 items-center justify-center rounded-[12px] bg-[var(--lime)] text-[var(--lime-ink)] shadow-[0_0_24px_rgba(200,255,77,0.25)]">
				<svg
					width="18"
					height="18"
					viewBox="0 0 18 18"
					fill="none"
					aria-hidden="true"
				>
					<path
						d="M2 9.2h1.8M5.2 5.2v7.6M8.4 2.6v12.8M11.6 6.2v5.6M14.8 8v2"
						stroke="currentColor"
						strokeWidth="2.1"
						strokeLinecap="round"
					/>
				</svg>
				<span className="absolute -right-0.5 -bottom-0.5 h-2 w-2 rounded-full border-2 border-[var(--bg)] bg-[var(--coral)]" />
			</span>
			<span className="leading-none">
				<span className="block text-[17px] font-bold tracking-[-0.04em]">
					G-NICE
				</span>
				<span className="mono block pt-1 text-[9px] uppercase tracking-[0.2em] text-[var(--muted)]">
					radio ecosystem
				</span>
			</span>
		</span>
	);
}

export function SiteHeader() {
	const pathname = usePathname();
	const active = normalizePath(pathname);
	const { playing, togglePlay } = useGNice();
	const [open, setOpen] = useState(false);
	const [artistOpen, setArtistOpen] = useState(false);
	const [mobileArtistOpen, setMobileArtistOpen] = useState(false);
	const artistRef = useRef<HTMLDivElement | null>(null);

	const artistActive = active === "/artist" || active === "/services";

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

	return (
		<header className="header-blur sticky top-0 z-40 border-b border-white/[0.06]">
			<div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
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
								<div
									className="glass w-[380px] rounded-[24px] p-2.5 shadow-[0_24px_70px_rgba(0,0,0,0.6)]"
									style={{ background: "rgba(9, 14, 12, 0.95)" }}
								>
									<ArtistMenuContent onNavigate={() => setArtistOpen(false)} />
								</div>
							</div>
						)}
					</div>

					{NAV_AFTER.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							data-active={active === item.href}
							className="nav-link"
						>
							{item.label}
						</Link>
					))}
				</nav>

				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={togglePlay}
						className="btn btn-ghost h-10 gap-2.5 rounded-full px-3.5 text-[12px]"
						aria-label={playing ? "Пауза эфира" : "Слушать эфир"}
					>
						<Equalizer on={playing} />
						<span className="hidden sm:inline">
							{playing ? "В эфире" : "Слушать"}
						</span>
					</button>
					<Link
						href="/artist"
						className="btn btn-lime hidden h-10 px-4 text-[12px] md:inline-flex"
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
								strokeLinecap="round"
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
								strokeLinecap="round"
							>
								<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h7" />
							</svg>
						)}
					</button>
				</div>
			</div>

			{open && (
				<div className="border-t border-white/[0.06] px-5 pb-4 pt-3 lg:hidden">
					<nav
						className="grid grid-cols-2 gap-2"
						aria-label="Мобильная навигация"
					>
						{[...NAV_BEFORE, ...NAV_AFTER].map((item) => (
							<Link
								key={item.href}
								href={item.href}
								onClick={() => setOpen(false)}
								data-active={active === item.href}
								className="nav-link rounded-2xl px-4 py-3 text-center"
							>
								{item.label}
							</Link>
						))}
					</nav>

					<button
						type="button"
						onClick={() => setMobileArtistOpen((v) => !v)}
						aria-expanded={mobileArtistOpen}
						className={`nav-link mt-2 flex w-full items-center justify-between rounded-2xl px-4 py-3 text-[13px] ${
							artistActive && !mobileArtistOpen
								? "text-[var(--lime)]"
								: ""
						}`}
					>
						Для артистов
						<Chevron open={mobileArtistOpen} />
					</button>
					{mobileArtistOpen && (
						<div className="mt-2 rounded-2xl border border-white/[0.07] p-2" style={{ background: "rgba(9, 14, 12, 0.94)" }}>
							<ArtistMenuContent
								onNavigate={() => {
									setMobileArtistOpen(false);
									setOpen(false);
								}}
							/>
						</div>
					)}

					<Link
						href="/artist"
						onClick={() => setOpen(false)}
						className="btn btn-lime mt-3 w-full"
					>
						Отправить трек <ArrowUpRight size={14} />
					</Link>
				</div>
			)}
		</header>
	);
}
