[English](./README.md) · **简体中文**

# 史诗远征

**[在线使用](https://morrowind-free.github.io/eql-epic-atlas/)**

这份攻略覆盖 EverQuest Legends 昆克版本全部 16 个职业的史诗任务，支持中英切换和多职业路线规划。可在线使用，也可下载解压后双击 `index.html` 离线使用。无需安装、编译或注册。访问外部百科链接需要联网。

![东自由港联跑示例，战士与附魔师的任务步骤、物品勾选和区域地图同屏显示](docs/images/route-zh-CN.png)

| 对照地图找目标，查看入口和钥匙 | 勾选已完成的职业，接着跑剩下的任务 |
| :---: | :---: |
| ![雾城地图标出任务的三个坐标，下方列出入口和钥匙要求](docs/images/map-zh-CN.png) | ![十六个职业及对应史诗奖励，示例中已勾选六个职业](docs/images/progress-zh-CN.png) |

## 规划路线

1. 勾选多个职业联跑，点名称单看。用 **标记整职完成** 记录已做完的职业。点职业进度查看目录。
2. 可自选起点，点 **站点目录** 跳转。**现在可做** 只检查已记录的前置步骤，阵营、刷新、钥匙和锁定仍要在游戏中确认。
3. 可整步打勾或逐件勾选。产物齐全时自动完成对应步骤。**备齐** 是随身材料提醒。用 **已做到这里？** 核实前置，避免拾取一件物品就误判整条任务。
4. 每轮结束点 **重排**，合并前置兼容的同区目标，保留必要的回访，优先安排相邻地区。路线是启发式建议，需结合传送、队友、钥匙和计时调整。
5. 点步骤切换地图。支持拖动缩放，点坐标可突出相邻高度。金色数字对应坐标顺序，青点为其他目标。**如何到达** 可查相邻入口，也可选择出发区域查询沿途区线。

## 导入与隐私

背包和成就文件各选一份，可一起或分开导入。若要包含 Dragon’s Hoard 中的物品，请在导出背包前到银行打开它。确认前请核对拟更新的进度。切换栏位后建议重新导出。只识别标记为 `C` 的已完成史诗成就。跨职业同名物品需分别分配。支持识别 `+4` 等强化后缀。强化物、来源不明的同名管和无法区分的同名书不会自动勾选。

```text
/outputfile inventory
/outputfile achievements
```

浏览器在内存中读取所选文件，应用不会发送文件内容或进度。浏览器存储只保存攻略编号、职业选择和偏好。换浏览器、域名或设备前先导出 JSON 备份。恢复备份需确认后替换进度。网页访问及外部链接遵循对应网站的隐私规则。

## 版本与来源

本攻略以 2026 年 12 月的昆克版本为准。任务信息结合[官方史诗任务介绍](https://www.everquestlegends.com/news/eql-kunark-epics)、[版本更新公告](https://www.everquestlegends.com/patch-notes)、[EQLWiki](https://eqlwiki.com/)、[EQ Legends Tools](https://eqlegendstools.com/epic-quests/)、游戏内观察和地图数据交叉核对。职业面板可直达各职业任务页，尚未核实独立词条的名称链接到百科搜索。

- Drusella Sathir 掉落绿石（Pulsing Green Stone）和盘曲杖（Gnarled Staff）。绿石有 Lore 限制，需分次取得。诗人琴弦（Undead Dragongut Strings）可从 Trakanon 获得。法师完成任务后自动学会 Manifest Elements。
- [战士剑刃](https://eqlwiki.com/Warrior_Epic_Quest)可击杀或交换取得。只有交换时才需要酒桶、冰块和两件水下呼吸器。[圣骑士火剑](https://eqlwiki.com/Zimel%27s_Blades_%28SoulFire%29)在酒馆只交四瓶香槟，果汁和食物留给囚犯。
- [萨满](https://eqlwiki.com/Shaman_Epic_Quest)击杀 Neh 后先查阵营。已达 ally 就在雾城顺路做 S21，否则先去 S20 交日记。两步都完成且阵营达到上限后再交 S22。
- [三职业联跑](https://eqlegendstools.com/epic-quests/)从零开始时，先做巫师 WIZ13，再做暗影骑士 SHD16–17，最后从 S2 开始萨满交付。若已勾选萨满阵营交付，规划器会优先安排 S22，避免已积累的 True Spirit 阵营值被扣减或重置。路线依据勾选记录，实际阵营以游戏内为准。
- 德鲁伊和游侠联跑时，规划器会错开[图样](https://eqlwiki.com/Ancient_Pattern)和绿石的获取。若已为游侠取得其中一件，先用掉该件再取德鲁伊的那一份。
- 虚圈标出搜索范围。巡逻、实例和旧图层可能存在差异。Faydedar 入口、幼蜥触发模式和个别阵营答复仍需核实。以当前游戏提示为准。未对每个职业逐步通关实测。

## 开发

- `quests.js` 包含步骤编号、职业代码、按 Y、X、Z 顺序记录的坐标、前置条件、产物、额外材料和中英文本。花括号标记可复制的命令。请保留既有编号，以兼容已保存的进度。
- `planner.js` 负责路线规划和导入文件解析，`travel.js` 记录区域间的有向连接，`maps.js` 保存简化的地图轮廓和出口。
- 重建地图需要 Python 3.10 或更高版本。运行 `python tools/maps.py <maps-directory>` 时，请将 `<maps-directory>` 替换为游戏默认地图目录的路径。提交前请检查生成的出口。
- 使用 Node.js 20 或更高版本运行 `node tests/check.cjs`。如需部署自己的分支仓库，请将 GitHub Pages 的发布来源设为 `main` 分支的根目录。

欢迎纠错。请附步骤编号、游戏版本日期、区域、实例类型、坐标和复现条件。请勿附上角色名、聊天记录或原始导出文件。

非官方玩家项目。原创代码和插画采用 MIT 许可。游戏名称、游戏内容及底层地图的权利归各自权利人所有。本项目与 Daybreak Game Company 无关联。
