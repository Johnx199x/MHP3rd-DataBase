# AGENTS.md

Monster Hunter Portable 3rd database. React 19 + Vite 8 SPA, static data, deployed on Vercel.

## Commands

```bash
pnpm dev       # Vite dev server
pnpm build     # vite build  (use to verify changes)
pnpm lint      # eslint .    # exits 1 — see below
pnpm preview   # serve dist/
```

- **pnpm only** (migrated from yarn in `8e09037`). No npm/yarn lockfiles.
- **Node >=26 <27 required** — `.nvmrc` and `engines` in `package.json`. pnpm warns and may refuse on older Node.
- **No tests, no typecheck, no formatter.** `pnpm build` is the only real verification step.
- No CI (`.github` does not exist).

## `pnpm lint` fails by default (127 problems) — mostly not your fault

`eslint.config.js` ignores only `dist`, **not `.vercel`**. A local build artifact at
`.vercel/output/static/assets/` accounts for **124 of 127** errors.

Real errors in `src/` (pre-existing, fix only if asked):

| File | Rule |
| --- | --- |
| `src/Components/quest/QuestInfo.jsx:34` | `react-hooks/set-state-in-effect` |
| `src/Components/ui/SearchInput.jsx:14` | `react-hooks/use-memo` |
| `src/hooks/useFilteredMonster.js:12` | `no-useless-assignment` |
| `src/context/SearchContext.jsx:15` | `react-refresh/only-export-components` (warning) |

To get a signal from lint on your own changes, filter to `src/` or add `.vercel` to the
`ignores` array in `eslint.config.js`. Do not "fix" errors inside `.vercel/` — it is
gitignored build output that regenerates on `pnpm build`.

## Architecture

**There is no backend.** All data is `src/Assets/data.json` (228 KB: 60 monsters,
129 quests), imported synchronously by `src/hooks/useMonsterData.js` and
`useQuestData.js`. Supabase was removed; `.env` still defines `VITE_SUPABASE_URL` /
`VITE_SUPABASE_KEY` but **nothing reads `import.meta.env`** — those vars are dead.

```
src/main.jsx → src/App.jsx (BrowserRouter, lazy routes)
  routes: /  /monsters  /quests  /items  /locations  /about
  src/utils/seo.js               title/description/canonical por ruta
  src/pages/*.jsx          one file per route
  src/Components/{layout,monster,quest,ui}/
  src/context/SearchContext.jsx   search state shared by header + pages
  src/hooks/use{Monster,Quest,FilteredMonster}Data.js
  src/utils/imageHelper.js        all dynamic image loading
  src/Assets/data.json            the entire database
```

- **`BrowserRouter`** (changed from `HashRouter`) — clean URLs like `/monsters`
  that crawlers actually index. `vercel.json` rewrites `/(.*)` → `/index.html` so
  deep links work. `src/main.jsx` redirects legacy `/#/x` bookmarks to `/x` before
  mounting the router. All routes are `lazy(() => import(...))` in `App.jsx`
  wrapped in `<Suspense>`.
- **New page = 4 edits**: create `src/pages/XPage.jsx`, add a `lazy()` import and a
  `<Route>` in `src/App.jsx`, add a nav link in `src/Components/layout/SideBar.jsx`,
  and add an entry to `PAGE_META` in `src/utils/seo.js` (else it falls back to the
  home metadata).
- **SEO metadata is per-route and client-side**: `src/utils/seo.js` rewrites
  `<title>`, description, canonical and og:/twitter: tags on every navigation.
  `index.html` holds the no-JS defaults. `public/sitemap.xml` and `public/robots.txt`
  are static — update `sitemap.xml` when adding a route.
- **Heading hierarchy**: `<h1>` is the page title in `HeaderApp`, `<h2>` for section
  and card titles. Keep it that way — there is no `<h3>` anywhere in `src/` anymore.
  Do not add a global `h3 { color }` rule back; it silently recolours every heading.

## Image loading is dynamic — grep will lie to you

`src/utils/imageHelper.js` uses `import.meta.glob('../Assets/icons/Monsters/*.{...}')`
and friends, then looks up images **by filename string built at runtime** from
`data.json`. A static grep for an asset's name finds nothing even when it is used.

To decide whether an asset is actually used: check whether its filename appears in
`src/Assets/data.json` or in an `icon={...}` / `image={...}` prop in JSX.
(`src/Assets/icons/Others/MH3U-Question_Mark_Icon.png` is a *fallback*, not dead.)

Known-unused: 17 assets (~84 KB) — 16 monster icons for monsters absent from
`data.json`, plus `MonstersTipsImg/GreatJaggi-hunt.webp` and
`icons/StatusEffect/StatusEffect-Para.webp`. Deliberately left in place.

## Data-shape gotcha: `huntTips`

In `data.json` it is an **object** (`prepare`, `break`, `weaknessSign`, `image`).
`useMonsterData.js` converts it to a **4-element array**, and
`src/Components/monster/HuntTips.jsx` destructures it positionally:

```js
const [prepare, breakPart, weaknessSign, imageName] = huntTips
```

If you change the shape in `data.json`, you must update both ends or hunt tips silently
break. Note `break` is accessed as `ele.huntTips.break` (a JSON key, not the reserved word).

## Stale config (leftover from Supabase removal)

- `vite.config.js` still lists `@supabase/realtime-js` and `whatwg-url` in
  `build.commonjsOptions.exclude` and `optimizeDeps.exclude`. Harmless no-ops, but
  misleading — do not assume Supabase is still wired up.
- `package.json` `optionalDependencies` / `eslintConfig` and the `standard` devDep were
  already removed; ESLint 10 uses the flat config in `eslint.config.js`.

## Skills

Managed by `npx autoskills` into `.agents/skills/`, tracked in `skills-lock.json`.
Needs Node >=24 (the Node 26 requirement above satisfies it). Use
`npx autoskills --dry-run` before installing. Relevant here: `vite`,
`react-best-practices`, `accessibility`, `seo`.

## Housekeeping

- `.DS_Store`, `dist/`, `.vercel/`, `.env` are gitignored — never commit them.
- Branch `master`, remote `github.com/Johnx199x/mh3rd-db`.
- Comments and README are partly in Spanish; that is normal for this repo.
