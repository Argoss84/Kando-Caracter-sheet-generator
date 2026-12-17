-- One verified Private Larp identity per account, independent of email.
CREATE UNIQUE INDEX IF NOT EXISTS uq_account_private_larp
    ON iam.account (external_subject)
    WHERE external_subject LIKE 'private-larp:%';

-- Only hashes of browser secrets are persisted. A NULL account denotes login.
CREATE TABLE IF NOT EXISTS iam.private_larp_flow (
    digest text PRIMARY KEY,
    account_id uuid REFERENCES iam.account(id) ON DELETE CASCADE,
    verified_subject text,
    expires_at timestamptz NOT NULL DEFAULT now() + interval '10 minutes',
    CHECK (verified_subject IS NULL OR account_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS private_larp_expiry ON iam.private_larp_flow(expires_at);
