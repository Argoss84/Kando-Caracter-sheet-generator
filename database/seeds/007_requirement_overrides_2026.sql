-- 007_requirement_overrides_2026.sql — racial/academic alternatives (distinct from purchasable SPELL)
-- Source: docs/rules/kandorya_2026_prerequis_sorts_talents.md §15–16

INSERT INTO rules.rule_entry (ruleset_id, entry_type, code, category, base_cost_pe, opens_categories, params)
SELECT r.id, v.entry_type, v.code, v.category, 0, '{}'::text[], v.params::jsonb
FROM rules.ruleset r
CROSS JOIN (VALUES
  ('power', 'POWER_ABYSSI_NAUSEE', 'racial', '{"override":{"target":"SPELL_NAUSEE","bypassArchetype":true,"bypassComponents":true,"countsAsMagic":false},"notes":"Abyssi — Malédiction de l''eau 1/jour"}'),
  ('power', 'POWER_NEPHILIM_PEUR', 'racial', '{"override":{"target":"SPELL_PEUR","bypassArchetype":true,"bypassComponents":true},"notes":"Nephilim — Peur 1/jour"}'),
  ('power', 'POWER_OBSIDIEN_ORTHEIS_CHAMP', 'racial', '{"override":{"target":"SPELL_CHAMP_ENERGIE","bypassArchetype":true,"preserveComponents":true},"notes":"Obsidien Ortheis — Champ d''énergie 2/jour"}'),
  ('power', 'POWER_OBSIDIEN_AIRAIN_PROJECTILE', 'racial', '{"override":{"target":"SPELL_PROJECTILE_1","bypassArchetype":true,"preserveComponents":true},"notes":"Obsidien Airain — Projectile Magique"}'),
  ('power', 'POWER_ARCANE_ARPENTEURS_ENTRAVE', 'academic', '{"override":{"target":"SPELL_ENTRAVES","bypassArchetype":true,"bypassSpellRequirements":true,"countsAsMagic":false},"notes":"Arpenteurs Maître — Entrave"}'),
  ('race', 'RACE_ABYSSI', 'generic', '{"grants":["POWER_ABYSSI_NAUSEE"]}'),
  ('race', 'RACE_NEPHILIM', 'generic', '{"grants":["POWER_NEPHILIM_PEUR"]}')
) AS v(entry_type, code, category, params)
WHERE r.code = 'KANDORYA_MVP'
ON CONFLICT (ruleset_id, entry_type, code) DO UPDATE SET params = EXCLUDED.params;

INSERT INTO i18n.catalog_translation (locale, rule_entry_id, label, description)
SELECT 'fr', e.id, l.label, l.description
FROM rules.rule_entry e
JOIN rules.ruleset r ON r.id = e.ruleset_id AND r.code = 'KANDORYA_MVP'
JOIN (VALUES
  ('POWER_ABYSSI_NAUSEE', 'Malédiction de l''eau (Nausée)', 'Pouvoir racial Abyssi — pas un sort achetable'),
  ('POWER_NEPHILIM_PEUR', 'Peur (racial)', 'Pouvoir racial Nephilim — pas un sort achetable'),
  ('POWER_OBSIDIEN_ORTHEIS_CHAMP', 'Champ d''énergie (Ortheis)', 'Override racial — distinct du sort catalogue'),
  ('POWER_OBSIDIEN_AIRAIN_PROJECTILE', 'Projectile Magique (Airain)', 'Override racial — distinct du sort catalogue'),
  ('POWER_ARCANE_ARPENTEURS_ENTRAVE', 'Arcane Entrave', 'Override académique Arpenteurs'),
  ('RACE_ABYSSI', 'Abyssi', 'Race — override Nausée'),
  ('RACE_NEPHILIM', 'Nephilim', 'Race — override Peur')
) AS l(code, label, description) ON l.code = e.code
ON CONFLICT (locale, rule_entry_id) DO UPDATE SET label = EXCLUDED.label, description = EXCLUDED.description;

-- Link overrides to target spells when both exist
INSERT INTO rules.rule_requirement_override (
  source_entry_id, target_entry_id, bypass_archetype, bypass_components, counts_as_magic, notes
)
SELECT src.id, tgt.id,
  COALESCE((src.params->'override'->>'bypassArchetype')::boolean, false),
  COALESCE((src.params->'override'->>'bypassComponents')::boolean, false),
  CASE WHEN src.params->'override' ? 'countsAsMagic'
    THEN (src.params->'override'->>'countsAsMagic')::boolean ELSE NULL END,
  src.params->>'notes'
FROM rules.rule_entry src
JOIN rules.ruleset r ON r.id = src.ruleset_id AND r.code = 'KANDORYA_MVP'
JOIN rules.rule_entry tgt ON tgt.ruleset_id = src.ruleset_id
  AND tgt.code = src.params->'override'->>'target'
WHERE src.entry_type = 'power' AND src.params ? 'override'
  AND NOT EXISTS (
    SELECT 1 FROM rules.rule_requirement_override o
    WHERE o.source_entry_id = src.id AND o.target_entry_id = tgt.id
  );
