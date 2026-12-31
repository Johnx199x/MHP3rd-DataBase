# AGENTS.md

Monster Hunter Portable 3rd database. React 19 + Vite 8 SPA, static data, deployed on Vercel.

## Commands

```bash
pnpm dev       # Vite dev server
pnpm build     # generate sitemap.xml + vite build (use to verify changes)
pnpm lint      # eslint . (passes with 0 problems)
pnpm test      # node --test tests/ (pure utils + data invariants)
pnpm preview   # serve dist/
```

- **pnpm only** (migrated from yarn in `8e09037`). No npm/yarn lockfiles.
- **Node >=26 <27 required** — `.nvmrc` and `engines` in `package.json`. pnpm warns and may refuse on older Node.
- **No typecheck, no formatter.** `pnpm build` and `pnpm test` are the verification gates.
- **CI** runs `lint`, `test` and `build` on push/PR (`.github/workflows/ci.yml`).

## Tests

`tests/*.test.js` uses the Node built-in test runner (`node --test tests/`), no extra
dependency. Covers `slug.js`, `quests.js`, `items.js`, `search.js`, `questTracker.js`,
`locations.js` and data invariants (`tests/data.test.js`: 60 monsters, 129 quests,
unique ids/slugs, valid targets and map keys). Keep utils free of browser-only imports
so they stay testable in Node; `questTracker.js` accepts an injected storage object for
tests.

## Architecture

**There is no backend.** All data is `src/Assets/data.json` (~143 KB: 60 monsters,
129 quests), imported synchronously by `src/hooks/useMonsterData.js` and
`useQuestData.js`. Supabase was removed; `.env` still defines `VITE_SUPABASE_URL` /
`VITE_SUPABASE_KEY` but **nothing reads `import.meta.env`** — those vars are dead.

```
src/main.jsx → src/App.jsx (BrowserRouter, lazy routes)
  routes: /  /monsters  /monsters/:slug  /quests  /quests/:slug  /items
          /locations  /about  /search
  src/utils/seo.js               title/description/canonical per route
  src/utils/slug.js              slugs + monster name matching
  src/utils/quests.js            map labels (Plains → Sandy Plains, ...)
  src/utils/items.js             item catalog derived from drop tables
  src/utils/search.js            cross-entity search + ranking
  src/utils/questTracker.js      localStorage persistence for completed quests
  src/utils/locations.js         groups quests/monsters by map for /locations
  src/pages/*.jsx                one file per route
  src/Components/{layout,monster,quest,ui}/
  src/context/SearchContext.jsx  search state shared by header + pages
  src/context/QuestTrackerContext.jsx  completed quests (localStorage)
  src/hooks/use{Monster,Quest,FilteredMonster,FilteredQuests,Item,SearchIndex}*.js
  src/utils/imageHelper.js       all dynamic image loading
  src/Assets/data.json           the entire database
```

- **`BrowserRouter`** (changed from `HashRouter`) — clean URLs like `/monsters`
  that crawlers actually index. `vercel.json` rewrites `/(.*)` → `/index.html` so
  deep links work. `src/main.jsx` redirects legacy `/#/x` bookmarks to `/x` before
  mounting the router. All routes are `lazy(() => import(...))` in `App.jsx`
  wrapped in `<Suspense>`.
- **New page = 4 edits**: create `src/pages/XPage.jsx`, add a `lazy()` import and a
  `<Route>` in `src/App.jsx`, add a nav link in `src/Components/layout/SideBar.jsx`,
  and add an entry to `PAGE_META` in `src/utils/seo.js` (else it falls back to the
  home metadata). Also add the static route to `scripts/generate-sitemap.mjs`.
- **SEO metadata is per-route and client-side**: `src/utils/seo.js` rewrites
  `<title>`, description, canonical and og:/twitter: tags on every navigation.
  `index.html` holds the no-JS defaults. `public/sitemap.xml` is **generated** by
  `scripts/generate-sitemap.mjs` on `pnpm build` (195 URLs, committed so Vercel gets
  it); do not edit it by hand. `public/robots.txt` is static.
- **Global search**: `SearchInput` in the header is shown on every route. On
  `/monsters`, `/quests` and `/items` it filters the current page via `SearchContext`;
  elsewhere it shows grouped suggestions and Enter goes to `/search?q=...`.
  `HeaderApp` clears `SearchContext` on route change (except `/search`). `/items`
  reads its search text from `?q=` so suggestion links can deep-link an item.
- **Heading hierarchy**: `<h1>` is the page title in `HeaderApp`, `<h2>` for section
  and card titles. Keep it that way — there is no `<h3>` anywhere in `src/` anymore.
  Do not add a global `h3 { color }` rule back; it silently recolours every heading.

## Data shape (`src/Assets/data.json`)

- Monsters: `{ id, name, type, isLarge, huntTips?, drops, elements?, ailments?,
  weakness, game }`. `game` is already the single `Monster Hunter Portable 3rd`
  entry (`{ game, image, info, danger }`); data from other games and `subSpecies`
  were removed. `huntTips` is an **object** (`prepare`, `break`, `weaknessSign`,
  `image`); `useMonsterData.js` converts it to a **4-element array** and
  `src/Components/monster/HuntTips.jsx` destructures it positionally:

  ```js
  const [prepare, breakPart, weaknessSign, imageName] = huntTips
  ```

  If you change the shape in `data.json`, update both ends or hunt tips silently
  break. Note `break` is accessed as `ele.huntTips.break` (a JSON key, not the
  reserved word).
- 17 late-game monsters have no `lowRank` key (only `highRank`); `dropsLowRank`
  is `undefined` for them and the UI skips the Low Rank table.
- Drop rows: large monsters (and Jhen Mohran) use column arrays parsed by
  `src/utils/items.js` (`columnsFor`); small monsters use
  `[item, rate]` or `[item, rate, source]` where `source` is `BodyCarves`, `Dead`,
  a sac/drop type or a location. `MonsterDrops.jsx` renders a Source column for
  small monsters.
- Quest maps are raw keys: `Plains`, `Forest`, `Island`, `Tundra`, `Volcano`,
  `Desert`, `Misty Peaks`; 32 quests have empty/missing map. Display labels come
  from `formatMapName` in `src/utils/quests.js` (Plains → Sandy Plains, etc.).
  `tests/data.test.js` fails if a new raw key appears.
- Quest `targets` mix underscores and spaces (`Great_Jaggi`); `normalizeMonsterName`
  in `src/utils/slug.js` resolves them.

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

## Stale config (leftover from Supabase removal)

- `vite.config.js` still lists `@supabase/realtime-js` and `whatwg-url` in
  `build.commonjsOptions.exclude` and `optimizeDeps.exclude`. Harmless no-ops, but
  misleading — do not assume Supabase is still wired up.
- `package.json` `optionalDependencies` / `eslintConfig` and the `standard` devDep were
  already removed; ESLint 10 uses the flat config in `eslint.config.js`, which
  ignores `dist` and `.vercel`. `just-debounce-it` was removed; search is immediate.

## Skills

Managed by `npx autoskills` into `.agents/skills/`, tracked in `skills-lock.json`.
Needs Node >=24 (the Node 26 requirement above satisfies it). Use
`npx autoskills --dry-run` before installing. Relevant here: `vite`,
`react-best-practices`, `accessibility`, `seo`.

## Housekeeping

- **Do not run `git commit` unless the user explicitly asks for it or you ask him and him aprove** Leave changes uncommitted by default.
- `.DS_Store`, `dist/`, `.vercel/`, `.env` are gitignored — never commit them.
- Branch `master`, remote `github.com/Johnx199x/mh3rd-db`.
- Comments and README are partly in Spanish; that is normal for this repo.
