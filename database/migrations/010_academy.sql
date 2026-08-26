-- 010_academy.sql
CREATE TABLE IF NOT EXISTS academy.discipline (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id) ON DELETE CASCADE,
    code text NOT NULL,
    academy_code text NOT NULL,
    UNIQUE (ruleset_id, code)
);

CREATE TABLE IF NOT EXISTS academy.enrollment (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id) ON DELETE CASCADE,
    discipline_code text NOT NULL,
    rank_code text NOT NULL DEFAULT 'NOVICE',
    arcane_count integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (character_id, discipline_code)
);

CREATE TABLE IF NOT EXISTS academy.course_hour (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    enrollment_id uuid NOT NULL REFERENCES academy.enrollment(id) ON DELETE CASCADE,
    hours numeric NOT NULL DEFAULT 0,
    validated_by uuid REFERENCES iam.account(id),
    validated_at timestamptz,
    note text
);

CREATE TABLE IF NOT EXISTS academy.grant (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id) ON DELETE CASCADE,
    grant_code text NOT NULL,
    source_discipline text,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz
);

INSERT INTO academy.discipline (ruleset_id, code, academy_code)
SELECT r.id, v.code, v.academy
FROM rules.ruleset r
CROSS JOIN (VALUES
  ('DISC_CAC', 'COMBAT'),
  ('DISC_DISTANCE', 'COMBAT'),
  ('DISC_COMMANDEMENT', 'COMBAT'),
  ('DISC_VIVANT', 'SCIENCES'),
  ('DISC_ARPENTEURS', 'AVENTURE')
) AS v(code, academy)
WHERE r.code = 'KANDORYA_MVP'
ON CONFLICT (ruleset_id, code) DO NOTHING;
