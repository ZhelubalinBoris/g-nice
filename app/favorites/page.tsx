"use client";

import Link from "next/link";
import { useGNice } from "@/lib/store";
import { formatDuration } from "@/lib/format";
import { Artwork } from "@/components/Artwork";
import {
	ArrowUpRight,
	BookmarkIcon,
	HeartIcon,
	PauseIcon,
	PlayIcon,
} from "@/components/icons";

export default function FavoritesPage() {
	const {
		tracks,
		favorites,
		toggleFavorite,
		liked,
		toggleLike,
		current,
		playing,
		playTrack,
	} = useGNice();
	const saved = tracks.filter((t) => favorites.includes(t.id));
	const totalSec = saved.reduce((acc, t) => acc + t.durationSec, 0);
	const totalMin = Math.round(totalSec / 60);

	return (
		<div className="mx-auto max-w-6xl px-5 pb-8 pt-10 md:px-8 md:pt-14">
			<div className="flex flex-wrap items-end justify-between gap-5">
				<div>
					<div className="eyebrow">
						<span className="h-px w-6 bg-[var(--lime)]" /> личная коллекция
					</div>
					<h1 className="mt-3 text-4xl font-bold tracking-[-0.05em] md:text-6xl">
						Избранное
					</h1>
					<p className="mt-3 max-w-lg text-[14px] leading-relaxed text-[var(--muted)]">
						Треки, которые ты сохранил из эфира и чарта. Коллекция хранится в
						этом браузере.
					</p>
				</div>
				{saved.length > 0 && (
					<button
						type="button"
						onClick={() => playTrack(saved[0].id)}
						className="btn btn-lime h-11"
					>
						{playing && favorites.includes(current.id) ? (
							<PauseIcon size={14} />
						) : (
							<PlayIcon size={14} />
						)}
						{playing && favorites.includes(current.id)
							? "Играет избранное"
							: "Слушать с первого"}
					</button>
				)}
			</div>

			<div className="mt-6 flex flex-wrap gap-2 text-[12px]">
				<span className="chip chip-lime">{saved.length} в коллекции</span>
				<span className="chip">{totalMin} мин звучания</span>
				<span className="chip">{liked.length} лайков поставлено</span>
			</div>

			{saved.length === 0 ? (
				<div className="card mt-8 flex flex-col items-center justify-center px-6 py-16 text-center">
					<div className="flex h-16 w-16 items-center justify-center rounded-[2px] border border-white/10 bg-white/[0.03] text-[var(--lime)]">
						<BookmarkIcon size={24} />
					</div>
					<h2 className="mt-5 text-[20px] font-semibold">Пока пусто</h2>
					<p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[var(--muted)]">
						Нажми на закладку у трека в эфире или в чарте — он появится здесь и
						будет доступен с любого экрана.
					</p>
					<Link href="/chart" className="btn btn-lime mt-5">
						Открыть чарт <ArrowUpRight size={14} />
					</Link>
				</div>
			) : (
				<div className="card mt-8 overflow-hidden">
					{saved.map((t, i) => {
						const isCurrent = current.id === t.id;
						const isLiked = liked.includes(t.id);
						return (
							<div
								key={t.id}
								className={`flex items-center gap-4 border-b border-white/[0.05] px-4 py-4 last:border-b-0 md:px-5 ${
									isCurrent ? "bg-[var(--lime)]/[0.035]" : ""
								}`}
							>
								<span className="mono hidden w-6 text-[12px] text-white/30 sm:block">
									{String(i + 1).padStart(2, "0")}
								</span>
								<button
									type="button"
									onClick={() => playTrack(t.id)}
									className="relative shrink-0"
									aria-label={`Слушать ${t.title}`}
								>
									<Artwork
										track={t}
										detailed={false}
										className="h-14 w-14 rounded-[2px]"
									/>
									<span className="absolute inset-0 flex items-center justify-center rounded-[2px] bg-black/35 text-white opacity-0 transition hover:opacity-100">
										{isCurrent && playing ? (
											<PauseIcon size={14} />
										) : (
											<PlayIcon size={14} />
										)}
									</span>
								</button>
								<div className="min-w-0 flex-1">
									<div className="truncate text-[15px] font-medium">
										{t.title}
									</div>
									<div className="mt-0.5 truncate text-[12px] text-[var(--muted)]">
										{t.artist} · {t.genre} · {formatDuration(t.durationSec)}
									</div>
								</div>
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
									className="icon-btn h-9 w-9 border-[var(--lime)]/50 text-[var(--lime)]"
									aria-label="Убрать из избранного"
								>
									<BookmarkIcon size={14} filled />
								</button>
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
