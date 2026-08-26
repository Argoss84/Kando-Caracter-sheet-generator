-- 007_catalog_i18n.sql — ensure catalog translation indexes (table created in 004)
CREATE INDEX IF NOT EXISTS idx_catalog_translation_locale
  ON i18n.catalog_translation (locale);

CREATE INDEX IF NOT EXISTS idx_catalog_translation_entry
  ON i18n.catalog_translation (rule_entry_id);
