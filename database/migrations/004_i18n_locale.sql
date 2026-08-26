-- 004_i18n_locale.sql
CREATE TABLE IF NOT EXISTS i18n.locale (
    code text PRIMARY KEY,
    label text NOT NULL,
    enabled boolean NOT NULL DEFAULT true,
    is_default boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS i18n.catalog_translation (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    locale text NOT NULL REFERENCES i18n.locale(code),
    rule_entry_id uuid NOT NULL REFERENCES rules.rule_entry(id) ON DELETE CASCADE,
    label text NOT NULL,
    description text,
    UNIQUE (locale, rule_entry_id)
);

CREATE TABLE IF NOT EXISTS i18n.ui_translation (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    locale text NOT NULL REFERENCES i18n.locale(code),
    message_key text NOT NULL,
    text text NOT NULL,
    UNIQUE (locale, message_key)
);
