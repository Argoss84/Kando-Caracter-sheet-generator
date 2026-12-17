-- Historical hours already generated grants. Do not spend them a second time.
ALTER TABLE academy.discipline ADD COLUMN IF NOT EXISTS label text,
  ADD COLUMN IF NOT EXISTS source_page integer,
  ADD COLUMN IF NOT EXISTS curriculum jsonb NOT NULL DEFAULT '[]';
ALTER TABLE academy.enrollment ADD COLUMN IF NOT EXISTS path text NOT NULL DEFAULT 'STANDARD',
  ADD COLUMN IF NOT EXISTS pending_hours integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pending_choice text,
  ADD COLUMN IF NOT EXISTS awaiting_review boolean NOT NULL DEFAULT false;
ALTER TABLE academy.course_hour ADD COLUMN IF NOT EXISTS game_day date,
  ADD COLUMN IF NOT EXISTS slot text,
  ADD COLUMN IF NOT EXISTS activity text,
  ADD COLUMN IF NOT EXISTS arcane_number integer;
ALTER TABLE academy.grant ADD COLUMN IF NOT EXISTS award jsonb;
UPDATE academy.enrollment SET rank_code = CASE
  WHEN arcane_count >= 5 THEN 'GRAND_MASTER' WHEN arcane_count = 4 THEN 'MASTER'
  WHEN arcane_count = 3 THEN 'DISCIPLE' WHEN arcane_count > 0 THEN 'NOVICE'
  ELSE 'ENROLLED' END WHERE arcane_count BETWEEN 0 AND 3;
CREATE INDEX IF NOT EXISTS course_hour_day ON academy.course_hour(enrollment_id,game_day);
CREATE INDEX IF NOT EXISTS active_academic_grants ON academy.grant(character_id) WHERE active;
