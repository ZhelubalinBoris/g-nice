import Link from "next/link";
import { Logo } from "./SiteHeader";

export function SiteFooter() {
	return (
		<footer className="relative mt-20 overflow-hidden border-t border-white/[0.07]">
			<div className="mx-auto max-w-7xl px-5 pb-8 pt-12 md:px-8">
				<div className="grid gap-10 md:grid-cols-[1.3fr_1fr]">
					<div>
						<Logo />
						<p className="mt-4 max-w-sm text-[13px] leading-relaxed text-[var(--muted)]">
							Независимое онлайн-радио и витрина свободных артистов. Линейный
							эфир, честный чарт и инструменты для роста — без мейджоров и
							платных мест в плейлисте.
						</p>
						<div className="mt-5 flex flex-wrap gap-2">
							<span className="chip chip-lime">прототип · демо-данные</span>
							<span className="chip">local-first</span>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-8 text-[13px] text-[var(--muted)] sm:grid-cols-3">
						<div className="space-y-2.5">
							<div className="mono text-[10px] uppercase tracking-[0.18em] text-white/35">
								Слушателям
							</div>
							<Link href="/" className="block transition hover:text-white">
								Эфир
							</Link>
							<Link href="/chart" className="block transition hover:text-white">
								Чарт
							</Link>
							<Link
								href="/favorites"
								className="block transition hover:text-white"
							>
								Избранное
							</Link>
							<Link href="/news" className="block transition hover:text-white">
								Лента
							</Link>
						</div>
						<div className="space-y-2.5">
							<div className="mono text-[10px] uppercase tracking-[0.18em] text-white/35">
								Для артистов
							</div>
							<Link
								href="/artist"
								className="block transition hover:text-white"
							>
								В ротацию
							</Link>
							<Link
								href="/artist#analysis"
								className="block transition hover:text-white"
							>
								Тех-анализ
							</Link>
							<Link
								href="/artist#article"
								className="block transition hover:text-white"
							>
								Статья от артиста
							</Link>
						</div>
						<div className="space-y-2.5">
							<div className="mono text-[10px] uppercase tracking-[0.18em] text-white/35">
								Платформа
							</div>
							<Link href="/admin" className="block transition hover:text-white">
								Пульт эфира
							</Link>
							<span className="block text-white/35">API · следующий этап</span>
						</div>
					</div>
				</div>
				<div className="mt-12 flex flex-col gap-3 border-t border-white/[0.06] pt-5 text-[11px] text-white/35 sm:flex-row sm:items-center sm:justify-between">
					<span>© 2026 G-Nice · прототип радио-экосистемы</span>
					<span className="mono">
						состояние прототипа хранится в вашем браузере
					</span>
				</div>
			</div>
			<div
				aria-hidden="true"
				className="pointer-events-none select-none px-4 text-center text-[19vw] leading-[0.72] font-black tracking-[-0.08em] text-white/[0.035]"
			>
				G-NICE
			</div>
		</footer>
	);
}
