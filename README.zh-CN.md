[English](./README.md) · **简体中文**

# 史诗远征

**[在线使用](https://morrowind-free.github.io/eql-epic-atlas/)** · [下载离线版](https://github.com/Morrowind-Free/eql-epic-atlas/archive/refs/heads/main.zip) · [导入与备份](#导入与备份) · [开发与测试](#开发与测试)

这份中英双语攻略覆盖 EverQuest Legends 昆克版本全部 16 个职业。进度按 370 个主线步骤统计，另有 9 个盗贼补救步骤。离线使用时，解压整个目录后双击 `index.html` 即可。无需安装、编译或注册。访问外部百科链接需要联网。

![东自由港联跑示例，战士与附魔师的任务步骤、物品勾选和区域地图同屏显示](docs/images/route-zh-CN.png)

| 对照地图找目标，查看入口和钥匙 | 勾选已完成的职业，接着跑剩下的任务 |
| :---: | :---: |
| ![雾城地图标出任务的三个坐标，下方列出入口和钥匙要求](docs/images/map-zh-CN.png) | ![十六个职业及对应史诗奖励，示例中已勾选六个职业](docs/images/progress-zh-CN.png) |

## 规划路线

1. 勾选多个职业联跑，点名称单看。用 **标记整职完成** 记录已做完的职业。点职业进度查看目录。
2. 可自选起点，点 **站点目录** 跳转。**现在可做** 只检查已记录的前置步骤，阵营、刷新、钥匙和锁定仍要在游戏中确认。
3. 可整步打勾或逐件勾选。产物齐全时自动完成对应步骤。**备齐** 是随身材料提醒。用 **已做到这里？** 核实前置，避免拾取一件物品就误判整条任务。
4. 按联跑顺序勾掉首项，原第二项就成为下一项。勾齐最后一件产物也一样。浏览器保留剩余顺序和上一步位置，刷新后可接着跑。撤销可恢复原计划。跳步完成、取消完成、换职业或起点、导入进度、点 **重排** 都会重新计算。筛选只改变可见列表。
5. 展开路线提示，逐段查看传送落点、区线、传送人和跑距。**联跑路线** 会考虑上一项的位置，**分职攻略** 为每步单独推荐传送走法。点步骤切换地图，点德鲁伊或巫师的落点可定位。金色数字对应坐标顺序，青点为其他目标。**不靠巫师或德鲁伊传送怎么走** 可单独查相邻入口或指定出发区域。
6. 金色奖杯标出职业的史诗奖励。游侠的两把武器各有标记，联跑时排在后面的那把标为 **最后一步**。悬停正文中的步骤编号可看摘要，点编号预览详情，✓ 表示已完成。只看预览会保留当前路线和筛选。
7. 盗贼的 Jagged Diamond Dagger 在 R9、D4 和 R12 共用一个勾选框，Cazic Quill 在 R11、Q5 和 R12 同步。勾选额外掉落会跳过对应的补救路线，取消后可恢复。标有 **已交付并取回** 的物品需要手动确认，背包导入不会代勾。

搜索 **AH**、**可交易** 或 **拍卖行** 可筛选含可交易物品的步骤。带 **AH 可交易** 的物品可先查拍卖行，实际库存以所在服务器为准。标记依据 [EQL Wiki 上架规则](https://eqlwiki.com/Patch_notes)和物品链接中的属性及备注，需绑定的装备按绑定前判断。未标记也可能是资料不足。

### 跑距和等待时间怎么算

默认可随时使用 [EQ Legends Tools](https://eqlegendstools.com/epic-quests/) 列出的 14 个 DRU 和 12 个 WIZ 常规传送，落点取自游戏的 `spells_us.txt`。规划器会比较从上一步继续跑和重新传送，也会考虑在邻区落地。天空和憎恨位面保留任务指定的实例入口，详见 [EQL 旅行指南](https://eqlwiki.com/Travel_Guide)。

点起点旁的 **过区**，填入每次读图的秒数，保存后会重新规划并保留任务进度。默认 39 秒，填 0 只比较跑距。自动起点视为已到传送环。从已知区域传送到另一区、经过区线或找传送人跨区都会计一次等待。同区传送和传送台无需读图。页面分别显示跑距和等待时间。比较路线时按[骑士坐骑速度](https://www.reddit.com/r/EQ_Legends/comments/1vwrz19/best_mount_for_my_level_39/)估算为每秒 75 个坐标单位，默认每次过区相当于多跑 2925。

每个入口分别计算，从起点到出口、各区入口到下个出口、最后从入口到任务点逐段相加。跨海只走传送人，计入跑到传送人的距离。入区位置优先用法术落点，其次用反向出口近似。南北 Timorous Deep 都可去 Field of Bone，反向暂按南侧传送人落点估算。Ocean of Tears 的传送人按[地图基准位置](https://eqlbase.com/zones/oot/)估算。

离线读取本机 EQL 的地形，先沿可通行的地面计算三维距离。断路时换用另一种精度，并用分层网格检查楼梯、落差、可游水域和墙壁。同区传送台按实际方向连接。缺少高度时参考 Good、Brewall 地图和附近楼层，推测高度用 ≈ 标注。楼层不明、无法连通或绕行异常时按直线估算，缺坐标的部分不计入跑距。门锁、升降机、水下地形和实际落点仍可能影响结果。

有指定顺序的任务计入点间跑距，往返任务计入回程，巡逻或备选点用首点代表。规划器分别从就近和集中处理两种顺序出发，遵守前置、必要回访和特殊交付要求，选择赶路加等待预计用时较短的方案，不保证全局最短。

## 导入与备份

背包和成就文件各选一份，可一起或分开导入。若要包含 Dragon’s Hoard 中的物品，请在导出背包前到银行打开它。确认前请核对拟更新的进度。切换栏位后建议重新导出。只识别标记为 `C` 的已完成史诗成就。跨职业同名物品需分别分配。支持识别 `+4` 等强化后缀。强化物、来源不明的同名管和无法区分的同名书不会自动勾选。

```text
/outputfile inventory
/outputfile achievements
```

在 **导入进度** 中选择文件，每份最多 16 MB。游戏导出文件只会新增勾选，未选中任何匹配项时会保留原路线和筛选。应用在浏览器内读取文件，不会上传文件内容或进度。网页访问和外部链接遵循对应网站的隐私规则。

| 情况 | 操作 |
| --- | --- |
| 换设备、浏览器，或在在线版与离线版之间切换 | 先点 **导出备份**。在新页面单独导入 JSON，确认后替换职业选择和进度。起点、等待时间、主题和剩余顺序留在原浏览器。 |
| 提示其他标签页已更新 | 本页更改尚未写入。先导出本页进度，再刷新读取较新的存档。两份进度不会自动合并。 |
| 提示无法读取原存档 | 自动保存已暂停。先点 **下载原存档** 留底，再导入可用的 JSON 备份。确定要重新开始时，可在 **使用指南** 中清空进度。 |
| 地图加载失败 | 点 **重试** 可保留当前筛选。离线使用时请确认 `maps.js` 与 `index.html` 在同一目录。 |

## 版本与来源

本攻略以 2026 年 12 月的昆克版本为准。任务信息结合[官方史诗任务介绍](https://www.everquestlegends.com/news/eql-kunark-epics)、[版本更新公告](https://www.everquestlegends.com/patch-notes)、[EQLWiki](https://eqlwiki.com/)、[EQ Legends Tools](https://eqlegendstools.com/epic-quests/)、游戏内观察和地图数据交叉核对。职业面板可直达各职业任务页，尚未核实独立词条的名称链接到百科搜索。

- Drusella Sathir 掉落 [Pulsing Green Stone](https://eqlwiki.com/Pulsing_Green_Stone) 和 [Gnarled Staff](https://eqlwiki.com/Gnarled_Staff)。Pulsing Green Stone 有 Lore 限制，同一时间只能持有一颗。吟游诗人可从 Trakanon 取得 [Undead Dragongut Strings](https://eqlwiki.com/Undead_Dragongut_Strings)。法师完成任务后自动学会 Manifest Elements。
- [战士](https://eqlwiki.com/Warrior_Epic_Quest)可击杀 Denken Strongpick 或向他兑换 [Ancient Sword Blade](https://eqlwiki.com/Ancient_Sword_Blade)。兑换时需一起交 [Keg of Vox Tail Ale](https://eqlwiki.com/Keg_of_Vox_Tail_Ale)、[Block of Permafrost](https://eqlwiki.com/Block_of_Permafrost) 和两件 [Rebreather](https://eqlwiki.com/Rebreather)。做 [SoulFire](https://eqlwiki.com/Zimel%27s_Blades_%28SoulFire%29) 时，酒馆里的 Tykar Renlin 只收四瓶 [Drom's Champagne](https://eqlwiki.com/Drom%27s_Champagne)。[Bog Juice](https://eqlwiki.com/Bog_Juice) 和 [Edible Goo](https://eqlwiki.com/Edible_Goo) 留给牢房里的 a prisoner。
- [萨满](https://eqlwiki.com/Shaman_Epic_Quest)击杀 Neh'Ashiir 后先查 True Spirit 阵营。已达 ally 就在 City of Mist 顺路做 S21，否则先去 S20 向水下的 Spirit Sentinel 交 [Neh'Ashiir's Diary](https://eqlwiki.com/Neh%60Ashiir%27s_Diary)。两步都完成且阵营达到上限后再交 [Iksar Scale](https://eqlwiki.com/Iksar_Scale)（S22）。
- [三职业联跑](https://eqlegendstools.com/epic-quests/)从零开始时，先做巫师 WIZ13，再做暗影骑士 SHD16–17，最后从 S2 开始萨满交付。若已勾选萨满阵营交付，规划器会优先安排 S22，避免已积累的 True Spirit 阵营值被扣减或重置。路线依据勾选记录，实际阵营以游戏内为准。
- 德鲁伊和游侠联跑时，规划器会错开 [Ancient Pattern](https://eqlwiki.com/Ancient_Pattern) 和 [Pulsing Green Stone](https://eqlwiki.com/Pulsing_Green_Stone) 的获取。若已为游侠取得其中一件，先用掉该件再取德鲁伊的那一份。
- 盗贼在 D4 和 Q5 等 [Vilnius the Small](https://eqlwiki.com/Vilnius_the_Small) 时，不要击杀占位怪（PH）[a brigand](https://eqlwiki.com/A_brigand)。等它在游戏时间接近 20:00 自行消失，误杀后需再等一轮。
- 虚圈标出搜索范围。巡逻、实例和旧图层可能存在差异。Faydedar 入口、Iksar Broodling 的实例刷新条件和个别阵营答复仍需核实。以当前游戏提示为准。未对每个职业逐步通关实测。

## 开发与测试

使用 Node.js 20 或更高版本，在仓库根目录运行。第一条命令独立检查任务数据、路线、存档、导航和地形算法。其余命令用于在隔离的 Chromium 环境中测试离线页面。

```sh
node tests/check.cjs
npm ci --prefix tools
node tools/node_modules/playwright/cli.js install chromium
node tests/browser.cjs
```

GitHub Pages 直接发布 `main` 根目录。修改脚本或样式时，同步更新 `index.html` 中对应的 `?v=` 版本。部署完成后运行 `node tests/browser.cjs https://morrowind-free.github.io/eql-epic-atlas/` 检查线上页面。

### 代码与数据

- `quests.js` 保存双语步骤、前置、产物、材料和 Y/X/Z 坐标。花括号标记可复制的命令。步骤编号和物品下标是存档键，调整时需兼容旧进度。
- `planner.js` 规划路线、校验剩余顺序并解析导入。时间和跑距由 `travel.js` 根据有向区线、传送点和预计算距离表计算。
- `app.js` 管理页面状态、存档和列表，`events.js` 处理交互，`dialogs.js` 展示弹窗和导入预览，`map.js` 绘制地图。
- 按需重建数据。用 Python 3.10+ 运行 `python tools/maps.py <maps-directory>`，传入游戏默认地图目录，检查 `maps.js` 中的出口。安装上述工具依赖后，运行 `node tools/distances.mjs "E:/EverQuest Legends"` 可重建 `distances.js`，路径换成本机客户端目录。勿提交客户端文件。

欢迎纠错。请附步骤编号、游戏版本日期、区域、实例类型、坐标和复现条件。请勿附上角色名、聊天记录或原始导出文件。

非官方玩家项目。原创代码和插画采用 MIT 许可。游戏名称、游戏内容及底层地图的权利归各自权利人所有。本项目与 Daybreak Game Company 无关联。
