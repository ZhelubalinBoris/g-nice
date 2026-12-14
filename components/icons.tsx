type IconProps = { size?: number; className?: string };

export function PlayIcon({ size = 16, className = "" }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="currentColor"
			className={className}
			aria-hidden="true"
		>
			<path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-6.5a1 1 0 0 0 0-1.72l-9-6.5A1 1 0 0 0 4 2.5Z" />
		</svg>
	);
}

export function PauseIcon({ size = 16, className = "" }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="currentColor"
			className={className}
			aria-hidden="true"
		>
			<rect x="3" y="2" width="3.4" height="12" rx="1.2" />
			<rect x="9.6" y="2" width="3.4" height="12" rx="1.2" />
		</svg>
	);
}

export function HeartIcon({
	size = 16,
	filled = false,
	className = "",
}: IconProps & { filled?: boolean }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill={filled ? "currentColor" : "none"}
			stroke="currentColor"
			strokeWidth="1.7"
			className={className}
			aria-hidden="true"
		>
			<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.5 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
		</svg>
	);
}

export function BookmarkIcon({
	size = 16,
	filled = false,
	className = "",
}: IconProps & { filled?: boolean }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill={filled ? "currentColor" : "none"}
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinejoin="round"
			className={className}
			aria-hidden="true"
		>
			<path d="M6 3.75h12a1 1 0 0 1 1 1v16l-7-4.2-7 4.2v-16a1 1 0 0 1 1-1Z" />
		</svg>
	);
}

export function NextIcon({ size = 16, className = "" }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="currentColor"
			className={className}
			aria-hidden="true"
		>
			<path d="M3 2.6v10.8a.9.9 0 0 0 1.42.73L11 9.06V13a.8.8 0 0 0 1.6 0V3a.8.8 0 0 0-1.6 0v3.94L4.42 1.87A.9.9 0 0 0 3 2.6Z" />
		</svg>
	);
}

export function VolumeIcon({ size = 16, className = "" }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
			aria-hidden="true"
		>
			<path
				d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5H4Z"
				fill="currentColor"
				stroke="none"
			/>
			<path d="M15.5 9a4.2 4.2 0 0 1 0 6" />
			<path d="M18.2 6.4a7.8 7.8 0 0 1 0 11.2" />
		</svg>
	);
}

export function ArrowUpRight({ size = 16, className = "" }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
			aria-hidden="true"
		>
			<path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" />
		</svg>
	);
}

export function SparkIcon({ size = 16, className = "" }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="currentColor"
			className={className}
			aria-hidden="true"
		>
			<path d="M8 0.8c0.5 3.7 2.6 6 6.2 6.8v0.8C10.6 9.2 8.5 11.5 8 15.2h-0.8C6.7 11.5 4.6 9.2 1 8.4V7.6C4.6 6.8 6.7 4.5 7.2 0.8H8Z" />
		</svg>
	);
}
