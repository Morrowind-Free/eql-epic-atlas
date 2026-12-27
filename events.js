'use strict';
// Resolve the versioned ZIP on demand, even when the atlas has been open for days.
$('.portable').onclick = async function (event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (this.ariaBusy === 'true') return;
  this.ariaBusy = 'true';
  const link = this.cloneNode(false);
  try {
    const response = await fetch('https://api.github.com/repos/Morrowind-Free/EQL_Tracker/releases/latest', {
      cache: 'no-cache',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const { assets } = await response.json();
      const zip = assets.find((asset) =>
        asset.state === 'uploaded' && asset.size > 0 && /-win-x64\.zip$/i.test(asset.name) &&
        asset.browser_download_url.startsWith('https://github.com/Morrowind-Free/EQL_Tracker/releases/download/'),
      );
      if (zip) link.href = zip.browser_download_url;
    }
  } catch {
    // Keep the latest release page as the fallback if GitHub's API is unavailable.
  }
  this.ariaBusy = 'false';
  link.click();
};
function download(name, contents) {
  const a = document.createElement('a');
  a.download = name;
  a.href = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function copyText(s) {
  const v = s.startsWith('/') ? s : '/say ' + s;
  try {
    await navigator.clipboard.writeText(v);
    toast(L('Copied ', '已复制 ') + v);
  } catch {
    window.prompt(L('Copy command', '复制命令'), v);
  }
}
function resetView() {
  filter = zone = '';
  status = 'open';
  focus = '';
  limit = 30;
}
let mapOpener = null;
function setMapExpanded(full) {
  const atlas = $('#atlas');
  atlas.classList.toggle('expanded', full);
  document.body.classList.toggle('lock', full);
  for (const el of document.querySelectorAll('header, #mast, .companion, #roster, #work')) el.inert = full;
  const button = atlas.querySelector('[data-act="expand"]');
  if (button) {
    button.ariaExpanded = String(full);
    button.ariaLabel = button.title = full ? L('Close map', '关闭地图') : L('Expand map', '放大地图');
    button.innerHTML = glyph(full ? 'close' : 'expand');
  }
  atlas.scrollTop = 0;
  view?.fit();
  (full ? button : mapOpener)?.focus({ preventScroll: true });
  if (!full) mapOpener = null;
}
function closeMap() {
  if ($('#atlas').classList.contains('expanded')) setMapExpanded(false);
}
function toggleMark(id) {
  const t = byId[id.split('.')[0]];
  if (marks.has(t.c)) {
    openClass(t.c);
    return false;
  }
  if (id.includes('.') && marks.has(t.id)) {
    toast(L('Clear the step check first.', '请先取消整步勾选。'));
    return false;
  }
  checkpoint();
  if (id === t.id && done(t)) {
    marks.delete(id);
    t.items.forEach((_, i) => marks.delete(realSlot(t, i)));
  } else if (marks.has(id)) marks.delete(id);
  else marks.add(id);
  return true;
}
document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-act]'),
    entry = event.target.closest('article');
  if (!btn) {
    if (entry && !event.target.closest('a')) selectStep(entry.dataset.id);
    return;
  }
  const [a, id] = btn.dataset.act.split(':'),
    t = byId[id];
  let top = false,
    snapshot = null,
    refresh = true;
  switch (a) {
    case 'help':
      return guide();
    case 'loadTime':
      return loadTimeDialog();
    case 'loadDefault':
      $('#loadSeconds').value = defaultLoadSeconds;
      return;
    case 'loadApply': {
      const input = $('#loadSeconds');
      if (!input.reportValidity()) return;
      setLoadSeconds(input.valueAsNumber);
      focus = '';
      limit = 30;
      break;
    }
    case 'tour': {
      const rows = visibleStops.map((g) => {
        const ts = g.batch;
        const cc = [...new Set(ts.map((t) => t.c))];
        return act(
          'stop:' + ts[0].id,
          '<span class="num">' +
            g.i +
            '</span><span>' +
            (ts.every(anywhere) ? L('Anywhere', '任意地点') : E(ZONES[g.z])) +
            '<br><small>' +
            cc.join(' · ') +
            '</small></span><small>' +
            ts.length +
            ' ' +
            L('steps', '步') +
            '</small>',
          'peer',
        );
      });
      return dialog(
        L('Route index', '联跑站点目录'),
        '<p>' +
          L(
            'Stops follow the current filters. Finishing the first step keeps the remaining order. Replan to start a new route.',
            '目录与当前筛选一致。按顺序完成首项会保留后续顺序。点“重排”可重新规划。',
          ) +
          '</p><div class="outline">' +
          rows.join('') +
          '</div>' +
          act('plan', L('Replan', '重排'), 'primary'),
      );
    }
    case 'stop':
      modal.close();
      return move(id);
    case 'class':
      return openClass(id);
    case 'close':
      return modal.close();
    case 'import':
      return importDialog();
    case 'choose':
      return $('#files').click();
    case 'export':
      return download('epic-atlas.json', JSON.stringify(backup(), null, 2));
    case 'original':
      if (unreadableSave) download('epic-atlas-original.json', lastSaved);
      return;
    case 'roster':
      return dialog(L('Choose classes', '选择职业'), roster());
    case 'manage':
      return manage();
    case 'classesSave': {
      const choices = [...modal.querySelectorAll('input')];
      if (choices.every(i => i.checked === marks.has(i.value))) return modal.close();
      checkpoint();
      choices.forEach(i => i.checked ? marks.add(i.value) : marks.delete(i.value));
      break;
    }
    case 'whole':
      checkpoint();
      marks.has(id) ? marks.delete(id) : marks.add(id);
      break;
    case 'shared': {
      const [k, i] = id.split('.'),
        s = parts(byId[k])[i];
      return dialog(
        E(s),
        '<p>' +
          L(
            'Plan one copy per use. Use a Lore item before collecting the next.',
            '每次消耗单独准备一份。Lore 物品先交掉再拿下一份。',
          ) +
          '</p>' +
          want
            .get(normalize(s))
            .map(([x]) => act('jump:' + x.id, badge(x.c) + E(x.n) + ' · ' + x.id, 'peer'))
            .join(''),
      );
    }
    case 'restore':
      checkpoint();
      ({ selected, marks } = restore);
      resetView();
      break;
    case 'apply':
      if (!modal.querySelector('input:checked')) return modal.close();
      if (!applyImport()) return;
      resetView();
      break;
    case 'reset':
      return dialog(
        L('Clear all progress?', '清空全部进度？'),
        act('confirm', L('Clear', '确认清空'), 'danger'),
      );
    case 'confirm':
      checkpoint();
      marks.clear();
      resetView();
      break;
    case 'plan':
      focus = '';
      limit = 30;
      top = true;
      break;
    case 'undo': {
      if (!historyStack.length) return toast(L('Nothing to undo', '暂无可撤销操作'));
      const previous = historyStack.pop();
      ({ selected, marks } = validateBackup(previous));
      snapshot = previous.itinerary;
      break;
    }
    case 'mark': {
      const active = byId[id.split('.')[0]];
      const wasDone = done(active);
      if (!toggleMark(id)) return;
      const isDone = done(active);
      // Partial item checks leave the set of pending steps unchanged.
      refresh = wasDone !== isDone;
      if (refresh && isDone && route[0]?.batch[0] === active) {
        snapshot = itinerary();
        snapshot.ids.shift();
        if (!anywhere(active) && (active.p.length || anchor?.z !== active.z)) snapshot.anchor = active.id;
      }
      if (isDone) toast(L('Saved · Undo ↶', '已保存 · 可撤销 ↶'));
      break;
    }
    case 'catchup': {
      const ids = [...ancestors(t)].filter((k) => !done(byId[k]));
      return dialog(
        E(t.n),
        '<p>' +
          L(
            'Check prerequisite steps you have already completed. Loot alone does not prove earlier trades.',
            '只勾选确实已完成的前置。拾取物品不能证明已完成之前的交付。',
          ) +
          '</p>' +
          act('allPrior', L('Select all listed', '全选下列步骤'), 'wide') +
          '<div id="prior">' +
          ids
            .map(
              (k) =>
                '<label><input type="checkbox" value="' + k + '">' + E(k + ' · ' + byId[k].n) + '</label>',
            )
            .join('') +
          '</div>' +
          act('priorSave', L('Apply', '应用'), 'primary'),
      );
    }
    case 'allPrior':
      return modal.querySelectorAll('input').forEach((i) => (i.checked = true));
    case 'priorSave':
      if (!modal.querySelector('input:checked')) return modal.close();
      checkpoint();
      modal.querySelectorAll('input:checked').forEach((i) => marks.add(i.value));
      break;
    case 'solo':
      checkpoint();
      selected = [id];
      resetView();
      mode = 'class';
      top = true;
      break;
    case 'selectAll':
      checkpoint();
      selected = [...codes];
      resetView();
      break;
    case 'toggle':
      checkpoint();
      selected = selected.includes(id) ? selected.filter((c) => c !== id) : [...selected, id];
      if (!selected.length) selected = [...codes];
      resetView();
      break;
    case 'mode':
      mode = id;
      resetView();
      refresh = false;
      top = true;
      break;
    case 'clear':
      resetView();
      refresh = false;
      status = 'all';
      break;
    case 'lang':
      zh = !zh;
      refresh = false;
      break;
    case 'theme':
      light = !light;
      refresh = false;
      break;
    case 'say':
      return copyText(btn.dataset.text);
    case 'more':
      limit += 40;
      return list();
    case 'next': {
      const pos = seen.findIndex((v) => v.id === focus);
      const x = [...seen.slice(pos + 1), ...seen.slice(0, pos + 1)].find((v) => !done(v) && !need(v).length);
      return x ? move(x.id) : toast(L('No ready steps in this view', '当前筛选没有可做步骤'));
    }
    case 'preview':
      return previewStep(t);
    case 'jump':
      modal.close();
      closeMap();
      return move(id);
    case 'map':
      selectStep(id);
      if (window.innerWidth > 1050) return;
    case 'expand': {
      const full = !$('#atlas').classList.contains('expanded');
      if (full) mapOpener = btn;
      setMapExpanded(full);
      return;
    }
    case 'zoom':
      return view?.zoom(id === '+' ? 1.45 : 1 / 1.45);
    case 'retryMap':
      return retryMap();
    case 'fit':
      return view?.fit();
    case 'point':
      return view?.point(byId[focus].p[Number(id)]);
    case 'exit':
      return view?.point(MAPS[byId[focus].z][0][Number(id)], true);
    case 'port':
      return view?.point(PORTS[Number(id)].point, true);
    default:
      return;
  }
  const mobileRoster = modal.open && ['toggle', 'selectAll'].includes(a);
  modal.close();
  if (refresh) replan(a === 'mark', snapshot);
  save(a === 'restore' || a === 'confirm');
  render();
  if (mobileRoster) dialog(L('Choose classes', '选择职业'), roster());
  if (top) $('#layout').scrollIntoView({ block: 'start' });
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'files') {
    preview([...el.files]);
    el.value = '';
    return;
  }
  if (el.id === 'zone') zone = el.value;
  else if (el.id === 'status') status = el.value;
  else if (el.id === 'start') {
    start = el.value;
    replan();
    const hadWarning = storageWarning();
    save();
    if (hadWarning !== storageWarning()) frame();
  } else return;
  focus = '';
  limit = 30;
  list();
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'search') {
    filter = e.target.value;
    limit = 30;
    focus = '';
    list();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.open) closeMap();
  if (e.key === '/' && !modal.open && !mapOpener && !/INPUT|SELECT/.test(e.target.tagName)) {
    e.preventDefault();
    $('#search').focus();
  }
});
replan(false, savedRoute);
savedRoute = null;
render();
