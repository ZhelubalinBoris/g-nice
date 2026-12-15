"use client";

import { useMemo, useState } from "react";
import { useGNice } from "@/lib/store";
import { GENRES } from "@/lib/demo-data";
import { chartScore } from "@/lib/domain.mjs";
import { Artwork } from "@/components/Artwork";
import {
	BookmarkIcon,
	HeartIcon,
	PauseIcon,
	PlayIcon,
} from "@/components/icons";

const STATUS_LABEL: Record<string, string> = {
	rotation: "ротация",
	probation: "проба",
	review: "модерация",
	archive: "архив",
	rejected: "отклонён",
};

export default function ChartPage() {
	const {
		tracks,
		liked,
		toggleLike,
		favorites,
		toggleFavorite,
		current,
		playing,
		playTrack,
	} = useGNice();
	const [genre, setGenre] = useState<string>("all");
	const [period, setPeriod] = useState<"week" | "month">("week");

	const ranked = useMemo(() => {
		const skipWeight = period === "week" ? 1 : 0.45;
		return [...tracks]
			.filter((t) => genre === "all" || t.genre === genre)
			.filter((t) => t.status !== "rejected" && t.status !== "archive")
			.map((t) => ({
				...t,
				score: chartScore({
					likes: t.likes,
					uniquePlays: t.uniquePlays,
					skips: t.skips * skipWeight,
				}),
			}))
			.sort((a, b) => b.score - a.score || b.likes - a.likes);
	}, [tracks, genre, period]);

	const maxScore = Math.max(1, ...ranked.map((t) => t.score));

	return (
		<div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-8 md:pt-14">
			<div className="flex flex-wrap items-end justify-between gap-6">
				<div>
					<div className="eyebrow">
						<span className="h-px w-6 bg-[var(--lime)]" /> честный чарт
					</div>
					<h1 className="mt-3 text-4xl font-bold tracking-[-0.05em] md:text-6xl">
						Рейтинг недели
					</h1>
					<p className="mt-3 max-w-xl text-[14px] leading-relaxed text-[var(--muted)]">
						Балл считается по лайкам на уникальное прослушивание и штрафуется за
						пропуски. Поставь лайк — и позиция пересчитается сразу.
					</p>
				</div>
				<div className="card px-5 py-4 text-[12px]">
					<div className="mono text-[10px] uppercase tracking-[0.16em] text-white/35">
						формула
					</div>
					<div className="mono mt-2 text-[11px] text-white/75">
						rate = likes / unique_plays
					</div>
					<div className="mono mt-1 text-[11px] text-white/75">
						score = (rate − skip_penalty) × 100
					</div>
				</div>
			</div>

			<div className="mt-8 flex flex-wrap items-center justify-between gap-3">
				<div className="flex flex-wrap gap-1.5">
					{GENRES.map((g) => (
						<button
							key={g}
							type="button"
							onClick={() => setGenre(g)}
							className={`rounded-[2px] border px-3.5 py-1.5 text-[12px] transition ${
								genre === g
									? "border-[var(--lime)] bg-[var(--lime)] font-semibold text-[var(--lime-ink)]"
									: "border-white/10 text-[var(--muted)] hover:border-white/25 hover:text-white"
							}`}
						>
							{g === "all" ? "все жанры" : g}
						</button>
					))}
				</div>
				<div className="flex rounded-[2px] border border-white/10 bg-white/[0.03] p-1">
					{(["week", "month"] as const).map((p) => (
						<button
							key={p}
							type="button"
							onClick={() => setPeriod(p)}
							className={`rounded-[2px] px-4 py-1.5 text-[12px] transition ${
								period === p
									? "bg-white/10 font-semibold text-white"
									: "text-[var(--muted)] hover:text-white"
							}`}
						>
							{p === "week" ? "неделя" : "месяц"}
						</button>
					))}
				</div>
			</div>

			<div className="card mt-5 overflow-hidden">
				<div className="hidden grid-cols-[46px_1fr_92px_100px_96px_132px] items-center gap-3 border-b border-white/[0.06] px-5 py-3 text-[10px] uppercase tracking-[0.16em] text-white/35 md:grid">
					<span>#</span>
					<span>трек</span>
					<span className="text-right">лайки</span>
					<span className="text-right">уникальные</span>
					<span className="text-right">балл</span>
					<span className="text-right">действия</span>
				</div>

				{ranked.length === 0 && (
					<div className="px-5 py-12 text-center text-[13px] text-[var(--muted)]">
						В этом жанре пока нет треков. Выберите «все жанры» или отправьте
						свой трек.
					</div>
				)}

				{ranked.map((t, i) => {
					const isLiked = liked.includes(t.id);
					const isFav = favorites.includes(t.id);
					const isCurrent = current.id === t.id;
					return (
						<div
							key={t.id}
							className={`grid grid-cols-[38px_1fr_auto] items-center gap-3 border-b border-white/[0.04] px-4 py-4 transition last:border-b-0 hover:bg-white/[0.02] md:grid-cols-[46px_1fr_92px_100px_96px_132px] md:px-5 ${
								isCurrent ? "bg-[var(--lime)]/[0.035]" : ""
							}`}
						>
							<span
								className={`mono text-[18px] font-semibold md:text-[20px] ${i < 3 ? "text-[var(--lime)]" : "text-white/30"}`}
							>
								{String(i + 1).padStart(2, "0")}
							</span>

							<div className="flex min-w-0 items-center gap-3.5">
								<Artwork
									track={t}
									detailed={false}
									className="h-12 w-12 shrink-0 rounded-[2px]"
								/>
								<div className="min-w-0">
									<div className="flex flex-wrap items-center gap-2">
										<span className="truncate text-[15px] font-medium">
											{t.title}
										</span>
										<span className={`status-pill status-${t.status}`}>
											{STATUS_LABEL[t.status] ?? t.status}
										</span>
									</div>
									<div className="mt-0.5 truncate text-[11px] text-[var(--muted)]">
										{t.artist} <span className="text-white/20">·</span>{" "}
										{t.genre}
									</div>
									<div className="mt-2 flex items-center gap-2 md:hidden">
										<div className="h-1 w-24 overflow-hidden rounded-[2px] bg-white/10">
											<div
												className="h-full rounded-[2px] bg-[var(--lime)]"
												style={{ width: `${(t.score / maxScore) * 100}%` }}
											/>
										</div>
										<span className="mono text-[11px] text-[var(--lime)]">
											{t.score}
										</span>
										<span className="mono text-[10px] text-white/35">
											{t.likes} ♥
										</span>
									</div>
								</div>
							</div>

							<div className="hidden text-right md:block">
								<div className="mono text-[14px]">
									{t.likes.toLocaleString("ru-RU")}
								</div>
								<div className="text-[10px] text-white/30">лайков</div>
							</div>

							<div className="hidden text-right md:block">
								<div className="mono text-[14px] text-white/80">
									{t.uniquePlays.toLocaleString("ru-RU")}
								</div>
								<div className="text-[10px] text-white/30">уник.</div>
							</div>

							<div className="hidden md:block">
								<div className="flex items-center justify-end gap-2">
									<div className="h-1 w-10 overflow-hidden rounded-[2px] bg-white/10">
										<div
											className="h-full rounded-[2px] bg-[var(--lime)]"
											style={{ width: `${(t.score / maxScore) * 100}%` }}
										/>
									</div>
									<span className="mono w-9 text-right text-[13px] text-[var(--lime)]">
										{t.score}
									</span>
								</div>
								<div className="mt-1 text-right text-[10px] text-white/30">
									балл
								</div>
							</div>

							<div className="flex items-center justify-end gap-1.5">
								<button
									type="button"
									onClick={() => toggleLike(t.id)}
									className={`icon-btn h-9 w-9 ${isLiked ? "border-[var(--lime)]/50 text-[var(--lime)]" : ""}`}
									aria-label={isLiked ? "Убрать лайк" : "Поставить лайк"}
									aria-pressed={isLiked}
								>
									<HeartIcon size={14} filled={isLiked} />
								</button>
								<button
									type="button"
									onClick={() => toggleFavorite(t.id)}
									className={`icon-btn h-9 w-9 ${isFav ? "border-[var(--lime)]/50 text-[var(--lime)]" : ""}`}
									aria-label={isFav ? "Убрать из избранного" : "В избранное"}
									aria-pressed={isFav}
								>
									<BookmarkIcon size={14} filled={isFav} />
								</button>
								<button
									type="button"
									onClick={() => playTrack(t.id)}
									className="flex h-9 w-9 items-center justify-center rounded-[2px] bg-[var(--lime)] text-[var(--lime-ink)] transition hover:bg-[#d6ff74]"
									aria-label={`Слушать ${t.title}`}
								>
									{isCurrent && playing ? (
										<PauseIcon size={12} />
									) : (
										<PlayIcon size={12} />
									)}
								</button>
							</div>
						</div>
					);
				})}
			</div>

			<div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] text-white/35">
				<span className="chip">демо-режим</span>
				Лайки сохраняются в вашем браузере и пересчитывают чарт мгновенно.
				Серверная запись появится после подключения PostgreSQL.
			</div>
		</div>
	);
}
