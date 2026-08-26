-- 006_talent_prerequisites_2026.sql — acquisition chains + multi-archetype OR
-- Source: docs/rules/kandorya_2026_prerequis_sorts_talents.md §6–14
-- Identification niv.2: NO dependency on niv.1 (explicit_in_rules = false / not invented)

-- Extra skills missing from base seed
INSERT INTO rules.rule_entry (ruleset_id, entry_type, code, category, base_cost_pe, opens_categories, params)
SELECT r.id, 'skill', v.code, v.category, v.cost, '{}'::text[], v.params::jsonb
FROM rules.ruleset r
CROSS JOIN (VALUES
  ('SKILL_CONSTITUTION_2', 'generic', 5, '{"purchaseRequirements":{"featureAll":["SKILL_CONSTITUTION_1"]}}'),
  ('SKILL_CONSTITUTION_3', 'generic', 7, '{"purchaseRequirements":{"featureAll":["SKILL_CONSTITUTION_2"]}}'),
  ('SKILL_ASSOMMER', 'generic', 1, '{}'),
  ('SKILL_ASSASSINAT', 'rogue', 16, '{"purchaseRequirements":{"archetypeAny":["ARCH_ROUBLARD"],"featureAll":["SKILL_ASSOMMER"]}}'),
  ('SKILL_CAMBRIOLAGE', 'rogue', 2, '{"purchaseRequirements":{"archetypeAny":["ARCH_ROUBLARD"],"featureAll":["SKILL_VOL","SKILL_CROCHETAGE"]}}'),
  ('SKILL_IDENTIFICATION_1', 'medical', 3, '{"purchaseRequirements":{"archetypeAny":["ARCH_MEDECIN","ARCH_ERUDIT"]}}'),
  ('SKILL_IDENTIFICATION_2', 'medical', 4, '{"purchaseRequirements":{"archetypeAny":["ARCH_MEDECIN","ARCH_ERUDIT"]}}'),
  ('SKILL_FIN_GOURMET', 'craft', 4, '{"purchaseRequirements":{"archetypeAny":["ARCH_ARTISAN"],"featureAny":["SKILL_CHASSEUR","SKILL_CUEILLEUR","SKILL_APOTHICAIRE","SKILL_ALCHIMISTE","SKILL_CUISINIER"]}}'),
  ('SKILL_ALCHIMISTE', 'craft', 4, '{"purchaseRequirements":{"archetypeAny":["ARCH_ARTISAN"]}}'),
  ('SKILL_CUISINIER', 'craft', 4, '{"purchaseRequirements":{"archetypeAny":["ARCH_ARTISAN"]}}')
) AS v(code, category, cost, params)
WHERE r.code = 'KANDORYA_MVP'
ON CONFLICT (ruleset_id, entry_type, code) DO UPDATE
  SET params = EXCLUDED.params, base_cost_pe = EXCLUDED.base_cost_pe, category = EXCLUDED.category;

-- Patch existing skills with chains / multi-access
UPDATE rules.rule_entry e SET params = e.params || v.params::jsonb
FROM (VALUES
  ('SKILL_CROCHETAGE', '{"purchaseRequirements":{"archetypeAny":["ARCH_ROUBLARD"],"featureAll":["SKILL_VOL"]}}'),
  ('SKILL_PORTE_ETENDARD', '{"purchaseRequirements":{"archetypeAny":["ARCH_COMBATTANT"],"featureAll":["SKILL_PORTE_BANNIERE"]}}'),
  ('SKILL_RITUALISTE_2', '{"purchaseRequirements":{"archetypeAny":["ARCH_ERUDIT"],"featureAll":["SKILL_RITUALISTE_1"]}}'),
  ('SKILL_RITUALISTE_1', '{"purchaseRequirements":{"archetypeAny":["ARCH_CROYANT","ARCH_ERUDIT"]}}'),
  ('SKILL_AMBIDEXTRE', '{"purchaseRequirements":{"archetypeAny":["ARCH_ROUBLARD","ARCH_COMBATTANT"]}}'),
  ('SKILL_EXPERT_COUTEAUX', '{"purchaseRequirements":{"archetypeAny":["ARCH_ROUBLARD","ARCH_COMBATTANT"]}}'),
  ('SKILL_INSTINCT_SURVIE', '{"purchaseRequirements":{"archetypeAny":["ARCH_ROUBLARD","ARCH_COMBATTANT"]}}'),
  ('SKILL_TATOUAGES_MAGIQUES', '{"purchaseRequirements":{"archetypeAny":["ARCH_ARTISAN","ARCH_ERUDIT","ARCH_COMBATTANT"]}}'),
  ('SKILL_ANALYSE_ESPRIT', '{"purchaseRequirements":{"archetypeAny":["ARCH_ERUDIT","ARCH_MAGICIEN"]}}'),
  ('SKILL_BARBIER_BOUCHER', '{"purchaseRequirements":{"archetypeAny":["ARCH_MEDECIN"],"featureAll":["SKILL_PRATICIEN"]}}'),
  ('SKILL_HOMEOPATHE', '{"purchaseRequirements":{"archetypeAny":["ARCH_MEDECIN"],"featureAll":["SKILL_DIAGNOSTICIEN"]}}'),
  ('SKILL_PRATICIEN', '{"purchaseRequirements":{"archetypeAny":["ARCH_MEDECIN"],"featureAll":["SKILL_DIAGNOSTICIEN"]}}'),
  ('SKILL_ESQUIVE', '{"purchaseRequirements":{"archetypeAny":["ARCH_COMBATTANT"]}}'),
  ('SKILL_PORTE_BANNIERE', '{"purchaseRequirements":{"archetypeAny":["ARCH_COMBATTANT"]}}')
) AS v(code, params)
WHERE e.ruleset_id = (SELECT id FROM rules.ruleset WHERE code = 'KANDORYA_MVP') AND e.code = v.code;

INSERT INTO i18n.catalog_translation (locale, rule_entry_id, label, description)
SELECT 'fr', e.id, l.label, l.description
FROM rules.rule_entry e
JOIN rules.ruleset r ON r.id = e.ruleset_id AND r.code = 'KANDORYA_MVP'
JOIN (VALUES
  ('SKILL_CONSTITUTION_2', 'Constitution 2', 'Nécessite Constitution 1'),
  ('SKILL_CONSTITUTION_3', 'Constitution 3', 'Nécessite Constitution 2'),
  ('SKILL_ASSOMMER', 'Assommer', 'Générique — 1 PE'),
  ('SKILL_ASSASSINAT', 'Assassinat', 'Roublard — nécessite Assommer'),
  ('SKILL_CAMBRIOLAGE', 'Cambriolage', 'Nécessite Vol + Crochetage'),
  ('SKILL_IDENTIFICATION_1', 'Identification niv. 1', 'Médecin ou Érudit'),
  ('SKILL_IDENTIFICATION_2', 'Identification niv. 2', 'Médecin ou Érudit — pas de chaîne niv.1 imposée'),
  ('SKILL_FIN_GOURMET', 'Fin Gourmet', 'Artisan — nécessite une spécialité craft'),
  ('SKILL_ALCHIMISTE', 'Alchimiste', 'Artisan — 4 PE'),
  ('SKILL_CUISINIER', 'Cuisinier', 'Artisan — 4 PE')
) AS l(code, label, description) ON l.code = e.code
ON CONFLICT (locale, rule_entry_id) DO UPDATE SET label = EXCLUDED.label, description = EXCLUDED.description;
