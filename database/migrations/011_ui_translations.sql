-- 011_ui_translations.sql (table may already exist from 004)
CREATE TABLE IF NOT EXISTS i18n.ui_translation (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    locale text NOT NULL REFERENCES i18n.locale(code),
    message_key text NOT NULL,
    text text NOT NULL,
    UNIQUE (locale, message_key)
);

CREATE INDEX IF NOT EXISTS idx_ui_translation_locale ON i18n.ui_translation (locale);
