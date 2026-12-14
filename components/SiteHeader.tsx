"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BASE_PATH } from "@/lib/asset";
import { useGNice } from "@/lib/store";
import { Equalizer } from "./Artwork";
import { ArrowUpRight } from "./icons";

const NAV = [
	{ href: "/", label: "Эфир" },
	{ href: "/chart", label: "Чарт" },
	{ href: "/favorites", label: "Избранное" },
	{ href: "/news", label: "Лента" },
	{ href: "/artist", label: "Артистам" },
	{ href: "/admin", label: "Пульт" },
];

function normalizePath(pathname: string): string {
	let p = pathname;
	if (BASE_PATH && p.startsWith(BASE_PATH)) p = p.slice(BASE_PATH.length);
	p = p.replace(/\/+$/, "");
	return p || "/";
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
					{NAV.map((item) => (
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
						{NAV.map((item) => (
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
