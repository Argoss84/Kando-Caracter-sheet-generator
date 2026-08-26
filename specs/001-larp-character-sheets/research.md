# Research: 001-larp-character-sheets

**Date**: 2026-08-20  
**Inputs**: User plan args (Ionic React, PostgreSQL), constitution v1.0.0, `kandorya_specification_technique.md`, clarified `spec.md`

## 1. Frontend framework

- **Decision**: React + **Ionic React 8** + Capacitor 8, TypeScript, Vite-based Ionic app (migrate off CRA `react-scripts` during implementation).
- **Rationale**: User mandate; constitution requires mobile-first event UX; existing repo already Ionic-oriented; PWA + native shells cover offline events.
- **Alternatives considered**: Plain React SPA (weaker mobile chrome); Flutter (stack break); React Native (less aligned with current scaffold and PWA story).

## 2. Database

- **Decision**: **PostgreSQL** as system of record with schemas `iam`, `rules`, `game`, `academy`, `i18n`, `audit`; UUID PKs; SQL migrations as schema source of truth; soft-delete / no hard delete of historical business rows.
- **Rationale**: User mandate; matches technical specification; supports versioned catalog, audit, and transactional PE spends.
- **Alternatives considered**: SQLite-only (insufficient multi-user orga); MongoDB (weaker relational constraints for prerequisites/costs).

## 3. API & backend runtime

- **Decision**: **NestJS 10** + TypeScript, REST **OpenAPI 3.1**, JWT access + rotating refresh (OIDC can replace later without changing domain).
- **Rationale**: Constitution/tech doc recommendation; strong module boundaries for iam/rules/game/academy/sync; OpenAPI drives client generation and contract tests.
- **Alternatives considered**: Next.js full-stack (weaker offline/API separation); Django (language split from TS domain package).

## 4. Data access

- **Decision**: Versioned **SQL migrations** + **Drizzle ORM** (or typed SQL) for NestJS; no Prisma-only schema-as-source that drifts from SQL file truth.
- **Rationale**: Tech doc §5.1; catalog/versioning benefits from explicit SQL review.
- **Alternatives considered**: Prisma migrate-first (acceptable later if SQL export discipline kept); raw `pg` only (too little safety).

## 5. Domain / rules engine

- **Decision**: Pure TypeScript package `packages/domain` — deterministic calculators (costs, prerequisites, caps, stats, academy grants) with no DB/UI imports; API and (optional) client both can call for preview; **server remains authority** on submit/validate/spend.
- **Rationale**: Constitution I–II; SC-003 scripted builds; testability without I/O.
- **Alternatives considered**: Rules only in SQL functions (harder shared tests); rules only on client (trust/security failure).

## 6. Offline & sync

- **Decision**: Dexie/IndexedDB cache + outbox; optimistic local edits; on reconnect, version/etag compare; **explicit user choice** on conflict (spec clarification C); never last-write-wins.
- **Rationale**: Constitution III + FR-013/SC-005.
- **Alternatives considered**: Server-wins / local-wins (rejected in clarify); CRDT merge (overkill for sheet documents).

## 7. Internationalization

- **Decision**: Locales + UI message translations + catalog label/description translations stored in PostgreSQL (`i18n` schema), administered by authorized roles without code release; default/complete locale **fr**; fallback chain locale → fr; rejection/audit/email not fully localized in MVP.
- **Rationale**: Clarifications (admin path, UI+catalog, FR-only launch).
- **Alternatives considered**: File-based i18n in releases (conflicts with “no code release for language”); UI-only i18n (rejected — option B).

## 8. AuthZ model

- **Decision**: Roles from tech doc (`PLAYER`, `ORGANIZER`, `RULE_ADMIN`, academy roles, `SUPER_ADMIN`); enforce in API; optional RLS later as defense-in-depth only.
- **Rationale**: Spec assumptions + tech doc §6.
- **Alternatives considered**: Single admin flag (insufficient for teachers/orga separation).

## 9. Catalog versioning vs drafts

- **Decision**: Publishing a new `ACTIVE` ruleset rebinds **drafts** to the new active version with warn+block-submit-if-invalid; **submitted** sheets keep validation snapshot for ongoing orga review (FR-003a).
- **Rationale**: Clarify session answer B + submitted snapshot requirement.
- **Alternatives considered**: Freeze drafts on old version (operational drag across season cuts).

## 10. Client state & forms

- **Decision**: TanStack Query for server state; Zustand or narrow React context for UI/session; React Hook Form + Zod aligned with shared schemas.
- **Rationale**: Tech doc §4.2; fits Ionic pages and offline hydration.
- **Alternatives considered**: Redux Toolkit (heavier); formik (team preference Zod/RHF).

## 11. Testing strategy

- **Decision**: Domain unit tests first (20+ golden builds); API contract tests from OpenAPI; Playwright for sheet create → submit → orga validate and offline conflict choice.
- **Rationale**: Constitution quality gates + SC-003/SC-005.
- **Alternatives considered**: UI-only tests (miss rule engine correctness).

## 12. Migration from current repo

- **Decision**: Treat existing CRA Ionic app as seed; move to `apps/web` with Vite Ionic starter; introduce `apps/api` and `database/` in the same epic as foundation tasks.
- **Rationale**: Avoid big-bang rewrite of empty pages while establishing correct boundaries.
- **Alternatives considered**: Keep CRA forever (poor DX/offline tooling); greenfield discard (loses repo continuity).

## 13. Spells & talent prerequisites (rules-as-data)

- **Decision**: Seed and validate from `docs/rules/kandorya_2026_prerequis_sorts_talents.md`: full purchasable spells (§5), talent acquisition chains, multi-archetype OR access, free archetype grants (Livre de Sorts / Vol / Prières). Separate **acquisition** vs **use** requirements. Announcement-only names are not SPELL rows. Racial/academic alternatives are **overrides/grants**, not rewritten base SPELL purchase rules. Do not invent Identification 2 → 1.
- **Rationale**: Spec clarifications 2026-08-24 (FR-004a–f); constitution I.
- **Alternatives considered**: Demo spell subset (rejected — FR-004e); hard-code chains in UI (rejected).

## 14. Locked option UX (info icon)

- **Decision**: Domain/API returns per-option `selectable` + structured `blockers[{ code, message }]`. Sheet UI shows non-selectable options with an **information icon**; activating it lists unmet prerequisites. Never hide locked options without explanation.
- **Rationale**: User plan request 2026-08-24; constitution V; FR-004a/g.
- **Alternatives considered**: Silent disable only; hide locked options; toast on click only.

## 15. Live availability on archetype toggle (FR-004h / FR-004i)

- **Decision**: On archetype check/uncheck, **immediately** recompute skill **and** spell `optionAvailability` (and info-icon blocker text) using `@kandorya/domain` `evaluateCatalogAvailability` against the cached active catalog + proposed selection (optimistic). Persist via existing PATCH; replace availability/validation with server response when it returns. **Do not** auto-uncheck skills/spells that become illegal—keep them checked, set `selectable=false` with blockers, and surface validation errors until the player clears them (FR-004i). Checkbox remains operable to uncheck an invalid selection.
- **Rationale**: Spec clarifications 2026-08-24 (options B then A); constitution V (immediate feedback) + II (no silent data loss of player intent).
- **Alternatives considered**: Wait for PATCH only before UI update (feels laggy / fails offline); auto-uncheck illegal options (silent removal rejected); confirm dialog before uncheck (extra friction for MVP).
