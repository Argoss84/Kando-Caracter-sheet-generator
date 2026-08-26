# Sheet live availability (FR-004h / FR-004i)

When the player toggles an archetype on the sheet editor, skill and spell acquisition availability must update **in the same interaction** (no full page reload).

## Client preview

`apps/web` depends on `@kandorya/domain` (built CommonJS `dist/`). On each save/patch:

1. `SheetEditor` applies the new selection immediately.
2. `computeAvailability.ts` calls `evaluateCatalogAvailability` against the cached active catalog.
3. Skill rows and `SpellPicker` re-render from the updated `optionAvailability`.
4. The PATCH response reconciles server `optionAvailability` + validation; selections are **not** cleared by the client.

`prestart` / `prebuild` on `@kandorya/web` build the domain package first.

## Invalid selections (no silent uncheck)

If an archetype change makes a checked skill/spell illegal:

- The checkbox stays checked.
- `GatedOptionRow` shows invalid styling + info icon with blockers.
- The player can uncheck manually.
- `validateSheet` still reports prereq errors until fixed.

Domain change: `evaluateAcquisition` evaluates prereqs even when the option is already selected (excludes self from the owned set so chains stay correct).
