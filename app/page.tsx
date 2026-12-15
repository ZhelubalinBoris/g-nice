"use client";

import Link from "next/link";
import { useGNice, activeSlot } from "@/lib/store";
import { SCHEDULE, ARTICLES, type DemoTrack } from "@/lib/demo-data";
import { chartScore } from "@/lib/domain.mjs";
import { formatDuration, formatTime, plural } from "@/lib/format";
import { Artwork, Waveform, Equalizer } from "@/components/Artwork";
import {
	ArrowUpRight,
	BookmarkIcon,
	HeartIcon,
	PauseIcon,
	PlayIcon,
	SparkIcon,
} from "@/components/icons";

const LISTENERS = 1284;

function LikeButton({
	track,
	compact = false,
}: {
	track: DemoTrack;
	compact?: boolean;
}) {
	const { liked, toggleLike } = useGNice();
	const on = liked.includes(track.id);
	return (
		<button
			type="button"
			onClick={() => toggleLike(track.id)}
			aria-pressed={on}
			aria-label={on ? "Убрать лайк" : "Поставить лайк"}
			className={`btn ${compact ? "h-9 px-3 text-[12px]" : "h-11"} ${on ? "border-[var(--lime)]/50 text-[var(--lime)]" : "btn-ghost"}`}
		>
			<HeartIcon size={compact ? 13 : 15} filled={on} />
			<span>{track.likes}</span>
			{!compact && <span className="text-[11px] opacity-60">лайков</span>}
		</button>
	);
}

function FavoriteButton({
	track,
	compact = false,
}: {
	track: DemoTrack;
	compact?: boolean;
}) {
	const { favorites, toggleFavorite } = useGNice();
	const on = favorites.includes(track.id);
	return (
		<button
			type="button"
			onClick={() => toggleFavorite(track.id)}
			aria-pressed={on}
			aria-label={on ? "Убрать из избранного" : "В избранное"}
			className={`btn ${compact ? "h-9 px-3 text-[12px]" : "h-11"} ${on ? "border-[var(--lime)]/50 text-[var(--lime)]" : "btn-ghost"}`}
		>
			<BookmarkIcon size={compact ? 13 : 15} filled={on} />
			{!compact && <span>{on ? "В избранном" : "В избранное"}</span>}
		</button>
	);
}

export default function HomePage() {
	const { tracks, current, playing, playTrack, togglePlay, nowMinutes } =
		useGNice();
	const slot = activeSlot(nowMinutes);
	const ranked = [...tracks]
		.map((t) => ({
			...t,
			score: chartScore({
				likes: t.likes,
				uniquePlays: t.uniquePlays,
				skips: t.skips,
			}),
		}))
		.sort((a, b) => b.score - a.score);
	const top = ranked.slice(0, 5);
	const next =
		ranked.find((t) => t.id !== current.id && t.status === "rotation") ??
		ranked[0];
	const onAir = tracks.filter((t) => t.status === "rotation").length;
	const liveArtists = new Set(tracks.map((t) => t.artist)).size;

	return (
		<div>
			{/* HERO */}
			<section className="hero-stage relative overflow-hidden border-b border-white/10">
				<div className="mx-auto max-w-7xl px-5 pb-14 pt-8 md:px-8 md:pb-20 md:pt-10">
					<div className="mono mb-8 flex flex-wrap items-center justify-between gap-2 border-y border-white/15 py-2.5 text-[10px] uppercase tracking-[0.18em] text-white/45">
						<span>G-NICE / 98.4 FM / ЭФИР 24-7</span>
						<span className="text-[var(--lime)]">УЛИЧНАЯ ЧАСТОТА · ISSUE 01</span>
					</div>
					<div className="grid items-center gap-10 lg:grid-cols-[1.12fr_0.88fr]">
						<div>
							<div className="flex flex-wrap items-center gap-2.5">
								<span className="chip chip-lime">
									<span className="live-dot" /> live сейчас в эфире
								</span>
								<span className="chip">{slot.title}</span>
								<span className="mono hidden text-[11px] text-white/35 sm:inline">
									G-NICE · 98.4 FM
								</span>
							</div>

							<h1 className="text-balance mt-6 max-w-[12ch] text-[clamp(2.7rem,6.4vw,5.2rem)] leading-[0.9] font-black tracking-[-0.05em]">
								{current.title}
							</h1>
							<div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
								<span className="text-xl text-white/70 md:text-2xl">
									{current.artist}
								</span>
								<span className="hidden h-1 w-1 rounded-[2px] bg-white/25 sm:block" />
								<span className="mono text-[12px] uppercase tracking-[0.16em] text-[var(--muted)]">
									{current.genre}
								</span>
								{current.bpm && (
									<span className="mono text-[12px] text-[var(--muted)]">
										{current.bpm} bpm
									</span>
								)}
							</div>
							<p className="mt-4 max-w-lg text-[14px] leading-relaxed text-[var(--muted)] md:text-[15px]">
								{current.description ??
									"Трек из ротации G-Nice. Слушай прямой эфир, ставь лайк и собирай своё избранное."}
							</p>

							<div className="mt-7 flex flex-wrap items-center gap-2.5">
								<button
									type="button"
									onClick={togglePlay}
									className="btn btn-lime h-13 px-6 text-[15px]"
									style={{ height: 52 }}
								>
									{playing ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
									{playing ? "Пауза" : "Слушать эфир"}
								</button>
								<LikeButton track={current} />
								<FavoriteButton track={current} />
							</div>

							<div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-[12px] text-[var(--muted)]">
								<span>
									<span className="mono text-[15px] font-semibold text-white">
										{LISTENERS.toLocaleString("ru-RU")}
									</span>{" "}
									слушают сейчас
								</span>
								<span>
									<span className="mono text-[15px] font-semibold text-white">
										{onAir}
									</span>{" "}
									треков в ротации
								</span>
								<span>
									<span className="mono text-[15px] font-semibold text-white">
										{liveArtists}
									</span>{" "}
									артистов
								</span>
								<span className="text-[var(--lime)]">
									лайк-рейт{" "}
									{((current.likes / current.uniquePlays) * 100).toFixed(1)}%
								</span>
							</div>
						</div>

						<div className="poster-frame relative mx-auto w-full max-w-[480px]">
							<div className="relative aspect-square">
								<Artwork track={current} className="h-full w-full" />
								<div className="glass absolute left-4 top-4 flex items-center gap-2 border border-white/20 px-3 py-1.5">
									<span className={`live-dot ${playing ? "" : "opacity-50"}`} />
									<span className="mono text-[10px] uppercase tracking-[0.18em]">
										{playing ? "on air" : "готов к эфиру"}
									</span>
								</div>
								<div className="glass absolute right-4 top-4 rounded-[2px] px-3.5 py-2.5 shadow-lg">
									<div className="mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
										сейчас
									</div>
									<div className="mt-1 flex items-center gap-2">
										<Equalizer on={playing} />
										<span className="text-[11px] text-white/80">128 kbps</span>
									</div>
								</div>

								{next && (
									<button
										type="button"
										onClick={() => playTrack(next.id)}
										className="glass absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-[2px] p-2.5 text-left shadow-xl transition hover:border-white/25"
									>
										<Artwork
											track={next}
											detailed={false}
											className="h-11 w-11 shrink-0 rounded-[2px]"
										/>
										<span className="min-w-0 flex-1">
											<span className="mono block text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
												далее в ротации
											</span>
											<span className="block truncate text-[12px] font-medium">
												{next.title} — {next.artist}
											</span>
										</span>
										<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-white/10">
											<PlayIcon size={11} />
										</span>
									</button>
								)}
							</div>
						</div>
					</div>

					<div className="mt-10 md:mt-14">
						<Waveform playing={playing} />
					</div>
				</div>

				<div className="marquee border-y border-white/[0.06] bg-black/20 py-3">
					<div className="marquee-track">
						{[...tracks, ...tracks].slice(0, 14).map((t, i) => (
							<span
								key={`${t.id}-${i}`}
								className="mono flex items-center gap-2.5 text-[11px] uppercase tracking-[0.16em] text-white/45"
							>
								<SparkIcon size={10} className="text-[var(--lime)]" />
								{t.artist} — {t.title}
								<span className="text-white/20">
									({formatDuration(t.durationSec)})
								</span>
							</span>
						))}
					</div>
				</div>
			</section>

			{/* SCHEDULE */}
			<section className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<div>
						<div className="eyebrow">
							<span className="h-px w-6 bg-[var(--lime)]" /> программа дня
						</div>
						<h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] md:text-4xl">
							Сетка вещания
						</h2>
						<p className="mt-2 max-w-lg text-[13px] leading-relaxed text-[var(--muted)]">
							Эфир идёт круглосуточно. Нажми на слот, чтобы услышать, что звучит
							в это время.
						</p>
					</div>
					<span className="chip">UTC+3 · 24/7</span>
				</div>

				<div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{SCHEDULE.map((s) => {
						const isNow = s.id === slot.id;
						const track = tracks.find((t) => t.id === s.trackId) ?? tracks[0];
						return (
							<button
								key={s.id}
								type="button"
								onClick={() => playTrack(track.id)}
								className={`card card-hover group p-5 text-left ${
									isNow ? "border-[var(--lime)]/40 bg-[var(--lime)]/[0.05]" : ""
								}`}
							>
								<div className="flex items-center justify-between">
									<span className="mono text-[12px] text-white/55">
										{formatTime(s.start)} — {formatTime(s.end)}
									</span>
									{isNow ? (
										<span className="status-pill status-rotation">
											<span className="live-dot" /> в эфире
										</span>
									) : (
										<span className="mono text-[10px] uppercase tracking-[0.16em] text-white/30 transition group-hover:text-[var(--lime)]">
											слушать
										</span>
									)}
								</div>
								<div className="mt-3 text-[19px] font-semibold tracking-[-0.02em]">
									{s.title}
								</div>
								<div className="mt-1 text-[12px] text-[var(--muted)]">
									{s.format}
								</div>
								<div className="mt-4 flex items-center gap-2.5 border-t border-white/[0.06] pt-3.5">
									<Artwork
										track={track}
										detailed={false}
										className="h-8 w-8 rounded-lg"
									/>
									<span className="truncate text-[12px] text-white/65">
										{track.artist} · {track.title}
									</span>
								</div>
							</button>
						);
					})}
				</div>
			</section>

			{/* CHART */}
			<section className="mx-auto max-w-7xl px-5 pb-14 md:px-8 md:pb-20">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<div>
						<div className="eyebrow">
							<span className="h-px w-6 bg-[var(--lime)]" /> чарт недели
						</div>
						<h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] md:text-4xl">
							Честный рейтинг
						</h2>
						<p className="mt-2 max-w-lg text-[13px] leading-relaxed text-[var(--muted)]">
							Лайки на уникальное прослушивание минус штраф за пропуски.
							Абсолютные числа не решают.
						</p>
					</div>
					<Link href="/chart" className="btn btn-ghost h-10 text-[12px]">
						Весь чарт <ArrowUpRight size={14} />
					</Link>
				</div>

				<div className="mt-7 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
					{top[0] && (
						<div className="card relative overflow-hidden p-5 md:p-6">
							<div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end">
								<div className="relative shrink-0">
									<Artwork
										track={top[0]}
										className="h-40 w-40 rounded-[2px] md:h-48 md:w-48"
									/>
									<span className="mono absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-[2px] bg-[var(--lime)] text-[13px] font-bold text-[var(--lime-ink)] shadow-lg">
										1
									</span>
								</div>
								<div className="min-w-0 flex-1">
									<span className="chip chip-lime">трек недели</span>
									<h3 className="mt-3 truncate text-3xl font-bold tracking-[-0.04em]">
										{top[0].title}
									</h3>
									<div className="mt-1 text-[14px] text-white/60">
										{top[0].artist}
									</div>
									<div className="mt-4 flex flex-wrap gap-4 text-[12px] text-[var(--muted)]">
										<span>
											<span className="mono text-white">{top[0].likes}</span>{" "}
											лайков
										</span>
										<span>
											<span className="mono text-white">
												{top[0].uniquePlays}
											</span>{" "}
											слушателей
										</span>
										<span className="text-[var(--lime)]">
											балл {top[0].score}
										</span>
									</div>
									<div className="mt-4 flex flex-wrap gap-2">
										<button
											type="button"
											onClick={() => playTrack(top[0].id)}
											className="btn btn-lime h-9 px-4 text-[12px]"
										>
											{playing && current.id === top[0].id ? (
												<PauseIcon size={12} />
											) : (
												<PlayIcon size={12} />
											)}
											{playing && current.id === top[0].id
												? "Пауза"
												: "Слушать"}
										</button>
										<LikeButton track={top[0]} compact />
										<FavoriteButton track={top[0]} compact />
									</div>
								</div>
							</div>
						</div>
					)}

					<div className="card divide-y divide-white/[0.05] overflow-hidden">
						{top.slice(1).map((t, i) => (
							<div
								key={t.id}
								className="flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-white/[0.025] md:px-5"
							>
								<span className="mono w-6 shrink-0 text-[13px] text-white/35">
									0{i + 2}
								</span>
								<Artwork
									track={t}
									detailed={false}
									className="h-11 w-11 shrink-0 rounded-[2px]"
								/>
								<div className="min-w-0 flex-1">
									<div className="truncate text-[14px] font-medium">
										{t.title}
									</div>
									<div className="truncate text-[11px] text-[var(--muted)]">
										{t.artist}
									</div>
								</div>
								<div className="mono hidden text-[12px] text-white/55 sm:block">
									{t.likes} ♥
								</div>
								<button
									type="button"
									onClick={() => playTrack(t.id)}
									className="icon-btn h-9 w-9 shrink-0"
									aria-label={`Слушать ${t.title}`}
								>
									{playing && current.id === t.id ? (
										<PauseIcon size={12} />
									) : (
										<PlayIcon size={12} />
									)}
								</button>
							</div>
						))}
						<Link
							href="/chart"
							className="flex items-center justify-between px-5 py-3.5 text-[12px] text-[var(--muted)] transition hover:text-white"
						>
							Смотреть все {tracks.length}{" "}
							{plural(tracks.length, "трек", "трека", "треков")}
							<ArrowUpRight size={13} />
						</Link>
					</div>
				</div>
			</section>

			{/* ARTIST CTA */}
			<section className="mx-auto max-w-7xl px-5 pb-14 md:px-8 md:pb-20">
				<div className="relative overflow-hidden rounded-none border-y-4 border-black bg-[var(--lime)] px-6 py-10 text-[var(--lime-ink)] md:px-12 md:py-14">
					<div
						className="pointer-events-none absolute -right-10 -top-16 select-none text-[240px] leading-none font-black tracking-[-0.08em] text-black/[0.06] md:text-[340px]"
						aria-hidden="true"
					>
						G
					</div>
					<div className="relative z-10 grid items-end gap-8 lg:grid-cols-[1.3fr_0.7fr]">
						<div>
							<span className="mono text-[11px] font-semibold uppercase tracking-[0.2em] text-black/55">
								артистам · бесплатно
							</span>
							<h2 className="text-balance mt-4 max-w-2xl text-4xl leading-[0.95] font-bold tracking-[-0.05em] md:text-6xl">
								Твой трек может звучать в эфире уже на этой неделе.
							</h2>
							<p className="mt-4 max-w-xl text-[14px] leading-relaxed text-black/65">
								Загрузи трек, прими оферту — мы проверим звук, поставим в пробу
								на 5 дней и покажем честную статистику. Без платы за попадание в
								эфир.
							</p>
						</div>
						<div className="flex flex-wrap gap-2.5 lg:justify-end">
							<Link href="/artist" className="btn btn-dark h-12 px-6">
								Отправить трек <ArrowUpRight size={15} />
							</Link>
							<Link
								href="/artist#analysis"
								className="btn h-12 border-black/20 bg-black/[0.06] px-6 text-[var(--lime-ink)] hover:border-black/40"
							>
								Как это работает
							</Link>
						</div>
					</div>
				</div>
			</section>

			{/* NEWS */}
			<section className="mx-auto max-w-7xl px-5 pb-4 md:px-8">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<div>
						<div className="eyebrow">
							<span className="h-px w-6 bg-[var(--lime)]" /> лента
						</div>
						<h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] md:text-4xl">
							Музыка, люди, контекст
						</h2>
					</div>
					<Link href="/news" className="btn btn-ghost h-10 text-[12px]">
						Все материалы <ArrowUpRight size={14} />
					</Link>
				</div>
				<div className="mt-7 grid gap-4 md:grid-cols-3">
					{ARTICLES.slice(0, 3).map((a) => (
						<Link
							key={a.slug}
							href="/news"
							className="card card-hover group flex flex-col p-5"
						>
							<div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-white/40">
								<span>{a.tag}</span>
								<span className="mono">{a.date}</span>
							</div>
							<h3 className="mt-4 text-[20px] leading-snug font-semibold tracking-[-0.02em] transition group-hover:text-[var(--lime)]">
								{a.title}
							</h3>
							<p className="mt-2 flex-1 text-[12px] leading-relaxed text-[var(--muted)]">
								{a.excerpt}
							</p>
							<div className="mt-5 flex items-center justify-between text-[11px] text-white/35">
								<span>{a.minutes} мин чтения</span>
								<ArrowUpRight
									size={14}
									className="transition group-hover:text-[var(--lime)]"
								/>
							</div>
						</Link>
					))}
				</div>
			</section>
		</div>
	);
}
