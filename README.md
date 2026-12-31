# Monster Hunter Portable 3rd Database

A fan-built database for Monster Hunter Portable 3rd (MHP3rd): monsters, quests,
materials and hunting data in a fast, static React app.

## Features

- **Monsters**: all 60 monsters with hunter notes, type, danger rating, elements,
  ailments, weaknesses, breakable parts, hunt tips and Low/High Rank drop tables.
- **Quests**: all 129 Village and Guild quests with client, objective, reward,
  location, difficulty, key quest markers and target monsters.
- **Items**: material catalog built from monster drop tables, with sources grouped
  by monster, rank and drop rate.
- **Locations**: hunting grounds derived from quest data, grouped by map with the
  quests and target monsters found in each area.
- **Search**: global header search across monsters, quests and items, with grouped
  suggestions and a full `/search` results page.
- **Filters and sorting**: filter monsters by type/weakness and sort by name,
  danger or type; filter quests by location, key quests and sort by reward or name.
- **Quest log**: mark quests as completed; progress is stored in `localStorage` and
  summarised on `/quests`.
- **Deep links and SEO**: shareable URLs for every monster (`/monsters/:slug`) and
  quest (`/quests/:slug`), per-route metadata, Open Graph/Twitter tags and a
  sitemap generated at build time.
- **Themes**: dark and light themes, defaulting to the system preference.

## Data Sources

**Monsters Database:** [CrimsonNynja's Monster Hunter DB](https://github.com/CrimsonNynja/monster-hunter-DB)

**Hunt Tips:** [HunsterVerse](https://hunstermonter.net/)

**Monster Loot Data:**
- [Monster Drops - GameFAQs Guide](https://gamefaqs.gamespot.com/psp/991479-monster-hunter-portable-3rd/faqs/61490)
- [Small Monster Carve List](https://monsterhunter.fandom.com/wiki/MH3:_Small_Monster_Carve_List)
- [Large Monster Carves & Rewards](https://monsterhunter.fandom.com/wiki/MH3:_Monster_Carves_%26_Rewards)

**Quest Data:** Original content created based on in-game data

## Planned Features

- Detailed area maps and gathering spots
- Equipment and weapon trees
- Crafting recipes

## Development

Requires Node >=26 <27 and pnpm.

```bash
pnpm dev       # Vite dev server
pnpm build     # generate sitemap.xml and build dist/
pnpm lint      # ESLint
pnpm test      # node --test tests/
pnpm preview   # serve dist/
```

CI runs lint, tests and build on every push and pull request.

## Issues & Feedback

If you encounter any bugs or have suggestions for improvements, please [open an issue](../../issues) on GitHub.

## License

This project is for educational and community purposes. All Monster Hunter content is property of Capcom.

---

**Note:** This is a fan-made project and is not affiliated with Capcom.
