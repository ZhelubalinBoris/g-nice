"use client";

import Link from "next/link";
import { useState } from "react";
import { useGNice } from "@/lib/store";
import { useAuth } from "@/lib/auth-client";
import { canSubmitTrack } from "@/lib/domain.mjs";
import { formatDuration } from "@/lib/format";
import { Artwork } from "@/components/Artwork";
import { ArrowUpRight, SparkIcon } from "@/components/icons";
import { asset } from "@/lib/asset";

const STEPS = [
	["01", "Заявка", "трек, ссылка на файл и акцепт оферты"],
	["02", "Модерация", "права, качество, обложка — до 72 часов"],
	["03", "Проба", "5–7 дней гарантированных показов"],
	["04", "Ротация", "порог по лайкам на уникального слушателя"],
];

const STATUS_LABEL: Record<string, string> = {
	rotation: "в ротации",
	probation: "проба",
	review: "на модерации",
	archive: "архив",
	rejected: "отклонён",
};

const ANALYSIS = [
	{ label: "LUFS", value: "−11.4", note: "норма −14…−9", ok: true, pct: 68 },
	{
		label: "True peak",
		value: "+0.2 dBTP",
		note: "чуть выше нормы",
		ok: false,
		pct: 84,
	},
	{ label: "Низы", value: "38%", note: "перегруз", ok: false, pct: 92 },
	{ label: "Интро", value: "42 с", note: "позднее", ok: false, pct: 74 },
	{ label: "Шум", value: "−38 дБ", note: "в норме", ok: true, pct: 42 },
	{ label: "Моно", value: "0.86", note: "совместимо", ok: true, pct: 60 },
];

export default function ArtistPage() {
	const { tracks, submitTrack, current, playTrack, playing } = useGNice();
	const { user, loading } = useAuth();
	const canSubmit = user?.role === "artist" || user?.role === "admin";
	const [title, setTitle] = useState("");
	const [artist, setArtist] = useState("");
	const [genre, setGenre] = useState("synthwave");
	const [link, setLink] = useState("");
	const [duration, setDuration] = useState("180");
	const [offer, setOffer] = useState(false);
	const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
		null,
	);
	const [lastSubmitted, setLastSubmitted] = useState<string | null>(null);

	const [articleTitle, setArticleTitle] = useState("");
	const [articleText, setArticleText] = useState("");
	const [articleSent, setArticleSent] = useState(false);

	const mine = tracks.filter((t) => t.isUser);

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		if (!canSubmit) {
			setMessage({
				ok: false,
				text: "Отправлять треки может только роль «Артист». Войдите в аккаунт артиста.",
			});
			return;
		}
		const check = canSubmitTrack({
			offerAccepted: offer,
			hasFile: link.trim().length > 0,
			title,
			durationSec: Number(duration),
		});
		if (!check.ok) {
			setMessage({ ok: false, text: check.message ?? "Проверьте поля формы" });
			return;
		}
		try {
			const res = await fetch(asset("/api/tracks"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					title,
					artist,
					genre,
					link,
					durationSec: Number(duration),
					offerAccepted: offer,
				}),
			});
			const data = (await res.json().catch(() => null)) as {
				message?: string;
			} | null;
			if (!res.ok) {
				setMessage({
					ok: false,
					text: data?.message ?? "Не удалось отправить заявку. Войдите заново.",
				});
				return;
			}
			const created = submitTrack({
				title,
				artist,
				genre,
				link,
				durationSec: Number(duration),
			});
			setLastSubmitted(created.id);
			setMessage({
				ok: true,
				text: "Заявка принята сервером и попала в очередь модерации. Статус — «на модерации».",
			});
			setTitle("");
			setArtist("");
			setLink("");
			setOffer(false);
		} catch {
			setMessage({ ok: false, text: "Сервер недоступен. Попробуйте ещё раз." });
		}
	}

	function sendArticle(e: React.FormEvent) {
		e.preventDefault();
		if (articleTitle.trim().length < 3 || articleText.trim().length < 10)
			return;
		setArticleSent(true);
		setArticleTitle("");
		setArticleText("");
	}

	return (
		<div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-8 md:pt-14">
			{/* HERO */}
			<div className="grid items-end gap-8 lg:grid-cols-[1.25fr_0.75fr]">
				<div>
					<div className="eyebrow">
						<span className="h-px w-6 bg-[var(--lime)]" /> артистам
					</div>
					<h1 className="text-balance mt-3 text-4xl leading-[0.95] font-bold tracking-[-0.05em] md:text-6xl">
						Твой звук — в эфире G-Nice
					</h1>
					<p className="mt-4 max-w-xl text-[14px] leading-relaxed text-[var(--muted)] md:text-[15px]">
						Загрузка и ротация бесплатны. Мы берём только свободные треки,
						проверяем звук и показываем честную статистику вместо обещаний.
						Платные услуги — отдельно, в меню «Для артистов»: стоимость индивидуальна, качество гарантируем.
					</p>
					<div className="mt-5 flex flex-wrap gap-2">
						<span className="chip chip-lime">бесплатная ротация</span>
						<span className="chip">акцепт оферты</span>
						<span className="chip">проба 5–7 дней</span>
						<span className="chip chip-aqua">прозрачный чарт</span>
					</div>
				</div>
				<div className="card p-5">
					<div className="mono text-[10px] uppercase tracking-[0.16em] text-white/35">
						путь трека
					</div>
					<div className="mt-3 grid grid-cols-4 gap-2">
						{STEPS.map(([n, label]) => (
							<div key={n}>
								<div className="mono text-[11px] text-[var(--lime)]">{n}</div>
								<div className="mt-1 text-[12px] font-medium">{label}</div>
							</div>
						))}
					</div>
					<div className="mt-4 h-1 w-full overflow-hidden rounded-[2px] bg-white/10">
						<div className="h-full w-[62%] rounded-[2px] bg-gradient-to-r from-[var(--lime)] to-[var(--aqua)]" />
					</div>
					<div className="mt-2 text-[11px] text-white/35">
						сейчас в каталоге {tracks.length} треков
					</div>
				</div>
			</div>

			{/* FORM + MY SUBMISSIONS */}
			<section
				id="submit"
				className="mt-10 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]"
			>
				{!canSubmit ? (
					<div className="card border-[var(--lime)]/40 p-5 md:p-7" id="auth-gate">
						<div className="mono text-[10px] uppercase tracking-[0.18em] text-[var(--lime)]">
							требуется роль · артист
						</div>
						<h2 className="mt-3 text-2xl font-bold tracking-[-0.03em] md:text-3xl">
							{loading
								? "Проверяем сессию…"
								: user?.role === "listener"
									? "Вы вошли как слушатель"
									: "Войдите как артист"}
						</h2>
						<p className="mt-3 max-w-lg text-[13px] leading-relaxed text-[var(--muted)]">
							{user?.role === "listener"
								? "Роль «Слушатель» слушает эфир, ставит лайки и собирает избранное. Чтобы отправлять треки, войдите под аккаунтом артиста или зарегистрируйте его."
								: "Отправка треков в ротацию доступна только авторизованному артисту. Слушатели и гости не могут создавать заявки."}
						</p>
						<div className="mt-6 flex flex-wrap gap-2">
							<Link
								href={`/login?next=${encodeURIComponent("/artist#submit")}`}
								className="btn btn-lime h-11"
							>
								Войти как артист <ArrowUpRight size={14} />
							</Link>
							<Link href="/login?mode=register" className="btn btn-ghost h-11">
								Регистрация артиста
							</Link>
							{user && (
								<Link href="/account" className="btn btn-ghost h-11">
									Личный кабинет
								</Link>
							)}
						</div>
					</div>
				) : (
				<form onSubmit={submit} className="card p-5 md:p-7">
					<div className="flex items-center justify-between gap-3">
						<h2 className="text-[22px] font-semibold tracking-[-0.03em]">
							Заявка в ротацию
						</h2>
						<span className="chip chip-lime">шаг 01</span>
					</div>
					<p className="mt-2 text-[13px] leading-relaxed text-[var(--muted)]">
						Заполни данные трека. Ссылка на аудио — на облако или файлообменник
						(в MVP будет загрузка в S3).
					</p>

					<div className="mt-5 grid gap-4 sm:grid-cols-2">
						<div>
							<label htmlFor="title" className="field-label">
								Название трека
							</label>
							<input
								id="title"
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								placeholder="Полночь"
								className="field"
							/>
						</div>
						<div>
							<label htmlFor="artist" className="field-label">
								Артист
							</label>
							<input
								id="artist"
								value={artist}
								onChange={(e) => setArtist(e.target.value)}
								placeholder="Как подписать"
								className="field"
							/>
						</div>
						<div>
							<label htmlFor="genre" className="field-label">
								Жанр
							</label>
							<select
								id="genre"
								value={genre}
								onChange={(e) => setGenre(e.target.value)}
								className="field"
							>
								<option>synthwave</option>
								<option>dream-pop</option>
								<option>indie</option>
								<option>electronic</option>
								<option>lo-fi</option>
								<option>post-punk</option>
								<option>breaks</option>
							</select>
						</div>
						<div>
							<label htmlFor="duration" className="field-label">
								Длительность, сек
							</label>
							<input
								id="duration"
								type="number"
								min={15}
								max={900}
								value={duration}
								onChange={(e) => setDuration(e.target.value)}
								className="field"
							/>
						</div>
						<div className="sm:col-span-2">
							<label htmlFor="link" className="field-label">
								Ссылка на аудио
							</label>
							<input
								id="link"
								value={link}
								onChange={(e) => setLink(e.target.value)}
								placeholder="https://disk.yandex.ru/…"
								className="field"
							/>
						</div>
					</div>

					<label className="mt-5 flex cursor-pointer items-start gap-3 rounded-[2px] border border-white/10 bg-black/25 p-4 text-[12px] leading-relaxed text-[var(--muted)]">
						<input
							type="checkbox"
							checked={offer}
							onChange={(e) => setOffer(e.target.checked)}
							className="mt-0.5 h-4 w-4 accent-[var(--lime)]"
						/>
						<span>
							Я принимаю{" "}
							<span className="text-white/85 underline decoration-white/25 underline-offset-2">
								публичную оферту
							</span>{" "}
							и предоставляю безвозмездную неисключительную лицензию на
							трансляцию, ротацию и промо-фрагмент до 30 секунд.
						</span>
					</label>

					<div className="mt-5 flex flex-wrap items-center gap-3">
						<button type="submit" className="btn btn-lime h-11">
							<SparkIcon size={14} /> Отправить на модерацию
						</button>
						<span className="text-[11px] text-white/35">
							без акцепта оферты заявка не создаётся
						</span>
					</div>

					{message && (
						<div
							role="status"
							className={`mt-4 rounded-[2px] border px-4 py-3 text-[13px] ${
								message.ok
									? "border-[var(--lime)]/30 bg-[var(--lime)]/[0.06] text-[#dcffa1]"
									: "border-[var(--coral)]/35 bg-[var(--coral)]/[0.07] text-[#ffc4ad]"
							}`}
						>
							{message.text}
							{message.ok && (
								<Link
									href={user?.role === "admin" ? "/admin" : "/account"}
									className="ml-2 inline-flex items-center gap-1 underline underline-offset-2"
								>
									{user?.role === "admin" ? "Открыть пульт" : "Мои заявки"}
									<ArrowUpRight size={12} />
								</Link>
							)}
						</div>
					)}
				</form>
				)}

				<div className="space-y-5">
					<div className="card p-5 md:p-6">
						<div className="flex items-center justify-between">
							<h2 className="text-[18px] font-semibold">Мои заявки</h2>
							<span className="chip">{mine.length}</span>
						</div>
						{mine.length === 0 ? (
							<p className="mt-3 text-[13px] leading-relaxed text-[var(--muted)]">
								Здесь появятся твои треки со статусами. Отправь первый — и он
								сразу попадёт в очередь модерации в разделе «Пульт».
							</p>
						) : (
							<div className="mt-3 divide-y divide-white/[0.06]">
								{mine.map((t) => (
									<div
										key={t.id}
										className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
									>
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
												{t.artist} · {formatDuration(t.durationSec)}
											</div>
										</div>
										<span className={`status-pill status-${t.status}`}>
											{STATUS_LABEL[t.status] ?? t.status}
										</span>
										{t.id === lastSubmitted && (
											<button
												type="button"
												onClick={() => playTrack(t.id)}
												className="icon-btn h-8 w-8 shrink-0"
												aria-label={`Слушать ${t.title}`}
											>
												{current.id === t.id && playing ? "Ⅱ" : "▶"}
											</button>
										)}
									</div>
								))}
							</div>
						)}
						{mine.length > 0 && (
							<Link
								href={user?.role === "admin" ? "/admin" : "/account"}
								className="mt-4 inline-flex items-center gap-1.5 text-[12px] text-[var(--lime)] underline underline-offset-4"
							>
								{user?.role === "admin" ? "Модерировать в пульте" : "Статусы в личном кабинете"}{" "}
								<ArrowUpRight size={13} />
							</Link>
						)}
					</div>

					<div className="card p-5 md:p-6">
						<div className="flex items-center justify-between">
							<h2 className="text-[18px] font-semibold">
								Что смотрит модерация
							</h2>
							<span className="chip">до 72 часов</span>
						</div>
						<ul className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-[var(--muted)]">
							<li className="flex gap-2.5">
								<span className="text-[var(--lime)]">01</span> Права на запись и
								сэмплы очищены.
							</li>
							<li className="flex gap-2.5">
								<span className="text-[var(--lime)]">02</span> Файл не клипует,
								громкость в рабочем диапазоне.
							</li>
							<li className="flex gap-2.5">
								<span className="text-[var(--lime)]">03</span> Обложка и
								описание без чужого контента.
							</li>
							<li className="flex gap-2.5">
								<span className="text-[var(--lime)]">04</span> Оферта принята,
								заявка попала в очередь.
							</li>
						</ul>
					</div>
				</div>
			</section>

			{/* TECH ANALYSIS */}
			<section id="analysis" className="mt-14">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<div>
						<div className="eyebrow">
							<span className="h-px w-6 bg-[var(--lime)]" /> тех-анализ
						</div>
						<h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] md:text-4xl">
							Отчёт до эфира
						</h2>
						<p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[var(--muted)]">
							Бесплатно показываем, что услышит эфирный лимитер: громкость,
							пики, низы, длину интро и совместимость с моно.
						</p>
					</div>
					<span className="chip chip-aqua">пример отчёта</span>
				</div>

				<div className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
					<div className="card grid gap-3 p-5 sm:grid-cols-2 md:p-6">
						{ANALYSIS.map((m) => (
							<div
								key={m.label}
								className="rounded-[2px] border border-white/[0.07] bg-black/20 p-4"
							>
								<div className="flex items-center justify-between">
									<span className="mono text-[10px] uppercase tracking-[0.16em] text-white/40">
										{m.label}
									</span>
									<span
										className={`h-1.5 w-1.5 rounded-[2px] ${m.ok ? "bg-[var(--lime)]" : "bg-[var(--coral)]"}`}
									/>
								</div>
								<div className="mt-2 text-[22px] font-semibold tracking-[-0.03em]">
									{m.value}
								</div>
								<div
									className={`mt-0.5 text-[11px] ${m.ok ? "text-[var(--lime)]" : "text-[var(--coral)]"}`}
								>
									{m.note}
								</div>
								<div className="mt-3 h-1 w-full overflow-hidden rounded-[2px] bg-white/10">
									<div
										className={`h-full rounded-[2px] ${m.ok ? "bg-[var(--lime)]" : "bg-[var(--coral)]"}`}
										style={{ width: `${m.pct}%` }}
									/>
								</div>
							</div>
						))}
					</div>
					<div className="card flex flex-col justify-between p-5 md:p-6">
						<div>
							<span className="chip chip-violet">рекомендация</span>
							<h3 className="mt-3 text-[22px] leading-tight font-semibold tracking-[-0.03em]">
								Поправить низы и чуть опустить пик — и трек уйдёт в пробу без
								правок.
							</h3>
							<p className="mt-3 text-[13px] leading-relaxed text-[var(--muted)]">
								Мастеринг в G-Nice — не обязателен для ротации, но помогает
								треку звучать громче и чище в эфире. Отчёт приходит вместе с
								заявкой и обновляется после каждой ревизии.
							</p>
						</div>
						<div className="mt-6 flex flex-wrap gap-2">
							<Link
								href="/services/#mastering"
								className="btn btn-lime h-10 px-4 text-[12px]"
							>
								Мастеринг · 4 000 руб.
							</Link>
							<Link
								href="/chart"
								className="btn btn-ghost h-10 px-4 text-[12px]"
							>
								Как считают лайки
							</Link>
						</div>
					</div>
				</div>
			</section>

			{/* ARTICLE FORM */}
			<section id="article" className="mt-14">
				<div className="card grid gap-6 p-5 md:grid-cols-[0.8fr_1.2fr] md:p-8">
					<div>
						<div className="eyebrow">
							<span className="h-px w-6 bg-[var(--lime)]" /> журнал
						</div>
						<h2 className="mt-3 text-3xl font-bold tracking-[-0.04em]">
							Статья от артиста
						</h2>
						<p className="mt-3 text-[13px] leading-relaxed text-[var(--muted)]">
							Расскажи о релизе, студии, сцене или опыте в эфире. Публикация
							в журнале — 1 000 руб.: в стоимость входит время редакции на
							модерацию, проверку фактов и прав на изображения.
						</p>
						<div className="mt-4 flex flex-wrap items-center gap-2">
							<span className="chip chip-lime">1 000 руб.</span>
							<span className="text-[11px] text-white/40">
								время на модерацию включено
							</span>
						</div>
					</div>
					{!canSubmit ? (
						<div className="border border-white/10 bg-black/20 p-5">
							<p className="text-[13px] leading-relaxed text-[var(--muted)]">
								Предложить статью может только авторизованный артист.
							</p>
							<Link
								href={`/login?next=${encodeURIComponent("/artist#article")}`}
								className="btn btn-lime mt-4 h-10"
							>
								Войти как артист <ArrowUpRight size={14} />
							</Link>
						</div>
					) : (
					<form onSubmit={sendArticle} className="space-y-3">
						<div>
							<label htmlFor="article-title" className="field-label">
								Заголовок
							</label>
							<input
								id="article-title"
								value={articleTitle}
								onChange={(e) => setArticleTitle(e.target.value)}
								placeholder="Как мы записали дебютный EP в гараже"
								className="field"
							/>
						</div>
						<div>
							<label htmlFor="article-text" className="field-label">
								Текст или тезисы
							</label>
							<textarea
								id="article-text"
								rows={4}
								value={articleText}
								onChange={(e) => setArticleText(e.target.value)}
								placeholder="Пара абзацев о материале…"
								className="field resize-y"
							/>
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<button
								type="submit"
								className="btn btn-lime h-10 px-5 text-[13px]"
								disabled={
									articleTitle.trim().length < 3 ||
									articleText.trim().length < 10
								}
							>
								Предложить статью · 1 000 руб.
							</button>
							{articleSent && (
								<span className="text-[12px] text-[var(--lime)]">
									Принято! Редакция проверит материал и напишет об оплате (демо).
								</span>
							)}
						</div>
					</form>
					)}
				</div>
			</section>
		</div>
	);
}
