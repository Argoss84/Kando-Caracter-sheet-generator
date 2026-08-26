-- 002_iam.sql
CREATE TABLE IF NOT EXISTS iam.account (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL,
    display_name text NOT NULL,
    password_hash text,
    external_subject text,
    status text NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'DELETED')),
    preferred_locale text NOT NULL DEFAULT 'fr',
    pe_balance numeric NOT NULL DEFAULT 10,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_account_email_lower
    ON iam.account (lower(email));

CREATE TABLE IF NOT EXISTS iam.role (
    code text PRIMARY KEY,
    label text NOT NULL
);

CREATE TABLE IF NOT EXISTS iam.account_role (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL REFERENCES iam.account(id),
    role_code text NOT NULL REFERENCES iam.role(code),
    scope_type text NOT NULL DEFAULT 'GLOBAL'
        CHECK (scope_type IN ('GLOBAL', 'ACADEMY', 'DISCIPLINE', 'EVENT')),
    scope_id uuid,
    granted_at timestamptz NOT NULL DEFAULT now(),
    granted_by uuid REFERENCES iam.account(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_account_role_scope
ON iam.account_role (
    account_id,
    role_code,
    scope_type,
    COALESCE(scope_id, '00000000-0000-0000-0000-000000000000'::uuid)
);

INSERT INTO iam.role (code, label) VALUES
  ('PLAYER', 'Player'),
  ('TEACHER', 'Teacher'),
  ('MASTER', 'Master'),
  ('GRAND_MASTER', 'Grand Master'),
  ('RECTOR', 'Rector'),
  ('ORGANIZER', 'Organizer'),
  ('RULE_ADMIN', 'Rule Admin'),
  ('SUPER_ADMIN', 'Super Admin')
ON CONFLICT (code) DO NOTHING;
