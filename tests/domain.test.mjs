import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateLike,
  chartScore,
  probationVerdict,
  canSubmitTrack,
  pickSlot,
  MIN_LISTEN_SECONDS,
} from '../lib/domain.mjs';

test('лайк требует авторизации', () => {
  assert.equal(validateLike({ userId: null, listenedSec: 40, hasCurrentPlayEvent: true }).code, 'auth_required');
});

test('лайк требует активного трека', () => {
  assert.equal(validateLike({ userId: 'u1', listenedSec: 40, hasCurrentPlayEvent: false }).code, 'no_active_track');
});

test('лайк отклоняется раньше 30 секунд', () => {
  const r = validateLike({ userId: 'u1', listenedSec: MIN_LISTEN_SECONDS - 1, hasCurrentPlayEvent: true });
  assert.equal(r.ok, false);
  assert.equal(r.code, 'too_early');
});

test('лайк проходит на 30 секунде', () => {
  assert.equal(validateLike({ userId: 'u1', listenedSec: MIN_LISTEN_SECONDS, hasCurrentPlayEvent: true }).ok, true);
});

test('повторный лайк не создаёт запись', () => {
  assert.equal(validateLike({ userId: 'u1', listenedSec: 40, hasCurrentPlayEvent: true, alreadyLiked: true }).code, 'already_liked');
});

test('балл чарта нормализуется по прослушиваниям', () => {
  const a = chartScore({ likes: 100, uniquePlays: 1000, skips: 0 });
  const b = chartScore({ likes: 200, uniquePlays: 2000, skips: 0 });
  assert.equal(a, b);
});

test('пропуски снижают балл, но не уводят в минус', () => {
  const clean = chartScore({ likes: 100, uniquePlays: 1000, skips: 0 });
  const skipped = chartScore({ likes: 100, uniquePlays: 1000, skips: 1000 });
  assert.ok(skipped < clean);
  assert.ok(chartScore({ likes: 0, uniquePlays: 100, skips: 100 }) >= 0);
  assert.equal(chartScore({ likes: 0, uniquePlays: 0 }), 0);
});

test('проба: мало прослушиваний — архив', () => {
  assert.equal(probationVerdict({ likes: 10, uniquePlays: 20 }).reason, 'not_enough_plays');
});

test('проба: низкий лайк-рейт — архив', () => {
  assert.equal(probationVerdict({ likes: 3, uniquePlays: 100 }).reason, 'low_like_rate');
});

test('проба: порог пройден — ротация', () => {
  assert.equal(probationVerdict({ likes: 8, uniquePlays: 100 }).status, 'rotation');
});

test('заявка без акцепта оферты невозможна', () => {
  const r = canSubmitTrack({ offerAccepted: false, hasFile: true, title: 'Тест', durationSec: 180 });
  assert.equal(r.code, 'offer_required');
});

test('заявка с акцептом проходит валидацию', () => {
  assert.equal(canSubmitTrack({ offerAccepted: true, hasFile: true, title: 'Тест', durationSec: 180 }).ok, true);
});

test('слишком короткий и слишком длинный трек отклоняются', () => {
  assert.equal(canSubmitTrack({ offerAccepted: true, hasFile: true, title: 'Тест', durationSec: 10 }).code, 'too_short');
  assert.equal(canSubmitTrack({ offerAccepted: true, hasFile: true, title: 'Тест', durationSec: 901 }).code, 'too_long');
});

test('слот эфира определяется по времени', () => {
  const schedule = [
    { id: 'a', start: 600, end: 720 },
    { id: 'b', start: 720, end: 900 },
  ];
  assert.equal(pickSlot(schedule, 660).slot.id, 'a');
  assert.equal(pickSlot(schedule, 800).slot.id, 'b');
  assert.equal(pickSlot(schedule, 100).live, false);
  assert.equal(pickSlot(schedule, 100).next.id, 'a');
});
