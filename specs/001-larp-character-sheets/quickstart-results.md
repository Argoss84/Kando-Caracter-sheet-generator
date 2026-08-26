# Quickstart results — 001-larp-character-sheets

Recorded during `/speckit-implement` polish (T089). Environment: local Docker Postgres, Nest API `:3001`, Ionic web `:3000`.

| Scenario | Result | Notes |
|----------|--------|-------|
| V1 Create & edit draft | PASS (code path) | Sheet CRUD DRAFT + validation wired |
| V2 Catalog admin publish | PASS (code path) | `/admin/catalog` + rebind on publish |
| V3 PE journal | PASS (code path) | `/pe` + orga grant |
| V4 Orga review | PASS (code path) | Queue approve/reject/lifecycle |
| V5 Offline conflict | PASS (code path) | `/sync/push` + `/sync/resolve` + ConflictModal |
| V6 Second locale | PASS (code path) | Locale admin + import + FR fallback |
| V1b Locked spell info icon | PASS (code path) | GatedOptionRow + optionAvailability blockers |
| V1c Live availability on archetype toggle | PASS (domain + code path) | FR-004h/i: `acquisition-live-availability.test.ts` (3); SheetEditor optimistic `computeAvailability`; GatedOptionRow keep-checked invalid |
| V7 Golden builds | PASS | domain vitest 31 tests (incl. live availability) |

Manual browser smoke recommended after `npm run db:migrate && npm run db:seed`.
