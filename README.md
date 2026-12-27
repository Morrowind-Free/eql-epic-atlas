**English** · [简体中文](./README.zh-CN.md)

# Epic Atlas

**[Open the guide](https://morrowind-free.github.io/eql-epic-atlas/)** · [Download offline ZIP](https://github.com/Morrowind-Free/eql-epic-atlas/archive/refs/heads/main.zip) · [Imports and backups](#imports-and-backups) · [Development and tests](#development-and-tests)

A bilingual field guide and route planner for all 16 EverQuest Legends epics in Rulers of Kunark. Progress counts 370 main steps. Nine optional Rogue recovery steps are tracked separately. To use the guide offline, extract the whole ZIP and open `index.html`. No build or account required. Wiki links need internet access.

![A combined route through East Freeport with Warrior and Enchanter objectives, item checks and a zone map](docs/images/route-en.png)

| Find targets and check access requirements | Mark completed epics across all 16 classes |
| :---: | :---: |
| ![City of Mist map with three numbered locations for Wraith of Jaxion and notes on keys](docs/images/map-en.png) | ![Completed epics and their rewards, with six classes checked as an example](docs/images/progress-en.png) |

## Plan a run

1. Tick classes for a combined route. Select a class name to focus it. Open **Completed epics** to mark entire quests. Class counts open step indexes.
2. Choose an optional starting zone. Use **Stops** to jump ahead. **Ready now** checks recorded prerequisites. It cannot see faction, spawn timers, access keys or raid lockouts.
3. Tick a step or mark individual items. Marking all outputs completes that step. Supplies marked **Bring** are a packing list. Use **Already here?** to confirm earlier steps. A pickup alone never fills the entire prerequisite tree.
4. Finish the first route step or tick its final output to advance without reordering. The browser remembers your remaining route and last stop across reloads. Undo restores the previous plan. Skipping ahead, reopening a step, changing classes or start, importing progress or choosing **Replan** recalculates the route. Filters only affect what you see.
5. Expand the travel line for the recommended port, zone lines and estimated run. **Combined route** considers your previous objective. **By class** shows an independent port approach for each step. Choose a step for its map. Click a DRU or WIZ landing to zoom in. Gold numbers follow the listed coordinates. Teal dots indicate other objectives. **Routes without wizard or druid ports** lists neighboring entrances or a path from a chosen zone.
6. A gold trophy marks epic rewards. Both Ranger swords have a trophy, with **Final step** on the later one in your combined route. Hover over a step number in the instructions for a summary or select it to preview details. A check means the step is complete. Previewing preserves the current route and filters.
7. For Rogue, Jagged Diamond Dagger shares a check across R9, D4 and R12. Cazic Quill shares one across R11, Q5 and R12. Checking an optional drop skips its recovery steps. Uncheck it to bring them back. Confirm items marked **Traded and received back** manually. Inventory imports skip these confirmations.

Search **AH** for steps with tradable items. Check the Auction House for items marked **AH**. Listings depend on your server. Badges use the [EQL Wiki listing rules](https://eqlwiki.com/Patch_notes) and the stats and notes on linked item pages. Attunable gear is assessed before attunement. Unmarked items may lack reliable data.

### Travel estimates

The planner assumes free access to the 14 DRU and 12 WIZ standard ports listed by [EQ Legends Tools](https://eqlegendstools.com/epic-quests/). Landing coordinates come from the game's `spells_us.txt`. Each leg compares continuing from the previous objective with porting again, including to a neighboring zone. Sky and Hate retain their quest instance entrances. See the [EQL Travel Guide](https://eqlwiki.com/Travel_Guide).

Select **Zoning** next to the starting zone to set seconds per load. Saving replans the route and keeps quest progress. The default is 39 seconds. Set it to 0 to compare running distance alone. Auto start assumes you are already at a ring. Crossing a zone line or porting to a different zone from a known location counts as one load, including translocator trips. Local ports and pads add no wait. The guide shows distance and waiting time separately. For comparisons it uses an estimated [knight mount speed](https://www.reddit.com/r/EQ_Legends/comments/1vwrz19/best_mount_for_my_level_39/) of 75 coordinate units per second, equivalent to 2,925 units per load by default.

Each approach includes the run to the first exit, the walks between entrances and exits, and the final approach. Sea crossings use translocators and include the run to the NPC. Arrivals use spell landings or an estimate from the reverse exit. Both Timorous Deep docks go to Field of Bone. The return trip assumes the southern NPC. The Ocean of Tears NPC uses the [baseline map location](https://eqlbase.com/zones/oot/).

The offline builder sums 3D distances over walkable EQL terrain. For gaps it retries at another resolution and checks stairs, drops, water and walls on a layered grid. Local pads follow their recorded directions. Missing heights use Good and Brewall markers or nearby floors and are marked ≈. Unclear floors, incomplete paths and implausible detours use straight-line estimates. Missing coordinates are omitted. Locks, lifts, swimming and actual landings can affect estimates.

Explicit sequences include walks between pins and any specified return trip. Patrols and alternatives use the first pin. The planner compares estimated travel and loading time for two itineraries based on proximity and grouping. It respects prerequisites, required revisits and special hand-ins. The global optimum is not guaranteed.

## Imports and backups

Select one inventory file and one achievements file, together or separately. To include items from Dragon’s Hoard, open it at a banker before exporting inventory. Review the proposed changes. Use a fresh export after changing loadouts. Completed achievements use the `C` marker. Identical items used by different classes need separate assignments. Upgrades such as `+4` are recognized. Exaltations, unidentifiable pipes and ambiguous books do not automatically count.

```text
/outputfile inventory
/outputfile achievements
```

Choose **Import** and select files up to 16 MB each. Game exports only add checks. Applying an empty selection keeps your route and filters. The app reads files in your browser and sends no file contents or progress to a server. Hosting requests and external links are subject to their respective sites’ policies.

| Situation | What to do |
| --- | --- |
| Changing devices, browsers or switching between offline and online | Choose **Export backup** first. Import the JSON file on its own and confirm to replace class selection and progress. Starting zone, zoning time, theme and remaining route order stay in the original browser. |
| Another tab updated progress | Export your unsaved changes before reloading to see the newer save. The guide does not merge the two copies. |
| Saved progress is unreadable | Auto-save pauses. Choose **Download original** to keep a copy, then restore a valid JSON backup. To start over, choose **Reset progress** in the **Field guide**. |
| Map failed to load | Choose **Retry** to keep your current filters. For offline use, check that `maps.js` is next to `index.html`. |

## Scope & sources

December 2026 Kunark snapshot. Cross-checks use the [official epic overview](https://www.everquestlegends.com/news/eql-kunark-epics), [patch notes](https://www.everquestlegends.com/patch-notes), [EQLWiki](https://eqlwiki.com/), [EQ Legends Tools](https://eqlegendstools.com/epic-quests/), in-game observations and map geometry. The class panel links to each checklist. Names without a verified page link to wiki search.

- Drusella Sathir drops [Pulsing Green Stone](https://eqlwiki.com/Pulsing_Green_Stone) and [Gnarled Staff](https://eqlwiki.com/Gnarled_Staff). You can hold only one Pulsing Green Stone at a time. Trakanon drops [Undead Dragongut Strings](https://eqlwiki.com/Undead_Dragongut_Strings). Magician completion grants Manifest Elements.
- The [Warrior checklist](https://eqlwiki.com/Warrior_Epic_Quest) offers two ways to obtain [Ancient Sword Blade](https://eqlwiki.com/Ancient_Sword_Blade). Only the trade route needs [Keg of Vox Tail Ale](https://eqlwiki.com/Keg_of_Vox_Tail_Ale), [Block of Permafrost](https://eqlwiki.com/Block_of_Permafrost) and two copies of [Rebreather](https://eqlwiki.com/Rebreather). For [SoulFire](https://eqlwiki.com/Zimel%27s_Blades_%28SoulFire%29), give Tykar Renlin four bottles of [Drom's Champagne](https://eqlwiki.com/Drom%27s_Champagne) and save [Bog Juice](https://eqlwiki.com/Bog_Juice) and [Edible Goo](https://eqlwiki.com/Edible_Goo) for a prisoner.
- For [Shaman](https://eqlwiki.com/Shaman_Epic_Quest), check True Spirit faction after killing Neh'Ashiir. At ally, do S21 before leaving City of Mist. Otherwise give [Neh'Ashiir's Diary](https://eqlwiki.com/Neh%60Ashiir%27s_Diary) to the underwater Spirit Sentinel at S20 first. Complete both and verify maximum faction before giving [Iksar Scale](https://eqlwiki.com/Iksar_Scale) at S22.
- For a [fresh three-class run](https://eqlegendstools.com/epic-quests/), finish Wizard WIZ13, then Shadow Knight SHD16–17, before starting Shaman trades at S2. If Shaman faction trades are already marked, the planner prioritizes S22 to protect accumulated True Spirit faction from a loss or reset. Verify actual faction in game.
- Druid and Ranger routes stagger [Ancient Pattern](https://eqlwiki.com/Ancient_Pattern) and Pulsing Green Stone pickups. If a Ranger pickup is already marked, the route uses it before obtaining the Druid copy.
- For Rogue D4 and Q5, do not kill [a brigand](https://eqlwiki.com/A_brigand), the placeholder for [Vilnius the Small](https://eqlwiki.com/Vilnius_the_Small). Let it despawn just before 20:00 game time. Killing it means waiting another cycle.
- Dashed pins mark search areas. Patrols, instancing and some older map labels can disagree. Faydedar's entry, Iksar Broodling instance behavior and specific faction replies need further confirmation. Follow current NPC responses. The guide has not been play-tested end to end on every class.

## Development and tests

Run from the repository root with Node.js 20+. The first command independently checks quests, routing, saved progress, navigation and terrain algorithms. The remaining commands set up and test the offline page in an isolated Chromium session.

```sh
node tests/check.cjs
npm ci --prefix tools
node tools/node_modules/playwright/cli.js install chromium
node tests/browser.cjs
```

GitHub Pages serves the root of `main`. When changing a script or stylesheet, bump its `?v=` in `index.html`. After deployment, run `node tests/browser.cjs https://morrowind-free.github.io/eql-epic-atlas/` to verify the live site.

### Code and data

- `quests.js` holds bilingual steps, prerequisites, outputs, supplies and Y/X/Z coordinates. Braces delimit copyable commands. Step IDs and item indexes are save keys. Keep existing saves compatible when editing them.
- `planner.js` orders visits, validates saved routes and parses imports. `travel.js` estimates running distance and loading time from directed zone connections, port coordinates and precomputed distances.
- `app.js` manages state, saves and lists. `events.js` handles interactions, `dialogs.js` renders dialogs and import previews, and `map.js` draws the map.
- To rebuild `maps.js`, run `python tools/maps.py <maps-directory>` with Python 3.10+ and the default game map directory. Review generated exits. To rebuild `distances.js` after installing the tool dependencies above, run `node tools/distances.mjs "E:/EverQuest Legends"` with your client path. Keep game files local.

Corrections are welcome. Include a step ID, build date, zone, instance type, coordinates and reproducible conditions. Omit names, chat and raw exports.

Independent fan project. Original code and artwork are MIT licensed. EverQuest, game content and underlying cartography remain with their respective owners. No affiliation with Daybreak Game Company.
