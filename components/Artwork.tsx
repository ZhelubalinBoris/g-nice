import type React from "react";
import type { DemoTrack } from "@/lib/demo-data";

type ArtworkProps = {
	track: Pick<DemoTrack, "title" | "artist" | "genre" | "hue">;
	className?: string;
	detailed?: boolean;
};

export function Artwork({
	track,
	className = "",
	detailed = true,
}: ArtworkProps) {
	return (
		<div
			className={`artwork rounded-[2px] ${className}`}
			style={{ "--hue": track.hue } as React.CSSProperties}
			aria-hidden="true"
		>
			<svg
				className="absolute inset-0 h-full w-full opacity-70"
				viewBox="0 0 200 200"
				fill="none"
			>
				<circle
					cx="138"
					cy="62"
					r="46"
					stroke="rgba(255,255,255,0.55)"
					strokeWidth="1.2"
				/>
				<circle
					cx="138"
					cy="62"
					r="30"
					stroke="rgba(255,255,255,0.35)"
					strokeWidth="1.2"
				/>
				<circle cx="138" cy="62" r="15" fill="rgba(255,255,255,0.9)" />
				<path
					d="M0 156 C40 126 74 182 112 148 C146 118 170 154 200 132"
					stroke="rgba(255,255,255,0.55)"
					strokeWidth="1.6"
				/>
				<path
					d="M0 170 C40 140 74 196 112 162 C146 132 170 168 200 146"
					stroke="rgba(255,255,255,0.22)"
					strokeWidth="1.2"
				/>
			</svg>
			{detailed && (
				<div className="flex h-full flex-col justify-between p-4 md:p-5">
					<div className="flex items-center justify-between">
						<span className="mono text-[10px] font-semibold tracking-[0.22em] text-white/80">
							G-NICE
						</span>
						<span className="mono text-[9px] uppercase tracking-[0.16em] text-white/60">
							{track.genre}
						</span>
					</div>
					<div>
						<div className="text-balance text-xl leading-[1.05] font-semibold tracking-[-0.03em] text-white drop-shadow-sm md:text-2xl">
							{track.title}
						</div>
						<div className="mt-1 truncate text-[12px] text-white/75">
							{track.artist}
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

const BAR_HEIGHTS = [
	34, 58, 82, 46, 70, 94, 62, 40, 76, 100, 54, 88, 68, 44, 80, 60, 96, 50, 72,
	36, 64, 86, 56, 78, 42, 90, 66, 52, 84, 48, 74, 38, 92, 60, 82, 46, 70, 98,
	58, 76,
];

export function Waveform({ playing }: { playing: boolean }) {
	return (
		<div
			className={`wave select-none ${playing ? "is-playing" : ""}`}
			aria-hidden="true"
		>
			{BAR_HEIGHTS.map((h, i) => (
				<span
					key={i}
					style={{
						height: `${h}%`,
						animationDelay: `${(i % 7) * -0.18}s`,
						animationDuration: `${1.2 + (i % 5) * 0.16}s`,
					}}
				/>
			))}
		</div>
	);
}

export function Equalizer({ on }: { on: boolean }) {
	return (
		<span className={`eq ${on ? "is-on" : ""}`} aria-hidden="true">
			<span />
			<span />
			<span />
			<span />
			<span />
			<span />
			<span />
		</span>
	);
}
