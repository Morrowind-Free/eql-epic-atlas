const modal = $('#modal');
function dialog(title, body) {
  modal.innerHTML =
    '<div class="row"><h2>' + title + '</h2>' + tip('close', 'close', L('Close', '关闭')) + '</div>' + body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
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
            (done(t) ? '✓ ' : '') + t.id + ' · ' + E(t.n) + '<small>' + E(ZONES[t.z]) + '</small>',
            'peer',
          ),
        )
        .join('') +
      '</div>',
  );
}
function guide() {
  dialog(
    L('Field guide', '使用指南'),
    '<h3>' +
      L('Before you travel', '出发前') +
      '</h3><p>' +
      L(
        'Keep the quest class in your active loadout when talking or trading. Aim for 46+, 50 for Enchanter and Rogue. Bring water breathing, levitation, lockpicking and room for containers. Check loot filters, retrieve equipment and remove Exaltations you want to keep. Use private instances for contested triggers.',
        '对话和交付时把对应职业放进当前栏。建议 46 级以上，附魔和盗贼 50 级。备水呼吸、漂浮、开锁和空容器位。检查拾取过滤，取出装备，拆下想保留的强化。争抢触发时优先开私人实例。',
      ) +
      '</p><p>' +
      L(
        'Select classes with checkboxes, or click a name to focus it. The count opens a class outline. Use Replan after changing progress. Stops group tasks by dependencies and region. A selected start gets priority if available. Only Ready steps can be done immediately. Allow for travel, keys, raid access, patrols and lockouts.',
        '勾选职业联跑，点名称单看，点进度数字看目录。进度变化后点击重排，按前置和地理分组。优先从指定的可行区域出发。只有“可做”代表前置已齐。路线不估算传送、钥匙、巡逻和团本锁定时间。',
      ) +
      '</p><p>' +
      L(
        'After Renux and the General, tick your dagger and quill at R12. Missing drops activate D and Q recovery. Keep two Ghoulbanes and reserve separate dragon scales. Spend a Lore stone before looting the next. Finish Shaman before Wizard and Shadow Knight, and verify Truespirit between final trades.',
        '打完 Renux 和将军后在 R12 勾已有匕首和羽笔，缺件才走 D、Q 补救。Ghoulbane 要各一把，龙鳞分开留。Lore 绿石先交再拿。先萨满后巫师和暗骑，各次最终交付间重新核实 Truespirit。',
      ) +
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
        'At a banker open Dragon’s Hoard. Run both commands, then choose the resulting Inventory.txt and Achievements.txt exports, or a single Atlas JSON backup.',
        '在银行打开 Dragon’s Hoard。依次执行下列命令，选择生成的 Inventory.txt 和 Achievements.txt，或单独选择一份 Atlas JSON 备份。',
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
  try {
    if (!files.length) return;
    if (files.length > 2 || files.some((f) => f.size > 16 * 1024 * 1024)) throw Error();
    const raw = await Promise.all(files.map((f) => f.text()));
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
    if (raw.filter((r) => /^Location\tName\tID\tCount/i.test(r)).length > 1) throw Error();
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
