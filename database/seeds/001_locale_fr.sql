INSERT INTO i18n.locale (code, label, enabled, is_default)
VALUES ('fr', 'Français', true, true)
ON CONFLICT (code) DO UPDATE SET enabled = true, is_default = true;
