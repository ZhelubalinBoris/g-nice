"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ARTICLES } from "@/lib/demo-data";
import { ArrowUpRight } from "@/components/icons";

export default function NewsPage() {
	const [tag, setTag] = useState("all");
	const [openSlug, setOpenSlug] = useState<string | null>(null);
	const tags = ["all", ...Array.from(new Set(ARTICLES.map((a) => a.tag)))];
	const list = ARTICLES.filter((a) => tag === "all" || a.tag === tag);
	const lead = list[0];
	const rest = list.slice(1);
	const open = ARTICLES.find((a) => a.slug === openSlug) ?? null;

	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpenSlug(null);
		};
		window.addEventListener("keydown", onKey);
		document.body.style.overflow = "hidden";
		return () => {
			window.removeEventListener("keydown", onKey);
			document.body.style.overflow = "";
		};
	}, [open]);

	return (
		<div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-8 md:pt-14">
			<div className="flex flex-wrap items-end justify-between gap-5">
				<div>
					<div className="eyebrow">
						<span className="h-px w-6 bg-[var(--lime)]" /> журнал G-Nice
					</div>
					<h1 className="mt-3 text-4xl font-bold tracking-[-0.05em] md:text-6xl">
						Музыка, люди, контекст
					</h1>
					<p className="mt-3 max-w-xl text-[14px] leading-relaxed text-[var(--muted)]">
						Новые релизы, разборы, интервью и правила эфира. Материалы артистов
						проходят редакционную очередь.
					</p>
				</div>
				<Link href="/artist#article" className="btn btn-ghost h-11">
					Предложить статью · 1 000 руб. <ArrowUpRight size={14} />
				</Link>
			</div>

			<div className="mt-7 flex flex-wrap gap-1.5">
				{tags.map((t) => (
					<button
						key={t}
						type="button"
						onClick={() => setTag(t)}
						className={`rounded-full border px-3.5 py-1.5 text-[12px] transition ${
							tag === t
								? "border-[var(--lime)] bg-[var(--lime)] font-semibold text-[var(--lime-ink)]"
								: "border-white/10 text-[var(--muted)] hover:border-white/25 hover:text-white"
						}`}
					>
						{t === "all" ? "всё" : t.toLowerCase()}
					</button>
				))}
			</div>

			{lead && (
				<article className="relative mt-6 overflow-hidden rounded-[30px] border border-white/10">
					<div
						className="absolute inset-0"
						style={{
							background: `radial-gradient(90% 130% at 85% 10%, hsl(${lead.hue} 75% 45% / 0.55), transparent 60%), linear-gradient(135deg, rgba(255,255,255,0.05), rgba(0,0,0,0.35))`,
						}}
						aria-hidden="true"
					/>
					<div className="relative z-10 p-6 md:p-10">
						<div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/55">
							<span className="chip">{lead.tag}</span>
							<span>{lead.date}</span>
							<span>·</span>
							<span>{lead.minutes} мин</span>
						</div>
						<h2 className="text-balance mt-5 max-w-3xl text-3xl leading-[1.02] font-bold tracking-[-0.04em] md:text-5xl">
							{lead.title}
						</h2>
						<p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-white/65 md:text-[15px]">
							{lead.excerpt}
						</p>
						<button
							type="button"
							onClick={() => setOpenSlug(lead.slug)}
							className="btn btn-lime mt-6"
						>
							Читать материал
						</button>
					</div>
				</article>
			)}

			<div className="mt-4 grid gap-4 md:grid-cols-2">
				{rest.map((a) => (
					<button
						key={a.slug}
						type="button"
						onClick={() => setOpenSlug(a.slug)}
						className="card card-hover group relative overflow-hidden p-6 text-left"
					>
						<div
							className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-25 blur-2xl transition group-hover:opacity-40"
							style={{ background: `hsl(${a.hue} 80% 55%)` }}
							aria-hidden="true"
						/>
						<div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-white/40">
							<span>{a.tag}</span>
							<span className="mono">{a.date}</span>
						</div>
						<h3 className="relative z-10 mt-3 text-[22px] leading-snug font-semibold tracking-[-0.025em] transition group-hover:text-[var(--lime)]">
							{a.title}
						</h3>
						<p className="relative z-10 mt-2 text-[13px] leading-relaxed text-[var(--muted)]">
							{a.excerpt}
						</p>
						<div className="relative z-10 mt-5 flex items-center justify-between text-[11px] text-white/35">
							<span>{a.minutes} мин чтения</span>
							<ArrowUpRight
								size={14}
								className="transition group-hover:text-[var(--lime)]"
							/>
						</div>
					</button>
				))}
			</div>

			<section className="card mt-8 flex flex-wrap items-center justify-between gap-4 p-6">
				<div>
					<h2 className="text-[18px] font-semibold">Статья от артиста</h2>
					<p className="mt-1 max-w-lg text-[13px] leading-relaxed text-[var(--muted)]">
						Расскажи о релизе, студии или сцене. Публикация — 1 000 руб.: в
						стоимость входит время редакции на модерацию и проверку прав на
						текст и изображения.
					</p>
				</div>
				<Link href="/artist#article" className="btn btn-lime">
					Открыть форму <ArrowUpRight size={14} />
				</Link>
			</section>

			{open && (
				<div
					className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
					role="dialog"
					aria-modal="true"
					aria-label={open.title}
					onClick={() => setOpenSlug(null)}
				>
					<article
						className="glass max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] p-6 shadow-2xl sm:rounded-[28px] md:p-9"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="flex items-start justify-between gap-4">
							<div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-white/45">
								<span className="chip">{open.tag}</span>
								<span>{open.date}</span>
								<span>·</span>
								<span>{open.minutes} мин</span>
							</div>
							<button
								type="button"
								onClick={() => setOpenSlug(null)}
								className="icon-btn h-9 w-9 shrink-0"
								aria-label="Закрыть статью"
							>
								<svg
									width="14"
									height="14"
									viewBox="0 0 16 16"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.7"
									strokeLinecap="round"
								>
									<path d="M3 3l10 10M13 3 3 13" />
								</svg>
							</button>
						</div>
						<h2 className="mt-4 text-3xl leading-[1.05] font-bold tracking-[-0.04em] md:text-4xl">
							{open.title}
						</h2>
						<p className="mt-4 border-l-2 border-[var(--lime)] pl-4 text-[14px] leading-relaxed text-white/70">
							{open.excerpt}
						</p>
						<div className="mt-6 space-y-4 text-[14px] leading-[1.75] text-white/80">
							{open.body.map((p, i) => (
								<p key={i}>{p}</p>
							))}
						</div>
						<div className="mt-7 flex items-center justify-between border-t border-white/[0.08] pt-5 text-[11px] text-white/35">
							<span>G-Nice · журнал</span>
							<button
								type="button"
								onClick={() => setOpenSlug(null)}
								className="btn btn-ghost h-9 px-4 text-[12px]"
							>
								Закрыть
							</button>
						</div>
					</article>
				</div>
			)}
		</div>
	);
}
