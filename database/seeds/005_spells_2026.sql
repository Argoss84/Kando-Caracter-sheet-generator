-- 005_spells_2026.sql — full purchasable spells §5 + Livre de Sorts
-- Source: docs/rules/kandorya_2026_prerequis_sorts_talents.md
-- Announcement-only effects (Oubli, Sommeil, …) are intentionally NOT seeded as SPELL.

UPDATE rules.rule_entry e
SET params = COALESCE(params, '{}'::jsonb) || '{"grants":["SKILL_LIVRE_DE_SORTS"]}'::jsonb
WHERE e.ruleset_id = (SELECT id FROM rules.ruleset WHERE code = 'KANDORYA_MVP')
  AND e.code = 'ARCH_MAGICIEN';

UPDATE rules.rule_entry e
SET params = COALESCE(params, '{}'::jsonb) || '{"grants":["SKILL_VOL"]}'::jsonb
WHERE e.ruleset_id = (SELECT id FROM rules.ruleset WHERE code = 'KANDORYA_MVP')
  AND e.code = 'ARCH_ROUBLARD';

UPDATE rules.rule_entry e
SET params = COALESCE(params, '{}'::jsonb) || '{"grants":["SKILL_PRIERES"]}'::jsonb
WHERE e.ruleset_id = (SELECT id FROM rules.ruleset WHERE code = 'KANDORYA_MVP')
  AND e.code = 'ARCH_CROYANT';

-- Free grant skills
INSERT INTO rules.rule_entry (ruleset_id, entry_type, code, category, base_cost_pe, opens_categories, params)
SELECT r.id, v.entry_type, v.code, v.category, v.cost, '{}'::text[], v.params::jsonb
FROM rules.ruleset r
CROSS JOIN (VALUES
  ('skill', 'SKILL_LIVRE_DE_SORTS', 'magic', 0, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"]}}'),
  ('skill', 'SKILL_VOL', 'rogue', 0, '{"purchaseRequirements":{"archetypeAny":["ARCH_ROUBLARD"]}}'),
  ('skill', 'SKILL_PRIERES', 'faith', 0, '{"purchaseRequirements":{"archetypeAny":["ARCH_CROYANT"]}}')
) AS v(entry_type, code, category, cost, params)
WHERE r.code = 'KANDORYA_MVP'
ON CONFLICT (ruleset_id, entry_type, code) DO UPDATE
  SET base_cost_pe = EXCLUDED.base_cost_pe, params = EXCLUDED.params, category = EXCLUDED.category;

INSERT INTO i18n.catalog_translation (locale, rule_entry_id, label, description)
SELECT 'fr', e.id, l.label, l.description
FROM rules.rule_entry e
JOIN rules.ruleset r ON r.id = e.ruleset_id AND r.code = 'KANDORYA_MVP'
JOIN (VALUES
  ('SKILL_LIVRE_DE_SORTS', 'Livre de Sorts', 'Accordé gratuitement par Magicien — prérequis d''achat des sorts'),
  ('SKILL_VOL', 'Vol', 'Accordé gratuitement par Roublard'),
  ('SKILL_PRIERES', 'Prières', 'Accordé gratuitement par Croyant')
) AS l(code, label, description) ON l.code = e.code
ON CONFLICT (locale, rule_entry_id) DO UPDATE SET label = EXCLUDED.label, description = EXCLUDED.description;

-- Spells (Magicien + Livre de Sorts; Projectile chains)
INSERT INTO rules.rule_entry (ruleset_id, entry_type, code, category, base_cost_pe, opens_categories, params)
SELECT r.id, 'spell', v.code, 'spell', v.cost, '{}'::text[], v.params::jsonb
FROM rules.ruleset r
CROSS JOIN (VALUES
  ('SPELL_ALARME', 2, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Clochette + ficelle"},{"type":"ACTION","value":"Contact"},{"type":"INCANTATION","value":"Longue"}]}'),
  ('SPELL_ANALYSE_PSYCHE', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Maquillage facial"},{"type":"ACTION","value":"Contact"},{"type":"INCANTATION","value":"Longue"}]}'),
  ('SPELL_ARMURE_MAGIQUE', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Poudre magique"},{"type":"ACTION","value":"Contact"},{"type":"INCANTATION","value":"Moyenne"}]}'),
  ('SPELL_BARRIERE_MAGIQUE', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Deux rubans bleus"},{"type":"ACTION","value":"Posture en croix"},{"type":"INCANTATION","value":"Instantanée"}]}'),
  ('SPELL_CAPTURE_AME', 5, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Cadavre frais + catalyseur"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Longue"}]}'),
  ('SPELL_CHAMP_ENERGIE', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Balle molle + cordelette"},{"type":"ACTION","value":"Rotation aérienne"},{"type":"INCANTATION","value":"Courte"}]}'),
  ('SPELL_DESARMEMENT', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Mains vides"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Courte"}]}'),
  ('SPELL_DETECTION_MAGIQUE', 2, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"ACTION","value":"Canalisation"},{"type":"INCANTATION","value":"Longue"}]}'),
  ('SPELL_DISSIPATION_BARRIERE', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Objet cassable"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Moyenne"}]}'),
  ('SPELL_ENTRAVES', 4, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Poignée d''herbe"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Courte"}]}'),
  ('SPELL_FAIRE_PARLER_MORT', 5, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Objet réceptacle"},{"type":"ACTION","value":"Contact"},{"type":"INCANTATION","value":"Longue"}]}'),
  ('SPELL_FLAMMECHE', 1, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Briquet ou allumette"},{"type":"ACTION","value":"Contact"},{"type":"INCANTATION","value":"Courte"}]}'),
  ('SPELL_LANGUE_MORTE', 2, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Foulard"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Longue"}]}'),
  ('SPELL_LENTEUR', 4, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"ACTION","value":"Visuel + Canalisation"},{"type":"INCANTATION","value":"Courte"}]}'),
  ('SPELL_LOCALISATION', 6, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Carte + pendule"},{"type":"ACTION","value":"Canalisation"},{"type":"INCANTATION","value":"Longue"}]}'),
  ('SPELL_LUMIERE', 1, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Objet lumineux"},{"type":"ACTION","value":"Contact"},{"type":"INCANTATION","value":"Courte"}]}'),
  ('SPELL_NAUSEE', 2, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Liquide"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Moyenne"}]}'),
  ('SPELL_PEUR', 5, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Tête réduite ou poupée"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Moyenne"}]}'),
  ('SPELL_PROJECTILE_1', 2, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Ballon mou coloré"},{"type":"ACTION","value":"Visuel + jet"},{"type":"INCANTATION","value":"Moyenne"}]}'),
  ('SPELL_PROJECTILE_2', 4, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS","SPELL_PROJECTILE_1"]},"useRequirements":[{"type":"COMPONENT","value":"Ballon mou coloré"},{"type":"ACTION","value":"Visuel + jet"},{"type":"INCANTATION","value":"Moyenne"}]}'),
  ('SPELL_PROJECTILE_3', 6, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS","SPELL_PROJECTILE_2"]},"useRequirements":[{"type":"COMPONENT","value":"Ballon mou coloré"},{"type":"ACTION","value":"Visuel + jet"},{"type":"INCANTATION","value":"Moyenne"}]}'),
  ('SPELL_RAFALE_VENT', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Éventail"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Courte"}]}'),
  ('SPELL_SOIN_NECROMANTIQUE', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Os"},{"type":"ACTION","value":"Contact"},{"type":"INCANTATION","value":"Longue"}]}'),
  ('SPELL_SILENCE', 4, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Instantanée"}]}'),
  ('SPELL_SURDITE', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Poudre magique"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Moyenne"}]}'),
  ('SPELL_TRANSFERT_VIE', 6, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Foulard ou ruban"},{"type":"ACTION","value":"Double contact"},{"type":"INCANTATION","value":"Longue"}]}'),
  ('SPELL_VERITE', 6, '{"purchaseRequirements":{"archetypeAny":["ARCH_MAGICIEN"],"featureAll":["SKILL_LIVRE_DE_SORTS"]},"useRequirements":[{"type":"COMPONENT","value":"Bague portée"},{"type":"ACTION","value":"Visuel"},{"type":"INCANTATION","value":"Courte"}]}')
) AS v(code, cost, params)
WHERE r.code = 'KANDORYA_MVP'
ON CONFLICT (ruleset_id, entry_type, code) DO UPDATE
  SET base_cost_pe = EXCLUDED.base_cost_pe, params = EXCLUDED.params;

INSERT INTO i18n.catalog_translation (locale, rule_entry_id, label, description)
SELECT 'fr', e.id, l.label, l.description
FROM rules.rule_entry e
JOIN rules.ruleset r ON r.id = e.ruleset_id AND r.code = 'KANDORYA_MVP'
JOIN (VALUES
  ('SPELL_ALARME', 'Alarme', 'Sort — 2 PE'),
  ('SPELL_ANALYSE_PSYCHE', 'Analyse de la Psyché', 'Sort — 3 PE'),
  ('SPELL_ARMURE_MAGIQUE', 'Armure magique', 'Sort — 3 PE'),
  ('SPELL_BARRIERE_MAGIQUE', 'Barrière magique', 'Sort — 3 PE'),
  ('SPELL_CAPTURE_AME', 'Capture d''âme', 'Sort — 5 PE'),
  ('SPELL_CHAMP_ENERGIE', 'Champ d''énergie', 'Sort — 3 PE'),
  ('SPELL_DESARMEMENT', 'Désarmement', 'Sort — 3 PE'),
  ('SPELL_DETECTION_MAGIQUE', 'Détection magique', 'Sort — 2 PE'),
  ('SPELL_DISSIPATION_BARRIERE', 'Dissipation de barrière', 'Sort — 3 PE'),
  ('SPELL_ENTRAVES', 'Entraves', 'Sort — 4 PE'),
  ('SPELL_FAIRE_PARLER_MORT', 'Faire Parler un Mort', 'Sort — 5 PE'),
  ('SPELL_FLAMMECHE', 'Flammèche', 'Sort — 1 PE'),
  ('SPELL_LANGUE_MORTE', 'Langue morte', 'Sort — 2 PE'),
  ('SPELL_LENTEUR', 'Lenteur', 'Sort — 4 PE'),
  ('SPELL_LOCALISATION', 'Localisation', 'Sort — 6 PE'),
  ('SPELL_LUMIERE', 'Lumière', 'Sort — 1 PE'),
  ('SPELL_NAUSEE', 'Nausée', 'Sort — 2 PE'),
  ('SPELL_PEUR', 'Peur', 'Sort — 5 PE'),
  ('SPELL_PROJECTILE_1', 'Projectile Magique niv. 1', 'Sort — 2 PE'),
  ('SPELL_PROJECTILE_2', 'Projectile Magique niv. 2', 'Sort — 4 PE — nécessite niv. 1'),
  ('SPELL_PROJECTILE_3', 'Projectile Magique niv. 3', 'Sort — 6 PE — nécessite niv. 2'),
  ('SPELL_RAFALE_VENT', 'Rafale de vent', 'Sort — 3 PE'),
  ('SPELL_SOIN_NECROMANTIQUE', 'Soin Nécromantique', 'Sort — 3 PE'),
  ('SPELL_SILENCE', 'Silence', 'Sort — 4 PE'),
  ('SPELL_SURDITE', 'Surdité', 'Sort — 3 PE'),
  ('SPELL_TRANSFERT_VIE', 'Transfert de vie', 'Sort — 6 PE'),
  ('SPELL_VERITE', 'Vérité', 'Sort — 6 PE')
) AS l(code, label, description) ON l.code = e.code AND e.entry_type = 'spell'
ON CONFLICT (locale, rule_entry_id) DO UPDATE SET label = EXCLUDED.label, description = EXCLUDED.description;
