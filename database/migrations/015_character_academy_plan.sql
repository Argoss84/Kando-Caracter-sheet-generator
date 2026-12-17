-- Starting history is a proposal, separate from approved enrollments and their grants.
ALTER TABLE game.character
  ADD COLUMN IF NOT EXISTS academy_plan jsonb NOT NULL DEFAULT '[]'::jsonb
  CHECK (jsonb_typeof(academy_plan) = 'array');
