/**
 * Домейн-логика MVP без зависимостей от БД и фреймворка.
 * Используется и сервером, и тестами (node --test).
 */

export const MIN_LISTEN_SECONDS = 30;
export const PROBATION_DAYS = 5;
export const PROBATION_MIN_RATE = 0.06; // 6% уникальных лайков
export const PROBATION_MIN_PLAYS = 40;

/**
 * Лайк засчитывается только авторизованному слушателю,
 * за текущий play-event и после 30 секунд прослушивания.
 */
export function validateLike({ userId, listenedSec, hasCurrentPlayEvent, alreadyLiked }) {
  if (!userId) return { ok: false, code: 'auth_required', message: 'Нужен вход через VK ID' };
  if (!hasCurrentPlayEvent) return { ok: false, code: 'no_active_track', message: 'Трек уже не в эфире' };
  if (!Number.isFinite(listenedSec) || listenedSec < MIN_LISTEN_SECONDS) {
    return { ok: false, code: 'too_early', message: `Лайк доступен после ${MIN_LISTEN_SECONDS} секунд прослушивания` };
  }
  if (alreadyLiked) return { ok: false, code: 'already_liked', message: 'Ты уже лайкнул этот трек' };
  return { ok: true, code: 'ok', message: '' };
}

/** Нормализованный балл чарта: лайки на уникальное прослушивание минус штраф за пропуски. */
export function chartScore({ likes, uniquePlays, skips = 0 }) {
  if (!Number.isFinite(uniquePlays) || uniquePlays <= 0) return 0;
  const likeRate = Math.max(0, likes) / uniquePlays;
  const skipPenalty = Math.min(0.25, Math.max(0, skips) / uniquePlays * 0.5);
  return Math.round(Math.max(0, likeRate - skipPenalty) * 1000) / 10;
}

/**
 * Итог пробы: трек переходит в ротацию только если набрал минимум
 * уникальных прослушиваний и нормализованный лайк-рейт выше порога.
 */
export function probationVerdict({ likes, uniquePlays, minRate = PROBATION_MIN_RATE, minPlays = PROBATION_MIN_PLAYS }) {
  if (uniquePlays < minPlays) return { status: 'archive', reason: 'not_enough_plays' };
  const rate = uniquePlays > 0 ? likes / uniquePlays : 0;
  if (rate < minRate) return { status: 'archive', reason: 'low_like_rate' };
  return { status: 'rotation', reason: 'passed' };
}

/** Можно ли трек вообще отправить в модерацию: акцепт оферты обязателен. */
export function canSubmitTrack({ offerAccepted, hasFile, title, durationSec }) {
  if (!offerAccepted) return { ok: false, code: 'offer_required', message: 'Примите оферту перед отправкой' };
  if (!hasFile) return { ok: false, code: 'file_required', message: 'Нужен аудиофайл' };
  if (!title || !title.trim()) return { ok: false, code: 'title_required', message: 'Укажите название' };
  if (!Number.isFinite(durationSec) || durationSec < 15) return { ok: false, code: 'too_short', message: 'Трек слишком короткий' };
  if (durationSec > 15 * 60) return { ok: false, code: 'too_long', message: 'Трек длиннее 15 минут' };
  return { ok: true, code: 'ok', message: '' };
}

/**
 * Выбирает слот эфира по минутам суток. Если эфир не идёт,
 * возвращает следующий слот и `live: false`.
 */
export function pickSlot(schedule, minutesOfDay) {
  if (!Array.isArray(schedule) || schedule.length === 0) return { live: false, slot: null, next: null };
  const inSlot = schedule.find((s) => minutesOfDay >= s.start && minutesOfDay < s.end);
  if (inSlot) return { live: true, slot: inSlot, next: null };
  const sorted = [...schedule].sort((a, b) => a.start - b.start);
  const next = sorted.find((s) => s.start > minutesOfDay) ?? sorted[0];
  return { live: false, slot: sorted[sorted.length - 1], next };
}
