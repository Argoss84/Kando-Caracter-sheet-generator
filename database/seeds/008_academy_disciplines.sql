-- Migration 010 runs before the initial ruleset exists.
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
