-- 012_feature_requirements.sql — acquisition / use / override model (FR-004a–c)
ALTER TABLE rules.rule_prerequisite
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'HAS_FEATURE',
  ADD COLUMN IF NOT EXISTS group_code text,
  ADD COLUMN IF NOT EXISTS explicit_in_rules boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS required_codes text[] NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS rules.rule_use_requirement (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_entry_id uuid NOT NULL REFERENCES rules.rule_entry(id) ON DELETE CASCADE,
    requirement_type text NOT NULL,
    parameters jsonb NOT NULL DEFAULT '{}'::jsonb,
    source_variant text NOT NULL DEFAULT 'BASE'
);

CREATE TABLE IF NOT EXISTS rules.rule_requirement_override (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    source_entry_id uuid NOT NULL REFERENCES rules.rule_entry(id) ON DELETE CASCADE,
    target_entry_id uuid NOT NULL REFERENCES rules.rule_entry(id) ON DELETE CASCADE,
    bypass_archetype boolean NOT NULL DEFAULT false,
    bypass_components boolean NOT NULL DEFAULT false,
    bypass_action boolean NOT NULL DEFAULT false,
    bypass_incantation boolean NOT NULL DEFAULT false,
    replacement_requirements jsonb,
    counts_as_magic boolean,
    notes text
);

CREATE INDEX IF NOT EXISTS idx_rule_prereq_entry ON rules.rule_prerequisite (rule_entry_id);
CREATE INDEX IF NOT EXISTS idx_rule_use_req_entry ON rules.rule_use_requirement (rule_entry_id);
CREATE INDEX IF NOT EXISTS idx_rule_override_source ON rules.rule_requirement_override (source_entry_id);
