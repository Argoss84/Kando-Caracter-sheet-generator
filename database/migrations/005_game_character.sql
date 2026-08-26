-- 005_game_character.sql
CREATE TABLE IF NOT EXISTS game.character (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL REFERENCES iam.account(id),
    name text NOT NULL,
    status text NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN ('DRAFT', 'SUBMITTED', 'ACTIVE', 'WITHDRAWN', 'DEAD')),
    ruleset_id uuid REFERENCES rules.ruleset(id),
    rules_snapshot jsonb,
    rejection_reason text,
    computed_stats jsonb NOT NULL DEFAULT '{}'::jsonb,
    row_version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS game.character_selection (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id) ON DELETE CASCADE,
    entry_type text NOT NULL,
    entry_code text NOT NULL,
    cost_paid_pe numeric NOT NULL DEFAULT 0,
    UNIQUE (character_id, entry_type, entry_code)
);

CREATE TABLE IF NOT EXISTS game.pe_journal_entry (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL REFERENCES iam.account(id),
    character_id uuid REFERENCES game.character(id),
    delta_pe numeric NOT NULL,
    reason_code text NOT NULL,
    ruleset_id uuid REFERENCES rules.ruleset(id),
    created_by uuid REFERENCES iam.account(id),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit.event (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id uuid,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid,
    before jsonb,
    after jsonb,
    at timestamptz NOT NULL DEFAULT now()
);
