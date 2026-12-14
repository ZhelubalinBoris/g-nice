-- PostgreSQL 15+
-- Схема MVP онлайн-радио. Применяется через psql $DATABASE_URL -f db/schema.sql

CREATE TYPE user_role AS ENUM ('listener', 'artist', 'editor', 'moderator', 'admin', 'advertiser');
CREATE TYPE track_status AS ENUM ('draft', 'review', 'probation', 'rotation', 'archive', 'rejected');
CREATE TYPE moderation_status AS ENUM ('queued', 'approved', 'rejected');
CREATE TYPE rotation_state AS ENUM ('planned', 'aired', 'skipped');
CREATE TYPE license_scope AS ENUM ('broadcast', 'on_demand');
CREATE TYPE service_type AS ENUM ('mastering', 'production', 'promo');
CREATE TYPE order_status AS ENUM ('new', 'brief', 'work', 'review', 'done', 'cancelled');
CREATE TYPE article_status AS ENUM ('draft', 'review', 'published');
CREATE TYPE report_reason AS ENUM ('copyright', 'abuse', 'other');
CREATE TYPE report_status AS ENUM ('open', 'resolved', 'rejected');

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vk_id text UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'listener',
  display_name text NOT NULL,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE artist_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  artist_name text NOT NULL,
  bio text,
  verified_at timestamptz,
  offer_accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE offer_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  offer_version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  ip text,
  document_hash text NOT NULL,
  UNIQUE (user_id, offer_version)
);

CREATE TABLE tracks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES artist_profiles(id) ON DELETE RESTRICT,
  title text NOT NULL,
  genre text,
  duration_sec integer NOT NULL CHECK (duration_sec > 0),
  status track_status NOT NULL DEFAULT 'draft',
  cover_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE track_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id uuid NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT,
  s3_key text NOT NULL,
  format text NOT NULL,
  bitrate integer,
  analysis_report_id uuid,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE track_licenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id uuid NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT,
  artist_id uuid NOT NULL REFERENCES artist_profiles(id) ON DELETE RESTRICT,
  scope license_scope NOT NULL DEFAULT 'broadcast',
  territory text NOT NULL DEFAULT 'world',
  term text NOT NULL DEFAULT 'platform',
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE moderation_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('track', 'article')),
  entity_id uuid NOT NULL,
  status moderation_status NOT NULL DEFAULT 'queued',
  reviewer_id uuid REFERENCES users(id),
  decision text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id uuid NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT,
  slot_start timestamptz NOT NULL,
  slot_end timestamptz NOT NULL,
  weight integer NOT NULL DEFAULT 1,
  state rotation_state NOT NULL DEFAULT 'planned'
);

CREATE TABLE play_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id uuid NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT,
  listener_id uuid REFERENCES users(id),
  started_at timestamptz NOT NULL DEFAULT now(),
  listened_sec integer NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'live' CHECK (source IN ('live', 'favorites'))
);

CREATE TABLE likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id uuid NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  play_event_id uuid REFERENCES play_events(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, track_id)
);

CREATE TABLE favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  track_id uuid NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, track_id)
);

CREATE TABLE chart_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id uuid NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT,
  period text NOT NULL CHECK (period IN ('day', 'week')),
  likes integer NOT NULL DEFAULT 0,
  plays integer NOT NULL DEFAULT 0,
  skips integer NOT NULL DEFAULT 0,
  score numeric(8, 3) NOT NULL DEFAULT 0,
  rank integer,
  captured_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE service_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES artist_profiles(id) ON DELETE RESTRICT,
  service_type service_type NOT NULL,
  status order_status NOT NULL DEFAULT 'new',
  price numeric(10, 2),
  currency text NOT NULL DEFAULT 'RUB',
  brief_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid REFERENCES artist_profiles(id),
  channel text NOT NULL CHECK (channel IN ('vk', 'yandex', 'tiktok')),
  package text,
  budget numeric(10, 2),
  status text NOT NULL DEFAULT 'new',
  utm text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES users(id),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text,
  body_s3_key text,
  status article_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE article_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES artist_profiles(id) ON DELETE RESTRICT,
  title text NOT NULL,
  body_s3_key text NOT NULL,
  status moderation_status NOT NULL DEFAULT 'queued',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE content_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  reason report_reason NOT NULL,
  status report_status NOT NULL DEFAULT 'open',
  resolution text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ad_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  advertiser_id uuid REFERENCES users(id),
  format text NOT NULL,
  budget numeric(10, 2),
  period text,
  status moderation_status NOT NULL DEFAULT 'queued',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ad_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_type text NOT NULL CHECK (slot_type IN ('audio', 'banner', 'post')),
  date date NOT NULL,
  status text NOT NULL DEFAULT 'free',
  order_id uuid REFERENCES ad_requests(id)
);

CREATE TABLE payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES service_orders(id),
  provider text NOT NULL DEFAULT 'yookassa',
  amount numeric(10, 2) NOT NULL,
  currency text NOT NULL DEFAULT 'RUB',
  status text NOT NULL DEFAULT 'pending',
  paid_at timestamptz
);

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL,
  payload_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES users(id),
  action text NOT NULL,
  entity text,
  meta_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE analytics_events (
  id bigserial PRIMARY KEY,
  user_id uuid,
  event text NOT NULL,
  track_id uuid,
  meta_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  ts timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  payload_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'queued',
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE settings (
  key text PRIMARY KEY,
  value_json jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX tracks_status_created_idx ON tracks (status, created_at);
CREATE INDEX play_events_track_started_idx ON play_events (track_id, started_at);
CREATE INDEX likes_track_created_idx ON likes (track_id, created_at);
CREATE INDEX rotations_slot_idx ON rotations (slot_start, slot_end);
CREATE INDEX chart_period_score_idx ON chart_snapshots (period, score DESC);
CREATE INDEX analytics_event_ts_idx ON analytics_events (ts);
CREATE INDEX moderation_status_idx ON moderation_tasks (status, created_at);
