ALTER TABLE developer_stories
ADD COLUMN IF NOT EXISTS github_snapshot JSONB;

ALTER TABLE developer_stories
ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;-- Write your migration SQL here
--
-- Example:
--   CREATE TABLE IF NOT EXISTS users (
--     id SERIAL PRIMARY KEY,
--     name TEXT NOT NULL,
--     created_at TIMESTAMP DEFAULT NOW()
--   );
