-- Incremental attendances, including those recorded at the PE cap.
-- Leave earlier grants and account balances untouched.
ALTER TABLE game.pe_journal_entry
  ADD COLUMN IF NOT EXISTS fair_counts jsonb
  CHECK (fair_counts IS NULL OR
         (reason_code = 'FAIR_PARTICIPATION' AND jsonb_typeof(fair_counts) = 'object'));
