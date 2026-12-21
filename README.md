**English** · [简体中文](./README.zh-CN.md)

# Epic Atlas

**[Open the guide](https://morrowind-free.github.io/eql-epic-atlas/)**

A bilingual field guide and route planner for all 16 EverQuest Legends epic quests in Rulers of Kunark. Use it in a modern browser or download the project and open `index.html` offline. No build or account required. Wiki links need internet access.

![A combined route through East Freeport with Warrior and Enchanter objectives, item checks and a zone map](docs/images/route-en.png)

| Find targets and check access requirements | Mark completed epics across all 16 classes |
| :---: | :---: |
| ![City of Mist map with three numbered locations for Wraith of Jaxion and notes on keys](docs/images/map-en.png) | ![Completed epics and their rewards, with six classes checked as an example](docs/images/progress-en.png) |

## Plan a run

1. Tick classes for a combined route. Select a class name to focus it. Open **Completed epics** to mark entire quests. Class counts open step indexes.
2. Choose an optional starting zone. Use **Stops** to jump ahead. **Ready now** checks recorded prerequisites. It cannot see faction, spawn timers, access keys or raid lockouts.
3. Tick a step or mark individual items. Marking all outputs completes that step. Supplies marked **Bring** are a packing list. Use **Already here?** to confirm earlier steps. A pickup alone never fills the entire prerequisite tree.
4. Completing or reopening a step automatically updates the route. The browser remembers your chosen start. The planner groups compatible objectives, keeps required revisits in order and uses directed map connections to reduce zone crossings. The result is a heuristic. Adjust for your ports, group, keys and timers.
5. Choose a step for its map. Drag or zoom, click a coordinate to emphasize nearby heights. Gold numbers follow the listed coordinates. Teal dots indicate other objectives. **How to get here** lists neighboring entrances or a path from a chosen zone using mapped connections.

## Imports & privacy

Select one inventory file and one achievements file, together or separately. To include items from Dragon’s Hoard, open it at a banker before exporting inventory. Review the proposed changes. Use a fresh export after changing loadouts. Completed achievements use the `C` marker. Identical items used by different classes need separate assignments. Upgrades such as `+4` are recognized. Exaltations, unidentifiable pipes and ambiguous books do not automatically count.

```text
/outputfile inventory
/outputfile achievements
```

The browser reads the selected files in memory. The app sends no file contents or progress to a server. Only guide IDs, class choices and preferences are saved in browser storage. Use **Export** for a JSON backup before switching browsers, domains or devices. Restoring a backup replaces progress after confirmation. Standard hosting requests and external links are subject to their respective sites’ policies.

## Scope & sources

December 2026 Kunark snapshot. Cross-checks use the [official epic overview](https://www.everquestlegends.com/news/eql-kunark-epics), [patch notes](https://www.everquestlegends.com/patch-notes), [EQLWiki](https://eqlwiki.com/), [EQ Legends Tools](https://eqlegendstools.com/epic-quests/), in-game observations and map geometry. The class panel links to each checklist. Names without a verified page link to wiki search.

- Drusella Sathir drops Pulsing Green Stone and Gnarled Staff. Plan separate Lore stone pickups. Trakanon drops Undead Dragongut Strings. Magician completion grants Manifest Elements.
- The [Warrior checklist](https://eqlwiki.com/Warrior_Epic_Quest) offers two ways to obtain Ancient Sword Blade. Only the trade route needs a keg, a block of ice and two Rebreathers. For [SoulFire](https://eqlwiki.com/Zimel%27s_Blades_%28SoulFire%29), give Tykar four champagnes and save the juice and goo for the prisoner.
- For [Shaman](https://eqlwiki.com/Shaman_Epic_Quest), check faction after Neh. At ally, do S21 before leaving City of Mist. Otherwise turn in the diary at S20 first. Complete both and verify maximum faction before S22.
- For a [fresh three-class run](https://eqlegendstools.com/epic-quests/), finish Wizard WIZ13, then Shadow Knight SHD16–17, before starting Shaman trades at S2. If Shaman faction trades are already marked, the planner prioritizes S22 to protect accumulated True Spirit faction from a loss or reset. Verify actual faction in game.
- Druid and Ranger routes stagger [Ancient Pattern](https://eqlwiki.com/Ancient_Pattern) and Pulsing Green Stone pickups. If a Ranger pickup is already marked, the route uses it before obtaining the Druid copy.
- Dashed pins mark search areas. Patrols, instancing and some older map labels can disagree. Faydedar's entry, broodling instance behavior and specific faction replies need further confirmation. Follow current NPC responses. The guide has not been play-tested end to end on every class.

## Development

- `quests.js` contains stable IDs, class codes, ordered Y/X/Z pins, dependencies, outputs, extra supplies and both languages. Braces delimit copyable commands. Keep IDs stable for saved progress.
- `planner.js` orders visits and parses exports. `travel.js` holds directed zone connections. `maps.js` contains generalized contours and exits. Rebuild using `python tools/maps.py <maps-directory>` with Python 3.10+. Use the default map directory and review the generated exits.
- Run `node tests/check.cjs` with Node 20+. To publish a fork, enable GitHub Pages from the root of the main branch.

Corrections are welcome. Include a step ID, build date, zone, instance type, coordinates and reproducible conditions. Omit names, chat and raw exports.

Independent fan project. Original code and artwork are MIT licensed. EverQuest, game content and underlying cartography remain with their respective owners. No affiliation with Daybreak Game Company.
