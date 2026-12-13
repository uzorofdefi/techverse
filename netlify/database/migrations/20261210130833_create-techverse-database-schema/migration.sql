CREATE TABLE developer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    github_id BIGINT UNIQUE NOT NULL,
    github_username TEXT NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE developer_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_id UUID NOT NULL
        REFERENCES developer_profiles(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    total_commits INTEGER DEFAULT 0,
    total_repositories INTEGER DEFAULT 0,
    total_pull_requests INTEGER DEFAULT 0,
    total_issues INTEGER DEFAULT 0,
    total_stars INTEGER DEFAULT 0,
    top_language TEXT,
    activity_data JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (developer_id, year)
);

CREATE TABLE developer_stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_id UUID NOT NULL
        REFERENCES developer_profiles(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    title TEXT,
    developer_personality TEXT,
    story_data JSONB NOT NULL DEFAULT '{}',
    share_id UUID UNIQUE DEFAULT gen_random_uuid(),
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_developer_stories_developer
ON developer_stories(developer_id, year);