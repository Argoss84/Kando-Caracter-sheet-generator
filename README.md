# Kandorya — Character Sheet Generator

Monorepo Spec-Driven (Spec Kit) pour fiches personnages GN Kandorya.

## Stack

- **Web**: Ionic React (`apps/web`)
- **API**: NestJS (`apps/api`)
- **DB**: PostgreSQL (`docker-compose.yml`)
- **Domain**: calculateurs purs (`packages/domain`)

## Quick start

See also: [`specs/001-larp-character-sheets/quickstart.md`](specs/001-larp-character-sheets/quickstart.md) and recorded results in [`quickstart-results.md`](specs/001-larp-character-sheets/quickstart-results.md).

```bash
cp .env.example .env
docker compose up -d postgres
npm install
npm run build -w @kandorya/domain -w @kandorya/validation-schemas
npm run db:migrate
npm run db:seed
npm run dev:api
# other terminal
npm run dev:web
```

Demo accounts (password `password123`):

- `player@example.com` — PLAYER  
- `orga@example.com` — ORGANIZER  
- `rules@example.com` — RULE_ADMIN  

API docs: http://localhost:3001/api/docs

## Règles / sources BDD

- `docs/rules/kandorya_academies_pe_2026.md` — coûts PE Académies 2026
- `kandorya_specification_technique.md` — spécification technique

Seeds: `database/seeds/` (FR UI strings in `004_i18n_fr_ui.sql`; EN is optional via admin import).

## Docs

- MVP out-of-scope check: `docs/mvp-scope-check.md`
- CRA → monorepo: `docs/migration-from-cra.md`
- Live archetype → skill/spell gating: `docs/sheet-live-availability.md`
- Specs & tasks: `specs/001-larp-character-sheets/`
