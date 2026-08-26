-- 008_pe_journal.sql — PE journal already in 005; add helpful indexes + default grant ledger note
CREATE INDEX IF NOT EXISTS idx_pe_journal_account_created
  ON game.pe_journal_entry (account_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_character_account_status
  ON game.character (account_id, status);
