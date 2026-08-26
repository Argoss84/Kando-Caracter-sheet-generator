-- Complete FR UI strings for launch. EN (and other locales) are optional and
-- added via RULE_ADMIN POST /i18n/locales + /i18n/translations/import (no code release).
INSERT INTO i18n.ui_translation (locale, message_key, text) VALUES
  ('fr', 'app.title', 'Kandorya — Fiches'),
  ('fr', 'sheets.create', 'Créer une fiche'),
  ('fr', 'sheets.list', 'Mes fiches'),
  ('fr', 'sheets.submit', 'Soumettre à l''Orga'),
  ('fr', 'pe.balance', 'Solde PE'),
  ('fr', 'offline.online', 'En ligne'),
  ('fr', 'offline.offline', 'Hors ligne')
ON CONFLICT (locale, message_key) DO UPDATE SET text = EXCLUDED.text;
