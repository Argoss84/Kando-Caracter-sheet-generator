# Migration from root CRA

The original Create React App tree under `/src` was superseded by the Ionic app in `apps/web`.

## What moved

| Old (root) | New |
|------------|-----|
| `src/App.tsx`, pages, theme | `apps/web/src/` |
| root CRA scripts | `apps/web/package.json` (`react-scripts`) |

## Cleanup performed

Root `src/` leftovers are archived under `archive/cra-root-src/` (not used at runtime). Do not import from that folder.

Run the monorepo web app only via:

```bash
npm run dev:web
```
