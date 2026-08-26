-- 003_rules_base.sql
CREATE TABLE IF NOT EXISTS rules.ruleset (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE,
    name text NOT NULL,
    version_label text NOT NULL,
    effective_from date,
    effective_until date,
    status text NOT NULL
        CHECK (status IN ('DRAFT', 'ACTIVE', 'ARCHIVED')),
    source_document text,
    created_at timestamptz NOT NULL DEFAULT now(),
    published_at timestamptz
);

CREATE TABLE IF NOT EXISTS rules.rule_entry (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id) ON DELETE CASCADE,
    entry_type text NOT NULL,
    code text NOT NULL,
    category text,
    base_cost_pe numeric NOT NULL DEFAULT 0,
    opens_categories text[] NOT NULL DEFAULT '{}',
    params jsonb NOT NULL DEFAULT '{}'::jsonb,
    is_active boolean NOT NULL DEFAULT true,
    UNIQUE (ruleset_id, entry_type, code)
);
