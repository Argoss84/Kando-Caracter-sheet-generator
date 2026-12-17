-- Incremented on password changes to invalidate outstanding sessions.
ALTER TABLE iam.account ADD COLUMN IF NOT EXISTS session_version integer NOT NULL DEFAULT 0;
