-- Demo passwords are bcrypt hashes for: password123
-- Generated offline for MVP seed; rotate in production.
INSERT INTO iam.account (id, email, display_name, password_hash, status, preferred_locale, pe_balance)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'player@example.com', 'Demo Player',
   '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ACTIVE', 'fr', 20),
  ('22222222-2222-2222-2222-222222222222', 'orga@example.com', 'Demo Orga',
   '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ACTIVE', 'fr', 0),
  ('33333333-3333-3333-3333-333333333333', 'rules@example.com', 'Demo Rules',
   '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ACTIVE', 'fr', 0)
ON CONFLICT DO NOTHING;

-- email unique index is on lower(email); use explicit conflict free insert via not exists
INSERT INTO iam.account_role (account_id, role_code, scope_type)
SELECT '11111111-1111-1111-1111-111111111111', 'PLAYER', 'GLOBAL'
WHERE NOT EXISTS (
  SELECT 1 FROM iam.account_role WHERE account_id = '11111111-1111-1111-1111-111111111111' AND role_code = 'PLAYER'
);
INSERT INTO iam.account_role (account_id, role_code, scope_type)
SELECT '22222222-2222-2222-2222-222222222222', 'ORGANIZER', 'GLOBAL'
WHERE NOT EXISTS (
  SELECT 1 FROM iam.account_role WHERE account_id = '22222222-2222-2222-2222-222222222222' AND role_code = 'ORGANIZER'
);
INSERT INTO iam.account_role (account_id, role_code, scope_type)
SELECT '33333333-3333-3333-3333-333333333333', 'RULE_ADMIN', 'GLOBAL'
WHERE NOT EXISTS (
  SELECT 1 FROM iam.account_role WHERE account_id = '33333333-3333-3333-3333-333333333333' AND role_code = 'RULE_ADMIN'
);
