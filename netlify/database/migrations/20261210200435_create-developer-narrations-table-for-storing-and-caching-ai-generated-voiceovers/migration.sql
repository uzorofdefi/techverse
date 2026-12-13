CREATE TABLE developer_narrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL
        REFERENCES developer_stories(id)
        ON DELETE CASCADE,
    scene_id TEXT NOT NULL,
    voice TEXT NOT NULL DEFAULT 'daniel',
    model TEXT NOT NULL,
    narration_text TEXT NOT NULL,
    audio_data BYTEA NOT NULL,
    content_type TEXT NOT NULL DEFAULT 'audio/wav',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (story_id, scene_id, voice, model)
);

CREATE INDEX idx_narrations_story
ON developer_narrations(story_id);-- Write your migration SQL here
--
-- Example:
--   CREATE TABLE IF NOT EXISTS users (
--     id SERIAL PRIMARY KEY,
--     name TEXT NOT NULL,
--     created_at TIMESTAMP DEFAULT NOW()
--   );
