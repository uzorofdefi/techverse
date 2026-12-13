CREATE TABLE api_rate_limits (
    endpoint TEXT NOT NULL,
    identifier TEXT NOT NULL,
    window_start TIMESTAMPTZ NOT NULL,
    request_count INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (endpoint, identifier, window_start),
    CHECK (request_count > 0)
);

CREATE INDEX idx_api_rate_limits_window
ON api_rate_limits (window_start);