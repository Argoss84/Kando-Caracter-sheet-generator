# Quickstart validation: 001-larp-character-sheets

Validate the MVP end-to-end once foundation (Postgres, API, Ionic web) is running.  
Contracts: [openapi.yaml](./contracts/openapi.yaml) · Model: [data-model.md](./data-model.md) · Research: [research.md](./research.md)

## Prerequisites

- Docker (PostgreSQL) or local PostgreSQL 16+
- Node.js LTS
- Repo scripts after monorepo bootstrap (`apps/api`, `apps/web`, `database/migrations`)

## Setup (expected commands)

```bash
# from repo root — exact package manager scripts will land in /speckit-tasks
docker compose up -d postgres
pnpm install   # or npm/yarn as chosen in tasks
pnpm db:migrate
pnpm db:seed   # FR locale, sample ACTIVE ruleset, demo PLAYER + ORGANIZER + RULE_ADMIN
pnpm --filter api dev
pnpm --filter web dev
```

Seed should provide:

- Locale `fr` (default, enabled)
- One `ACTIVE` ruleset with full purchasable spells from `docs/rules/kandorya_2026_prerequis_sorts_talents.md` §5, Livre de Sorts grant, and talent acquisition prerequisites from the same reference
- Accounts: `player@example.com`, `orga@example.com`, `rules@example.com` (password `password123`)

## Validation scenarios

### V1 — Create & edit draft sheet (P1)

1. Login as player → `GET /me` shows PE balance & `preferredLocale=fr`.
2. `POST /characters` → status `DRAFT`.
3. Patch race/archetypes/skills/spells → response `validation.valid` true/false with costs; stats present; `optionAvailability` lists selectable flags.
4. Reload app → draft identical (persistence).

**Pass**: SC-001 path works under 15 minutes for a seeded happy path.

### V1b — Locked spell info icon (P1)

1. Open a draft **without** Magicien / Livre de Sorts.
2. In the spell list, locked spells are visible but not selectable.
3. Tap/click the **information icon** on a locked spell → popover/alert lists unmet prerequisites (e.g. Magicien, Livre de Sorts).
4. Add Magicien (and Livre de Sorts grant) → spell becomes selectable; Projectile Magique 2 still shows info until niveau 1 is owned.

**Pass**: FR-004g / SC-003a UX path.

### V1c — Live availability on archetype toggle (P1)

1. Open a draft; note locked combat skills / spells.
2. Check **Combattant** (or **Magicien**) — without reloading the page, previously locked skills/spells for that archetype become selectable (and info icons update) in the same interaction.
3. Select a gated skill/spell that requires that archetype.
4. Uncheck the archetype — the skill/spell **stays checked** but shows as invalid/locked with explanation; validation reflects the error; no silent uncheck.
5. Manually uncheck the illegal option → sheet can become valid again.

**Pass**: FR-004h / FR-004i / SC-003d / SC-003e.

### V2 — Rules catalog admin without code release (P1)

1. Login as rules admin → create draft ruleset entry (new skill code + FR label).
2. Publish ruleset → `draftsRebound` ≥ 0.
3. As player, open draft → new skill appears; if selection now illegal, `validation.valid=false` and submit blocked.

**Pass**: SC-002 / FR-003a.

### V3 — PE journal (P1)

1. Orga grants PE via `POST /pe/journal`.
2. Player spends via sheet selections → balance decreases; journal shows GRANT + SPEND.
3. Attempt overspend → 422; balance unchanged.

**Pass**: SC-007 reconciliation.

### V4 — Orga review (P2)

1. Player submits valid draft → `SUBMITTED`.
2. Orga rejects with reason → player sees reason, status back to editable draft.
3. Resubmit → orga approves → `ACTIVE` with rules snapshot retained.

**Pass**: FR-008/010, SC-004 qualitatively.

### V5 — Offline conflict choice (P2)

1. Preload character on device A; go offline; edit draft locally.
2. Online on device B: edit same character and save (server version++).
3. Device A reconnects → `POST /sync/push` returns `conflict` with both states.
4. User chooses `local` or `server` via `POST /sync/resolve` → winning state only; no silent merge.

**Pass**: SC-005 / FR-013.

### V6 — Second locale via admin (P2)

1. As admin: `POST /i18n/locales` with `en` + import UI + catalog labels.
2. Player sets preferred locale `en` → sheet/catalog labels in English where provided; missing keys fall back to FR (no raw keys).

**Pass**: SC-008/009/010 (FR still only required complete at launch; EN proves add-path).

### V7 — Domain golden builds

Run `packages/domain` test suite with ≥20 scripted builds from fixtures (multi-archetype + academy caps).

**Pass**: SC-003 zero silent mismatches.

## Smoke checklist

| Check | Expected |
|-------|----------|
| OpenAPI served/docs | `/api/docs` or exported `openapi.yaml` matches implementation |
| Migrations idempotent | second `db:migrate` no-op |
| Player cannot publish ruleset | 403 |
| Dead character loses Arcanes | academy grants cleared per rules + audit row |
| Locked spell without Magicien | visible + info icon explains Magicien / Livre de Sorts |
| Toggle Magicien on/off | skills/spells availability updates same interaction; illegal checks retained |

## Out of scope here

No full implementation code, migrations bodies, or exhaustive test suites in this file — those belong to `/speckit-tasks` and `/speckit-implement`.
