-- PostgreSQL 15+
-- Таблицы авторизации MVP G-Nice.
-- Приложение создаёт их автоматически при первом обращении (lib/auth/store.ts),
-- но этот файл можно применить вручную: psql "$DATABASE_URL" -f db/auth.sql

CREATE TABLE IF NOT EXISTS auth_users (
  id uuid PRIMARY KEY,
  email text UNIQUE NOT NULL,
  display_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('listener', 'artist', 'admin')),
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS auth_submissions (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  email text NOT NULL,
  artist text NOT NULL,
  title text NOT NULL,
  genre text NOT NULL,
  duration_sec integer NOT NULL,
  link text NOT NULL,
  status text NOT NULL DEFAULT 'review',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS auth_submissions_user_idx ON auth_submissions (user_id);
CREATE INDEX IF NOT EXISTS auth_submissions_created_idx ON auth_submissions (created_at);
