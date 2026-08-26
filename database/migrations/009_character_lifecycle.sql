-- 009_character_lifecycle.sql — ensure snapshot/rejection columns exist (already in 005)
ALTER TABLE game.character
  ADD COLUMN IF NOT EXISTS submitted_at timestamptz,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES iam.account(id);
