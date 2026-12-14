"use client";

import Link from "next/link";
import { useGNice } from "@/lib/store";
import { formatDuration } from "@/lib/format";
import { Artwork } from "./Artwork";
import {
	BookmarkIcon,
	HeartIcon,
	NextIcon,
	PauseIcon,
	PlayIcon,
	VolumeIcon,
} from "./icons";

export function PlayerBar() {
	const {
		current,
		playing,
		elapsed,
		volume,
		togglePlay,
		nextTrack,
		setVolume,
		liked,
		toggleLike,
		favorites,
		toggleFavorite,
	} = useGNice();

	const isLiked = liked.includes(current.id);
	const isFavorite = favorites.includes(current.id);
	const progress = Math.min(
		100,
		(elapsed / Math.max(1, current.durationSec)) * 100,
	);

	return (
		<div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3 md:px-6 md:pb-5">
			<div className="glass lime-glow mx-auto max-w-6xl overflow-hidden rounded-[22px] shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
				<div className="h-[3px] w-full bg-white/[0.07]">
					<div
						className="h-full rounded-r-full bg-[var(--lime)] transition-[width] duration-1000 ease-linear"
						style={{ width: `${progress}%` }}
					/>
				</div>
				<div className="flex items-center gap-3 px-3 py-2.5 md:gap-4 md:px-5">
					<Artwork
						track={current}
						detailed={false}
						className="h-11 w-11 shrink-0 rounded-xl md:h-12 md:w-12"
					/>

					<div className="min-w-0 flex-1 md:w-56 md:flex-none">
						<div className="flex items-center gap-2">
							<span className="truncate text-[13px] font-semibold md:text-[14px]">
								{current.title}
							</span>
							<span className="status-pill status-rotation hidden sm:inline-flex">
								в эфире
							</span>
						</div>
						<div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--muted)]">
							<Link
								href="/chart"
								className="truncate transition hover:text-white"
							>
								{current.artist}
							</Link>
							<span className="mono hidden text-white/30 sm:inline">
								{formatDuration(elapsed)} /{" "}
								{formatDuration(current.durationSec)}
							</span>
						</div>
					</div>

					<div className="flex items-center gap-1.5 md:mx-auto md:gap-2">
						<button
							type="button"
							onClick={() => toggleLike(current.id)}
							className={`icon-btn h-9 w-9 ${isLiked ? "border-[var(--lime)]/50 text-[var(--lime)]" : ""}`}
							aria-label={isLiked ? "Убрать лайк" : "Поставить лайк"}
							aria-pressed={isLiked}
						>
							<HeartIcon size={15} filled={isLiked} />
						</button>
						<button
							type="button"
							onClick={togglePlay}
							className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--lime)] text-[var(--lime-ink)] transition hover:scale-105 hover:bg-[#d6ff74]"
							aria-label={playing ? "Пауза" : "Слушать"}
						>
							{playing ? (
								<PauseIcon size={15} />
							) : (
								<PlayIcon size={15} className="translate-x-[1px]" />
							)}
						</button>
						<button
							type="button"
							onClick={nextTrack}
							className="icon-btn h-9 w-9"
							aria-label="Следующий трек"
						>
							<NextIcon size={15} />
						</button>
						<button
							type="button"
							onClick={() => toggleFavorite(current.id)}
							className={`icon-btn h-9 w-9 ${isFavorite ? "border-[var(--lime)]/50 text-[var(--lime)]" : ""}`}
							aria-label={isFavorite ? "Убрать из избранного" : "В избранное"}
							aria-pressed={isFavorite}
						>
							<BookmarkIcon size={15} filled={isFavorite} />
						</button>
					</div>

					<div className="hidden items-center gap-2.5 md:flex">
						<VolumeIcon size={16} className="text-[var(--muted)]" />
						<input
							type="range"
							min={0}
							max={1}
							step={0.05}
							value={volume}
							onChange={(e) => setVolume(Number(e.target.value))}
							className="player-progress w-24"
							aria-label="Громкость"
						/>
					</div>
				</div>
			</div>
		</div>
	);
}
