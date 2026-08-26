# Data Model: 001-larp-character-sheets

**Storage**: PostgreSQL schemas `iam`, `rules`, `game`, `academy`, `i18n`, `audit`  
**IDs**: `uuid` | **Timestamps**: `timestamptz` | **Codes**: stable `UPPER_SNAKE` (never localized labels as keys)

Aligned with `kandorya_specification_technique.md` (MVP subset). Full DDL lives in `database/migrations/` at implementation time.

## Entity overview

```text
Account ──< AccountRole >── Role
Account ── PE balance + PeJournalEntry
Account ──< Character
Character >── Ruleset (active for drafts; snapshot on submit/validate)
Character ──< CharacterSelection (race, archetypes, skills, … by code)
Character ── AcademicEnrollment / Arcane / CourseHour / AcademicGrant
Ruleset ──< RuleEntry (+ costs, prereqs, incompat, effects, use requirements, overrides)
Locale ──< UiTranslation
RuleEntry ──< CatalogTranslation (per locale)
CharacterDetail.optionAvailability ── computed selectable + blockers (info icon UI)
AuditEvent (append-only)
SyncRevision / Outbox metadata (server + client mirrors)
```

## iam

### Account
| Field | Notes |
|-------|--------|
| id | uuid PK |
| email | unique (ci) |
| display_name | |
| password_hash / external_subject | local and/or IdP |
| status | PENDING \| ACTIVE \| SUSPENDED \| DELETED |
| preferred_locale | FK → i18n.locale (default `fr`) |
| pe_balance | derived or cached; journal is source of truth |
| created_at / updated_at | |

### Role / AccountRole
Roles: `PLAYER`, `TEACHER`, `MASTER`, `GRAND_MASTER`, `RECTOR`, `ORGANIZER`, `RULE_ADMIN`, `SUPER_ADMIN`.  
Scoped roles use `scope_type` + `scope_id` (GLOBAL / ACADEMY / DISCIPLINE / EVENT).

**Validation**: Authorization enforced in API; players cannot access catalog/locale admin (FR-014).

## rules

### Ruleset
| Field | Notes |
|-------|--------|
| id | uuid PK |
| code | unique |
| name | |
| version_label | |
| status | DRAFT \| ACTIVE \| ARCHIVED |
| effective_from / until | optional |
| published_at | set on publish |
| source_document | optional |

**Rules**: At most one `ACTIVE` ruleset for the campaign (or one active per campaign code if multi-campaign later). Publishing ACTIVE triggers draft rebind (FR-003a).

### RuleEntry (typed catalog rows)
Logical types: race, archetype, skill, spell, prayer, ceremony, language, title, power, academy discipline, etc.

| Field | Notes |
|-------|--------|
| id | uuid PK |
| ruleset_id | FK |
| entry_type | enum/code |
| code | unique per (ruleset, type) |
| category | e.g. generic vs archetype-gated |
| base_cost_pe | numeric |
| params | jsonb for variable effect payloads only |
| is_active | within ruleset |

Related tables (normalized): `rule_prerequisite`, `rule_incompatibility`, `rule_effect`, `rule_cap_exception`, `rule_use_requirement`, `rule_requirement_override`.

### RulePrerequisite (acquisition)
| Field | Notes |
|-------|--------|
| id | uuid PK |
| rule_entry_id | feature being purchased |
| kind | HAS_ARCHETYPE \| HAS_FEATURE \| HAS_ANY_FEATURE \| HAS_ALL_FEATURES \| HAS_CATEGORY_ACCESS \| CUSTOM |
| required_codes | text[] / jsonb — archetype or feature codes |
| group_code | optional OR-group |
| explicit_in_rules | bool — false → do not invent (e.g. Identification 2) |
| notes | |

### RuleUseRequirement
| Field | Notes |
|-------|--------|
| id | uuid |
| rule_entry_id | usually SPELL |
| requirement_type | COMPONENT \| ACTION \| INCANTATION \| CONTEXT \| ORGANIZER |
| parameters | jsonb |
| source_variant | BASE \| ACADEMIC \| RACIAL |

### RuleRequirementOverride
| Field | Notes |
|-------|--------|
| id | uuid |
| source_entry_id | race power / arcane grant |
| target_entry_id | effect/spell referenced |
| bypass_* flags | archetype, components, action, incantation |
| replacement_requirements | jsonb |
| counts_as_magic | bool nullable |
| notes | |

**Validation**: Engine evaluates against entry codes + relations; UI never embeds rule math.

### Catalog option availability (computed, not stored)
For sheet edit responses (and client-side preview), each candidate spell/talent carries:

| Field | Notes |
|-------|--------|
| selectable | bool — acquisition satisfied for *adding*; if already selected but prereqs fail, still `false` while remaining checked (FR-004i) |
| blockers | list of `{ code, message }` — why not selectable / why invalid |
| useRequirements | optional display-only payload |

**UI contract**:
- When `selectable=false` and **not** checked → information icon; cannot check.
- When `selectable=false` and **checked** → remain checked; show invalid/locked styling + info icon; player may uncheck manually (no auto-clear).
- On archetype toggle → recompute availability for skills **and** spells immediately (client domain preview + server reconcile).

## game

### Character
| Field | Notes |
|-------|--------|
| id | uuid PK |
| account_id | owner |
| name | |
| status | DRAFT \| SUBMITTED \| ACTIVE \| WITHDRAWN \| DEAD |
| ruleset_id | current evaluation ruleset (drafts track ACTIVE) |
| rules_snapshot | jsonb/structured FK set frozen at submit/validate |
| rejection_reason | text, default locale OK in MVP |
| computed_stats | cache of last server computation |
| row_version | int/etag for sync conflict detection |
| created_at / updated_at | |

**State transitions** (role-gated):

```text
DRAFT → SUBMITTED          (player, sheet valid)
SUBMITTED → DRAFT          (orga reject + reason)
SUBMITTED → ACTIVE         (orga approve; snapshot retained)
ACTIVE → WITHDRAWN | DEAD  (orga)
DEAD → (Arcanes cleared per rules; new character allowed on account)
```

### CharacterSelection
Links character to catalog codes (race once; many archetypes/skills/…). Stores `cost_paid_pe` at purchase time (FR-007).

### PeJournalEntry
| Field | Notes |
|-------|--------|
| id | uuid |
| account_id | PE owner |
| character_id | nullable |
| delta_pe | signed numeric |
| reason_code | GRANT \| SPEND \| ADJUST \| REFUND |
| ruleset_id | context |
| created_by | account |
| created_at | |

**Validation**: Spends blocked if balance/cap insufficient; caps from active ruleset.

## academy

### AcademicEnrollment
Character ↔ discipline codes within limits (max disciplines/Arcanes per published rules).

### ArcaneProgress
Rank path Novice → Disciple → Master → Grand Master with published prerequisites (e.g. two Novice before Disciple).

### CourseHour / ExamRecord
Validated by TEACHER/MASTER scoped roles; triggers grant evaluation.

### AcademicGrant
Awarded benefits; auto-revoked when conditions fail (including character DEAD → lose Arcanes).

## i18n

### Locale
| Field | Notes |
|-------|--------|
| code | `fr`, `en`, … PK |
| enabled | bool |
| is_default | exactly one (`fr` at MVP) |
| label | |

### UiTranslation
`(locale, message_key) → text` — admin import/CRUD (FR-021).

### CatalogTranslation
`(locale, rule_entry_id) → label, description` — admin import/CRUD (FR-019).

**Fallback**: requested locale → default `fr` → never raw keys if fallback exists (FR-018).

## audit

### AuditEvent
Append-only: actor, action, entity_type, entity_id, before/after payloads, at. Covers character, PE, ruleset publish, locale enable, grant revoke (FR-012).

## Sync

### Server revision
Each mutable game aggregate (`Character`, etc.) exposes `row_version` / `updated_at`.  
Client outbox entries carry base version; mismatch → **conflict** payload with both sides; resolution API accepts `choose: local | server` (clarification C).

## Validation rules (cross-cutting)

1. Drafts always evaluate against current ACTIVE ruleset after publish.
2. Submitted/Active retain snapshot used for orga decision / paid costs.
3. Soft-delete only; historical journal and audit retained.
4. Localized labels never used as join keys—only `code` / uuid.
5. Spell/talent **purchase** blocked when acquisition prerequisites fail; **use** requirements are metadata only (do not block save).
6. Availability blockers are machine codes + display messages derived from catalog—not hard-coded per spell in the UI.
7. Seed source of truth for spells/talent chains: `docs/rules/kandorya_2026_prerequis_sorts_talents.md`.
8. Archetype toggle triggers immediate availability refresh for skills and spells (FR-004h); illegal checked options are retained until manual clear (FR-004i).
