# Implementation Plan: LARP Character Sheets (Kandorya MVP)

**Branch**: `001-larp-character-sheets` | **Date**: 2026-08-24 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-larp-character-sheets/spec.md`  
**Plan deltas**:
1. Full spell/talent prerequisites + info icon on locked options (`docs/rules/kandorya_2026_prerequis_sorts_talents.md`).
2. **Live availability refresh (FR-004h/i)**: toggling an archetype immediately updates skill **and** spell availability (incl. info icons); previously selected options that become illegal stay checked and show as invalid—no silent uncheck.

## Summary

Build the Kandorya LARP character-sheet MVP: players create/edit evolving sheets against a **versioned rules catalog in PostgreSQL**; organizers validate lifecycle; PE lives on the player account; Academies are in scope; offline sync uses explicit conflict choice; i18n is admin-managed (FR complete at launch).

**Spells & talents**: Seed/validate full purchasable spell list (§5) + talent acquisition rules. Acquisition-only purchase gates; use requirements display-only. Overrides are distinct grants. Locked options show an **information icon**.

**Live gating on archetype change (2026-08-24 clarify)**: On archetype select/deselect, the sheet editor MUST recompute `optionAvailability` for skills and spells in the same interaction (no page reload). Prefer **client-side** `evaluateCatalogAvailability` from `@kandorya/domain` against the cached active catalog for instant UI, then reconcile with the PATCH response. If a change makes a checked skill/spell no longer acquirable, **keep it checked**, mark invalid/locked with blockers + validation errors, and let the player uncheck manually (FR-004i).

**Technical approach**: Ionic React + NestJS + pure domain package shared by API and web; PostgreSQL; IndexedDB outbox.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) on Node.js LTS (API + shared domain); TypeScript on Ionic React client

**Primary Dependencies**: Ionic React 8 + React 18 + Capacitor (client); NestJS 10 + OpenAPI 3.1 (API); SQL migrations + typed `pg`; IndexedDB outbox; Zod; `@kandorya/domain` consumed by **both** `apps/api` and `apps/web` for acquisition preview; Ionic info affordance on gated rows

**Storage**: PostgreSQL 16+; client IndexedDB for offline cache/outbox

**Testing**: Vitest domain (spell/talent chains, FR-004i keep-checked cases); sheet UX checks for live availability after archetype toggle

**Target Platform**: Progressive Web App + Capacitor; API on Linux containers

**Project Type**: Full-stack web/mobile app (Ionic React + NestJS + PostgreSQL)

**Performance Goals**: Availability recompute after archetype toggle &lt; 300ms perceived (client domain call); sheet PATCH reconcile does not flash incorrect unlocks

**Constraints**: Offline-first; no silent overwrite on sync; no silent uncheck of illegal selections; rules never hard-coded in UI; FR launch locale; locked options explain why

**Scale/Scope**: Kandorya campaign; full §5 spells + talent graph; sheet editor with live gated skills/spells

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Rules-as-data | Same `evaluateAcquisition` on client preview + server authority | PASS |
| II. Accuracy & audit | No silent drop of selections; validation errors persist | PASS |
| III. Offline-first | Client domain + cached catalog enables live refresh offline | PASS |
| IV. Roles & lifecycle | Unchanged | PASS |
| V. Terrain UX / YAGNI | Immediate feedback on archetype toggle; info icon retained | PASS |
| Stack constraints | React/Ionic + PostgreSQL + REST/OpenAPI | PASS |

**Post-Phase 1 re-check**: Design adds client domain dependency + availability UI states (`checked && !selectable`) — still PASS.

## Project Structure

### Documentation (this feature)

```text
specs/001-larp-character-sheets/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── openapi.yaml
└── tasks.md
```

### Source Code (repository root)

```text
apps/
├── web/
│   ├── package.json              # depend on @kandorya/domain
│   └── src/features/sheet/       # SheetEditor live availability; GatedOptionRow
└── api/
    └── src/modules/game/         # optionAvailability on CharacterDetail

packages/
└── domain/
    └── src/sheet/evaluateAcquisition.ts
```

**Structure Decision**: Monorepo; wire `@kandorya/domain` into `apps/web` for FR-004h client preview (CRA may need `craco`/`react-app-rewired` or transpile packages, or duplicate thin re-export via relative workspace build—prefer workspace package + transpile).

## Complexity Tracking

> No constitution violations requiring justification.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |
