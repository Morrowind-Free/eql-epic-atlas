const modal = $('#modal');
function dialog(title, body) {
  modal.innerHTML =
    '<div class="row"><h2 id="modal-title">' + title + '</h2>' + tip('close', 'close', L('Close', '关闭')) + '</div>' + body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
// Inspect a reference without adding a class, changing filters or replanning.
function previewStep(t) {
  const inView = seen.includes(t) && mode !== 'items';
  const action = !selected.includes(t.c)
    ? '<small>' + L('This class is outside your current route.', '此职业未加入当前路线。') + '</small>'
    : act('jump:' + t.id, (inView ? L('Jump to step', '跳到此步') :
        L('Show in class guide (clear filters)', '在分职攻略查看（清除筛选）')) + glyph('arrow', 16), 'primary');
  dialog(
    title(t.c) + ' · ' + t.id + (optional(t) ? L(' · Recovery', ' · 补救') : ''),
    '<div class="step-preview">' + epicBanner(t) +
    '<div class="mini">' + badge(t.c) + E(stepZone(t)) +
    '<strong' + (done(t) ? ' class="ready">✓ ' : '>') + stepState(t) + '</strong></div>' +
    '<h3>' + reference(t) + '</h3>' +
    (t.p.length ? '<small>' + E(coordinates(ZONES[t.z], t.p[0], t.area)) + '</small>' : '') +
    '<p>' + rich(t[zh ? 'zh' : 'en'], t) + '</p>' +
    (t.items.length && !epicSteps.has(t) ? '<p>' + (t.returned ? L('Received back', '取回') : L('Reward', '获得')) +
      ' · ' + t.items.map(s => link(s)).join(L(', ', '、')) + '</p>' : '') +
    action + '</div>',
  );
}
function manage() {
  dialog(
    L('Completed epics', '已完成的史诗'),
    '<p>' +
      L(
        'Mark whole epics. Clearing a class restores individual checks.',
        '整职标记独立保存，取消后恢复原有的单步记录。',
      ) +
      '</p><div class="choices">' +
      codes
        .map(
          (c) =>
            '<label><input type="checkbox" value="' +
            c +
            '" ' +
            (marks.has(c) ? 'checked' : '') +
            '>' +
            title(c) +
            '<small>' +
            E(CLASSES[c][2]) +
            '</small></label>',
        )
        .join('') +
      '</div>' +
      act('classesSave', L('Apply', '应用'), 'primary'),
  );
}
function openClass(c) {
  const ts = main(c);
  dialog(
    title(c) + ' · ' + c,
    '<p>' +
      CLASSES[c][2]
        .split(' & ')
        .map((x) => link(x))
        .join(' & ') +
      ' · ' +
      wikiClass(c) +
      ' ↗</p><p>' +
      L('Suggested level ', '建议等级 ') +
      (['ROG', 'ENC'].includes(c) ? '50+' : '46+') +
      ' · ' +
      ts.filter(done).length +
      '/' +
      ts.length +
      '</p>' +
      act(
        'whole:' + c,
        marks.has(c) ? L('Remove whole-class mark', '取消整职标记') : L('Mark epic complete', '标记整职完成'),
        'primary',
      ) +
      act('solo:' + c, L('View this class', '只看此职业'), 'wide') +
      '<div class="outline">' +
      ts
        .map((t) =>
          act(
            'jump:' + t.id,
            (done(t) ? '✓ ' : '') + t.id + ' · ' + E(t.n) + '<small>' +
              (anywhere(t) ? L('Anywhere', '任意地点') : E(ZONES[t.z])) + '</small>',
            'peer',
          ),
        )
        .join('') +
      '</div>',
  );
}
function loadTimeDialog() {
  dialog(
    L('Zone loading time', '过区等待时间'),
    '<p>' + L(
      'How long does it usually take to enter a new zone? This also applies to ports between zones.',
      '从开始读图到进入下一区域，通常要等多久？跨区传送也会计入这段等待。',
    ) + '</p><label>' + L('Seconds per zone change', '每次过区等待（秒）') +
    '<input id="loadSeconds" type="number" required min="0" max="300" step="1" value="' +
    loadSeconds + '"></label><p>' + L(
      'Routes account for riding and loading time. Set this to 0 to compare distance alone. Your progress is kept.',
      '规划时会比较骑马赶路和过区等待的总时间。填 0 就只比较跑距。重排会保留已完成的任务。',
    ) + '</p><div class="row">' +
    act('loadDefault', L('Use default (' + defaultLoadSeconds + 's)', '恢复默认值（' + defaultLoadSeconds + ' 秒）'), 'text') +
    act('loadApply', L('Save and replan', '保存并重排'), 'primary') + '</div>',
  );
}
function guide() {
  dialog(
    L('Field guide', '使用指南'),
    '<h3>' +
      L('Before you travel', '出发前') +
      '</h3><p>' +
      L(
        'Keep the quest class in your active loadout for dialogue and trades. Aim for level 46 or higher, or 50 for Enchanters and Rogues. Plan for water breathing, levitation, lockpicking and space for quest containers as needed. If a trade consumes equipment, remove any Exaltations you want to keep before handing it in. Private instances can help with contested spawns.',
        '对话和交付时把对应职业放进当前栏。建议达到 46 级，附魔师和盗贼建议达到 50 级。按路线需要准备水下呼吸、漂浮和开锁手段，并为任务容器预留空位。若交付会消耗装备，可提前拆下想保留的强化物。多人争抢任务目标时可开私人实例。',
      ) +
      '</p><p>' +
      L(
        'Select classes with checkboxes, or click a name to focus it. The count opens a class outline. Finishing the first step keeps the remaining order, even after reload. Skipping ahead, reopening a step, changing classes or start, or choosing Replan builds a new route. Ready checks recorded prerequisites only.',
        '勾选职业联跑，点名称单看，点进度数字看目录。按联跑顺序完成首项，剩余顺序会保留，刷新后可接着跑。跳步完成、取消完成、改职业或起点、点“重排”会重新规划。“可做”只检查已记录的前置。',
      ) +
      '</p><p>' +
      L(
        'Expand a route to see exits and translocators. Select Zoning to adjust loading time. Distances follow the terrain where possible. Straight lines may miss detours. Missing positions are left out.',
        '展开路线可查看沿途出口和传送人。点击“过区”可修改每次读图要等多久。跑距尽量沿地形估算，标为直线的路段可能需要绕行。没有坐标的部分不计入跑距。',
      ) +
      '</p><p>' +
      rich(L(
        'Select a step number to preview it. A check means it is complete. The trophy marks each epic reward. For Rogue, Jagged Diamond Dagger shares one check across R9, D4 and R12. Cazic Quill shares one across R11, Q5 and R12. Marking a drop skips its recovery trades.',
        '点击正文中的步骤编号可预览详情，✓ 表示已完成。奖杯标出史诗奖励。盗贼的 Jagged Diamond Dagger 在 R9、D4、R12 同步勾选，Cazic Quill 在 R11、Q5、R12 同步勾选。若已拾取，勾选后会跳过对应的补救任务。',
      )) +
      '</p><p>' +
      rich(L(
        'When combining epics, count each hand-in separately. Paladin and Shadow Knight each need a Ghoulbane. Warrior and Bard each need Red Dragon Scales. For Druid and Ranger, use the first Ancient Pattern before obtaining another. Do the same for Pulsing Green Stone.',
        '多职业联跑时，按交付次数准备材料。圣骑士和暗影骑士各需一把 Ghoulbane，战士和诗人各需一份 Red Dragon Scales。德鲁伊和游侠联跑时，Ancient Pattern 和 Pulsing Green Stone 都建议用完一份再取下一份。',
      )) +
      '</p><p>' +
      rich(L(
        'The Wizard and Shadow Knight finales can lower or reset True Spirit faction. For a fresh run of all three epics, the route schedules WIZ13, then SHD16–17, then the Shaman trades starting at S2. If Shaman trades are already marked, it prioritizes S22 before those finales. Recheck faction in game before each trade.',
        '巫师和暗影骑士的最终交付可能降低或重置 True Spirit 阵营值。三职业从头联跑时，路线先安排 WIZ13，再做 SHD16–17，之后从 S2 开始萨满交付。若已记录萨满阵营交付，路线会优先安排 S22，以保留已积累的阵营值。每次交付前仍需在游戏内确认阵营。',
      )) +
      '</p><h3>' +
      L('Maps & evidence', '地图与依据') +
      '</h3><p>' +
      L(
        'Gold pins follow step order, teal dots are other tasks. Drag or zoom. Select a coordinate to emphasize nearby floors. The drawings simplify in-game map geometry. A pin can mark an entrance or search origin. Check Z and the step text. Times use game time. Click dialogue to copy.',
        '金色数字对应本步骤，青点是同区任务。拖动或缩放，点坐标突出所在楼层。底图按游戏地图简化绘制。标点可能指入口或搜索起点，请结合 Z 和步骤判断。时间按游戏内计算。点话术复制。',
      ) +
      '</p><p>' +
      L(
        'Kunark edition · Dec 2026. Client maps, game observations, official updates and community checklists. Some locations and encounters remain estimates. Follow current NPC responses. Links open EQLWiki entries or a name search.',
        '昆克版本 · 2026 年 12 月。依据游戏地图、游戏内观察、官方更新和社区清单。部分坐标和事件细节仍是估计。以当前 NPC 回应为准。链接指向 EQLWiki 词条或名称检索。',
      ) +
      '</p>' +
      '<p><a href="https://www.everquestlegends.com/news/eql-kunark-epics" target="_blank" rel="noreferrer">EverQuest Legends</a> · <a href="https://www.everquestlegends.com/patch-notes" target="_blank" rel="noreferrer">Patch notes</a> · <a href="https://eqlegendstools.com/epic-quests/" target="_blank" rel="noreferrer">EQ Legends Tools</a> · <a href="https://github.com/Morrowind-Free/eql-epic-atlas" target="_blank" rel="noreferrer">GitHub</a></p><p>' +
      L(
        'Independent fan project. No affiliation with Daybreak.',
        '非官方玩家项目，与 Daybreak 无隶属关系。',
      ) +
      '</p>' +
      act('export', L('Export progress', '导出进度'), 'wide') +
      act('reset', L('Reset progress', '清空进度'), 'danger'),
  );
}
function importDialog() {
  dialog(
    L('Import progress', '导入进度'),
    '<p>' +
      L(
        'Run the command for each file you want to import. To include Dragon’s Hoard, open it at a banker before exporting inventory. Choose Inventory.txt, Achievements.txt or both. To restore an Atlas JSON backup, select it on its own.',
        '按需执行下方命令，选择生成的 Inventory.txt、Achievements.txt 或两份文件。若要包含 Dragon’s Hoard 中的物品，请在导出背包前到银行打开它。恢复 Atlas JSON 备份时请单独选择备份文件。',
      ) +
      '</p>' +
      rich('{/outputfile inventory} {/outputfile achievements}') +
      '<p>' +
      L(
        'Files stay in the browser. Only exact item matches and completed epic achievements are proposed. Review counts, upgraded gear and shared items. Achievement files may list only active classes.',
        '文件只在浏览器内读取。只建议名称匹配的物品和已完成的史诗成就。请核对数量、升级装备和共用物品。成就文件可能只含栏内职业。',
      ) +
      '</p>' +
      act('choose', glyph('file') + L('Choose files', '选择文件'), 'primary') +
      act('export', L('Export JSON', '导出 JSON'), 'wide'),
  );
}
async function preview(files) {
  // A slow read must not reopen a dismissed dialog or replace a newer import.
  const chooser = modal.querySelector('[data-act="choose"]');
  if (!chooser || chooser.disabled || !files.length) return;
  chooser.disabled = true;
  const current = () => modal.open && chooser.isConnected;
  try {
    if (files.length > 2 || files.some((f) => f.size > 16 * 1024 * 1024)) throw Error();
    const raw = await Promise.all(files.map((f) => f.text()));
    if (!current()) return;
    if (files.length === 1 && raw[0].trimStart().startsWith('{')) {
      restore = readBackup(raw[0]);
      dialog(
        L('Restore backup', '恢复备份'),
        '<p>' +
          L('Replace class selection and progress?', '替换职业选择与进度？') +
          ' ' +
          restore.selected.length +
          L(' classes, ', ' 个职业，') +
          restore.marks.size +
          L(' marks.', ' 个标记。') +
          '</p>' +
          act('restore', L('Restore', '恢复'), 'primary'),
      );
      return;
    }
    const { stock, achievements, notes, recognized } = parseGameFiles(raw);
    if (!recognized) throw Error();
    proposals = [];
    function offer(id, txt, on, item = '', max = 1) {
      proposals.push({ id, item, max });
      return (
        '<label><input type="checkbox" value="' +
        (proposals.length - 1) +
        '" ' +
        (on ? 'checked' : '') +
        '>' +
        E(txt) +
        '</label>'
      );
    }
    let s = '';
    for (const c of achievements) if (!marks.has(c)) s += offer(c, title(c) + ' · Epic 1.0', true);
    for (const [name, qty] of stock) {
      const all = want.get(name),
        free = all.filter(([t, i]) => !achievements.has(t.c) && !done(t) && !marks.has(realSlot(t, i)));
      if (!free.length) continue;
      const ambiguous =
        new Set(all.map(([t]) => t.id)).size > 1 ||
        [
          'receipt',
          'journal',
          'celestial fists',
          'quill',
          'spoon',
          'scribbled parchment',
          'shiny tin bowl',
          'ornate sea shell',
        ].includes(name);
      const used = all.filter(([t, i]) => marks.has(realSlot(t, i))).length;
      s += '<div class="over">' + E(parts(free[0][0])[free[0][1]]) + ' × ' + qty + '</div>';
      free.forEach(
        ([t, i], j) =>
          (s += offer(
            realSlot(t, i),
            t.c + ' · ' + t.id + ' · ' + t.n,
            !ambiguous && j + used < qty,
            name,
            qty,
          )),
      );
    }
    dialog(
      L('Review matches', '核对匹配'),
      '<p>' +
        L(
          'Only adds checks. Assign ambiguous items manually. Earlier steps stay unchanged.',
          '仅新增勾选。同名物品需手动分配。不会推断完成整条前置链。',
        ) +
        '</p>' +
        (notes.has('pipe')
          ? '<p class="warn">' +
            L(
              'Metal pipe found. Verify Fi and Zan separately at M4 and M5.',
              '发现金属管，请在 M4 和 M5 分别核实 Fi 与 Zan。',
            ) +
            '</p>'
          : '') +
        (notes.has('book')
          ? '<p class="warn">' +
            L('Celestial Fists could be a book. Check manually.', 'Celestial Fists 可能是书，请手动核实。') +
            '</p>'
          : '') +
        '<div id="proposals">' +
        (s || L('No new matches.', '没有新增匹配。')) +
        '</div>' +
        act('apply', L('Apply checked', '应用勾选'), 'primary'),
    );
  } catch {
    if (!current()) return;
    dialog(
      L('File not recognized', '文件无法识别'),
      '<p>' +
        L(
          'Choose one inventory and one achievements export at most, or one Atlas backup. Limit 16 MB per file.',
          '最多各选一份背包、成就导出文件，或一份 Atlas 备份。每个文件不超过 16 MB。',
        ) +
        '</p>',
    );
  }
}
function applyImport() {
  const counts = {},
    ids = [];
  for (const input of modal.querySelectorAll('input:checked')) {
    const { id, item, max } = proposals[input.value];
    if (item && (counts[item] = (counts[item] || 0) + 1) > max) {
      modal.querySelector('#issue')?.remove();
      modal.insertAdjacentHTML(
        'afterbegin',
        '<p id="issue" class="warn">' +
          E(item) +
          ' · ' +
          L('Too many copies', '超出数量') +
          ' (' +
          max +
          ')</p>',
      );
      modal.scrollTop = 0;
      return false;
    }
    ids.push(id);
  }
  checkpoint();
  ids.forEach((id) => marks.add(id));
  return true;
}
