# Epic Atlas · 史诗远征

**[Open the guide · 在线使用](https://morrowind-free.github.io/eql-epic-atlas/)**

A bilingual field guide and route planner for all 16 EverQuest Legends epic quests in Rulers of Kunark. Use it in a modern browser or download the project and open `index.html` offline. No build or account required. Wiki links need internet access.

适用于 EverQuest Legends 昆克版本的十六职联跑攻略。可在线使用，也可下载解压后双击 `index.html`。无需安装或注册。外部百科链接需要联网。

![Illustrated mountain pass · 山口插画](pass.svg)

## Plan a run · 规划路线

1. Tick classes for a combined route. Select a class name to focus it. Open **Completed epics** to mark entire quests. Class counts open step indexes.
2. Choose an optional starting zone. Use **Stops** to jump ahead. **Ready now** checks recorded prerequisites. It cannot see faction, spawn timers, access keys or raid lockouts.
3. Tick a step or mark individual items. Marking all outputs completes that step. Supplies marked **Bring** are a packing list. Use **Already here?** to confirm earlier steps. A pickup alone never fills the entire prerequisite tree.
4. Use **Replan** after a session. It groups compatible objectives into visits, keeps dependent visits in order and favors nearby regions. The result is a heuristic. Adjust for your ports, group, keys and timers.
5. Choose a step for its map. Drag or zoom, click a coordinate to emphasize nearby heights. Gold numbers follow the listed coordinates. Teal dots indicate other objectives. **How to get here** lists neighboring entrances or a path from a chosen zone using mapped connections.

1. 勾选多个职业联跑，点名称单看。用 **标记整职完成** 记录已做完的职业。点职业进度查看目录。
2. 可自选起点，点 **站点目录** 跳转。**现在可做** 只检查已记录的前置步骤，阵营、刷新、钥匙和锁定仍要在游戏中确认。
3. 可整步打勾或逐件勾选。产物齐全时自动完成对应步骤。**备齐** 是随身材料提醒。用 **已做到这里？** 核实前置，避免拾取一件物品就误判整条任务。
4. 每轮结束点 **重排**，合并前置兼容的同区目标，保留必要的回访，优先安排相邻地区。路线是启发式建议，需结合传送、队友、钥匙和计时调整。
5. 点步骤切换地图。支持拖动缩放，点坐标可突出相邻高度。金色数字对应坐标顺序，青点为其他目标。**如何到达** 可查相邻入口，也可选择出发区域查询沿途区线。

## Imports & privacy · 导入与隐私

Open Dragon’s Hoard at a banker before exporting. Select one inventory file and one achievements file, together or separately. Review the proposed changes. Use a fresh export after changing loadouts. Completed achievements use the `C` marker. Identical items used by different classes need separate assignments. Upgrades such as `+4` are recognized. Exaltations, unidentifiable pipes and ambiguous books do not automatically count.

在银行打开 Dragon’s Hoard 后导出。背包和成就文件各选一份，可分开导入。切换栏位后建议重新导出。只识别标记为 `C` 的已完成史诗成就。跨职业同名物品需分别分配。支持识别 `+4` 等强化后缀。强化物、来源不明的同名管和无法区分的同名书不会自动勾选。

```text
/outputfile inventory
/outputfile achievements
```

The browser reads the selected files in memory. The app sends no file contents or progress to a server. Only guide IDs, class choices and preferences are saved in browser storage. Use **Export** for a JSON backup before switching browsers, domains or devices. Restoring a backup replaces progress after confirmation. Standard hosting requests and external links are subject to their respective sites’ policies.

浏览器在内存中读取所选文件，应用不会发送文件内容或进度。浏览器存储只保存攻略编号、职业选择和偏好。换浏览器、域名或设备前先导出 JSON 备份。恢复备份需确认后替换进度。网页访问及外部链接遵循对应网站的隐私规则。

## Scope & sources · 版本与来源

December 2026 Kunark snapshot. Cross-checks use the [official epic overview](https://www.everquestlegends.com/news/eql-kunark-epics), [patch notes](https://www.everquestlegends.com/patch-notes), [EQLWiki](https://eqlwiki.com/), [EQ Legends Tools](https://eqlegendstools.com/epic-quests/), in-game observations and map geometry. The class panel links to each checklist. Names without a verified page link to wiki search.

2026 年 12 月昆克版本。交叉参考官方公告、版本更新、EQLWiki、EQ Legends Tools、游戏内观察和地图。职业面板直达各职业任务页，未核实独立词条的名称链接到百科搜索。

- Drusella Sathir drops Pulsing Green Stone and Gnarled Staff. Plan separate Lore stone pickups. Trakanon drops Undead Dragongut Strings. Magician completion grants Manifest Elements.
- Drusella Sathir 掉落绿石和盘曲杖。Lore 绿石需分次取得。诗人琴弦可从 Trakanon 获得。法师完成后自动学会 Manifest Elements。
- Dashed pins mark search areas. Patrols, instancing and some older map labels can disagree. Faydedar's entry, broodling instance behavior and specific faction replies need further confirmation. Follow current NPC responses. The guide has not been play-tested end to end on every class.
- 虚圈标出搜索范围。巡逻、实例和旧图层可能存在差异。Faydedar 入口、幼蜥触发模式和个别阵营答复仍需核实。以当前游戏提示为准。未对每个职业逐步通关实测。

## Development · 开发

- `quests.js` contains stable IDs, class codes, ordered Y/X/Z pins, dependencies, outputs, extra supplies and both languages. Braces delimit copyable commands. Keep IDs stable for saved progress.
- `planner.js` orders visits and parses exports. `travel.js` holds directed zone connections. `maps.js` contains generalized contours and exits. Rebuild using `python tools/maps.py <maps-directory>` with Python 3.10+. Use the default map directory and review the generated exits.
- Run `node tests/check.cjs` with Node 20+. To publish a fork, enable GitHub Pages from the root of the main branch.
- 数据见 `quests.js`。保留既有 ID，按 Y、X、Z 记录坐标，同时维护中英文本。花括号包裹可复制命令。排程与导入在 `planner.js`，有向区线在 `travel.js`。用以上 Python 命令可从游戏默认地图目录重建简化轮廓和出口，提交前需检查出口。用以上 Node 命令运行测试。分叉部署时选择 main 分支根目录。
- Corrections are welcome. Include a step ID, build date, zone, instance type, coordinates and reproducible conditions. Omit names, chat and raw exports. 欢迎纠错，请附步骤编号、游戏版本、区域、实例类型、坐标和复现条件，不要附角色名、聊天或原始导出文件。

Independent fan project. Original code and artwork are MIT licensed. EverQuest, game content and underlying cartography remain with their respective owners. No affiliation with Daybreak Game Company.

非官方玩家项目。原创代码和插画采用 MIT 许可。游戏名称、游戏内容及底层地图的权利归各自权利人所有。
