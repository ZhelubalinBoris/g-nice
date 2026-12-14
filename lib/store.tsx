"use client";

import type React from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	SCHEDULE,
	TRACKS,
	type DemoTrack,
	type TrackStatus,
} from "./demo-data";
import { asset } from "./asset";

const STORAGE_KEY = "gnice:prototype:v1";

type PersistedState = {
	liked: string[];
	favorites: string[];
	submissions: DemoTrack[];
	statusOverrides: Record<string, TrackStatus>;
};

export type SubmitInput = {
	title: string;
	artist: string;
	genre: string;
	link: string;
	durationSec: number;
};

type GNiceContextValue = {
	hydrated: boolean;
	tracks: DemoTrack[];
	liked: string[];
	favorites: string[];
	nowMinutes: number;
	current: DemoTrack;
	playing: boolean;
	elapsed: number;
	volume: number;
	playTrack: (id: string) => void;
	togglePlay: () => void;
	nextTrack: () => void;
	setVolume: (value: number) => void;
	toggleLike: (id: string) => void;
	toggleFavorite: (id: string) => void;
	submitTrack: (input: SubmitInput) => DemoTrack;
	setTrackStatus: (id: string, status: TrackStatus) => void;
	resetDemo: () => void;
};

const GNiceContext = createContext<GNiceContextValue | null>(null);

const EMPTY: PersistedState = {
	liked: [],
	favorites: [],
	submissions: [],
	statusOverrides: {},
};

function hashHue(value: string): number {
	let hash = 0;
	for (let i = 0; i < value.length; i++)
		hash = (hash * 31 + value.charCodeAt(i)) % 360;
	return hash;
}

function safeRead(): PersistedState {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return EMPTY;
		const parsed = JSON.parse(raw) as Partial<PersistedState>;
		return {
			liked: Array.isArray(parsed.liked) ? parsed.liked : [],
			favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
			submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
			statusOverrides:
				parsed.statusOverrides && typeof parsed.statusOverrides === "object"
					? parsed.statusOverrides
					: {},
		};
	} catch {
		return EMPTY;
	}
}

export function GNiceProvider({ children }: { children: React.ReactNode }) {
	const [hydrated, setHydrated] = useState(false);
	const [liked, setLiked] = useState<string[]>([]);
	const [favorites, setFavorites] = useState<string[]>([]);
	const [submissions, setSubmissions] = useState<DemoTrack[]>([]);
	const [statusOverrides, setStatusOverrides] = useState<
		Record<string, TrackStatus>
	>({});
	const [nowMinutes, setNowMinutes] = useState(14 * 60 + 30);

	const [currentId, setCurrentId] = useState("neon");
	const [playing, setPlaying] = useState(false);
	const [elapsed, setElapsed] = useState(0);
	const [volume, setVolumeState] = useState(0.7);
	const audioRef = useRef<HTMLAudioElement | null>(null);

	// Загружаем сохранённый прогресс прототипа после гидратации.
	useEffect(() => {
		const state = safeRead();
		setLiked(state.liked);
		setFavorites(state.favorites);
		setSubmissions(state.submissions);
		setStatusOverrides(state.statusOverrides);
		setHydrated(true);

		const updateClock = () => {
			const d = new Date();
			setNowMinutes(d.getHours() * 60 + d.getMinutes());
		};
		updateClock();
		const id = setInterval(updateClock, 30_000);
		return () => clearInterval(id);
	}, []);

	useEffect(() => {
		if (!hydrated) return;
		try {
			localStorage.setItem(
				STORAGE_KEY,
				JSON.stringify({
					liked,
					favorites,
					submissions,
					statusOverrides,
				} satisfies PersistedState),
			);
		} catch {
			/* приватный режим — просто работаем без сохранения */
		}
	}, [hydrated, liked, favorites, submissions, statusOverrides]);

	const tracks = useMemo<DemoTrack[]>(() => {
		const withUserState = (t: DemoTrack): DemoTrack => ({
			...t,
			likes: t.likes + (liked.includes(t.id) ? 1 : 0),
			status: statusOverrides[t.id] ?? t.status,
		});
		return [...TRACKS.map(withUserState), ...submissions.map(withUserState)];
	}, [liked, submissions, statusOverrides]);

	const current = useMemo<DemoTrack>(() => {
		return tracks.find((t) => t.id === currentId) ?? tracks[0];
	}, [tracks, currentId]);

	const queue = useMemo(() => {
		const active = tracks.filter(
			(t) => t.status === "rotation" || t.status === "probation",
		);
		return active.length > 0 ? active : tracks;
	}, [tracks]);

	const nextTrack = useCallback(() => {
		const idx = queue.findIndex((t) => t.id === currentId);
		const next = queue[(idx + 1 + queue.length) % queue.length] ?? queue[0];
		if (!next) return;
		setCurrentId(next.id);
		setElapsed(0);
	}, [queue, currentId]);

	// Тик эфирного времени: трек идёт по своей длительности, аудио-луп при этом звучит непрерывно.
	useEffect(() => {
		if (!playing) return;
		const id = setInterval(() => setElapsed((v) => v + 1), 1000);
		return () => clearInterval(id);
	}, [playing]);

	useEffect(() => {
		if (playing && elapsed >= current.durationSec) nextTrack();
	}, [elapsed, current.durationSec, playing, nextTrack]);

	useEffect(() => {
		if (audioRef.current) audioRef.current.volume = volume;
	}, [volume]);

	const playTrack = useCallback(
		(id: string) => {
			if (id === currentId) {
				setPlaying((was) => {
					const audio = audioRef.current;
					if (was) {
						audio?.pause();
						return false;
					}
					void audio?.play().catch(() => undefined);
					return true;
				});
				return;
			}
			setCurrentId(id);
			setElapsed(0);
			setPlaying(true);
			void audioRef.current?.play().catch(() => setPlaying(false));
		},
		[currentId],
	);

	const togglePlay = useCallback(() => {
		setPlaying((was) => {
			const audio = audioRef.current;
			if (was) {
				audio?.pause();
				return false;
			}
			void audio?.play().catch(() => undefined);
			return true;
		});
	}, []);

	const setVolume = useCallback((value: number) => {
		const v = Math.max(0, Math.min(1, value));
		setVolumeState(v);
	}, []);

	const toggleLike = useCallback((id: string) => {
		setLiked((prev) =>
			prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
		);
	}, []);

	const toggleFavorite = useCallback((id: string) => {
		setFavorites((prev) =>
			prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
		);
	}, []);

	const submitTrack = useCallback((input: SubmitInput): DemoTrack => {
		const track: DemoTrack = {
			id: `u-${Date.now().toString(36)}`,
			title: input.title.trim(),
			artist: input.artist.trim() || "Без имени",
			genre: input.genre,
			durationSec: Math.round(input.durationSec),
			likes: 0,
			uniquePlays: 1,
			skips: 0,
			status: "review",
			trend: 0,
			hue: hashHue(input.title + input.artist),
			bpm: 110,
			description: `Заявка отправлена на модерацию. Источник: ${input.link.trim()}`,
			submittedAt: Date.now(),
			isUser: true,
		};
		setSubmissions((prev) => [track, ...prev]);
		return track;
	}, []);

	const setTrackStatus = useCallback((id: string, status: TrackStatus) => {
		setStatusOverrides((prev) => ({ ...prev, [id]: status }));
	}, []);

	const resetDemo = useCallback(() => {
		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch {
			/* ignore */
		}
		setLiked([]);
		setFavorites([]);
		setSubmissions([]);
		setStatusOverrides({});
	}, []);

	const value = useMemo<GNiceContextValue>(
		() => ({
			hydrated,
			tracks,
			liked,
			favorites,
			nowMinutes,
			current,
			playing,
			elapsed,
			volume,
			playTrack,
			togglePlay,
			nextTrack,
			setVolume,
			toggleLike,
			toggleFavorite,
			submitTrack,
			setTrackStatus,
			resetDemo,
		}),
		[
			hydrated,
			tracks,
			liked,
			favorites,
			nowMinutes,
			current,
			playing,
			elapsed,
			volume,
			playTrack,
			togglePlay,
			nextTrack,
			setVolume,
			toggleLike,
			toggleFavorite,
			submitTrack,
			setTrackStatus,
			resetDemo,
		],
	);

	return (
		<GNiceContext.Provider value={value}>
			{children}
			<audio ref={audioRef} src={asset("/demo-air.wav")} loop preload="auto" />
		</GNiceContext.Provider>
	);
}

export function useGNice(): GNiceContextValue {
	const ctx = useContext(GNiceContext);
	if (!ctx) throw new Error("useGNice must be used inside GNiceProvider");
	return ctx;
}

export function activeSlot(nowMinutes: number) {
	return (
		SCHEDULE.find((s) => nowMinutes >= s.start && nowMinutes < s.end) ??
		SCHEDULE[0]
	);
}
