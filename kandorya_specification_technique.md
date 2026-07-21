# Kandorya — Spécification technique de la base de données et de l’application

**Version du document :** 1.0  
**Date :** 21 juillet 2026  
**Cible :** application web, PWA, Android et iOS  
**Base de données :** PostgreSQL 18.x  
**Frontend :** React 19.x, TypeScript, Ionic Framework 8, Capacitor 8  
**Backend recommandé :** Node.js LTS, TypeScript, NestJS 10, API REST OpenAPI  
**Accès PostgreSQL recommandé :** Drizzle ORM ou requêtes SQL typées, migrations SQL versionnées

---

## 1. Objet du projet

L’application doit permettre :

1. de gérer les comptes des joueurs et des organisateurs ;
2. de calculer les points d’expérience disponibles d’un joueur ;
3. de créer, modifier, soumettre, valider, activer, retirer ou déclarer mort un personnage ;
4. de gérer les races, archétypes, compétences, sorts, prières, cérémonies, langues, titres et pouvoirs ;
5. d’appliquer les coûts, prérequis, incompatibilités, plafonds et exceptions des règles ;
6. de calculer les caractéristiques finales d’un personnage ;
7. de gérer les Académies, disciplines, Arcanes, heures de cours, examens, statuts de Maître et Grand Maître ;
8. d’appliquer et de retirer automatiquement les gains académiques ;
9. de suivre les usages limités par jour, combat, événement, interrogation, tour ou scène ;
10. de conserver un historique complet et auditable de chaque modification ;
11. de fonctionner hors ligne pendant les événements et de synchroniser les données ultérieurement ;
12. de permettre aux organisateurs d’administrer une nouvelle version des règles sans modifier le code applicatif.

L’objectif n’est pas de coder chaque règle dans un formulaire. Le système doit être **piloté par les données** : le catalogue des règles, les prérequis, les effets et les validations sont enregistrés en base et interprétés par un moteur de règles.

---

## 2. Sources fonctionnelles

Le modèle est fondé sur :

- `Règles de Jeu juin 2026.pdf` ;
- `académies kando.pdf`, règles du jeu académique 2026.

Principes structurants à respecter :

- un personnage humain de base dispose de 2 PV, de deux langues de base, d’un niveau de pugilat de 0 et de 10 PE ;
- les PE appartiennent au joueur, non au personnage, et sont plafonnés selon les règles ;
- un personnage peut ne prendre aucun archétype ou en prendre plusieurs ;
- les compétences génériques sont accessibles à tous, les autres catégories sont normalement ouvertes par un archétype ;
- les races, compétences, sorts et pouvoirs peuvent accorder des gains ou des exceptions ;
- les plafonds normaux sont de 5 PV, 5 PA et 1 PA magique, sauf exception explicite ;
- l’usage normal des sorts nécessite un accès valide à la magie et, pour un Magicien, un équipement ne dépassant pas 2 PA ;
- les Académies sont ouvertes à tous les personnages ;
- un personnage est limité à 11 Arcanes et 3 disciplines ;
- deux Arcanes de Novice sont requis avant Disciple, puis Maître, puis Grand Maître ;
- un personnage peut être Maître dans deux disciplines au maximum ;
- Grand Maître est limité à une discipline et exclut un rang Maître dans une autre discipline ;
- la mort du personnage fait perdre les Arcanes ;
- les gains académiques peuvent être des compétences, réductions de PE, annonces, immunités, modifications de sorts, capacités contextuelles ou transformations temporaires.

---

## 3. Périmètre fonctionnel

### 3.1 MVP

Le MVP doit couvrir :

- authentification et rôles ;
- gestion des joueurs et du journal de PE ;
- catalogue versionné des règles ;
- création et édition d’un personnage ;
- choix d’une race, de plusieurs archétypes et de compétences ;
- calcul des coûts et prérequis ;
- validation du budget de PE ;
- calcul des statistiques ;
- soumission et validation Orga ;
- gestion des Académies, disciplines et Arcanes ;
- saisie des heures de cours ;
- attribution et retrait des gains académiques ;
- historique et audit ;
- fonctionnement PWA hors ligne pour les fiches et validations académiques.

### 3.2 Évolutions recommandées

- gestion des équipements et armures détaillées par zone du corps ;
- compteurs en jeu : sorts, annonces, capacités journalières ;
- QR codes de personnage, cours, enseignant et objet ;
- gestion du Scriptorium et des plans de cours ;
- gestion des recherches appliquées et fondamentales ;
- exports PDF de fiches ;
- notifications de validation ou de conflit ;
- tableau de bord statistique des Académies.

---

## 4. Architecture générale

```mermaid
flowchart LR
    UI[React + Ionic] --> API[NestJS REST API]
    UI --> IDB[IndexedDB hors ligne]
    IDB --> SYNC[File de synchronisation]
    SYNC --> API
    API --> DOMAIN[Services métier et moteur de règles]
    DOMAIN --> DB[(PostgreSQL)]
    DOMAIN --> AUDIT[Journal d'audit]
    API --> FILES[Stockage de fichiers compatible S3]
```

### 4.1 Monorepo recommandé

```text
kandorya/
├── apps/
│   ├── mobile-web/          # React + Ionic + Capacitor
│   └── api/                 # NestJS
├── packages/
│   ├── domain/              # types, règles, calculateurs purs
│   ├── api-client/          # client généré depuis OpenAPI
│   ├── ui/                  # composants partagés
│   ├── validation-schemas/  # Zod
│   └── config/
├── database/
│   ├── migrations/
│   ├── seeds/
│   ├── fixtures/
│   └── views/
├── docs/
├── docker-compose.yml
└── package.json
```

### 4.2 Choix techniques

| Couche | Recommandation |
|---|---|
| UI | React, TypeScript, Ionic React |
| Mobile | Capacitor |
| Build | Vite |
| Routing | React Router avec `IonReactRouter` |
| État serveur | TanStack Query |
| État local | Zustand ou Context limité |
| Formulaires | React Hook Form + Zod |
| Hors ligne | IndexedDB avec Dexie |
| API | NestJS REST |
| Contrat API | OpenAPI 3.1 |
| BDD | PostgreSQL 18.x |
| Accès BDD | Drizzle ORM ou SQL typé |
| Authentification | OIDC/OAuth2 ou JWT court + refresh token rotatif |
| Tests UI | Vitest + Testing Library + Playwright |
| Tests API | Jest/Vitest + Supertest |
| Observabilité | OpenTelemetry, logs JSON, métriques Prometheus |

---

## 5. Principes de conception de la base

### 5.1 Règles générales

- Utiliser des identifiants `uuid`.
- Utiliser `timestamptz` pour tous les événements datés.
- Utiliser `numeric` pour les durées et valeurs pouvant être fractionnaires.
- Utiliser des codes techniques stables en majuscules avec `_`.
- Ne jamais utiliser le libellé français comme clé métier.
- Conserver le coût effectivement payé au moment de l’achat.
- Conserver un instantané des règles utilisées lors d’une validation.
- Ne pas supprimer physiquement les données métier historiques.
- Utiliser `jsonb` uniquement pour les paramètres réellement variables, pas pour les relations principales.
- Les migrations SQL constituent la source de vérité du schéma.

### 5.2 Schémas PostgreSQL

```sql
CREATE SCHEMA IF NOT EXISTS iam;
CREATE SCHEMA IF NOT EXISTS rules;
CREATE SCHEMA IF NOT EXISTS game;
CREATE SCHEMA IF NOT EXISTS academy;
CREATE SCHEMA IF NOT EXISTS audit;
```

### 5.3 Extension UUID

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
```

---

## 6. Authentification et autorisations

### 6.1 Rôles

- `PLAYER` : consulte son compte et gère ses brouillons ;
- `TEACHER` : valide des heures dans ses disciplines actives ;
- `MASTER` : enseigne et valide certains parcours ;
- `GRAND_MASTER` : encadre une discipline ;
- `RECTOR` : valide les nominations de Grand Maître ;
- `ORGANIZER` : valide les personnages et cas spéciaux ;
- `RULE_ADMIN` : administre le catalogue des règles ;
- `SUPER_ADMIN` : administration globale.

### 6.2 Tables IAM

```sql
CREATE TABLE iam.account (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL,
    display_name text NOT NULL,
    password_hash text,
    external_subject text,
    status text NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'DELETED')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_account_email_lower
    ON iam.account (lower(email));

CREATE TABLE iam.role (
    code text PRIMARY KEY,
    label text NOT NULL
);

CREATE TABLE iam.account_role (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL REFERENCES iam.account(id),
    role_code text NOT NULL REFERENCES iam.role(code),
    scope_type text NOT NULL DEFAULT 'GLOBAL'
        CHECK (scope_type IN ('GLOBAL', 'ACADEMY', 'DISCIPLINE', 'EVENT')),
    scope_id uuid,
    granted_at timestamptz NOT NULL DEFAULT now(),
    granted_by uuid REFERENCES iam.account(id),
    CHECK (
        (scope_type = 'GLOBAL' AND scope_id IS NULL)
        OR (scope_type <> 'GLOBAL' AND scope_id IS NOT NULL)
    )
);

CREATE UNIQUE INDEX uq_account_role_scope
ON iam.account_role (
    account_id,
    role_code,
    scope_type,
    COALESCE(scope_id, '00000000-0000-0000-0000-000000000000'::uuid)
);
```

Les contrôles d’autorisation doivent être effectués dans l’API. Les Row Level Security PostgreSQL peuvent être ajoutées en défense supplémentaire, mais ne doivent pas remplacer les contrôles applicatifs.

---

## 7. Versionnement des règles

```sql
CREATE TABLE rules.ruleset (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE,
    name text NOT NULL,
    version_label text NOT NULL,
    effective_from date,
    effective_until date,
    status text NOT NULL
        CHECK (status IN ('DRAFT', 'ACTIVE', 'ARCHIVED')),
    source_document text,
    created_at timestamptz NOT NULL DEFAULT now(),
    published_at timestamptz
);
```

Un personnage référence exactement un `ruleset`. Une nouvelle édition des règles doit créer un nouveau jeu de règles ou une révision publiée, sans altérer les personnages déjà validés.

---

## 8. Joueurs, événements et points d’expérience

```sql
CREATE TABLE game.player (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL UNIQUE REFERENCES iam.account(id),
    public_name text NOT NULL,
    birth_date date,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE game.event (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE,
    name text NOT NULL,
    event_type text NOT NULL
        CHECK (event_type IN ('SUMMER_FAIR', 'INTERFAIR', 'BUILD_WEEKEND', 'OTHER')),
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    grants_xp boolean NOT NULL DEFAULT false,
    xp_amount integer NOT NULL DEFAULT 0,
    is_major_fair boolean NOT NULL DEFAULT false,
    CHECK (ends_at > starts_at)
);

CREATE TABLE game.player_xp_ledger (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id uuid NOT NULL REFERENCES game.player(id),
    event_id uuid REFERENCES game.event(id),
    amount integer NOT NULL,
    entry_type text NOT NULL
        CHECK (entry_type IN (
            'BASE', 'EVENT_REWARD', 'MANUAL_ADJUSTMENT', 'PENALTY', 'MIGRATION'
        )),
    reason text NOT NULL,
    granted_by uuid REFERENCES iam.account(id),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_player_xp_ledger_player
    ON game.player_xp_ledger(player_id, created_at);
```

Vue de calcul :

```sql
CREATE VIEW game.player_xp_balance AS
SELECT
    p.id AS player_id,
    LEAST(50, COALESCE(SUM(l.amount), 0))::integer AS available_xp
FROM game.player p
LEFT JOIN game.player_xp_ledger l ON l.player_id = p.id
GROUP BY p.id;
```

Ne pas stocker un champ `total_xp` modifiable directement. Le journal constitue la preuve de chaque gain ou correction.

---

## 9. Personnages

```sql
CREATE TABLE game.character (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id uuid NOT NULL REFERENCES game.player(id),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id),
    name text NOT NULL,
    background text,
    gender_code text,
    status text NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN (
            'DRAFT', 'SUBMITTED', 'VALIDATED', 'ACTIVE',
            'NEEDS_REBUILD', 'REJECTED', 'RETIRED', 'DEAD'
        )),
    faction_id uuid,
    group_id uuid,
    visual_requirements_confirmed boolean NOT NULL DEFAULT false,
    organization_validation_status text NOT NULL DEFAULT 'NOT_REQUIRED'
        CHECK (organization_validation_status IN (
            'NOT_REQUIRED', 'PENDING', 'APPROVED', 'REJECTED'
        )),
    revision_number integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    validated_at timestamptz,
    retired_at timestamptz,
    died_at timestamptz
);

CREATE UNIQUE INDEX uq_player_active_character
ON game.character(player_id)
WHERE status = 'ACTIVE';
```

Cette contrainte peut être rendue configurable si l’organisation autorise plusieurs personnages actifs dans certains cas.

---

## 10. Catalogue unifié des éléments de règles

### 10.1 Catégories

```sql
CREATE TABLE rules.feature_category (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id),
    code text NOT NULL,
    name text NOT NULL,
    universally_accessible boolean NOT NULL DEFAULT false,
    UNIQUE (ruleset_id, code)
);
```

Exemples : `GENERIC`, `CRAFT`, `MEDICAL`, `FAITH`, `KNOWLEDGE`, `ILLEGAL`, `MAGIC`, `MARTIAL`.

### 10.2 Éléments

```sql
CREATE TABLE rules.feature (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id),
    category_id uuid REFERENCES rules.feature_category(id),
    code text NOT NULL,
    name text NOT NULL,
    feature_type text NOT NULL
        CHECK (feature_type IN (
            'RACE', 'RACIAL_EVOLUTION', 'ARCHETYPE', 'SKILL', 'SPELL',
            'PRAYER', 'CEREMONY', 'TITLE', 'POWER', 'ACADEMIC_ARCANE'
        )),
    description text,
    default_pe_cost integer NOT NULL DEFAULT 0 CHECK (default_pe_cost >= 0),
    max_rank integer NOT NULL DEFAULT 1 CHECK (max_rank >= 1),
    selectable_at_creation boolean NOT NULL DEFAULT true,
    purchasable boolean NOT NULL DEFAULT true,
    requires_org_validation boolean NOT NULL DEFAULT false,
    active boolean NOT NULL DEFAULT true,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    UNIQUE (ruleset_id, code)
);

CREATE INDEX ix_feature_type ON rules.feature(ruleset_id, feature_type);
CREATE INDEX ix_feature_category ON rules.feature(category_id);
CREATE INDEX ix_feature_metadata_gin ON rules.feature USING gin(metadata);
```

Le champ `metadata` peut contenir une description d’incantation, des composants ou un texte d’aide. Les coûts, prérequis, choix et effets ne doivent pas être cachés uniquement dans ce JSON.

---

## 11. Accès aux catégories et prérequis

```sql
CREATE TABLE rules.feature_category_access (
    source_feature_id uuid NOT NULL REFERENCES rules.feature(id),
    category_id uuid NOT NULL REFERENCES rules.feature_category(id),
    access_mode text NOT NULL DEFAULT 'GRANT'
        CHECK (access_mode IN ('GRANT', 'DENY')),
    PRIMARY KEY (source_feature_id, category_id)
);

CREATE TABLE rules.feature_requirement (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    feature_id uuid NOT NULL REFERENCES rules.feature(id),
    group_code text NOT NULL DEFAULT 'ALL',
    group_operator text NOT NULL DEFAULT 'AND'
        CHECK (group_operator IN ('AND', 'OR')),
    requirement_type text NOT NULL
        CHECK (requirement_type IN (
            'HAS_FEATURE', 'HAS_ANY_FEATURE', 'NOT_HAS_FEATURE',
            'HAS_ARCHETYPE', 'HAS_CATEGORY_ACCESS', 'HAS_RACE',
            'MIN_FEATURE_RANK', 'GENDER_IS', 'MIN_AGE', 'MAX_AGE',
            'ORG_VALIDATION', 'ACQUIRED_IN_GAME', 'CUSTOM_RULE'
        )),
    required_feature_id uuid REFERENCES rules.feature(id),
    minimum_rank integer,
    required_value jsonb,
    error_code text NOT NULL,
    error_message text NOT NULL,
    sort_order integer NOT NULL DEFAULT 100
);
```

Interprétation :

- les lignes d’un même groupe sont combinées selon `group_operator` ;
- plusieurs groupes sont combinés par `AND` ;
- `CUSTOM_RULE` doit rester rare et référencer un code implémenté dans le domaine.

---

## 12. Coûts conditionnels et journal de PE du personnage

```sql
CREATE TABLE rules.feature_cost_rule (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    feature_id uuid NOT NULL REFERENCES rules.feature(id),
    priority integer NOT NULL DEFAULT 100,
    pe_cost integer NOT NULL CHECK (pe_cost >= 0),
    condition_type text NOT NULL
        CHECK (condition_type IN (
            'DEFAULT', 'HAS_FEATURE', 'HAS_ARCHETYPE', 'HAS_RACE',
            'GENDER_IS', 'CUSTOM_RULE'
        )),
    condition_feature_id uuid REFERENCES rules.feature(id),
    condition_value jsonb,
    valid_from date,
    valid_until date
);

CREATE TABLE game.character_pe_ledger (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    transaction_type text NOT NULL
        CHECK (transaction_type IN (
            'FEATURE_PURCHASE', 'FEATURE_REFUND', 'ACADEMIC_REBATE',
            'ACADEMIC_REBATE_REVERSAL', 'MANUAL_ADJUSTMENT', 'MIGRATION'
        )),
    pe_delta integer NOT NULL,
    target_feature_id uuid REFERENCES rules.feature(id),
    source_character_feature_id uuid,
    source_character_arcane_id uuid,
    original_transaction_id uuid REFERENCES game.character_pe_ledger(id),
    reason text NOT NULL,
    created_by uuid REFERENCES iam.account(id),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_character_pe_ledger_character
    ON game.character_pe_ledger(character_id, created_at);
```

Convention :

- achat de 4 PE : `pe_delta = -4` ;
- remboursement académique de 2 PE : `pe_delta = +2` ;
- révocation de ce remboursement : `pe_delta = -2`.

---

## 13. Éléments détenus par un personnage

```sql
CREATE TABLE game.character_feature (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    feature_id uuid NOT NULL REFERENCES rules.feature(id),
    rank integer NOT NULL DEFAULT 1 CHECK (rank >= 1),
    pe_spent integer NOT NULL DEFAULT 0 CHECK (pe_spent >= 0),
    acquisition_type text NOT NULL
        CHECK (acquisition_type IN (
            'PURCHASED', 'GRANTED_BY_RACE', 'GRANTED_BY_ARCHETYPE',
            'GRANTED_BY_FEATURE', 'ACADEMIC', 'ACQUIRED_IN_GAME',
            'ORG_GRANTED', 'TEMPORARY'
        )),
    source_character_feature_id uuid REFERENCES game.character_feature(id),
    source_character_arcane_id uuid,
    acquisition_event_id uuid REFERENCES game.event(id),
    validation_status text NOT NULL DEFAULT 'PENDING'
        CHECK (validation_status IN ('PENDING', 'VALIDATED', 'REJECTED')),
    active boolean NOT NULL DEFAULT true,
    acquired_at timestamptz NOT NULL DEFAULT now(),
    removed_at timestamptz,
    UNIQUE (character_id, feature_id, rank)
);
```

Après création des tables académiques, ajouter les clés étrangères différées vers `academy.character_arcane`.

---

## 14. Choix associés aux compétences et effets

```sql
CREATE TABLE rules.choice_definition (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    feature_id uuid REFERENCES rules.feature(id),
    code text NOT NULL,
    label text NOT NULL,
    value_type text NOT NULL
        CHECK (value_type IN (
            'TEXT', 'INTEGER', 'BOOLEAN', 'FEATURE', 'LANGUAGE',
            'EFFECT', 'DOMAIN', 'CHARACTER'
        )),
    minimum_selections integer NOT NULL DEFAULT 1,
    maximum_selections integer NOT NULL DEFAULT 1,
    required boolean NOT NULL DEFAULT true,
    permanent boolean NOT NULL DEFAULT true,
    allowed_filter jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE game.character_feature_choice (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_feature_id uuid NOT NULL REFERENCES game.character_feature(id),
    choice_definition_id uuid NOT NULL REFERENCES rules.choice_definition(id),
    selected_feature_id uuid REFERENCES rules.feature(id),
    selected_value jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);
```

Exemples : effet d’Immunité choisi, langue, domaine d’Identification, sort bénéficiant d’une réduction, compétence de collecte offerte.

---

## 15. Langues

```sql
CREATE TABLE rules.language (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id),
    code text NOT NULL,
    name text NOT NULL,
    difficulty text
        CHECK (difficulty IN ('EASY', 'ACCESSIBLE', 'DIFFICULT', 'VERY_DIFFICULT', 'UNKNOWN')),
    required_learning_hours numeric(5,2),
    requires_in_game_learning boolean NOT NULL DEFAULT false,
    requires_org_validation boolean NOT NULL DEFAULT false,
    immediately_teachable boolean NOT NULL DEFAULT true,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    UNIQUE (ruleset_id, code)
);

CREATE TABLE game.character_language (
    character_id uuid NOT NULL REFERENCES game.character(id),
    language_id uuid NOT NULL REFERENCES rules.language(id),
    can_speak boolean NOT NULL DEFAULT true,
    can_read boolean NOT NULL DEFAULT true,
    can_write boolean NOT NULL DEFAULT true,
    acquisition_type text NOT NULL,
    source_feature_id uuid REFERENCES rules.feature(id),
    learned_event_id uuid REFERENCES game.event(id),
    learned_at timestamptz,
    validation_status text NOT NULL DEFAULT 'VALIDATED',
    PRIMARY KEY (character_id, language_id)
);
```

---

## 16. Statistiques calculées

```sql
CREATE TABLE rules.stat_definition (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id),
    code text NOT NULL,
    name text NOT NULL,
    base_value numeric NOT NULL DEFAULT 0,
    normal_minimum numeric,
    normal_maximum numeric,
    UNIQUE (ruleset_id, code)
);

CREATE TABLE rules.feature_stat_modifier (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    feature_id uuid NOT NULL REFERENCES rules.feature(id),
    stat_definition_id uuid NOT NULL REFERENCES rules.stat_definition(id),
    operation text NOT NULL
        CHECK (operation IN ('ADD', 'SET', 'MIN', 'MAX', 'MULTIPLY')),
    value numeric NOT NULL,
    applies_per_rank boolean NOT NULL DEFAULT false,
    priority integer NOT NULL DEFAULT 100,
    condition_expression jsonb
);
```

Statistiques minimales :

- `MAX_HP` ;
- `PUGILAT_LEVEL` ;
- `BLOOD_PER_DAY` ;
- `MAX_ARMOR` ;
- `MAX_MAGICAL_ARMOR` ;
- `SPELLS_SINCE_REST` ;
- `MAGIC_PHASE`.

L’API doit calculer les statistiques dans un service pur et produire une trace expliquant chaque contribution.

Exemple de réponse :

```json
{
  "code": "MAX_HP",
  "base": 2,
  "modifiers": [
    { "source": "RACE_ELF", "operation": "ADD", "value": 1 },
    { "source": "ARCHETYPE_FIGHTER", "operation": "ADD", "value": 1 }
  ],
  "rawValue": 4,
  "finalValue": 4,
  "normalMaximum": 5
}
```

---

## 17. Équipement et armures

```sql
CREATE TABLE rules.equipment (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id),
    code text NOT NULL,
    name text NOT NULL,
    equipment_type text NOT NULL,
    armor_points integer NOT NULL DEFAULT 0,
    magical_armor_points integer NOT NULL DEFAULT 0,
    armor_class text,
    requires_feature_id uuid REFERENCES rules.feature(id),
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    UNIQUE (ruleset_id, code)
);

CREATE TABLE game.character_loadout_item (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    equipment_id uuid NOT NULL REFERENCES rules.equipment(id),
    body_location text,
    equipped boolean NOT NULL DEFAULT true,
    quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 1),
    validation_status text NOT NULL DEFAULT 'PENDING'
);
```

La fiche peut rester valide avec plus de 2 PA, mais l’état `canCastSpells` doit devenir faux lorsque la règle concernée l’impose.

---

## 18. Capacités, sorts et politiques d’usage

```sql
CREATE TABLE rules.usage_policy (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE,
    scope text NOT NULL
        CHECK (scope IN (
            'DAY', 'COMBAT', 'EVENT', 'INTERROGATION', 'TURN',
            'HOUR', 'SCENE', 'OBJECT', 'TARGET', 'UNLIMITED'
        )),
    maximum_uses integer,
    duration_seconds integer,
    cooldown_seconds integer,
    shared_counter_code text,
    reset_condition jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE rules.ability_definition (
    feature_id uuid PRIMARY KEY REFERENCES rules.feature(id),
    activation_type text,
    incantation_type text,
    targeting_type text,
    component_description text,
    usage_policy_id uuid REFERENCES rules.usage_policy(id),
    requires_channeling boolean NOT NULL DEFAULT false,
    requires_organizer boolean NOT NULL DEFAULT false,
    counts_as_spellcasting boolean NOT NULL DEFAULT false,
    affected_by_spell_fatigue boolean NOT NULL DEFAULT false,
    effect_data jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE game.ability_context (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id uuid REFERENCES game.event(id),
    context_type text NOT NULL,
    external_reference text,
    started_at timestamptz NOT NULL,
    ended_at timestamptz,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE game.ability_use (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    source_feature_id uuid REFERENCES rules.feature(id),
    source_character_effect_id uuid,
    ability_context_id uuid REFERENCES game.ability_context(id),
    target_character_id uuid REFERENCES game.character(id),
    quantity integer NOT NULL DEFAULT 1,
    used_at timestamptz NOT NULL DEFAULT now(),
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);
```

---

## 19. Académies et disciplines

```sql
CREATE TABLE academy.academy (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id),
    code text NOT NULL,
    name text NOT NULL,
    color_code text,
    description text,
    active boolean NOT NULL DEFAULT true,
    UNIQUE (ruleset_id, code)
);

CREATE TABLE academy.discipline (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    academy_id uuid NOT NULL REFERENCES academy.academy(id),
    code text NOT NULL,
    name text NOT NULL,
    description text,
    requires_registered_teacher boolean NOT NULL DEFAULT true,
    active boolean NOT NULL DEFAULT true,
    UNIQUE (academy_id, code)
);

CREATE TABLE academy.track (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    discipline_id uuid NOT NULL REFERENCES academy.discipline(id),
    code text NOT NULL,
    name text NOT NULL,
    minimum_age integer,
    maximum_age integer,
    is_default boolean NOT NULL DEFAULT false,
    organizer_approval boolean NOT NULL DEFAULT false,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    UNIQUE (discipline_id, code)
);
```

`track` gère les variantes telles que le parcours Écuyer.

---

## 20. Définition des Arcanes

```sql
CREATE TABLE academy.arcane (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    feature_id uuid NOT NULL UNIQUE REFERENCES rules.feature(id),
    track_id uuid NOT NULL REFERENCES academy.track(id),
    code text NOT NULL,
    name text NOT NULL,
    rank text NOT NULL
        CHECK (rank IN ('NOVICE_1', 'NOVICE_2', 'DISCIPLE', 'MASTER', 'GRAND_MASTER')),
    rank_order integer NOT NULL CHECK (rank_order BETWEEN 1 AND 5),
    organizer_validation_required boolean NOT NULL DEFAULT false,
    obtainable_at_creation boolean NOT NULL DEFAULT false,
    obtainable_in_game boolean NOT NULL DEFAULT true,
    exam_required boolean NOT NULL DEFAULT false,
    supervised_teaching_hours_required numeric(5,2) NOT NULL DEFAULT 0,
    personal_quest_required boolean NOT NULL DEFAULT false,
    announcement_prefix text DEFAULT 'Arcane',
    active boolean NOT NULL DEFAULT true,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    UNIQUE (track_id, rank)
);
```

La durée d’un Arcane dépend de son ordre global d’acquisition :

```sql
CREATE FUNCTION academy.required_hours(acquisition_order integer)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT CASE
        WHEN acquisition_order IN (1, 2) THEN 2
        ELSE acquisition_order
    END;
$$;
```

---

## 21. Progression académique du personnage

```sql
CREATE TABLE academy.character_discipline (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    discipline_id uuid NOT NULL REFERENCES academy.discipline(id),
    track_id uuid REFERENCES academy.track(id),
    sequence_number integer NOT NULL,
    started_at timestamptz NOT NULL DEFAULT now(),
    status text NOT NULL
        CHECK (status IN ('ACTIVE', 'PAUSED', 'COMPLETED', 'ABANDONED', 'LOCKED')),
    disciple_validated_at timestamptz,
    UNIQUE (character_id, discipline_id)
);

CREATE TABLE academy.character_arcane (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    arcane_id uuid NOT NULL REFERENCES academy.arcane(id),
    acquisition_order integer NOT NULL,
    required_hours_snapshot numeric(5,2) NOT NULL,
    completed_hours numeric(5,2) NOT NULL DEFAULT 0,
    status text NOT NULL
        CHECK (status IN (
            'LEARNING', 'PENDING_EXAM', 'PENDING_VALIDATION', 'ACTIVE',
            'REVOKED', 'LOST_ON_DEATH', 'REPLACED', 'FORGOTTEN_IN_GAME'
        )),
    acquisition_event_id uuid REFERENCES game.event(id),
    acquired_at timestamptz,
    validated_by uuid REFERENCES iam.account(id),
    validation_notes text,
    revoked_at timestamptz,
    revocation_reason text,
    UNIQUE (character_id, arcane_id)
);

ALTER TABLE game.character_feature
    ADD CONSTRAINT fk_character_feature_arcane
    FOREIGN KEY (source_character_arcane_id)
    REFERENCES academy.character_arcane(id)
    DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE game.character_pe_ledger
    ADD CONSTRAINT fk_character_pe_source_feature
    FOREIGN KEY (source_character_feature_id)
    REFERENCES game.character_feature(id)
    DEFERRABLE INITIALLY DEFERRED,
    ADD CONSTRAINT fk_character_pe_source_arcane
    FOREIGN KEY (source_character_arcane_id)
    REFERENCES academy.character_arcane(id)
    DEFERRABLE INITIALLY DEFERRED;

CREATE UNIQUE INDEX uq_character_active_arcane_order
ON academy.character_arcane(character_id, acquisition_order)
WHERE status IN ('LEARNING', 'PENDING_EXAM', 'PENDING_VALIDATION', 'ACTIVE');
```

---

## 22. Cours et apprentissage

```sql
CREATE TABLE academy.learning_entry (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    character_arcane_id uuid NOT NULL REFERENCES academy.character_arcane(id),
    event_id uuid NOT NULL REFERENCES game.event(id),
    learning_date date NOT NULL,
    period text NOT NULL
        CHECK (period IN ('MORNING', 'AFTERNOON', 'EVENING', 'EXCEPTIONAL')),
    learning_type text NOT NULL
        CHECK (learning_type IN (
            'COURSE', 'PRACTICE', 'RESEARCH', 'EXAM', 'SUPERVISED_TEACHING'
        )),
    duration_hours numeric(4,2) NOT NULL CHECK (duration_hours > 0),
    teacher_character_id uuid REFERENCES game.character(id),
    validated_by_account_id uuid REFERENCES iam.account(id),
    validation_status text NOT NULL DEFAULT 'PENDING'
        CHECK (validation_status IN ('PENDING', 'VALIDATED', 'REJECTED', 'CANCELLED')),
    client_operation_id uuid UNIQUE,
    notes text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE academy.learning_exception (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    event_id uuid NOT NULL REFERENCES game.event(id),
    exception_date date NOT NULL,
    exception_type text NOT NULL,
    maximum_hours numeric(4,2) NOT NULL,
    approved_by uuid REFERENCES iam.account(id),
    reason text NOT NULL
);
```

Règles de validation :

- maximum normal d’une heure par demi-journée ;
- maximum normal de deux heures par journée ;
- à partir de la troisième heure nécessaire à un Arcane, la pratique ou la recherche peuvent être comptabilisées ;
- une exception explicite permet deux cours consécutifs ;
- l’enseignant doit posséder un statut actif approprié dans la discipline ;
- la discipline doit avoir un responsable déclaré pour l’événement si cette exigence est active.

---

## 23. Examens, quêtes et statuts académiques

```sql
CREATE TABLE academy.assessment (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_arcane_id uuid NOT NULL REFERENCES academy.character_arcane(id),
    assessment_type text NOT NULL
        CHECK (assessment_type IN (
            'EXAM', 'SUPERVISED_TEACHING', 'PERSONAL_QUEST',
            'RECTOR_APPROVAL', 'ORGANIZER_APPROVAL', 'REGISTRATION'
        )),
    status text NOT NULL
        CHECK (status IN ('PENDING', 'PASSED', 'FAILED', 'WAIVED')),
    assessor_character_id uuid REFERENCES game.character(id),
    approved_by uuid REFERENCES iam.account(id),
    event_id uuid REFERENCES game.event(id),
    completed_at timestamptz,
    notes text
);

CREATE TABLE academy.role_status (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    discipline_id uuid NOT NULL REFERENCES academy.discipline(id),
    role text NOT NULL
        CHECK (role IN ('STUDENT', 'DISCIPLE', 'MASTER', 'GRAND_MASTER', 'RECTOR')),
    status text NOT NULL
        CHECK (status IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'DEMOTED', 'EXPIRED', 'REVOKED')),
    valid_from timestamptz NOT NULL,
    valid_until timestamptz,
    approved_by uuid REFERENCES iam.account(id),
    demotion_reason text,
    source_character_arcane_id uuid REFERENCES academy.character_arcane(id)
);

CREATE UNIQUE INDEX uq_active_academic_role
ON academy.role_status(character_id, discipline_id, role)
WHERE status = 'ACTIVE';
```

Pour devenir Maître : heures requises, examen réussi, une heure d’enseignement supervisé et enregistrement.  
Pour devenir Grand Maître : prérequis de rang, quête personnelle, validation du recteur, validation Orga et ratio autorisé.

---

## 24. Enseignements donnés et obligations

```sql
CREATE TABLE academy.teaching_entry (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_character_id uuid NOT NULL REFERENCES game.character(id),
    discipline_id uuid NOT NULL REFERENCES academy.discipline(id),
    event_id uuid NOT NULL REFERENCES game.event(id),
    teaching_date date NOT NULL,
    duration_hours numeric(4,2) NOT NULL CHECK (duration_hours > 0),
    student_count integer NOT NULL DEFAULT 0 CHECK (student_count >= 0),
    supervising_grand_master_id uuid REFERENCES game.character(id),
    counts_for_master_exam boolean NOT NULL DEFAULT false,
    counts_for_daily_obligation boolean NOT NULL DEFAULT true,
    validated_by uuid REFERENCES iam.account(id),
    notes text
);

CREATE TABLE game.character_event_attendance (
    character_id uuid NOT NULL REFERENCES game.character(id),
    event_id uuid NOT NULL REFERENCES game.event(id),
    attendance_status text NOT NULL
        CHECK (attendance_status IN ('PRESENT', 'PARTIAL', 'ABSENT', 'EXCUSED')),
    arrived_at timestamptz,
    departed_at timestamptz,
    PRIMARY KEY (character_id, event_id)
);
```

Un traitement de clôture d’événement doit détecter :

- Maître présent sans enseignement : rétrogradation Disciple ;
- Grand Maître présent sans enseignement : rétrogradation Maître ;
- absence à deux foires d’été consécutives : perte du statut sauf dérogation ;
- suppression des gains attachés au rang perdu ;
- éventuel passage du personnage à `NEEDS_REBUILD` si une rétrocession de PE est annulée.

---

## 25. Moteur générique d’effets

```sql
CREATE TABLE rules.effect_definition (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id),
    code text NOT NULL,
    name text NOT NULL,
    effect_type text NOT NULL
        CHECK (effect_type IN (
            'GRANT_FEATURE', 'GRANT_FEATURE_RANK', 'GRANT_CHOICE_FEATURE',
            'PE_REBATE', 'PE_COST_REDUCTION', 'GRANT_ABILITY',
            'GRANT_ANNOUNCEMENT', 'GRANT_IMMUNITY', 'GRANT_RESISTANCE',
            'MODIFY_ABILITY', 'MODIFY_SPELL', 'STAT_MODIFIER',
            'ALLOW_WITHOUT_ARCHETYPE', 'IGNORE_PREREQUISITE',
            'TEMPORARY_RACE', 'TEMPORARY_TRANSFORMATION',
            'CONTEXTUAL_ABILITY', 'GAME_SYSTEM_MODIFIER', 'CUSTOM'
        )),
    target_feature_id uuid REFERENCES rules.feature(id),
    target_stat_id uuid REFERENCES rules.stat_definition(id),
    usage_policy_id uuid REFERENCES rules.usage_policy(id),
    value numeric,
    parameters jsonb NOT NULL DEFAULT '{}'::jsonb,
    requires_target_owned boolean NOT NULL DEFAULT false,
    requires_material_components boolean NOT NULL DEFAULT false,
    counts_as_magic boolean,
    organizer_validation_required boolean NOT NULL DEFAULT false,
    active boolean NOT NULL DEFAULT true,
    UNIQUE (ruleset_id, code)
);

CREATE TABLE academy.arcane_effect (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    arcane_id uuid NOT NULL REFERENCES academy.arcane(id),
    effect_definition_id uuid NOT NULL REFERENCES rules.effect_definition(id),
    application_timing text NOT NULL
        CHECK (application_timing IN (
            'ON_ACQUISITION', 'WHILE_ACTIVE', 'ON_ACTIVATION', 'ON_VALIDATION'
        )),
    selection_required boolean NOT NULL DEFAULT false,
    choice_group_code text,
    exclusive_group text,
    stack_policy text NOT NULL DEFAULT 'NON_STACKING'
        CHECK (stack_policy IN (
            'STACKING', 'NON_STACKING', 'HIGHEST_ONLY',
            'LOWEST_COST_ONLY', 'REPLACE_PREVIOUS'
        )),
    parameters_override jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE game.character_effect (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    source_character_arcane_id uuid REFERENCES academy.character_arcane(id),
    source_character_feature_id uuid REFERENCES game.character_feature(id),
    arcane_effect_id uuid REFERENCES academy.arcane_effect(id),
    effect_definition_id uuid NOT NULL REFERENCES rules.effect_definition(id),
    selected_feature_id uuid REFERENCES rules.feature(id),
    selected_value jsonb,
    status text NOT NULL
        CHECK (status IN (
            'PENDING_CHOICE', 'PENDING_VALIDATION', 'ACTIVE',
            'SUSPENDED', 'REVOKED', 'EXPIRED'
        )),
    activated_at timestamptz,
    revoked_at timestamptz
);
```

Chaque gain doit conserver sa source. Une compétence académique ne doit jamais apparaître comme un achat ordinaire sans lien vers l’Arcane.

---

## 26. Conditions contextuelles et transformations

```sql
CREATE TABLE rules.effect_condition (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    effect_definition_id uuid NOT NULL REFERENCES rules.effect_definition(id),
    condition_type text NOT NULL
        CHECK (condition_type IN (
            'LOCATION_TYPE', 'EQUIPMENT_TYPE', 'WEAPON_TYPE', 'TARGET_TYPE',
            'ACTION_SUCCEEDED', 'MINIMUM_DURATION', 'PERFORMANCE_ACTIVE',
            'RITUAL_ACTIVE', 'OBSERVATION_COMPLETED', 'DIVINATION_COMPLETED',
            'CUSTOM'
        )),
    parameters jsonb NOT NULL,
    error_message text
);

CREATE TABLE game.temporary_character_state (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    source_character_effect_id uuid NOT NULL REFERENCES game.character_effect(id),
    state_type text NOT NULL
        CHECK (state_type IN ('TEMPORARY_RACE', 'TRANSFORMATION', 'STAT_OVERRIDE', 'CONDITION')),
    target_feature_id uuid REFERENCES rules.feature(id),
    parameters jsonb NOT NULL DEFAULT '{}'::jsonb,
    started_at timestamptz NOT NULL,
    expires_at timestamptz,
    ended_at timestamptz,
    termination_effect jsonb
);
```

Exemples : lieu de pouvoir, observation d’une carte stellaire, tir réussi, chant actif, transformation en Mort-vivant ou aspect de Liche.

---

## 27. Échanges d’Arcanes

```sql
CREATE TABLE academy.arcane_conversion_rule (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    source_arcane_id uuid NOT NULL REFERENCES academy.arcane(id),
    target_arcane_id uuid NOT NULL REFERENCES academy.arcane(id),
    minimum_age integer,
    requires_in_game_action boolean NOT NULL DEFAULT false,
    required_action text,
    organizer_approval_required boolean NOT NULL DEFAULT false,
    transfer_learning_hours boolean NOT NULL DEFAULT true,
    transfer_acquisition_order boolean NOT NULL DEFAULT true
);

CREATE TABLE academy.character_arcane_conversion (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    source_character_arcane_id uuid NOT NULL REFERENCES academy.character_arcane(id),
    target_character_arcane_id uuid NOT NULL REFERENCES academy.character_arcane(id),
    event_id uuid REFERENCES game.event(id),
    approved_by uuid REFERENCES iam.account(id),
    converted_at timestamptz NOT NULL DEFAULT now(),
    notes text
);
```

---

## 28. Scriptorium et recherche académique

Cette partie peut être livrée après le MVP, mais le modèle doit être prévu.

```sql
CREATE TABLE academy.document (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    discipline_id uuid REFERENCES academy.discipline(id),
    arcane_id uuid REFERENCES academy.arcane(id),
    document_type text NOT NULL
        CHECK (document_type IN (
            'DISCIPLINE_PRESENTATION', 'COURSE_PLAN', 'ESSENTIAL_KNOWLEDGE',
            'COUNCIL_DECISION', 'RESEARCH_REPORT', 'BIBLIOGRAPHY'
        )),
    title text NOT NULL,
    storage_key text NOT NULL,
    status text NOT NULL
        CHECK (status IN ('DRAFT', 'SUBMITTED', 'VALIDATED', 'REJECTED', 'WITHDRAWN')),
    submitted_by uuid REFERENCES iam.account(id),
    validated_by uuid REFERENCES iam.account(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    validated_at timestamptz
);

CREATE TABLE academy.research_project (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    discipline_id uuid NOT NULL REFERENCES academy.discipline(id),
    research_type text NOT NULL
        CHECK (research_type IN ('APPLIED', 'FUNDAMENTAL')),
    title text NOT NULL,
    description text NOT NULL,
    status text NOT NULL
        CHECK (status IN (
            'PROPOSED', 'ACTIVE', 'PAUSED', 'SUBMITTED', 'VALIDATED', 'REJECTED', 'COMPLETED'
        )),
    initiated_by_character_id uuid NOT NULL REFERENCES game.character(id),
    requires_duty_quarter boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz
);

CREATE TABLE academy.research_participant (
    research_project_id uuid NOT NULL REFERENCES academy.research_project(id),
    character_id uuid NOT NULL REFERENCES game.character(id),
    role text NOT NULL,
    joined_at timestamptz NOT NULL DEFAULT now(),
    left_at timestamptz,
    PRIMARY KEY (research_project_id, character_id)
);
```

Une contrainte métier interdit à un personnage de participer à plusieurs recherches fondamentales actives simultanément.

---

## 29. Validation des règles

### 29.1 Catalogue de règles de validation

```sql
CREATE TABLE rules.validation_rule (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ruleset_id uuid NOT NULL REFERENCES rules.ruleset(id),
    code text NOT NULL,
    scope text NOT NULL
        CHECK (scope IN (
            'PLAYER', 'CHARACTER', 'FEATURE_SELECTION',
            'LOADOUT', 'ABILITY_USE', 'ACADEMIC_PROGRESS'
        )),
    severity text NOT NULL
        CHECK (severity IN ('ERROR', 'WARNING', 'INFO')),
    engine text NOT NULL DEFAULT 'JSON_LOGIC'
        CHECK (engine IN ('JSON_LOGIC', 'BUILT_IN')),
    expression jsonb,
    built_in_handler text,
    message_template text NOT NULL,
    priority integer NOT NULL DEFAULT 100,
    active boolean NOT NULL DEFAULT true,
    UNIQUE (ruleset_id, code)
);
```

### 29.2 Validations minimales

| Code | Règle |
|---|---|
| `PE_BUDGET` | Dépenses nettes inférieures ou égales aux PE du joueur |
| `FEATURE_PREREQUISITES` | Tous les prérequis sont satisfaits |
| `CATEGORY_ACCESS` | Catégorie générique ou accès accordé |
| `FEATURE_COST` | Coût payé égal au tarif applicable |
| `MAX_FEATURE_RANK` | Rang maximal respecté |
| `UNIQUE_MECHANICAL_RACE` | Une seule race mécanique active |
| `RACE_VISUAL_REQUIREMENTS` | Prérequis visuels confirmés |
| `ORG_APPROVAL` | Validation Orga obtenue lorsque requise |
| `MAX_HP` | 5 PV maximum normal, sauf exception |
| `MAX_ARMOR` | 5 PA maximum normal |
| `MAX_MAGIC_ARMOR` | 1 PA magique maximum normal |
| `SPELL_ACCESS` | Accès normal ou dérogation valide |
| `SPELL_LOADOUT` | Équipement compatible avec le lancement |
| `CHOICE_REQUIRED` | Tous les choix obligatoires sont renseignés |
| `RACIAL_EVOLUTION` | Non sélectionnable à la création |
| `ACADEMIC_MAX_ARCANES` | 11 Arcanes actifs maximum |
| `ACADEMIC_MAX_DISCIPLINES` | 3 disciplines maximum |
| `ACADEMIC_RANK_ORDER` | Deux Novices, puis Disciple, Maître, Grand Maître |
| `ACADEMIC_SWITCH_RULE` | Discipline précédente validée Disciple avant changement |
| `ACADEMIC_MAX_MASTERS` | Deux maîtrises maximum |
| `ACADEMIC_GRAND_MASTER_EXCLUSIVE` | Un Grand Maître, aucune autre maîtrise |
| `ACADEMIC_DAILY_HOURS` | Maximum normal de deux heures par jour |
| `ACADEMIC_HALF_DAY_HOURS` | Maximum normal d’une heure par demi-journée |
| `TEACHER_AUTHORIZED` | Enseignant actif dans la discipline |
| `MASTER_DAILY_TEACHING` | Obligation journalière respectée |

### 29.3 Résultat de validation

```ts
export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  infos: ValidationIssue[];
  calculatedPe: {
    playerAvailable: number;
    purchases: number;
    rebates: number;
    remaining: number;
  };
  calculatedStats: CalculatedStat[];
  capabilities: {
    canCastSpells: boolean;
    accessibleCategories: string[];
  };
}
```

Le moteur doit être déterministe et testable sans accès HTTP.

---

## 30. Transactions métier indispensables

### 30.1 Achat d’une compétence

Dans une transaction PostgreSQL :

1. verrouiller le personnage ;
2. vérifier son état modifiable ;
3. charger les règles et possessions ;
4. calculer le coût applicable ;
5. vérifier le prérequis et le budget ;
6. insérer `character_feature` ;
7. insérer la transaction PE ;
8. appliquer les gains dérivés ;
9. valider l’ensemble de la fiche ;
10. créer une révision et un événement d’audit.

### 30.2 Validation d’un Arcane

1. verrouiller `character_arcane` ;
2. recalculer les heures validées ;
3. vérifier le rang précédent ;
4. vérifier examens et validations ;
5. vérifier les plafonds académiques ;
6. passer l’Arcane à `ACTIVE` ;
7. créer les `character_effect` ;
8. appliquer les compétences offertes et remboursements ;
9. créer ou mettre à jour le statut académique ;
10. créer une révision et un audit.

### 30.3 Mort d’un personnage

1. passer le personnage à `DEAD` ;
2. passer les Arcanes actifs à `LOST_ON_DEATH` ;
3. révoquer les effets académiques ;
4. inverser les rétrocessions de PE académiques ;
5. clôturer les états temporaires ;
6. créer une révision finale ;
7. ne jamais supprimer la fiche.

---

## 31. Historique, audit et concurrence

```sql
CREATE TABLE audit.character_revision (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES game.character(id),
    revision_number integer NOT NULL,
    change_type text NOT NULL,
    changed_by uuid REFERENCES iam.account(id),
    change_reason text,
    snapshot jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (character_id, revision_number)
);

CREATE TABLE audit.event_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_type text NOT NULL,
    aggregate_id uuid NOT NULL,
    event_type text NOT NULL,
    actor_account_id uuid REFERENCES iam.account(id),
    correlation_id uuid,
    client_operation_id uuid,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    occurred_at timestamptz NOT NULL DEFAULT now()
);
```

Utiliser un verrouillage optimiste :

- le client envoie `revisionNumber` ;
- l’API effectue `UPDATE ... WHERE revision_number = :expected` ;
- absence de ligne mise à jour : `409 CONFLICT` ;
- le client affiche les deux versions et propose une résolution.

---

## 32. API REST

Préfixe : `/api/v1`.

### 32.1 Authentification

```text
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
GET    /auth/me
```

### 32.2 Joueurs et PE

```text
GET    /players/me
GET    /players/me/xp-ledger
GET    /players/:id
POST   /players/:id/xp-adjustments           ORGANIZER
```

### 32.3 Personnages

```text
GET    /characters
POST   /characters
GET    /characters/:id
PATCH  /characters/:id
POST   /characters/:id/submit
POST   /characters/:id/validate              ORGANIZER
POST   /characters/:id/reject                ORGANIZER
POST   /characters/:id/activate
POST   /characters/:id/retire
POST   /characters/:id/death                 ORGANIZER
GET    /characters/:id/validation
GET    /characters/:id/revisions
```

### 32.4 Sélections

```text
POST   /characters/:id/features
PATCH  /characters/:id/features/:featureId
DELETE /characters/:id/features/:featureId
PUT    /characters/:id/features/:featureId/choices
PUT    /characters/:id/languages
PUT    /characters/:id/loadout
```

### 32.5 Catalogue

```text
GET    /rulesets/active
GET    /rulesets/:id/catalog
GET    /rulesets/:id/features
GET    /rulesets/:id/features/:code
GET    /rulesets/:id/languages
GET    /rulesets/:id/academies
```

### 32.6 Académies

```text
GET    /characters/:id/academic-progress
POST   /characters/:id/disciplines
POST   /characters/:id/arcanes/:arcaneId/start
POST   /academic/learning-entries
POST   /academic/learning-entries/:id/validate
POST   /academic/learning-entries/:id/reject
POST   /characters/:id/arcanes/:arcaneId/validate
POST   /characters/:id/arcanes/:arcaneId/revoke
POST   /characters/:id/arcanes/convert
GET    /academies/:academyId/disciplines
GET    /disciplines/:disciplineId/students
GET    /disciplines/:disciplineId/teachers
POST   /academic/teaching-entries
POST   /academic/assessments
```

### 32.7 Synchronisation hors ligne

```text
POST   /sync/batch
GET    /sync/changes?cursor=<cursor>
```

Chaque mutation hors ligne doit avoir un `clientOperationId` UUID, permettant l’idempotence.

---

## 33. Exemple de DTO de personnage

```json
{
  "id": "uuid",
  "name": "Hector",
  "status": "DRAFT",
  "ruleset": "KANDORYA_2026",
  "revisionNumber": 7,
  "pe": {
    "playerAvailable": 24,
    "purchases": 22,
    "academicRebates": 4,
    "remaining": 6
  },
  "race": {
    "code": "ELF",
    "mechanical": true
  },
  "archetypes": ["ERUDITE", "MAGICIAN"],
  "features": [],
  "stats": {
    "maxHp": 3,
    "armor": 0,
    "magicalArmor": 0,
    "pugilat": 0,
    "bloodPerDay": 2
  },
  "capabilities": {
    "canCastSpells": true,
    "accessibleCategories": ["GENERIC", "KNOWLEDGE", "MAGIC"]
  },
  "academicProgress": {
    "arcaneCount": 4,
    "disciplineCount": 1,
    "disciplines": []
  },
  "validation": {
    "valid": true,
    "errors": [],
    "warnings": []
  }
}
```

---

## 34. Application React + Ionic

### 34.1 Arborescence frontend

```text
src/
├── app/
│   ├── App.tsx
│   ├── routes.tsx
│   └── providers.tsx
├── features/
│   ├── auth/
│   ├── characters/
│   ├── character-builder/
│   ├── rules-catalog/
│   ├── academies/
│   ├── teaching/
│   ├── organizer-validation/
│   └── sync/
├── components/
├── hooks/
├── services/
│   ├── api/
│   ├── offline/
│   └── sync/
├── stores/
├── schemas/
├── theme/
└── tests/
```

### 34.2 Écrans joueur

1. connexion ;
2. tableau de bord ;
3. liste des personnages ;
4. assistant de création ;
5. fiche détaillée ;
6. budget de PE ;
7. catalogue filtrable ;
8. compétences et prérequis ;
9. sorts et capacités ;
10. langues ;
11. équipement ;
12. progression académique ;
13. historique ;
14. statut de synchronisation.

### 34.3 Assistant de création

Étapes recommandées :

```text
Identité
→ Race
→ Archétypes
→ Compétences génériques
→ Compétences par catégories ouvertes
→ Sorts, prières et cérémonies
→ Langues et choix obligatoires
→ Équipement
→ Récapitulatif PE et statistiques
→ Validation locale
→ Soumission
```

Le bandeau de budget PE reste visible. Toute option doit afficher :

- coût normal ;
- coût applicable ;
- origine de la réduction ;
- prérequis remplis ou manquants ;
- effets accordés ;
- impact sur les statistiques.

### 34.4 Écrans enseignant

- scanner ou rechercher un élève ;
- afficher l’Arcane en cours ;
- saisir une durée ;
- choisir cours, pratique ou recherche ;
- signer la validation ;
- consulter les validations hors ligne en attente ;
- voir l’obligation journalière d’enseignement.

### 34.5 Écrans organisateur

- file de personnages à valider ;
- différence entre deux révisions ;
- erreurs et avertissements expliqués ;
- approbation des races ou capacités spéciales ;
- gestion des PE ;
- gestion des Arcanes et rétrogradations ;
- tableau de bord des disciplines ;
- administration du catalogue ;
- journal d’audit.

---

## 35. Composants Ionic recommandés

| Usage | Composant |
|---|---|
| Structure | `IonApp`, `IonPage`, `IonHeader`, `IonContent` |
| Navigation | `IonTabs`, `IonRouterOutlet`, `IonMenu` |
| Listes | `IonList`, `IonItem`, `IonVirtualScroll` ou virtualisation React |
| Formulaires | `IonInput`, `IonSelect`, `IonCheckbox`, `IonRadioGroup` |
| Progression | `IonProgressBar`, `IonStepper` personnalisé |
| Validation | `IonBadge`, `IonChip`, `IonNote` |
| Actions | `IonButton`, `IonFab` |
| Confirmation | `IonAlert`, `IonModal` |
| État réseau | `IonToast`, bandeau persistant personnalisé |
| Rafraîchissement | `IonRefresher` |
| Chargement | `IonSkeletonText`, `IonLoading` |

Pour les grandes listes de compétences, utiliser une virtualisation compatible avec Ionic plutôt qu’un rendu complet.

---

## 36. Gestion de l’état frontend

- **TanStack Query** : cache des données serveur, invalidation, reprise réseau ;
- **React Hook Form** : formulaires ;
- **Zod** : validation structurelle partagée ;
- **Zustand** : état purement local de l’assistant ;
- ne pas dupliquer l’intégralité du personnage dans plusieurs stores ;
- conserver la version serveur, le brouillon local et les opérations non synchronisées séparément.

Clés de requêtes :

```ts
['character', characterId]
['character-validation', characterId, revisionNumber]
['catalog', rulesetId]
['academic-progress', characterId]
['sync-status']
```

---

## 37. Mode hors ligne et synchronisation

### 37.1 Données stockées localement

- compte courant minimal ;
- catalogue du ruleset actif ;
- fiches consultées ;
- progression académique ;
- liste des élèves autorisés pour un enseignant ;
- opérations en attente ;
- dernier curseur de synchronisation.

### 37.2 Tables IndexedDB

```ts
interface OfflineDatabase {
  characters: CharacterCacheRow;
  catalogItems: CatalogCacheRow;
  academicProgress: AcademicProgressCacheRow;
  pendingOperations: PendingOperationRow;
  syncMetadata: SyncMetadataRow;
}
```

### 37.3 Opération hors ligne

```ts
interface PendingOperation {
  id: string;                 // clientOperationId
  entityType: string;
  entityId: string;
  operationType: string;
  expectedRevision?: number;
  payload: unknown;
  createdAt: string;
  attempts: number;
  status: 'PENDING' | 'SYNCING' | 'CONFLICT' | 'FAILED';
}
```

### 37.4 Stratégie de conflit

- saisie d’heure de cours : idempotence par `clientOperationId` ;
- modification de fiche : verrouillage optimiste par `revisionNumber` ;
- conflit simple sans recouvrement : fusion automatique ;
- conflit sur le même champ : résolution manuelle ;
- validation Orga ou Académie : le serveur reste autoritaire ;
- ne jamais supprimer silencieusement une opération locale rejetée.

### 37.5 Indication visuelle

L’interface doit distinguer :

- synchronisé ;
- enregistré uniquement sur l’appareil ;
- synchronisation en cours ;
- rejeté ;
- conflit à résoudre.

---

## 38. Sécurité

- mots de passe avec Argon2id si authentification interne ;
- access token court, refresh token rotatif et révocable ;
- cookies `HttpOnly`, `Secure`, `SameSite` pour le web si possible ;
- contrôle RBAC et contrôle de propriété de ressource ;
- limitation de débit sur authentification et mutations sensibles ;
- validation Zod côté client et DTO/pipe côté serveur ;
- requêtes paramétrées exclusivement ;
- chiffrement TLS ;
- secrets dans un gestionnaire de secrets ;
- audit obligatoire pour PE, validations, morts, révocations et changements de règles ;
- données personnelles minimales ;
- export et suppression logique compatibles avec les obligations de protection des données ;
- pièces jointes analysées et limitées par type/taille.

---

## 39. Performance et indexation

Index indispensables :

```sql
CREATE INDEX ix_character_player_status
    ON game.character(player_id, status);

CREATE INDEX ix_character_feature_active
    ON game.character_feature(character_id, active);

CREATE INDEX ix_character_arcane_status
    ON academy.character_arcane(character_id, status);

CREATE INDEX ix_learning_entry_arcane_status
    ON academy.learning_entry(character_arcane_id, validation_status);

CREATE INDEX ix_learning_entry_teacher_date
    ON academy.learning_entry(teacher_character_id, learning_date);

CREATE INDEX ix_role_status_discipline
    ON academy.role_status(discipline_id, role, status);

CREATE INDEX ix_audit_aggregate
    ON audit.event_log(aggregate_type, aggregate_id, occurred_at DESC);
```

Le catalogue peut être mis en cache par `rulesetId` avec un ETag. Les calculs de fiche doivent être rapides mais ne doivent pas reposer uniquement sur une vue matérialisée, car l’utilisateur attend un résultat immédiat après chaque choix.

---

## 40. Sauvegardes et exploitation PostgreSQL

- sauvegarde logique quotidienne ;
- sauvegarde physique et archivage WAL pour restauration temporelle ;
- réplication ou service PostgreSQL managé en production ;
- environnement séparé : développement, test, préproduction, production ;
- aucune migration destructive sans sauvegarde et procédure de retour ;
- migrations exécutées une seule fois par pipeline ;
- données de règles importées par seeds idempotents ;
- test automatique de restauration au moins trimestriel.

---

## 41. Tests

### 41.1 Tests unitaires du domaine

Cas obligatoires :

- personnage sans archétype avec compétence générique ;
- compétence interdite faute d’archétype ;
- deux archétypes valides ;
- coût racial réduit ;
- compétence accordée gratuitement ;
- prérequis à plusieurs niveaux ;
- plafond de PV ;
- Magicien avec 3 PA : fiche valide mais sort inutilisable ;
- capacité raciale reproduisant un sort sans magie ;
- 11 Arcanes valides, 12e refusé ;
- troisième discipline valide, quatrième refusée ;
- Maître dans deux disciplines, troisième refusée ;
- Grand Maître avec autre Maître refusé ;
- rétrocession PE appliquée puis inversée ;
- mort supprimant tous les Arcanes ;
- cours hors ligne synchronisé une seule fois ;
- conflit de révision.

### 41.2 Tests d’intégration PostgreSQL

Utiliser une vraie instance PostgreSQL éphémère, pas SQLite. Tester :

- migrations ;
- contraintes ;
- transactions concurrentes ;
- verrouillage optimiste ;
- idempotence ;
- performances des requêtes principales.

### 41.3 Tests E2E

Scénarios Playwright :

1. créer un personnage complet ;
2. provoquer puis corriger une erreur de PE ;
3. soumettre et valider la fiche ;
4. commencer un Arcane ;
5. enregistrer deux heures hors ligne ;
6. reconnecter et synchroniser ;
7. valider l’Arcane et constater le gain ;
8. rétrograder et constater le retrait du gain.

---

## 42. CI/CD

Pipeline recommandé :

```text
lint
→ typecheck
→ tests unitaires
→ tests d’intégration PostgreSQL
→ build API
→ build Ionic web
→ tests E2E
→ analyse de sécurité
→ image Docker
→ migrations préproduction
→ déploiement préproduction
→ validation manuelle
→ migrations production
→ déploiement production
```

Pour les applications natives :

- build Capacitor Android/iOS depuis un tag ;
- signature dans le pipeline sécurisé ;
- distribution interne avant publication ;
- version de l’application affichée avec le `ruleset` téléchargé.

---

## 43. Données initiales et import des règles

Ne pas saisir les règles directement dans des migrations longues et opaques. Utiliser des fichiers structurés :

```text
database/seeds/kandorya-2026/
├── categories.json
├── stats.json
├── races.json
├── archetypes.json
├── skills.json
├── spells.json
├── languages.json
├── requirements.json
├── cost-rules.json
├── grants.json
├── academies.json
├── disciplines.json
├── arcanes.json
├── effects.json
└── validation-rules.json
```

Exemple d’Arcane :

```json
{
  "code": "COMBAT_MELEE_NOVICE_1",
  "discipline": "COMBAT_MELEE",
  "rank": "NOVICE_1",
  "effects": [
    {
      "type": "PE_REBATE",
      "target": "ARCHETYPE_FIGHTER",
      "value": 2,
      "requiresTargetOwned": true
    }
  ]
}
```

Le script d’import doit :

- valider le JSON avec Zod ;
- résoudre les codes en UUID ;
- effectuer des `upsert` idempotents ;
- refuser les références inconnues ;
- produire un rapport ;
- calculer une empreinte SHA-256 du catalogue importé.

---

## 44. Règles à clarifier avec l’organisation avant production

Certaines formulations doivent être confirmées avant de figer le comportement :

1. une réduction académique « vous coûte -2 PE » rembourse-t-elle uniquement un élément déjà possédé ou peut-elle s’appliquer à un achat futur ?
2. le changement de discipline après Disciple s’applique-t-il seulement à la discipline immédiatement précédente ou à toute discipline commencée ?
3. le ratio d’un Grand Maître pour trois Maîtres compte-t-il les Maîtres actifs présents, inscrits globalement ou présents à l’événement ?
4. lors d’une rétrogradation, quels gains des rangs inférieurs sont conservés ?
5. la perte des Arcanes à la mort inverse-t-elle systématiquement toutes les réductions de PE ?
6. un personnage devenu invalide après révocation doit-il désactiver des compétences automatiquement ou passer en régularisation manuelle ?
7. les deux Arcanes de Novice sont-ils toujours ordonnés Novice 1 puis Novice 2 ou peuvent-ils être choisis dans un ordre libre ?
8. quelles validations nécessitent une signature Orga obligatoire et lesquelles peuvent être validées par un Maître ou Grand Maître ?

Ces points doivent être stockés sous forme de paramètres du `ruleset` lorsque c’est possible.

---

## 45. Plan d’implémentation

### Phase 1 — Fondations

- monorepo ;
- PostgreSQL et migrations ;
- IAM ;
- ruleset ;
- joueurs et PE ;
- catalogue minimal ;
- CI.

### Phase 2 — Créateur de personnage

- API personnage ;
- races, archétypes, compétences ;
- coûts et prérequis ;
- calcul de statistiques ;
- assistant Ionic ;
- soumission et validation.

### Phase 3 — Académies

- Académies, disciplines, parcours et Arcanes ;
- heures de cours ;
- validations ;
- effets académiques ;
- statuts et rétrogradations.

### Phase 4 — Hors ligne

- IndexedDB ;
- cache de catalogue ;
- file d’opérations ;
- synchronisation ;
- conflits ;
- QR codes.

### Phase 5 — Exploitation avancée

- compteurs en jeu ;
- Scriptorium ;
- recherches ;
- statistiques ;
- exports ;
- applications natives.

---

## 46. Critères d’acceptation globaux

Le projet est considéré fonctionnel lorsque :

- chaque coût et gain peut être expliqué à l’utilisateur ;
- aucune sélection invalide ne peut être validée silencieusement ;
- un administrateur peut publier un nouveau ruleset sans recompilation du frontend ;
- une fiche validée reste reproductible avec son ancienne version des règles ;
- la perte d’un Arcane retire tous ses effets et rétablit correctement les PE ;
- les mutations hors ligne sont idempotentes ;
- tout changement sensible est audité ;
- les règles centrales sont couvertes par des tests automatisés ;
- l’application reste utilisable sur écran mobile avec réseau absent ou instable ;
- PostgreSQL peut être restauré à un instant donné après incident.

---

## 47. Commandes initiales indicatives

```bash
# Frontend Ionic React
npm install -g @ionic/cli
ionic start mobile-web tabs --type=react

# Dépendances frontend
npm install @tanstack/react-query react-hook-form zod @hookform/resolvers zustand dexie

# Backend NestJS
npm install -g @nestjs/cli
nest new api

# PostgreSQL et ORM
npm install drizzle-orm pg
npm install -D drizzle-kit @types/pg
```

Les versions exactes doivent être verrouillées dans le fichier de dépendances et mises à jour après validation des tests.

---

## 48. Références techniques

- React : https://react.dev/
- Ionic React : https://ionicframework.com/docs/react/overview
- Ionic Framework : https://ionicframework.com/docs/
- Capacitor : https://capacitorjs.com/docs/
- PostgreSQL : https://www.postgresql.org/docs/current/
- NestJS : https://docs.nestjs.com/
- Drizzle ORM PostgreSQL : https://orm.drizzle.team/docs/get-started/postgresql

---

## 49. Décision d’architecture finale

La solution recommandée est une application **React + Ionic + Capacitor**, connectée à une **API NestJS** et une base **PostgreSQL**. Le modèle de données sépare strictement :

1. les comptes et autorisations ;
2. les joueurs et leurs PE ;
3. le catalogue versionné des règles ;
4. les personnages et leurs sélections ;
5. les effets calculés et leurs sources ;
6. les Académies et leur progression en jeu ;
7. les usages temporaires ;
8. les validations, révisions et audits.

Cette séparation garantit la traçabilité, la réversibilité des gains académiques, l’évolutivité des règles et la possibilité de faire fonctionner l’application hors ligne pendant un événement.

---

# Annexe A — Catalogue académique 2026 à encoder

Cette annexe décrit les données fonctionnelles à transformer en seeds. Les codes proposés sont techniques et peuvent être adaptés, mais doivent rester stables après publication.

> **Point à confirmer :** le document présente deux lignes « Novice » par discipline sans toujours les numéroter. Le modèle considère la première ligne comme `NOVICE_1` et la seconde comme `NOVICE_2`.

## A.1 Académie des Combats

### A.1.1 Combat au corps à corps — `COMBAT_MELEE`

| Rang | Code proposé | Gains à encoder |
|---|---|---|
| Novice 1 | `COMBAT_MELEE_N1` | Rétrocession de 2 PE sur `ARCHETYPE_FIGHTER`, cible déjà possédée |
| Novice 2 | `COMBAT_MELEE_N2` | Gain de `SKILL_CONSTITUTION`, niveau 1 |
| Disciple | `COMBAT_MELEE_DISCIPLE` | Rétrocession de 2 PE sur `SKILL_DODGE`, cible déjà possédée |
| Maître | `COMBAT_MELEE_MASTER` | `ARCANE_DISARM`, 1/combat ; `ARCANE_PUSH_5`, 1/combat |
| Grand Maître | `COMBAT_MELEE_GRAND_MASTER` | Résistance partagée 1/combat au choix contre Intimidation ou Brise ; `ARCANE_ARMOR_PIERCE`, 3/jour |

### A.1.2 Combat à distance — `COMBAT_RANGED`

| Rang | Code proposé | Gains à encoder |
|---|---|---|
| Novice 1 | `COMBAT_RANGED_N1` | Choix permanent non cumulable : rétrocession de 2 PE sur `ARCHETYPE_FIGHTER` ou `ARCHETYPE_CRAFTER`, cible déjà possédée |
| Novice 2 | `COMBAT_RANGED_N2` | Gain de `SKILL_HUNTER` |
| Disciple | `COMBAT_RANGED_DISCIPLE` | Rétrocession de 2 PE sur `SKILL_SURVIVAL_INSTINCT`, cible déjà possédée |
| Maître | `COMBAT_RANGED_MASTER` | Sur un tir qui touche : `ARCANE_PLANTED` et `ARCANE_PUSH_5`, compteur partagé 1/combat |
| Grand Maître | `COMBAT_RANGED_GRAND_MASTER` | Sur un tir qui touche, bouclier compris : `ARCANE_FALL` et `ARCANE_BREAK`, compteur partagé 1/combat |

### A.1.3 Combat et commandement — `COMBAT_COMMAND`

Créer deux parcours :

- `STANDARD` ;
- `SQUIRE`, prioritairement destiné aux moins de 14 ans.

| Parcours | Rang | Gains à encoder |
|---|---|---|
| Standard | Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_FIGHTER` déjà possédé |
| Écuyer | Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_CRAFTER` déjà possédé |
| Standard | Novice 2 | Gain de `SKILL_NOBLE` |
| Écuyer | Novice 2 | Gain de `SKILL_FIRST_AID` |
| Standard | Disciple | Rétrocession de 2 PE sur `SKILL_BANNER_BEARER` déjà possédée |
| Écuyer | Disciple | Rétrocession de 2 PE sur `SKILL_ARMORER` déjà possédée |
| Commun | Maître | `ARCANE_LIVING_STANDARD`; réduit à 10 le nombre minimum de membres de faction ; exige un petit étendard visible |
| Commun | Grand Maître | `ARCANE_BREAK` sur arme de siège ; trois frappes `ARCANE_SIEGE_WEAPON` sur Golem/Construct, 1/combat, espacées de 30 secondes |

Conversion Écuyer : après l’âge limite et un adoubement officiel en jeu, permettre l’échange des Arcanes Novice et Disciple du parcours Écuyer contre ceux du parcours Standard, avec choix et validation.

### A.1.4 Combat et dissuasion — `COMBAT_DETERRENCE`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_FIGHTER` déjà possédé |
| Novice 2 | Gain d’un niveau de `SKILL_PUGILISM` |
| Disciple | Rétrocession de 2 PE sur `SKILL_INTIMIDATION` déjà possédée |
| Maître | Gain de `SKILL_THICK_SKULL` |
| Grand Maître | `ARCANE_ENERGY_FIELD` pour soi et son protégé, 1/combat ; non considéré comme un sort ; prérequis matériels conservés |

### A.1.5 Combat et poudre — `COMBAT_GUNPOWDER`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_FIGHTER` déjà possédé |
| Novice 2 | Gain de `SKILL_AMBIDEXTROUS` |
| Disciple | Rétrocession de 2 PE sur `SKILL_INTIMIDATION` déjà possédée |
| Maître | Après tir réussi au pistolet : `ARCANE_PUSH_5` + `ARCANE_FALL` ; lors d’un canon, compte comme deux artificiers |
| Grand Maître | Chant actif : réduit de 30 secondes le rechargement des canons à moins de 5 m ; un canon utilisé résiste à Brise 1/combat |

## A.2 Académie des Sciences

### A.2.1 Sciences du vivant — `SCIENCE_LIFE`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_MEDIC` déjà possédé |
| Novice 2 | Gain de `SKILL_DIAGNOSTICIAN` |
| Disciple | Rétrocession de 1 PE sur `SKILL_HOMEOPATH` et de 1 PE sur `SKILL_PRACTITIONER`, cibles déjà possédées |
| Maître | Gain de `SKILL_BARBER_SURGEON`; permet amputation, greffe dans les 24 h après diagnostic et opérations médicales |
| Grand Maître | Gain de `SKILL_REGENERATION`; durée réduite à 30 minutes pour un personnage Peau-Verte |

Le libellé du Maître comporte un astérisque malgré la formulation « gain ». Conserver un paramètre de seed `requiresOrganizerConfirmation: true` jusqu’à clarification.

### A.2.2 Sciences du droit — `SCIENCE_LAW`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_SCHOLAR` déjà possédé |
| Novice 2 | Gain de `SKILL_READ_WRITE_SPEAK` deux fois, avec deux choix de langue distincts sauf règle contraire |
| Disciple | Capacité `MAGICO_LEGAL_CONTRACT`, une à deux parties, sanctions déterminées selon les règles trouvées en jeu |
| Maître | `ARCANE_ELOQUENCE`, 3/jour |
| Grand Maître | `LETHAL_MAGICO_LEGAL_CONTRACT`, nombre de parties non limité et sanctions renforcées pouvant aller jusqu’à la mort instantanée |

### A.2.3 Sciences de l’investigation — `SCIENCE_INVESTIGATION`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_ROGUE` déjà possédé |
| Novice 2 | Gain de `SKILL_DISGUISE` |
| Disciple | Rétrocession de 2 PE sur `SKILL_KNIFE_EXPERT` déjà possédée |
| Maître | Après 10 minutes d’interrogatoire d’un prisonnier : `ARCANE_TRUTH`, 2/interrogatoire, non magique ; résistance à Vérité |
| Grand Maître | Création d’un mandat personnel ; en le brandissant : champ d’énergie personnel pendant 1 h ; un mandat par personnage, usage unique, mandat détruit ; non magique et sans prérequis du sort |

### A.2.4 Sciences des arts — `SCIENCE_ARTS`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Choix permanent non cumulable : rétrocession de 2 PE sur `ARCHETYPE_SCHOLAR` ou `ARCHETYPE_CRAFTER`, déjà possédé |
| Novice 2 | Gain d’une compétence de collecte au choix |
| Disciple | Gain de `SECRET_POCKET`; poche non volable marquée d’un ruban rouge, contenant un petit objet ou 20 PO maximum |
| Maître | `ARCANE_ELOQUENCE`, 2/jour ; résistance à Éloquence, 1/jour |
| Grand Maître | `PATRONAGE_PEACE_ZONE`; pendant une représentation, Zone de paix durant 10 minutes maximum par heure, tant que le Grand Maître reste sur place et que la zone n’est pas brisée |

### A.2.5 Sciences de l’astronomie — `SCIENCE_ASTRONOMY`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Choix permanent non cumulable : rétrocession de 2 PE sur `ARCHETYPE_SCHOLAR` ou `ARCHETYPE_EXPLORER`, déjà possédé |
| Novice 2 | Gain de `SKILL_IDENTIFICATION_SCHOLAR`, niveau 1 |
| Disciple | Rétrocession de 2 PE sur l’Immunité Sommeil déjà possédée |
| Maître | Gain de `SKILL_MYTHS_LEGENDS`, niveau 1, et `SKILL_FIRST_AID` |
| Grand Maître | Gain d’Identification niveau 2 pour les domaines érudit et médical ; +1 PV après observation d’une carte stellaire ou du ciel, 1/jour |

Le PV journalier doit être modélisé comme un état temporaire ou un modificateur quotidien, non comme une augmentation permanente de `MAX_HP`.

## A.3 Académie de l’Aventure

### A.3.1 Aventuriers arpenteurs — `ADVENTURE_SURVEYOR`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_CRAFTER` déjà possédé |
| Novice 2 | Gain de `SKILL_GATHERER` |
| Disciple | Rétrocession de 2 PE sur `SKILL_LOCKPICKING`; autorise le désamorçage des pièges détectés sans Vol ni archétype Roublard, uniquement pour les pièges |
| Maître | `ARCANE_ENTANGLE`, 2/jour, non magique et sans prérequis du sort ; gain de `SKILL_APOTHECARY` |
| Grand Maître | `ARCANE_CAMOUFLAGE` en milieu naturel, immobile, signalé par écharpe rouge ; `COAT_BLADE`, consommation d’une potion, ruban vert, usage sur une seule lame, validation Orga avant utilisation |

### A.3.2 Aventuriers itinérants — `ADVENTURE_ITINERANT`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Choix permanent non cumulable : rétrocession de 2 PE sur `ARCHETYPE_CRAFTER` ou sur `FEATURE_EXPLORER`, cible déjà possédée |
| Novice 2 | Gain de `SKILL_MINER` |
| Disciple | Rétrocession de 2 PE sur `SKILL_MYTHS_LEGENDS`; `ARCANE_ALARM` sur un coffre verrouillé, 1/jour, sans archétype Magicien |
| Maître | Sur Oculus : une tentative de déplacement supplémentaire par tour ; `ARCANE_SLOW` en jetant une pièce d’au moins la valeur réglementaire vers l’adversaire, sans archétype Magicien |
| Grand Maître | Sur Oculus : relance d’un dé 1/tour avec second résultat obligatoire ; transforme un échec critique du véhicule en échec simple 1/tour ; véhicule +1 PVE et +1 PVC ; `ARCANE_ELOQUENCE`, 2/jour |

La nature exacte de `FEATURE_EXPLORER` et la valeur minimale de la pièce doivent être confirmées avec l’organisation lors du seed.

### A.3.3 Aventuriers du savoir — `ADVENTURE_KNOWLEDGE`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Choix permanent non cumulable : rétrocession de 2 PE sur `ARCHETYPE_SCHOLAR` ou `ARCHETYPE_CRAFTER`, déjà possédé |
| Novice 2 | Gain de `SKILL_CATALYST` |
| Disciple | Gain de `SKILL_READ_WRITE_SPEAK` deux fois ; rétrocession de 2 PE sur `SKILL_MYTHS_LEGENDS` déjà possédée |
| Maître | Immunité Oubli avec annonce Résiste ; `ARCANE_MEMORY_DUPLICATION`, 1/jour, sans Magicien, non magique, prérequis matériels conservés |
| Grand Maître | `ARCANE_PSYCH_ANALYSIS`, 1/jour, sans Magicien, non magique, prérequis matériels conservés ; immunité à corruption et possession de l’esprit, sauf marque voulue |

### A.3.4 Aventuriers des arènes — `ADVENTURE_ARENA`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_FIGHTER` déjà possédé |
| Novice 2 | Gain de `SKILL_MAGIC_TATTOO` |
| Disciple | Gain de deux niveaux de Pugilat |
| Maître | Résistance à Brise, 1/combat ; gagne les égalités au pugilat, sauf contre les Ogres |
| Grand Maître | Résistance à Éloquence ; gain de `SKILL_READ_WRITE` |

### A.3.5 Aventuriers de la divination — `ADVENTURE_DIVINATION`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Choix permanent non cumulable : rétrocession de 2 PE sur `ARCHETYPE_SCHOLAR` ou `ARCHETYPE_EXPLORER`, déjà possédé |
| Novice 2 | Gain de `SKILL_MYTHS_LEGENDS` |
| Disciple | Après divination : indice sur la localisation d’une ressource rare, 1/événement |
| Maître | `SKILL_LOCALIZATION`, 1/événement, sans archétype Magicien ; `ARCANE_DODGE`, 1/jour, sans archétype Combattant |
| Grand Maître | Après 10 minutes de divination : accorde à soi ou une personne une annonce Résiste, 1/jour |

Effets valides pour la Résistance du Grand Maître : Coma, Sommeil, Silence, Douleur, Nausée, Oubli, Langue morte, Intimidation, Lenteur, Pétrification, Surdité et Vérité.

## A.4 Académie de la Magie

### A.4.1 Magie fondamentale — `MAGIC_FUNDAMENTAL`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_MAGICIAN` déjà possédé |
| Novice 2 | Gain du sort `SPELL_MAGIC_DETECTION` |
| Disciple | Rétrocession de 2 PE sur l’Immunité Silence Mana déjà possédée |
| Maître | `ARCANE_REBOUND`, 3/jour |
| Grand Maître | Résistance aux effets mentaux Peur, Oubli, Suggestion, Transe animale et Nectar des murmures ; gain de `MAGIC_MANIPULATION` |

`MAGIC_MANIPULATION` transfère l’énergie d’une source vers un objet validé, fait tomber le personnage à 1 PV et réduit chaque phase magique à la phase inférieure jusqu’à la fin du cycle. Le 17e sort en phase 4 reste mortel.

### A.4.2 Magie et sorcellerie — `MAGIC_SORCERY`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_MAGICIAN` déjà possédé |
| Novice 2 | Gain de `SKILL_MEDITATION` |
| Disciple | Rétrocession de 2 PE sur un sort choisi ; choix permanent et unique |
| Maître | Modification de Projectile magique : composant ballon mou coloré, ciblage visuel et jet, incantation courte ; un familier éventuel possède 2 PV |
| Grand Maître | Réduction du temps d’incantation d’un sort choisi, sauf Projectile magique ; gain de `TELLURIC_EMBRACE` |

`TELLURIC_EMBRACE` restaure totalement les points de magie avec Méditation, applique Entraves pendant 5 minutes et provoque l’agonie en cas d’interruption.

### A.4.3 Magie et nécromancie — `MAGIC_NECROMANCY`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_MAGICIAN` déjà possédé |
| Novice 2 | Gain de `SKILL_NECROMANTIC_HEALING` |
| Disciple | Rétrocession de 2 PE sur `SKILL_SPEAK_WITH_DEAD` déjà possédée |
| Maître | Gain de `SKILL_CONDEMNATION`; transformation temporaire en Mort-vivant, 2/jour, durée 30 minutes |
| Grand Maître | `ARCANE_LICH_ASPECT_TRANSFORMATION` |

Transformation Mort-vivant : ajoute les bonus et malus raciaux des Morts-vivants, avec priorité en cas de conflit, sauf « Lié dans la Non-Vie » et « Le prix de la Mort ».

Transformation Liche : masque requis, incantation longue, durée 30 minutes, caractéristiques Mort-vivant, +8 PV temporaires, trois usages partagés de Peur ou Recul 5 + Surdité, puis Agonie à la fin.

### A.4.4 Magie ritualistique — `MAGIC_RITUAL`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Choix non cumulable : rétrocession de 2 PE sur `ARCHETYPE_SCHOLAR` déjà possédé, ou gain de `SKILL_RITUALIST_1` |
| Novice 2 | Gain de `SKILL_RITUALIST_1`, ou `SKILL_RITUALIST_2` si le niveau 1 est déjà détenu |
| Disciple | Rétrocession de 2 PE sur l’Immunité Douleur déjà possédée |
| Maître | `ARCANE_MAGIC_BARRIER`, 3/jour ; gain d’Instinct de survie dans un lieu de pouvoir |
| Grand Maître | Résistance dans un lieu de pouvoir ; étude d’un lieu de pouvoir |

Barrière magique : utilisable sans archétype Magicien, autour d’un lieu pendant un rituel, matérialisée par une corde avec ruban bleu, diamètre maximal 10 m.

Instinct de survie académique : dans un lieu de pouvoir, le personnage ne meurt pas après les 15 minutes réglementaires d’agonie.

Résistance Grand Maître : immunité Peur et Nausée pendant un rituel dans un lieu de pouvoir.

Étude : permet d’identifier l’objet, les effets et les conséquences d’un rituel des 24 heures précédentes sur le lieu.

### A.4.5 Magie d’exorcisme — `MAGIC_EXORCISM`

| Rang | Gains à encoder |
|---|---|
| Novice 1 | Rétrocession de 2 PE sur `ARCHETYPE_SCHOLAR` déjà possédé |
| Novice 2 | Gain de `SKILL_SPIRIT_PRESENCE_ANALYSIS` |
| Disciple | `SPIRITUAL_DECOY` |
| Maître | `EXORCISM` regroupant exorcisme et purification |
| Grand Maître | `ARCANE_CONVOCATION` |

Leurre spirituel : litanie courte de 50 mots, objet lié à une personne consentante et ruban bleu, coût de 1 PV pour l’exorciste, durée 12 h ou jusqu’à activation. Il protège contre malédiction, corruption, marquage ou possession visant l’esprit ; à l’activation, le propriétaire perd 1 PV et bénéficie de Résiste. Nouvelle tentative du même type ou de la même entité interdite pendant 5 minutes.

Exorcisme : litanie longue de 100 mots, cible une anomalie ou un type d’anomalie de l’esprit d’un réceptacle. Peut purifier corruption, possession, marquage ou malédiction et bannir une possession. Ne peut bannir un esprit légitime ou un lien accepté.

Convocation : Grand Maître assisté d’au moins deux exorcistes, figure géométrique et litanie complexe de 100 mots. L’entité convoquée est sous Vérité ; le Grand Maître peut utiliser Paix ou Douleur ; cinq questions ouvertes maximum ; les effets cessent à la fin mais l’entité s’en souvient.

---

# Annexe B — Exemples de seeds d’effets

## B.1 Rétrocession académique

```json
{
  "code": "EFFECT_COMBAT_MELEE_FIGHTER_REBATE",
  "effectType": "PE_REBATE",
  "targetFeature": "ARCHETYPE_FIGHTER",
  "value": 2,
  "requiresTargetOwned": true,
  "countsAsMagic": false,
  "parameters": {
    "revokeOnArcaneLoss": true
  }
}
```

## B.2 Capacité reproduisant un sort sans magie

```json
{
  "code": "EFFECT_ADVENTURE_KNOWLEDGE_MEMORY_DUPLICATION",
  "effectType": "GRANT_ABILITY",
  "targetFeature": "SPELL_MEMORY_DUPLICATION",
  "usagePolicy": "ONE_PER_DAY",
  "countsAsMagic": false,
  "requiresMaterialComponents": true,
  "parameters": {
    "ignoreArchetype": "ARCHETYPE_MAGICIAN",
    "announcementPrefix": "Arcane"
  }
}
```

## B.3 Résistance avec liste d’effets

```json
{
  "code": "EFFECT_DIVINATION_GRAND_MASTER_RESIST",
  "effectType": "GRANT_RESISTANCE",
  "usagePolicy": "ONE_PER_DAY",
  "parameters": {
    "beneficiary": "SELF_OR_ONE_TARGET",
    "requiresPreparationMinutes": 10,
    "preparationType": "DIVINATION",
    "allowedEffects": [
      "COMA",
      "SLEEP",
      "SILENCE",
      "PAIN",
      "NAUSEA",
      "FORGETFULNESS",
      "DEAD_LANGUAGE",
      "INTIMIDATION",
      "SLOW",
      "PETRIFICATION",
      "DEAFNESS",
      "TRUTH"
    ]
  }
}
```

## B.4 Transformation temporaire

```json
{
  "code": "EFFECT_NECROMANCY_LICH_FORM",
  "effectType": "TEMPORARY_TRANSFORMATION",
  "countsAsMagic": true,
  "parameters": {
    "durationMinutes": 30,
    "requiredComponent": "LICH_MASK",
    "incantation": "LONG",
    "temporaryRace": "UNDEAD",
    "hpModifier": 8,
    "sharedAbilityUses": 3,
    "abilityChoices": ["FEAR", "PUSH_5_AND_DEAFNESS"],
    "onEnd": "AGONY"
  }
}
```

---

# Annexe C — Liste de contrôle de livraison développeur

- [ ] Schémas PostgreSQL créés et migrations reproductibles.
- [ ] Seeds du ruleset 2026 validés par l’organisation.
- [ ] Tous les codes de features sont stables et uniques.
- [ ] Journal de PE du joueur et journal de PE du personnage distincts.
- [ ] Calculateur de coûts avec trace explicative.
- [ ] Calculateur de statistiques avec trace explicative.
- [ ] Moteur de prérequis couvert par tests.
- [ ] Moteur d’effets académiques réversible.
- [ ] Limites académiques couvertes par tests.
- [ ] Mort, rétrogradation et conversion d’Arcane transactionnelles.
- [ ] Authentification et RBAC opérationnels.
- [ ] API OpenAPI publiée.
- [ ] Client TypeScript généré depuis OpenAPI.
- [ ] Assistant de personnage mobile-first.
- [ ] Mode hors ligne et idempotence opérationnels.
- [ ] Conflits de révision affichés et résolubles.
- [ ] Audit des opérations sensibles.
- [ ] Sauvegarde et restauration testées.
- [ ] E2E création → validation → Arcane → révocation validé.
