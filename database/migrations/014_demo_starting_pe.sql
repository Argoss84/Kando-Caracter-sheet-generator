-- Jeu 2026, §2. Use the normal player budget for the original demo accounts.
-- Do not reset adjusted balances or accounts with any PE history.
UPDATE iam.account AS a
SET pe_balance = DEFAULT, updated_at = now()
FROM (VALUES
  ('11111111-1111-1111-1111-111111111111'::uuid, 'player@example.com', 20),
  ('22222222-2222-2222-2222-222222222222'::uuid, 'orga@example.com', 0),
  ('33333333-3333-3333-3333-333333333333'::uuid, 'rules@example.com', 0)
) AS demo(id, email, old_balance)
WHERE a.id = demo.id
  AND a.email = demo.email
  AND a.pe_balance = demo.old_balance
  AND NOT EXISTS (
    SELECT 1 FROM game.pe_journal_entry j WHERE j.account_id = a.id
  );
