---
description: "Task list for Kandorya LARP character sheets MVP"
---

# Tasks: LARP Character Sheets (Kandorya MVP)

**Input**: Design documents from `/specs/001-larp-character-sheets/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Not requested as TDD — domain golden builds / quickstart in Polish, Phase 11, and Phase 12. Spec SC-003 / constitution quality gates apply.

**Organization**: Phases by user story (US1–US7) after setup/foundation. **Phase 11** = spells/talents/info icon (done). **Phase 12** = FR-004h/i live availability on archetype toggle (done).

**Status**: Phases 1–12 (T001–T122) completed.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete work)
- **[Story]**: US1–US7 maps to spec user stories
- Paths: `apps/web`, `apps/api`, `packages/domain`, `database/`, `docs/rules/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Bootstrap monorepo and tooling

- [x] T001 Create monorepo directories `apps/web/`, `apps/api/`, `packages/domain/`, `packages/validation-schemas/`, `packages/config/`, `database/migrations/`, `database/seeds/` per `specs/001-larp-character-sheets/plan.md`
- [x] T002 Add root workspace config and `docker-compose.yml` with PostgreSQL at repo root
- [x] T003 [P] Scaffold NestJS app in `apps/api/` with TypeScript strict, OpenAPI/Swagger, health route
- [x] T004 [P] Create Ionic React app in `apps/web/` with Capacitor config in `apps/web/capacitor.config.ts`
- [x] T005 [P] Initialize `packages/domain/` and `packages/validation-schemas/` TypeScript packages
- [x] T006 [P] Configure ESLint/Prettier in `packages/config/` and root scripts in `package.json`
- [x] T007 [P] Add `.env.example` and document vars in `docs/env.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Auth, DB schemas, shared domain skeleton, API shell

- [x] T008 Add SQL migration bootstrap in `database/migrations/001_init_schemas.sql`
- [x] T009 [P] Create IAM tables in `database/migrations/002_iam.sql`
- [x] T010 [P] Create base ruleset tables in `database/migrations/003_rules_base.sql`
- [x] T011 [P] Create locale tables + FR seed in `database/migrations/004_i18n_locale.sql` and `database/seeds/001_locale_fr.sql`
- [x] T012 Configure DB client and migrate/seed scripts in `apps/api/src/database/`
- [x] T013 Implement JWT auth in `apps/api/src/modules/iam/auth/`
- [x] T014 [P] Implement role guard/decorators in `apps/api/src/modules/iam/auth/`
- [x] T015 [P] Implement `GET /api/v1/me` in `apps/api/src/modules/iam/account/account.controller.ts`
- [x] T016 Add global error filter/logging in `apps/api/src/common/`
- [x] T017 Scaffold Nest modules under `apps/api/src/modules/`
- [x] T018 Seed demo accounts in `database/seeds/002_demo_accounts.sql` (via seed runner)
- [x] T019 [P] Auth context + login page in `apps/web/src/features/auth/` and `apps/web/src/pages/Login.tsx`
- [x] T020 Wire API client with JWT in `apps/web/src/api/client.ts`
- [x] T021 [P] Shared Zod auth/character schemas in `packages/validation-schemas/src/`
- [x] T022 [P] Domain package skeleton exports in `packages/domain/src/index.ts`
- [x] T023 [P] Audit module stub in `apps/api/src/modules/audit/`

**Checkpoint**: Foundation ready

---

## Phase 3: User Story 1 — Créer et éditer une fiche (Priority: P1) — MVP base

**Goal**: Draft sheet create/edit with costs, prereqs, stats against active catalog

**Independent Test**: Create valid draft, edit, persist (spec US1; quickstart V1)

### Implementation for User Story 1

- [x] T024 [P] [US1] Character tables in `database/migrations/005_game_character.sql`
- [x] T025 [P] [US1] Rules relations migration in `database/migrations/006_rules_relations.sql`
- [x] T026 [P] [US1] Minimal ACTIVE ruleset seed in `database/seeds/003_ruleset_mvp.sql`
- [x] T027 [US1] Implement `validateSheet` / `computeStats` in `packages/domain/src/sheet/`
- [x] T028 [US1] Character CRUD services in `apps/api/src/modules/game/character.service.ts`
- [x] T029 [US1] Character controller endpoints in `apps/api/src/modules/game/character.controller.ts`
- [x] T030 [US1] Active catalog endpoint in `apps/api/src/modules/rules/ruleset.service.ts`
- [x] T031 [US1] Sheets list/create UI in `apps/web/src/pages/SheetsPage.tsx`
- [x] T032 [US1] Sheet editor UI in `apps/web/src/features/sheet/SheetEditor.tsx`
- [x] T033 [US1] Sheet edit page route in `apps/web/src/pages/SheetEditPage.tsx`
- [x] T034 [US1] Wire routes in `apps/web/src/App.tsx`
- [x] T035 [US1] If-Match / row_version concurrency on PATCH in character service

**Checkpoint**: Base sheet MVP works (spell gating delta in Phase 11)

---

## Phase 4: User Story 2 — Catalogue de règles (Priority: P1)

**Goal**: Admin versioned catalog without code release

**Independent Test**: Draft entry → publish → player sees changes (spec US2; V2)

- [x] T036 [P] [US2] Catalog i18n migration in `database/migrations/007_catalog_i18n.sql`
- [x] T037 [US2] Rule entry CRUD in `apps/api/src/modules/rules/rule-entry.service.ts`
- [x] T038 [US2] Ruleset list/create/publish in `apps/api/src/modules/rules/`
- [x] T039 [US2] Publish rebinds drafts in `apps/api/src/modules/rules/publish-ruleset.service.ts`
- [x] T040 [US2] Catalog admin UI in `apps/web/src/pages/CatalogAdminPage.tsx`
- [x] T041 [US2] Role-gate catalog admin in `apps/web/src/features/auth/RequireRole.tsx`
- [x] T042 [US2] Audit catalog publish in audit service
- [x] T043 [US2] Draft rebind warning path for players on sheet reload
- [x] T044 [US2] Document catalog admin flow in quickstart notes

**Checkpoint**: Rules-as-data admin path works

---

## Phase 5: User Story 3 — Budget PE (Priority: P1)

**Goal**: PE on account, journal, spend on sheet

**Independent Test**: Grant/spend/overspend (spec US3; V3)

- [x] T045 [P] [US3] PE journal migration in `database/migrations/008_pe_journal.sql`
- [x] T046 [US3] PE domain balance helper in `packages/domain/src/pe/peBalance.ts`
- [x] T047 [US3] PE journal API in `apps/api/src/modules/game/pe.service.ts` / `pe.controller.ts`
- [x] T048 [US3] Spend PE on sheet update path in character service
- [x] T049 [US3] PE page UI in `apps/web/src/pages/PePage.tsx`
- [x] T050 [US3] Show PE balance on sheets home in `apps/web/src/pages/SheetsPage.tsx`
- [x] T051 [US3] Audit PE mutations
- [x] T052 [US3] Cap enforcement wired to published rules

**Checkpoint**: PE economy usable

---

## Phase 6: User Story 4 — Soumission et validation Orga (Priority: P2)

**Goal**: Submit / approve / reject / lifecycle

**Independent Test**: Submit → reject → resubmit → approve (spec US4; V4)

- [x] T053 [P] [US4] Lifecycle columns migration in `database/migrations/009_character_lifecycle.sql`
- [x] T054 [US4] Submit endpoint in character review service
- [x] T055 [US4] Review APPROVE/REJECT for ORGANIZER
- [x] T056 [US4] Freeze rules snapshot on submit/approve
- [x] T057 [US4] Orga queue UI in `apps/web/src/pages/OrgaQueuePage.tsx`
- [x] T058 [US4] Rejection banner in `apps/web/src/features/sheet/SheetStatusBanner.tsx`
- [x] T059 [US4] WITHDRAWN/DEAD lifecycle for orga
- [x] T060 [US4] Audit lifecycle transitions

**Checkpoint**: Orga trust workflow complete

---

## Phase 7: User Story 5 — Académies (Priority: P2)

**Goal**: Disciplines, Arcanes, hours, grants; DEAD clears Arcanes

**Independent Test**: Enroll, hours, grants; DEAD clears (spec US5)

- [x] T061 [P] [US5] Academy migration in `database/migrations/010_academy.sql`
- [x] T062 [P] [US5] Academy domain caps in `packages/domain/src/academy/academyRules.ts`
- [x] T063 [US5] Academy services in `apps/api/src/modules/academy/`
- [x] T064 [US5] Academy HTTP endpoints in `academy.controller.ts`
- [x] T065 [US5] Revoke on DEAD in `academy-revoke.service.ts`
- [x] T066 [US5] Academy panel UI in `apps/web/src/features/academy/AcademyPanel.tsx`
- [x] T067 [US5] Hours validation UI in `HoursValidation.tsx`
- [x] T068 [US5] Audit academy grant/revoke

**Checkpoint**: Academy MVP usable (racial/academic spell overrides in Phase 11)

---

## Phase 8: User Story 6 — Hors ligne (Priority: P2)

**Goal**: Offline edit + explicit conflict choice

**Independent Test**: Offline vs online conflict → choose (spec US6; V5)

- [x] T069 [P] [US6] IndexedDB + outbox in `apps/web/src/offline/db.ts` and `outbox.ts`
- [x] T070 [US6] Preload cache in `apps/web/src/offline/preload.ts`
- [x] T071 [US6] Offline sheet write path in `SheetEditor.tsx` / `sheetOffline.ts`
- [x] T072 [US6] `POST /sync/push` in sync module
- [x] T073 [US6] `POST /sync/resolve` in sync service
- [x] T074 [US6] Conflict modal in `ConflictModal.tsx`
- [x] T075 [US6] Sync status indicator in `SyncStatus.tsx`
- [x] T076 [US6] No silent overwrite in sync paths

**Checkpoint**: Offline path meets FR-013

---

## Phase 9: User Story 7 — Langue (Priority: P2)

**Goal**: Locale preference; UI + catalog i18n admin; FR launch-complete

**Independent Test**: Enable locale, import, switch, fallback (spec US7; V6)

- [x] T077 [P] [US7] UI translation migration in `database/migrations/011_ui_translations.sql`
- [x] T078 [US7] i18n services in `apps/api/src/modules/i18n/`
- [x] T079 [US7] Locale/import/`PUT /me/locale` endpoints
- [x] T080 [US7] Label fallback helper in `resolve-label.ts`
- [x] T081 [US7] `I18nProvider.tsx`
- [x] T082 [US7] Locale picker in Settings
- [x] T083 [US7] Locale admin page
- [x] T084 [US7] Entry translation fields in catalog admin
- [x] T085 [US7] FR UI seed in `database/seeds/004_i18n_fr_ui.sql`

**Checkpoint**: Multilingual architecture proven

---

## Phase 10: Polish & Cross-Cutting (baseline)

- [x] T086 [P] Golden domain tests (≥20) in `packages/domain/tests/golden-builds.test.ts`
- [x] T087 [P] `GET /api/v1/audit` in `audit.controller.ts`
- [x] T088 [P] Audit page in `apps/web/src/pages/AuditPage.tsx`
- [x] T089 Record quickstart V1–V6 in `quickstart-results.md`
- [x] T090 [P] CORS / auth rate limit / secrets in `main.ts` and `security.ts`
- [x] T091 [P] Update root `README.md`
- [x] T092 Archive CRA leftovers; document in `docs/migration-from-cra.md`
- [x] T093 MVP scope check in `docs/mvp-scope-check.md`

---

## Phase 11: Spells, talents & gated UI (plan delta 2026-08-24)

**Purpose**: Deliver FR-004a–g / SC-003a–c — full spell seed, talent acquisition rules, `optionAvailability`, info icon on locked options. Source: `docs/rules/kandorya_2026_prerequis_sorts_talents.md`.

**Independent Test**: Quickstart **V1b** — locked spell shows info icon with Magicien / Livre de Sorts; Projectile Magique 2 blocked until niveau 1; talent chain Cambriolage rejected without Crochetage.

### Foundation for delta

- [x] T094 [P] Add `rule_prerequisite`, `rule_use_requirement`, `rule_requirement_override` tables in `database/migrations/012_feature_requirements.sql`
- [x] T095 [P] Extend domain types for spells/prereqs in `packages/domain/src/index.ts` and `packages/domain/src/sheet/` (include `spellCodes` on `SheetSelection`)
- [x] T096 Implement `evaluateAcquisition` returning `{ selectable, blockers[] }` in `packages/domain/src/sheet/evaluateAcquisition.ts`
- [x] T097 Wire acquisition into `validateSheet` for skills/spells in `packages/domain/src/sheet/validateSheet.ts` (no invented Identification 2→1 chain)

### Seed & catalog (US1 + US2)

- [x] T098 [US2] Seed all purchasable spells §5 + Livre de Sorts grant + use-requirement metadata in `database/seeds/005_spells_2026.sql`
- [x] T099 [US2] Seed talent acquisition prerequisites (chains + multi-archetype OR + free grants Vol/Prières) in `database/seeds/006_talent_prerequisites_2026.sql`
- [x] T100 [P] [US2] Seed racial/academic overrides as distinct grants (not purchasable SPELL rows) in `database/seeds/007_requirement_overrides_2026.sql`
- [x] T101 [US2] Ensure announcement-only effects are absent from SPELL seed; document in `docs/rules/README.md`
- [x] T102 [US2] Load prerequisite/use/override rows in ruleset active catalog queries in `apps/api/src/modules/rules/ruleset.service.ts`

### API & domain integration (US1)

- [x] T103 [US1] Extend character PATCH to accept `spellCodes` and persist selections in `apps/api/src/modules/game/character.service.ts` + `packages/validation-schemas/src/character.ts`
- [x] T104 [US1] Attach `optionAvailability` on character detail responses per `contracts/openapi.yaml` in `character.service.ts`
- [x] T105 [P] [US1] Add domain unit tests for spell/talent chains and blocker codes in `packages/domain/tests/acquisition-spells.test.ts`

### Sheet UI — info icon (US1)

- [x] T106 [P] [US1] Build reusable gated option row with info icon + popover in `apps/web/src/features/sheet/GatedOptionRow.tsx`
- [x] T107 [US1] Add spell picker section using catalog spells + `optionAvailability` in `apps/web/src/features/sheet/SpellPicker.tsx`
- [x] T108 [US1] Integrate `SpellPicker` and gated talents into `apps/web/src/features/sheet/SheetEditor.tsx` (locked visible; never silent disable)
- [x] T109 [US1] Show display-only use requirements (composant/action/incantation) on selected/expanded spells in `SpellPicker.tsx` without blocking save

### Overrides on sheet / academy (US5)

- [x] T110 [US5] Surface racial/academic override grants on sheet (read-only powers) without opening free SPELL purchase in `apps/web/src/features/sheet/OverrideGrantsPanel.tsx` (or extend `AcademyPanel.tsx` / sheet banner)

### Polish for delta

- [x] T111 [P] Extend golden builds with Magicien spell paths + talent chain failures in `packages/domain/tests/golden-builds.test.ts` (SC-003a/b)
- [x] T112 Run quickstart V1b and update `specs/001-larp-character-sheets/quickstart-results.md`
- [x] T113 [P] Align OpenAPI-served docs with `optionAvailability` / `spellCodes` if codegen or Swagger examples live under `apps/api/`

**Checkpoint**: Spells/talents match 2026 référentiel; locked spells explain blockers via info icon

---

## Phase 12: Live availability on archetype toggle (plan delta FR-004h/i)

**Purpose**: Deliver FR-004h / FR-004i / SC-003d / SC-003e — immediate skill **and** spell availability refresh when toggling archetypes; keep checked-but-illegal selections (no silent uncheck). Source: `plan.md` research §15, quickstart **V1c**.

**Independent Test**: Quickstart **V1c** — toggle Combattant/Magicien unlocks gated options in the same interaction; remove archetype → selected gated options stay checked and show invalid/locked + blockers; manual uncheck clears validation.

### Foundation for delta

- [x] T114 Add `@kandorya/domain` workspace dependency and CRA transpile/config so web can import domain in `apps/web/package.json` (and `apps/web/config-overrides.js` / `craco.config.js` / `package.json` scripts as needed)
- [x] T115 [P] [US1] Add domain unit tests for availability after archetype removal while selections retained in `packages/domain/tests/acquisition-live-availability.test.ts` (FR-004i / SC-003e)
- [x] T116 [P] [US1] Add client adapter mapping active catalog + sheet selections → `evaluateCatalogAvailability` input in `apps/web/src/features/sheet/computeAvailability.ts`

### Sheet UI (US1)

- [x] T117 [US1] Update `GatedOptionRow` for `checked && !selectable`: keep checkbox checked/operable to uncheck, show invalid styling + info icon with blockers in `apps/web/src/features/sheet/GatedOptionRow.tsx` (do not treat only `!checked` as locked)
- [x] T118 [US1] On archetype toggle in `apps/web/src/features/sheet/SheetEditor.tsx`, optimistically update selections + recompute `optionAvailability` via `computeAvailability` before/while PATCH (no full page reload)
- [x] T119 [US1] Ensure skill rows and `SpellPicker` both consume the live (optimistic or reconciled) availability map in `SheetEditor.tsx` / `SpellPicker.tsx`
- [x] T120 [US1] On PATCH response, reconcile `optionAvailability` + validation from server without clearing `skillCodes`/`spellCodes` that the client still has selected in `SheetEditor.tsx`

### Polish for delta

- [x] T121 Run quickstart **V1c** and record results in `specs/001-larp-character-sheets/quickstart-results.md`
- [x] T122 [P] Document client-side domain preview for live gating in `README.md` or `docs/sheet-live-availability.md`

**Checkpoint**: Archetype toggle refreshes skill/spell gates immediately; illegal selections stay checked until the player clears them

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phases 1–10**: complete (baseline MVP)
- **Phase 11**: complete (T094–T113) — spells/talents/info icon
- **Phase 12**: depends on Phase 11; order T114 → T115/T116 (parallel) → T117 → T118–T120 → T121–T122

### User Story Dependencies

| Story | Depends on | Independently testable after |
|-------|------------|------------------------------|
| US1 Sheet (+ live availability) | Phase 11 + T114–T120 | T120 |
| US2 Catalog seed delta | Foundation + T094 | T102 (done) |
| US3 PE | Foundation | T052 (done) |
| US4 Orga | US1 | T060 (done) |
| US5 Academy + overrides UI | US1 + T100 | T110 (done) |
| US6 Offline | US1 | T076 (done) |
| US7 i18n | Foundation | T085 (done) |

### Parallel Opportunities (Phase 12)

```bash
# After T114:
Task: "T115 Domain live-availability tests"
Task: "T116 computeAvailability client adapter"

# After T116 + T117:
Task: "T118 SheetEditor optimistic recompute"
# Then T119–T120 sequentially on SheetEditor/SpellPicker
```

---

## Implementation Strategy

### Current recommended next step

1. Manual browser smoke of quickstart **V1c** (toggle Magicien / Combattant)  
2. Demo FR-004h/i keep-checked invalid selections  

### Incremental delivery (historical)

1. US1–US7 baseline → done (T001–T093)  
2. Phase 11 spells/talents/info icon → done (T094–T113)  
3. Phase 12 live availability → done (T114–T122)  

### Suggested MVP scope (remaining)

None for this feature branch — all tasks T001–T122 complete.

---

## Notes

- Checklist format with Task IDs and file paths required
- Story tasks include `[USn]`; Setup/Foundational/Polish do not (T114, T121–T122 have no story label except T115–T120)
- Do not invent Identification 2→1; do not seed announcement-only names as SPELL
- Never silently uncheck skills/spells when archetypes change (FR-004i)
- Source of truth: `docs/rules/kandorya_2026_prerequis_sorts_talents.md` + `contracts/openapi.yaml` + plan research §15
- FR-015 out-of-scope remains excluded
