# Схема данных (PostgreSQL, MVP)

Визуальная схема: `Схемы/02-db-schema.excalidraw`.

## 1. Принципы

- Все таблицы — с `created_at`/`updated_at`, `id` — UUID или bigint (решаем на скаффолде).
- Статусы — enum-строки с явным списком значений в коде и БД.
- Лайки и избранное — уникальные пары, дубли невозможны.
- Файлы не удаляются физически при архивации трека: `archive` + `revoked_at` в лицензии.
- Акцепт оферты хранится отдельно от профиля артиста и не редактируется.

## 2. Таблицы

### Идентичность и каталог

**users** — `id`, `vk_id UNIQUE`, `role` (`listener|artist|admin`), `display_name`, `avatar_url`, `created_at`.

**artist_profiles** — `id`, `user_id FK`, `artist_name`, `bio`, `verified_at`, `offer_accepted_at`.

**tracks** — `id`, `artist_id FK`, `title`, `genre`, `duration_sec`, `status` (`draft|review|probation|rotation|archive|rejected`), `cover_url`, `created_at`.

**track_files** — `id`, `track_id FK`, `s3_key`, `format`, `bitrate`, `analysis_report_id`, `uploaded_at`.

**offer_acceptances** — `id`, `user_id FK`, `offer_version`, `accepted_at`, `ip`, `document_hash`. Запись создаётся до перевода трека в модерацию; изменение оферты = новая версия.

### Слушатели и лайки

**favorites** — `id`, `user_id FK`, `track_id FK`, `created_at`, `UNIQUE (user_id, track_id)`.

**track_licenses** — `id`, `track_id FK`, `artist_id FK`, `scope` (`broadcast|on_demand`), `territory`, `term`, `revoked_at`. Безвозмездная неисключительная лицензия.

**likes** — `id`, `track_id FK`, `user_id FK`, `play_event_id FK`, `created_at`, `UNIQUE (user_id, track_id)`.

**play_events** — `id`, `track_id FK`, `listener_id FK`, `started_at`, `listened_sec`, `source` (`live|favorites`). Основа для лайков и статистики.

**moderation_tasks** — `id`, `entity_type` (`track|article`), `entity_id`, `status` (`queued|approved|rejected`), `reviewer_id`, `decision`.

### Ротация и заказы

**rotations** — `id`, `track_id FK`, `slot_start`, `slot_end`, `weight`, `state` (`planned|aired|skipped`).

**chart_snapshots** — `id`, `track_id FK`, `period` (`day|week`), `likes`, `plays`, `skips`, `score`, `rank`.

**service_orders** — `id`, `artist_id FK`, `service_type` (`mastering|production|promo`), `status` (`new|brief|work|review|done`), `price`, `currency`, `brief_json`.

**leads** — `id`, `artist_id FK`, `channel` (`vk|yandex|tiktok`), `package`, `budget`, `status`, `utm`.

**articles** — `id`, `author_id FK`, `title`, `slug`, `status` (`draft|review|published`), `published_at`.

### Коммерция и модерация

**content_reports** — `id`, `entity_type`, `entity_id`, `reason` (`copyright|abuse|other`), `status`, `resolution`.

**ad_requests** — `id`, `advertiser_id FK`, `format`, `budget`, `period`, `status` (`new|approved|rejected`).

**payments** — `id`, `order_id FK`, `provider` (`yookassa`), `amount`, `currency`, `status`, `paid_at`.

**ad_inventory** — `id`, `slot_type` (`audio|banner|post`), `date`, `status`, `order_id FK`.

**article_submissions** — `id`, `artist_id FK`, `title`, `body_s3_key`, `status` (`queued|approved|rejected`).

### Платформа

**notifications** — `id`, `user_id FK`, `type`, `payload_json`, `read_at`.

**audit_log** — `id`, `actor_id FK`, `action`, `entity`, `meta_json`, `created_at`.

**analytics_events** — `id`, `user_id`, `event`, `track_id`, `meta_json`, `ts`.

**jobs** — `id`, `type` (`analysis|transcode|publish`), `payload_json`, `status`, `attempts`.

**settings** — `key`, `value_json`, `updated_at`.

## 3. Индексы и ограничения

- `users(vk_id)` — unique.
- `likes(user_id, track_id)` — unique; `likes(track_id, created_at)` — для чарта.
- `favorites(user_id, track_id)` — unique.
- `play_events(track_id, started_at)` — для статистики.
- `rotations(slot_start, slot_end)` — для планировщика.
- `tracks(status, created_at)` — очереди модерации.
- `offer_acceptances(user_id, offer_version)` — история акцептов.
- Все FK — `ON DELETE` по политике: пользовательские сущности `RESTRICT`, служебные `CASCADE` (решается при миграции).

## 4. Жизненный цикл трека

```
draft → review → probation (5–7 дней) → rotation → archive
                    ↘ rejected
```

- `probation` даёт гарантированные показы.
- Переход в `archive` — не физическое удаление; лицензия получает `revoked_at`, файл остаётся для истории.
- Повторная подача после правок создаёт новый `review`, старый трек остаётся в архиве.

## 5. Аналитика

- События: `listen_start`, `listen_progress`, `like`, `skip`, `favorite_add`, `track_submit`, `order_start`.
- Снапшоты чарта — раз в сутки и раз в неделю, чтобы не считать тяжёлые агрегаты на каждый запрос.

## 6. Что не храним

- Пароли — только VK ID.
- Полные тексты статей в БД — тело в S3, метаданные в `articles`.
- Аудио в БД — только ключи S3.
- Секреты и токены — только env/secret manager.
