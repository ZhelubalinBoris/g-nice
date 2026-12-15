import Link from "next/link";
import { SERVICES } from "@/lib/demo-data";
import { HashScroll } from "@/components/HashScroll";
import { ArrowUpRight, SparkIcon } from "@/components/icons";

const STEPS = [
	{
		n: "01",
		title: "Задача",
		text: "Пишете, что нужно: площадка, мастеринг или статья. Уточняем детали и объём работ.",
	},
	{
		n: "02",
		title: "Смета",
		text: "Присылаем стоимость и сроки. Всё индивидуально — фиксируем в переписке до старта.",
	},
	{
		n: "03",
		title: "Работа",
		text: "Делаем и показываем результат. Качество гарантируем: правки в рамках объёма включены.",
	},
];

export default function ServicesPage() {
	return (
		<div className="mx-auto max-w-6xl px-5 pb-8 pt-10 md:px-8 md:pt-14">
			<HashScroll />

			<div className="flex flex-wrap items-end justify-between gap-6">
				<div>
					<div className="eyebrow">
						<span className="h-px w-6 bg-[var(--lime)]" /> услуги · для артистов
					</div>
					<h1 className="text-balance mt-3 max-w-2xl text-4xl leading-[0.95] font-bold tracking-[-0.05em] md:text-6xl">
						Помогаем расти после эфира
					</h1>
					<p className="mt-4 max-w-xl text-[14px] leading-relaxed text-[var(--muted)] md:text-[15px]">
						Эфир и ротация остаются бесплатными. Платные услуги — только когда нужно
						расти быстрее. Стоимость обсуждаем до старта: всё индивидуально, качество
						гарантируем.
					</p>
					<div className="mt-5 flex flex-wrap gap-2">
						<span className="chip chip-lime">эфир бесплатно</span>
						<span className="chip chip-aqua">всё индивидуально</span>
						<span className="chip">качество гарантируем</span>
					</div>
				</div>
				<Link href="/artist#submit" className="btn btn-ghost h-11">
					Кабинет артиста <ArrowUpRight size={14} />
				</Link>
			</div>

			<div className="mt-9 grid gap-4 md:grid-cols-3">
				{SERVICES.map((s) => (
					<article
						key={s.id}
						id={s.id}
						className="card card-hover flex scroll-mt-28 flex-col p-5 md:p-6"
					>
						<div className="flex items-center justify-between gap-3">
							<span className="chip chip-lime">{s.tag}</span>
							<span className="mono text-[11px] uppercase tracking-[0.12em] text-white/35">
								услуга
							</span>
						</div>
						<h2 className="mt-4 text-[24px] leading-tight font-semibold tracking-[-0.03em]">
							{s.title}
						</h2>
						<div className="mono mt-3 text-[28px] font-semibold tracking-[-0.03em] text-[var(--lime)]">
							{s.price}
						</div>
						<p className="mt-3 flex-1 text-[13px] leading-relaxed text-[var(--muted)]">
							{s.desc}
						</p>
						<div className="mt-5 rounded-[2px] border border-white/[0.07] bg-black/25 px-4 py-3 text-[11px] leading-snug text-white/55">
							{s.note}
						</div>
						<Link
							href={
								s.id === "article"
									? "/artist#article"
									: "/artist#submit"
							}
							className="mt-4 inline-flex items-center gap-1.5 text-[12px] text-[var(--lime)]"
						>
							{s.id === "article" ? "Предложить статью" : "Обсудить задачу"}
							<ArrowUpRight size={13} />
						</Link>
					</article>
				))}
			</div>

			<section className="mt-12">
				<div className="eyebrow">
					<span className="h-px w-6 bg-[var(--lime)]" /> как это работает
				</div>
				<div className="mt-5 grid gap-4 md:grid-cols-3">
					{STEPS.map((step) => (
						<div key={step.n} className="card p-5">
							<div className="mono text-[12px] text-[var(--lime)]">
								{step.n}
							</div>
							<h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em]">
								{step.title}
							</h3>
							<p className="mt-2 text-[13px] leading-relaxed text-[var(--muted)]">
								{step.text}
							</p>
						</div>
					))}
				</div>
			</section>

			<section className="relative mt-10 overflow-hidden rounded-[2px] bg-[var(--lime)] px-6 py-8 text-[var(--lime-ink)] md:px-10">
				<div className="relative z-10 flex flex-wrap items-end justify-between gap-6">
					<div>
						<span className="mono text-[11px] font-semibold uppercase tracking-[0.18em] text-black/55">
							без мелкого шрифта
						</span>
						<h2 className="mt-3 max-w-xl text-3xl leading-[0.98] font-bold tracking-[-0.045em] md:text-4xl">
							Сначала обсудим задачу — потом цена и сроки.
						</h2>
						<p className="mt-3 max-w-xl text-[13px] leading-relaxed text-black/65">
							Попадание в ротацию не продаётся: эфир бесплатный для всех. Услуги —
							это отдельный выбор артиста.
						</p>
					</div>
					<Link href="/artist#submit" className="btn btn-dark h-12 px-6">
						<SparkIcon size={14} /> Оставить заявку
					</Link>
				</div>
			</section>
		</div>
	);
}
