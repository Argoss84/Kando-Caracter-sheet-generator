-- 006_rules_relations.sql — prerequisites, incompatibilities, effects, caps
CREATE TABLE IF NOT EXISTS rules.rule_prerequisite (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_entry_id uuid NOT NULL REFERENCES rules.rule_entry(id) ON DELETE CASCADE,
    requires_entry_code text NOT NULL,
    requires_entry_type text,
    min_count integer NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS rules.rule_incompatibility (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_entry_id uuid NOT NULL REFERENCES rules.rule_entry(id) ON DELETE CASCADE,
    incompatible_entry_code text NOT NULL
);

CREATE TABLE IF NOT EXISTS rules.rule_effect (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_entry_id uuid NOT NULL REFERENCES rules.rule_entry(id) ON DELETE CASCADE,
    effect_type text NOT NULL,
    params jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS rules.rule_cap (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id) ON DELETE CASCADE,
    cap_code text NOT NULL,
    max_value numeric NOT NULL,
    UNIQUE (ruleset_id, cap_code)
);

INSERT INTO rules.rule_cap (ruleset_id, cap_code, max_value)
SELECT id, v.cap_code, v.max_value
FROM rules.ruleset r
CROSS JOIN (VALUES
  ('PE_ACCOUNT_MAX', 50),
  ('PV_MAX', 5),
  ('PA_MAX', 5),
  ('PA_MAGIC_MAX', 1)
) AS v(cap_code, max_value)
WHERE r.code = 'KANDORYA_MVP'
ON CONFLICT (ruleset_id, cap_code) DO NOTHING;
