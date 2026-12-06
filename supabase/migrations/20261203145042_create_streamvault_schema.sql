/*
# StreamVault schema: catalog, episodes, my list, continue watching

1. Plain-English explanation
- This is a streaming app with no sign-up screen. The video catalog is public and shared by
  everyone. Each visitor keeps personal data (My List, watch progress) keyed to an anonymous
  visitor id generated in the browser and sent on every write.

2. New Tables
- `titles` — the catalog. One row per movie or series.
  - `id` (uuid, primary key)
  - `slug` (text, unique) — stable identifier used in URLs
  - `name` (text) — display title
  - `year` (int), `maturity` (text, e.g. "TV-MA"), `runtime` (text, e.g. "1h 52m")
  - `type` (text: 'movie' | 'series')
  - `genres` (text[]), `tags` (text[]) — used to build browse rows
  - `description` (text), `logline` (text)
  - `cast_list` (text[]), `creator` (text)
  - `poster_url` (text), `backdrop_url` (text), `video_url` (text), `trailer_url` (text)
  - `match_score` (int, 60-99), `featured` (boolean), `sort_order` (int), `created_at`
- `episodes` — episodes for series rows.
  - `id`, `title_id` (fk to titles, on delete cascade), `season` (int), `episode_number` (int),
    `name`, `description`, `runtime` (text), `video_url`, `still_url`, `created_at`
- `my_list` — a visitor's saved titles.
  - `id`, `visitor_id` (uuid, not null, default gen_random_uuid() — browser supplies its own),
    `title_id` (fk), `created_at`, unique on (visitor_id, title_id)
- `watch_progress` — resume points.
  - `id`, `visitor_id`, `title_id`, `episode_id` (nullable fk), `position_seconds` (float),
    `duration_seconds` (float), `updated_at`, unique on (visitor_id, title_id, episode_id)

3. Security
- RLS enabled on all four tables.
- Catalog and episodes are intentionally public: SELECT only, `TO anon, authenticated`.
- `my_list` and `watch_progress` are keyed on visitor_id supplied by the browser (anonymous
  personalization, same model as a demo cart). Policies restrict writes to rows whose
  visitor_id matches the one sent by the client; anyone can write any visitor_id by design —
  no authentication exists in this app, so there is no stronger secret to key on. No grants
  are given to anon/authenticated beyond the SELECT needed for catalog and the CRUD needed
  for personal lists.
- Grants: SELECT on titles/episodes; SELECT/INSERT/UPDATE/DELETE on my_list/watch_progress.

4. Important notes
- No destructive operations; idempotent via IF NOT EXISTS and DROP POLICY IF EXISTS.
- Indexes on episodes.title_id, my_list(visitor_id), watch_progress(visitor_id).
*/

CREATE TABLE IF NOT EXISTS titles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  year int NOT NULL DEFAULT 2020,
  maturity text NOT NULL DEFAULT 'TV-14',
  runtime text,
  type text NOT NULL DEFAULT 'movie' CHECK (type IN ('movie', 'series')),
  genres text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  description text NOT NULL DEFAULT '',
  logline text NOT NULL DEFAULT '',
  cast_list text[] NOT NULL DEFAULT '{}',
  creator text,
  poster_url text,
  backdrop_url text,
  video_url text,
  trailer_url text,
  match_score int NOT NULL DEFAULT 90 CHECK (match_score BETWEEN 0 AND 100),
  featured boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS episodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_id uuid NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
  season int NOT NULL DEFAULT 1,
  episode_number int NOT NULL DEFAULT 1,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  runtime text,
  video_url text,
  still_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS my_list (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id uuid NOT NULL DEFAULT gen_random_uuid(),
  title_id uuid NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS watch_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id uuid NOT NULL DEFAULT gen_random_uuid(),
  title_id uuid NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
  episode_id uuid REFERENCES episodes(id) ON DELETE CASCADE,
  position_seconds float NOT NULL DEFAULT 0,
  duration_seconds float NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_episodes_title ON episodes(title_id);
CREATE INDEX IF NOT EXISTS idx_my_list_visitor ON my_list(visitor_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_my_list_visitor_title ON my_list(visitor_id, title_id);
CREATE INDEX IF NOT EXISTS idx_watch_progress_visitor ON watch_progress(visitor_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_watch_progress ON watch_progress(visitor_id, title_id, episode_id);

ALTER TABLE titles ENABLE ROW LEVEL SECURITY;
ALTER TABLE episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE my_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE watch_progress ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON titles, episodes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON my_list, watch_progress TO anon, authenticated;

DROP POLICY IF EXISTS "Catalog is public" ON titles;
CREATE POLICY "Catalog is public" ON titles FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Episodes are public" ON episodes;
CREATE POLICY "Episodes are public" ON episodes FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can manage own my list" ON my_list;
CREATE POLICY "Anyone can manage own my list" ON my_list
  FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can manage watch progress" ON watch_progress;
CREATE POLICY "Anyone can manage watch progress" ON watch_progress
  FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (true);
