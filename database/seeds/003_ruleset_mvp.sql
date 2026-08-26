-- Catalog seed from docs/rules/kandorya_academies_pe_2026.md §2
-- Source of truth for base PE costs (archetypes + skills). Academy refunds/discounts are separate.

INSERT INTO rules.ruleset (id, code, name, version_label, status, published_at)
VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'KANDORYA_MVP',
  'Kandorya MVP Rules',
  '2026.1',
  'ACTIVE',
  now()
)
ON CONFLICT (code) DO UPDATE SET
  status = 'ACTIVE',
  name = EXCLUDED.name,
  version_label = EXCLUDED.version_label,
  published_at = now();

-- Replace catalog entries for this ruleset (translations cascade via FK)
DELETE FROM i18n.catalog_translation
WHERE rule_entry_id IN (
  SELECT id FROM rules.rule_entry
  WHERE ruleset_id = (SELECT id FROM rules.ruleset WHERE code = 'KANDORYA_MVP')
);

DELETE FROM rules.rule_entry
WHERE ruleset_id = (SELECT id FROM rules.ruleset WHERE code = 'KANDORYA_MVP');

WITH rs AS (
  SELECT id FROM rules.ruleset WHERE code = 'KANDORYA_MVP'
),
ins AS (
  INSERT INTO rules.rule_entry (ruleset_id, entry_type, code, category, base_cost_pe, opens_categories)
  SELECT rs.id, v.entry_type, v.code, v.category, v.base_cost_pe, v.opens_categories
  FROM rs
  CROSS JOIN (VALUES
    -- Race
    ('race', 'RACE_HUMAN', 'generic', 0, '{}'::text[]),

    -- §2.1 Archétypes
    ('archetype', 'ARCH_ARTISAN', 'craft', 2, ARRAY['craft']),
    ('archetype', 'ARCH_COMBATTANT', 'combat', 4, ARRAY['combat']),
    ('archetype', 'ARCH_CROYANT', 'faith', 4, ARRAY['faith']),
    ('archetype', 'ARCH_ERUDIT', 'scholar', 2, ARRAY['scholar']),
    ('archetype', 'ARCH_MAGICIEN', 'magic', 4, ARRAY['magic']),
    ('archetype', 'ARCH_MEDECIN', 'medical', 4, ARRAY['medical']),
    ('archetype', 'ARCH_ROUBLARD', 'rogue', 4, ARRAY['rogue']),

    -- §2.2 Compétences génériques
    ('skill', 'SKILL_CONSTITUTION_1', 'generic', 3, '{}'::text[]),
    ('skill', 'SKILL_CRANE_EPAIS', 'generic', 6, '{}'::text[]),
    ('skill', 'SKILL_EXPLORATEUR', 'generic', 3, '{}'::text[]),
    ('skill', 'SKILL_IMMUNITE', 'generic', 5, '{}'::text[]),
    ('skill', 'SKILL_LANGUE', 'generic', 1, '{}'::text[]),
    ('skill', 'SKILL_MYTHES_LEGENDES', 'generic', 4, '{}'::text[]),
    ('skill', 'SKILL_NOBLE', 'generic', 3, '{}'::text[]),
    ('skill', 'SKILL_PUGILAT', 'generic', 2, '{}'::text[]),
    ('skill', 'SKILL_PREMIERS_SECOURS', 'generic', 2, '{}'::text[]),

    -- §2.3 Artisanat / médical / martial / illégal / magie
    ('skill', 'SKILL_AMBIDEXTRE', 'combat', 2, '{}'::text[]),
    ('skill', 'SKILL_ANALYSE_ESPRIT', 'magic', 2, '{}'::text[]),
    ('skill', 'SKILL_APOTHICAIRE', 'medical', 4, '{}'::text[]),
    ('skill', 'SKILL_ARMURIER', 'craft', 3, '{}'::text[]),
    ('skill', 'SKILL_BARBIER_BOUCHER', 'medical', 5, '{}'::text[]),
    ('skill', 'SKILL_CATALYSTE', 'magic', 3, '{}'::text[]),
    ('skill', 'SKILL_CHASSEUR', 'craft', 3, '{}'::text[]),
    ('skill', 'SKILL_CROCHETAGE', 'rogue', 4, '{}'::text[]),
    ('skill', 'SKILL_CUEILLEUR', 'craft', 3, '{}'::text[]),
    ('skill', 'SKILL_DEGUISEMENT', 'rogue', 3, '{}'::text[]),
    ('skill', 'SKILL_DIAGNOSTICIEN', 'medical', 3, '{}'::text[]),
    ('skill', 'SKILL_ESQUIVE', 'combat', 5, '{}'::text[]),
    ('skill', 'SKILL_EXPERT_COUTEAUX', 'combat', 2, '{}'::text[]),
    ('skill', 'SKILL_HOMEOPATHE', 'medical', 3, '{}'::text[]),
    ('skill', 'SKILL_INSTINCT_SURVIE', 'craft', 3, '{}'::text[]),
    ('skill', 'SKILL_INTIMIDATION', 'combat', 5, '{}'::text[]),
    ('skill', 'SKILL_MEDITATION', 'magic', 2, '{}'::text[]),
    ('skill', 'SKILL_MINEUR', 'craft', 3, '{}'::text[]),
    ('skill', 'SKILL_PORTE_BANNIERE', 'combat', 3, '{}'::text[]),
    ('skill', 'SKILL_PORTE_ETENDARD', 'combat', 5, '{}'::text[]),
    ('skill', 'SKILL_PRATICIEN', 'medical', 4, '{}'::text[]),
    ('skill', 'SKILL_RITUALISTE_1', 'magic', 1, '{}'::text[]),
    ('skill', 'SKILL_RITUALISTE_2', 'magic', 3, '{}'::text[]),
    ('skill', 'SKILL_SOIN_NECROMANTIQUE', 'medical', 3, '{}'::text[]),
    ('skill', 'SKILL_TATOUAGES_MAGIQUES', 'magic', 3, '{}'::text[])
  ) AS v(entry_type, code, category, base_cost_pe, opens_categories)
  RETURNING id, code
)
INSERT INTO i18n.catalog_translation (locale, rule_entry_id, label, description)
SELECT 'fr', ins.id, labels.label, labels.description
FROM ins
JOIN (VALUES
  ('RACE_HUMAN', 'Humain', 'Race de base — 2 PV, 2 langues, pugilat 0'),
  ('ARCH_ARTISAN', 'Artisan', 'Archétype — 2 PE — ouvre craft'),
  ('ARCH_COMBATTANT', 'Combattant', 'Archétype — 4 PE — ouvre combat'),
  ('ARCH_CROYANT', 'Croyant', 'Archétype — 4 PE — ouvre faith'),
  ('ARCH_ERUDIT', 'Érudit', 'Archétype — 2 PE — ouvre scholar ; Mythes et Légendes à 2 PE'),
  ('ARCH_MAGICIEN', 'Magicien', 'Archétype — 4 PE — ouvre magic'),
  ('ARCH_MEDECIN', 'Médecin', 'Archétype — 4 PE — ouvre medical'),
  ('ARCH_ROUBLARD', 'Roublard', 'Archétype — 4 PE — ouvre rogue'),
  ('SKILL_CONSTITUTION_1', 'Constitution 1', 'Générique — 3 PE'),
  ('SKILL_CRANE_EPAIS', 'Crâne épais', 'Générique — 6 PE'),
  ('SKILL_EXPLORATEUR', 'Explorateur', 'Générique — 3 PE (pas un archétype)'),
  ('SKILL_IMMUNITE', 'Immunité', 'Générique — 5 PE par effet'),
  ('SKILL_LANGUE', 'Lire / Écrire / Parler', 'Générique — 1 PE par langue'),
  ('SKILL_MYTHES_LEGENDES', 'Mythes et Légendes', 'Générique — 4 PE (2 PE si Érudit)'),
  ('SKILL_NOBLE', 'Noble', 'Générique — 3 PE'),
  ('SKILL_PUGILAT', 'Pugilat', 'Générique — 2 PE / niveau'),
  ('SKILL_PREMIERS_SECOURS', 'Premiers secours', 'Générique — 2 PE'),
  ('SKILL_AMBIDEXTRE', 'Ambidextre', 'Combat — 2 PE'),
  ('SKILL_ANALYSE_ESPRIT', 'Analyse de la présence d''Esprit', 'Magie — 2 PE'),
  ('SKILL_APOTHICAIRE', 'Apothicaire', 'Médical — 4 PE'),
  ('SKILL_ARMURIER', 'Armurier', 'Artisanat — 3 PE'),
  ('SKILL_BARBIER_BOUCHER', 'Barbier-Boucher', 'Médical — 5 PE'),
  ('SKILL_CATALYSTE', 'Catalyste', 'Magie — 3 PE'),
  ('SKILL_CHASSEUR', 'Chasseur', 'Artisanat — 3 PE'),
  ('SKILL_CROCHETAGE', 'Crochetage', 'Illégal / roublard — 4 PE'),
  ('SKILL_CUEILLEUR', 'Cueilleur', 'Artisanat — 3 PE'),
  ('SKILL_DEGUISEMENT', 'Déguisement', 'Illégal / roublard — 3 PE'),
  ('SKILL_DIAGNOSTICIEN', 'Diagnosticien', 'Médical — 3 PE'),
  ('SKILL_ESQUIVE', 'Esquive', 'Combat — 5 PE'),
  ('SKILL_EXPERT_COUTEAUX', 'Expert aux couteaux', 'Combat — 2 PE'),
  ('SKILL_HOMEOPATHE', 'Homéopathe', 'Médical — 3 PE'),
  ('SKILL_INSTINCT_SURVIE', 'Instinct de survie', 'Artisanat — 3 PE'),
  ('SKILL_INTIMIDATION', 'Intimidation', 'Combat — 5 PE'),
  ('SKILL_MEDITATION', 'Méditation', 'Magie — 2 PE'),
  ('SKILL_MINEUR', 'Mineur', 'Artisanat — 3 PE'),
  ('SKILL_PORTE_BANNIERE', 'Porte-bannière', 'Combat — 3 PE'),
  ('SKILL_PORTE_ETENDARD', 'Porte-étendard', 'Combat — 5 PE'),
  ('SKILL_PRATICIEN', 'Praticien', 'Médical — 4 PE'),
  ('SKILL_RITUALISTE_1', 'Ritualiste 1', 'Magie — 1 PE'),
  ('SKILL_RITUALISTE_2', 'Ritualiste 2', 'Magie — 3 PE'),
  ('SKILL_SOIN_NECROMANTIQUE', 'Soin Nécromantique', 'Médical — 3 PE'),
  ('SKILL_TATOUAGES_MAGIQUES', 'Tatouages magiques', 'Magie — 3 PE')
) AS labels(code, label, description) ON labels.code = ins.code;
