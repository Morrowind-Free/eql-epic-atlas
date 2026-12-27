'use strict';
const $ = (s) => document.querySelector(s);
const escapeHTML = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const E = escapeHTML;
const key = 'eql-epic-atlas-v1';
let zh = navigator.language.startsWith('zh'),
  light = false,
  selected = [...codes],
  marks = new Set(),
  historyStack = [];
let mode = 'route',
  focus = '',
  filter = '',
  zone = '',
  start = '',
  status = 'open',
  route = [],
  anchor = null,
  trips = new Map(),
  savedRoute = null,
  visibleStops = [],
  seen = [],
  limit = 30,
  restore = null,
  proposals = [];
const L = (en, cn) => (zh ? cn : en);
const title = (c) => CLASSES[c][+zh];
const done = (t) => complete(t, marks);
const need = (t) => required(t, selected, marks);
const act = (a, label, css = '', extra = '') =>
  '<button type="button" class="' + css + '" data-act="' + a + '" ' + extra + '>' + label + '</button>';
const glyph = (n, size = 18) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[n] +
  '"/></svg>';
const icons = {
  route: 'M5 6h12a4 4 0 1 1 0 8H7a3 3 0 0 0 0 6h12M2 6a3 3 0 1 0 6 0 3 3 0 1 0 -6 0M17 18l2 2-2 2',
  bag: 'M5 8h14l2 13H3L5 8zm4 1V6a3 3 0 0 1 6 0v3m-6 5h6',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  file: 'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',
  save: 'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
  sun: 'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  moon: 'M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z',
  find: 'M16 16l5 5M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0',
  pin: 'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12ZM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  help: 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01',
  undo: 'M3 10h11a6 6 0 0 1 0 12h-2M8 5l-5 5 5 5',
  copy: 'M8 8h12v13H8zM4 16V3h12',
  check: 'M4 12l5 5L20 5',
  trophy: 'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2v2a5 5 0 0 0 5 5M18 5h4v2a5 5 0 0 1-5 5M12 14v5m-4 2h8m-6-2h4',
  class: 'M4 5h16M4 12h16M4 19h16M9 2v6m6 1v6m-9 1v6',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  refresh: 'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  close: 'M6 6l12 12M6 18 18 6',
  MAG: 'M5 10a7 7 0 1 1 14 0 7 7 0 1 1-14 0M8 20h8m-4-3v3m-1-13 3 3-3 3',
  CLR: 'M10 3h4v6h6v4h-6v8h-4v-8H4V9h6z',
  ENC: 'M4 12Q12 1 20 12 12 23 4 12ZM10 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0M12 3v2m0 14v2',
  ROG: 'M4 20l5-5m-3-3 6 6m-4-4L16 5l5-2-2 5-9 8',
  MNK: 'M5 11V6a2 2 0 0 1 4 0v4-6h4v6-5h4v5-3h3v8l-4 5H9l-6-8 2-2 4 4h5',
  BRD: 'M10 16V5l10-2v12m-10 1a3 3 0 1 1-6 1 3 3 0 0 1 6-1m10-1a3 3 0 1 1-6 1 3 3 0 0 1 6-1',
  BST: 'M6 18q6-15 12 0-2 3-6 1-4 2-6-1M4 9v2m5-6v2m6-2v2m5 2v2',
  BER: 'M4 20 18 3M9 5q4 4 10 5l2 6q-8 0-12-11',
  DRU: 'M5 18Q2 5 20 3q1 16-15 15ZM3 21 15 9',
  NEC: 'M8 20v-4Q3 15 4 9a8 7 0 0 1 16 0q1 6-4 7v4zm1-10v2m6-2v2m-3 5v3',
  PAL: 'M12 3 4 6v6q1 6 8 9 7-3 8-9V6ZM12 7v9m-4-5h8',
  RNG: 'M4 4q16-1 16 16ZM4 20 20 4m-5 0h5v5',
  SHD: 'M5 3l7 5 7-5-3 8 1 6-5 4-5-4 1-6zM8 12l3 2m5-2-3 2',
  SHM: 'M12 2 18 9 12 16 6 9ZM12 16v6M4 4 2 10l5 7M20 4l2 6-5 7',
  WAR: 'M3 3l4 1 12 15M21 3l-4 1L5 19m-1-5 6 6m4 0 6-6',
  WIZ: 'M5 20 16 8m0-5 1 4 4 1-4 1-1 4-1-4-4-1 4-1zM5 4v4M3 6h4m11 10v4m-2-2h4',
};
const tip = (a, n, label, css = 'icon') =>
  act(a, glyph(n), css, 'aria-label="' + E(label) + '" title="' + E(label) + '"');
const color = (c) =>
  [
    '#da9967',
    '#90c999',
    '#e89e90',
    '#89c3ed',
    '#9acc89',
    '#c69de5',
    '#f2b46d',
    '#72cfc5',
    '#9ed8ce',
    '#c698da',
    '#ebc56e',
    '#8ecc91',
    '#c084aa',
    '#95c9e8',
    '#d59880',
    '#95b7ef',
  ][codes.indexOf(c)];
const badge = (c) => '<span class="tag" title="' + E(title(c)) + '" style="--t:' + color(c) + '">' + c + '</span>';
function url(s, path) {
  let k = path || WIKI[normalize(s)];
  return (
    'https://eqlwiki.com/' +
    (k
      ? encodeURIComponent(k).replace(/%2F/g, '/').replace(/'/g, '%27')
      : 'Special:Search?search=' + encodeURIComponent(s))
  );
}
const link = (s, path) =>
  '<a target="_blank" rel="noopener noreferrer" href="' + E(url(s, path)) + '">' + E(s) + '</a>';
const wikiClass = (c) => link(CLASSES[c][0] + ' Epic', CLASSES[c][0].replaceAll(' ', '_') + '_Epic_Quest');
const targetPages = {
  W3: 'Hand_of_the_Maestro_(Mob)',
  M8: 'Astral_Projection_(Overthere)',
  M9: 'Astral_Projection_(LOIO)',
  W10: 'Plane_of_Sky',
};
const reference = (t) =>
  t.n
    .split(/( → | \/ | ⇄ )/)
    .map((s, i) =>
      i % 2 ? E(s) : s === 'Forage' ? L('Forage', '采集') : link(s, targetPages[t.id]),
    )
    .join('');
// Some intermediate items and NPCs only occur in the instructions. Use a
// full-name wiki search until an individual entry can be verified.
const names = new Set(Object.keys(WIKI));
WIKI_SEARCH.forEach((s) => names.add(normalize(s)));
QUESTS.forEach((t) =>
  [...parts(t), ...t.n.split(/ → | \/ | ⇄ /), ZONES[t.z]].forEach((x) => names.add(normalize(x))),
);
const reEntity = new RegExp(
  '(?<![a-z0-9])(' +
    [...names]
      .filter(
        (x) =>
          (x.length >= 5 || ['envy', 'woe', 'gwan', 'jark', 'ruby', 'vira', 'deep', 'note'].includes(x)) &&
          ![
            'north',
            'south',
            'first',
            'second',
            'trade',
            'chest',
            'heart',
            'spirit',
            'wizard',
            'rogue',
            'warrior',
            'shaman',
            'cleric',
            'enchanter',
            'faith',
            'water',
            'guard',
            'giant',
          ].includes(x),
      )
      .sort((a, b) => b.length - a.length)
      .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll("'", "['`’]"))
      .join('|') +
    ')(?![a-z0-9])',
  'ig',
);
const stepZone = (t) => anywhere(t) ? L('Anywhere', '任意地点') : ZONES[t.z];
const stepState = (t) => done(t) ? L('Completed', '已完成') : L('Not completed', '未完成');
function stepLink(t) {
  const hint = [title(t.c), t.id, stepState(t), t.n, stepZone(t), ...new Set(t.items)].join(' · ');
  return act('preview:' + t.id, (done(t) ? '✓ ' : '') + t.id, 'step-ref' + (done(t) ? ' complete' : ''),
    'aria-haspopup="dialog" aria-label="' + E(hint) + '" title="' + E(hint) + '"');
}
// Only scan plain text. Wiki titles and copyable commands must stay intact.
function stepReferences(text) {
  return E(text).replace(/\b([A-Z]+)(\d+)(?:[–-]([A-Z]*)(\d+))?\b/g, (raw, prefix, first, endPrefix, last) => {
    if (!byId[prefix + first]) return raw;
    if (!last) return stepLink(byId[raw]);
    if ((endPrefix && endPrefix !== prefix) || !byId[prefix + last] || +last <= +first) return raw;
    const links = [];
    for (let i = +first; i <= +last; i++) {
      const t = byId[prefix + i];
      if (!t) return raw;
      links.push(stepLink(t));
    }
    return links.join(L(', ', '、'));
  });
}
function rich(s, step) {
  return s
    .split(/\{([^}]+)\}/)
    .map((q, i) =>
      i % 2
        ? act('say', E(q) + glyph('copy', 12), 'say', 'data-text="' + E(q) + '"')
        : q
            .split(reEntity)
            .map((v, j) => {
              if (!(j % 2)) return stepReferences(v);
              // Avoid linking ordinary English words, e.g. "deep" or "note".
              if ((/^deep$/i.test(v) && !['M7', 'M9'].includes(step?.id)) ||
                  (/^note$/i.test(v) && step?.id !== 'PAL11')) return E(v);
              // W3's heading is the monster. In prose the bare name is the item.
              const page = step && step.id !== 'W3' && v === step.n ? targetPages[step.id] : undefined;
              return link(v, page);
            })
            .join(''),
    )
    .join('');
}
const backup = () => ({ format: 'epic-atlas/1', selected: [...selected], marks: [...marks] });
const itinerary = () => ({
  start, loadSeconds, anchor: anchor?.id, ids: route.flatMap((g) => g.batch.map((t) => t.id)),
});
let storageError = false, storageConflict = false, unreadableSave = false, lastSaved;
try {
  lastSaved = localStorage.getItem(key);
  if (lastSaved !== null) {
    const o = JSON.parse(lastSaved);
    ({ selected, marks } = validateBackup(o));
    if (typeof o.start === 'string' && Object.hasOwn(ZONES, o.start)) start = o.start;
    setLoadSeconds(o.loadSeconds);
    savedRoute = o.itinerary;
    if (typeof o.zh === 'boolean') zh = o.zh;
    if (typeof o.light === 'boolean') light = o.light;
  }
} catch {
  unreadableSave = typeof lastSaved === 'string';
  storageError = !unreadableSave;
}
function storageWarning() {
  if (storageConflict) return L(
    'Progress changed in another tab. Changes here are unsaved. Export before reloading.',
    '其他标签页更新了进度。本页更改未保存，请先导出备份，再刷新。',
  );
  if (storageError) return L('Storage unavailable. Export often.', '无法保存，请及时导出。');
  if (unreadableSave) return L(
    'Cannot read saved progress. Auto-save paused. Restore a backup or reset progress in the field guide.',
    '无法读取原存档，已暂停自动保存。请恢复备份，或在使用指南中清空进度。',
  );
  return '';
}
function save(replaceUnreadable = false) {
  try {
    // Even a theme change writes a full snapshot. Never replace a newer tab's work.
    storageConflict = localStorage.getItem(key) !== (lastSaved ?? null);
    if (!storageConflict && (!unreadableSave || replaceUnreadable)) {
      const raw = JSON.stringify({ ...backup(), zh, light, start, loadSeconds, itinerary: itinerary() });
      localStorage.setItem(key, raw);
      lastSaved = raw;
      unreadableSave = false;
      storageError = false;
      return;
    }
  } catch {
    storageError = true;
  }
  toast(storageWarning());
}
function toast(s) {
  $('#toast').textContent = s;
  $('#toast').classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('#toast').classList.remove('show'), 3300);
}
function checkpoint() {
  historyStack.push({ ...backup(), itinerary: itinerary() });
  if (historyStack.length > 50) historyStack.shift();
}
function replan(keepLimit = false, snapshot = null) {
  const resumed = snapshot?.start === start && (snapshot.loadSeconds ?? loadSeconds) === loadSeconds &&
    remainingRoute(snapshot.ids, selected, marks);
  route = resumed || plan(selected, marks, start);
  const last = resumed && typeof snapshot.anchor === 'string' && byId[snapshot.anchor];
  anchor = last && selected.includes(last.c) && done(last) ? last : null;
  trips = routeTrips(route, anchor || startAt(start));
  if (!keepLimit) limit = 30;
}
const option = (k, v, b) =>
  '<option value="' + E(k) + '" ' + (b ? 'selected' : '') + '>' + E(v) + '</option>';
const zoneOptions = (s, txt) =>
  option('', txt, !s) +
  Object.keys(ZONES)
    .sort((a, b) => ZONES[a].localeCompare(ZONES[b]))
    .map((z) => option(z, ZONES[z], s === z))
    .join('');
const check = (id, b, txt, cls = 'box') =>
  act(
    'mark:' + id,
    b ? glyph('check', 15) : '',
    cls + (b ? ' checked' : ''),
    'aria-pressed="' + b + '" aria-label="' + E(txt) + '"',
  );
function roster() {
  return (
    '<div class="row"><h3>' +
    L('Classes', '职业') +
    ' <small>' +
    selected.length +
    '/16</small></h3>' +
    act('selectAll', L('All', '全选'), 'text') +
    '</div>' +
    act('manage', glyph('check', 15) + L('Completed epics', '标记整职完成'), 'wide') +
    '<p class="hint">' +
    L('Tick to include · Click name to solo', '勾选联跑 · 点名称只看该职业') +
    '</p>' +
    codes
      .map((c) => {
        const ts = main(c),
          n = ts.filter(done).length,
          active = selected.includes(c);
        return (
          '<div class="classrow ' +
          (!active ? 'off' : '') +
          '" style="--t:' +
          color(c) +
          '"><button data-act="toggle:' +
          c +
          '" aria-label="' +
          E(L('Include ', '纳入 ') + title(c)) +
          '" aria-pressed="' +
          active +
          '" class="box ' +
          (active ? 'checked' : '') +
          '">' +
          (active ? glyph('check', 13) : '') +
          '</button>' +
          act(
            'solo:' + c,
            glyph(c, 19) + '<span>' + title(c) + '</span>',
            'solo',
            'title="' + E(CLASSES[c][2]) + '"',
          ) +
          act(
            'class:' + c,
            n === ts.length ? glyph('check', 15) : n + '/' + ts.length,
            'count ' + (n === ts.length ? 'full' : ''),
            'aria-label="' +
              E(title(c) + L(' progress', '进度')) +
              '" title="' +
              L('Manage epic', '管理该职业进度') +
              '"',
          ) +
          '</div>'
        );
      })
      .join('')
  );
}
function frame() {
  const warning = storageWarning();
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  $('header').innerHTML =
    '<div class="nav"><a class="logo" href="index.html"><img src="rose.svg" alt="">Epic Atlas</a><nav>' +
    [
      ['route', 'route', 'Route', '路线'],
      ['class', 'map', 'By class', '分职攻略'],
      ['items', 'bag', 'Items', '物品'],
    ]
      .map(([id, icon, en, cn]) => act('mode:' + id, glyph(icon) + L(en, cn), mode === id ? 'active' : ''))
      .join('') +
    '</nav><div class="flex"></div>' +
    tip('help', 'help', L('Field guide', '使用指南')) +
    act('lang', zh ? 'EN' : '中文', 'lang') +
    tip('theme', light ? 'moon' : 'sun', L('Change theme', '切换主题')) +
    act(
      'import',
      glyph('file') + '<span>' + L('Import', '导入进度') + '</span>',
      'primary',
      'aria-label="' + L('Import', '导入') + '"',
    ) +
    '</div>';
  const core = QUESTS.filter((t) => !optional(t) && selected.includes(t.c)),
    n = core.filter(done).length,
    pct = Math.round((n * 1000) / core.length) / 10;
  $('#mast').innerHTML =
    '<div class="eyebrow">EVERQUEST LEGENDS <b>✦</b> RULERS OF KUNARK</div><h1>' +
    L('Epic Expedition', '史诗远征') +
    '</h1><div class="metrics"><span>' +
    L('Epics', '已完成职业') +
    ' <strong>' +
    selected.filter((c) => main(c).every(done)).length +
    ' / ' +
    selected.length +
    '</strong></span><i></i><span>' +
    L('Steps', '已完成步骤') +
    ' <strong>' +
    n +
    ' / ' +
    core.length +
    '</strong></span></div><div class="bar"><div style="width:' +
    pct +
    '%"></div></div><small>' +
    pct +
    '%</small>';
  $('#roster').innerHTML = roster();
  $('#toolbar').innerHTML =
    '<div class="row"><h2>' +
    L(
      ...{
        route: ['Combined route', '联跑路线'],
        class: ['Class guides', '分职攻略'],
        items: ['Item checklist', '物品清单'],
      }[mode],
    ) +
    '</h2><div class="flex"></div>' +
    act('roster', glyph('class') + selected.length, 'mobile') +
    tip('undo', 'undo', L('Undo', '撤销')) +
    tip('export', 'save', L('Export backup', '导出备份')) +
    (mode === 'route' ? act('plan', glyph('refresh', 16) + L('Replan', '重排'), 'wide') : '') +
    '</div>' +
    '<div class="filters"><label>' +
    glyph('find', 16) +
    '<input id="search" type="search" value="' +
    E(filter) +
    '" placeholder="' +
    L('Zone, NPC, item, AH…', '区域、NPC、物品、AH…') +
    '" aria-label="' +
    L('Search', '搜索') +
    '"></label><select id="zone" aria-label="' +
    L('Zone', '区域') +
    '">' +
    zoneOptions(zone, L('All zones', '全部区域')) +
    '</select><select id="status" aria-label="' +
    L('Status', '状态') +
    '">' +
    [
      ['open', 'Remaining', '未完成'],
      ['ready', 'Ready now', '现在可做'],
      ['all', 'All steps', '全部'],
      ['done', 'Completed', '已完成'],
    ]
      .map(([id, en, cn]) => option(id, L(en, cn), status === id))
      .join('') +
    '</select></div>' +
    (mode === 'route'
      ? '<div class="subrow"><select id="start" aria-label="' +
        L('Start', '起点') +
        '">' +
        zoneOptions(start, L('Auto start', '自动选起点')) +
        '</select>' +
        act('loadTime', L('Zoning ', '过区 ') + loadSeconds + L('s', ' 秒'), 'text') +
        act('tour', '', 'text', 'id="tour"') +
        act('next', L('Next ready', '下一可做') + glyph('arrow', 15), 'text') +
        '</div>'
      : '') +
    (warning
      ? '<p class="warn" role="alert">' + warning +
        (unreadableSave ? ' ' + act('original', L('Download original', '下载原存档'), 'text') : '') + '</p>'
      : '');
}
const auctionable = (s) => AH_ITEMS.has(normalize(s));
function materialLabel(t) {
  if (t.bonus) return L('Optional drop', '额外掉落');
  if (t.id === 'S13') return L('Reward', '奖励');
  if (t.id === 'W10') return L('Island keys', '逐岛钥匙');
  return t.tradeOnly ? L('Trade route only', '仅交换路线') : L('Bring', '备齐');
}
function items(t) {
  const arr = parts(t);
  if (!arr.length && !t.confirm) return '';
  return (
    '<div class="loot">' +
    (t.returned ? '<small>' + L('Traded and received back', '已交付并取回') + '</small>' : '') +
    arr
      .map((s, i) => {
        const id = realSlot(t, i),
          on = marks.has(id);
        const shared = new Set(
          (want.get(normalize(s)) || [])
            .map(([v]) => v.c)
            .filter((c) => selected.includes(c)),
        );
        return (
          (i === t.items.length ? '<small>' + materialLabel(t) + '</small>' : '') +
          '<span class="item ' +
          (on ? 'got' : '') +
          '">' +
          check(id, on, (t.returned ? L('Traded and received back ', '已交付并取回 ') : L('Have ', '已获得 ')) + s) +
          link(s) +
          (auctionable(s)
            ? '<span class="auction" title="' +
              L('Tradable. Check the Auction House for listings.', '可交易，可去拍卖行查询是否有货。') +
              '">' + L('AH', 'AH 可交易') + '</span>'
            : '') +
          (shared.size > 1
            ? act(
                'shared:' + slot(t, i),
                '×' + shared.size,
                'duplicate',
                'title="' + L('Separate copies needed', '各职业都需要一份') + '"',
              )
            : '') +
          '</span>'
        );
      })
      .join('') +
    (t.confirm ? '<span class="item">' + check(t.id, done(t), L(...t.confirm)) + L(...t.confirm) + '</span>' : '') +
    '</div>'
  );
}
const portName = port => L(port.kind, port.kind === 'DRU' ? '德鲁伊' : '巫师');
function gateTip(from, to, exit) {
  const note = gateNote(from, to, exit);
  return note ? ' <small>(' + L(...note) + ')</small>' : '';
}
function travelHint(t) {
  if (mode === 'items' || anywhere(t)) return '';
  // A class guide has no preceding itinerary. Show its best independent
  // port approach without changing the combined route or saved position.
  const trip = mode === 'class' ? { ...journey(null, t), target: t } : trips.get(t);
  if (!trip) return '';
  const { port, from, gates, legs, run, partial, target } = trip;
  if (!port && !gates.length && !run) return '';
  const source = port
    ? portName(port) + L(' port · ', '传送 · ') + E(port.zone)
    : L('From ', '从 ') + E(ZONES[from.z]);
  const chain = gates.map((g) => ' → ' + E(g.to)).join('');
  const distance = partial && !run ? L('Distance unknown', '距离未知') :
    (partial ? L('Known distance ≈ ', '已知跑距约 ') : L('Run ≈ ', '跑距约 ')) + run;
  const waiting = trip.wait ? L(' · Loading ≈ ', ' · 过区约 ') + trip.wait + L('s', ' 秒') : '';
  const loc = (zone, p) => ' <span class="loc">' + coordinates(zone, p) + '</span>';
  function length(leg) {
    if (leg.method === 'unknown') return L('Distance unknown', '距离未知');
    if (leg.method === 'same') return L('Same spot', '原地');
    const pads = (leg.steps || []).map(({ exit, entry, walk }) =>
      '<br>' + L('Walk ', '跑 ') + walk + L(' to pad ', ' 到传送台 ') + exit.join(', ') +
      ' → ≈ ' + entry.join(', ')).join('');
    const tail = pads ? '<br>' + L('Walk ', '再跑 ') +
      (leg.run - leg.steps.reduce((sum, s) => sum + s.walk, 0)) : '';
    return (leg.method === 'path' ? L('Travel ≈ ', '约走 ') : L('Straight line ≈ ', '直线约 ')) +
      leg.run + pads + tail;
  }
  const zone = ZONES[target.z];
  const pins = stopsAt(target);
  const start = port?.point || (from && departure(from));
  return (
    '<details class="trip"><summary>' + source + chain +
    (target !== t ? ' → ' + target.id : '') + ' · ' + distance + waiting + '</summary>' +
    (start ? '<p>' + (port ? L('Land in ', '落点 ') : L('Start in ', '起点 ')) +
      E(port?.zone || ZONES[from.z]) + loc(port?.zone || ZONES[from.z], start) + '</p>' : '') +
    gates.map((g, i) => '<p>' + length(legs[i]) + ' · ' + E(g.from) + loc(g.from, g.exit) +
      gateTip(g.from, g.to, g.exit) + ' → ' + E(g.to) +
      (g.entry ? ' ≈' + loc(g.to, g.entry) : L(' (arrival unknown)', '（落点未知）')) + '</p>').join('') +
    legs.slice(gates.length).map((leg, i) => '<p>' + length(leg) + ' · ' + E(zone) + ' → ' +
      target.id + (pins[i] ? loc(zone, pins[i]) : L(' (no fixed pin)', '（无定点）')) + '</p>').join('') +
    (trip.wait ? '<small>' + L(
      trip.loads + (trip.loads === 1 ? ' zone change' : ' zone changes') + ' at about ' + loadSeconds + 's each',
      '过区 ' + trip.loads + ' 次，每次约 ' + loadSeconds + ' 秒',
    ) + '</small>' : '') +
    (legs.some(l => l.method === 'direct') ? '<p><small>' +
      L('Straight lines may underestimate detours.', '标为直线的路段可能需要绕行。') + '</small></p>' : '') +
    '</details>'
  );
}
// Identify rewards by name, not by array position (Rogue ends with recovery trades).
const epicSteps = new Set(QUESTS.filter(t => CLASSES[t.c][2].split(' & ').includes(t.items[0])));
function lastRangerReward() {
  if (mode === 'route') {
    const planned = route.flatMap(g => g.batch).findLast(t => t.c === 'RNG' && epicSteps.has(t));
    if (planned) return planned;
  }
  return done(byId.RNG35) && !done(byId.RNG33) ? byId.RNG33 : byId.RNG35;
}
function epicBanner(t) {
  if (!epicSteps.has(t)) return '';
  const last = t.c !== 'RNG' || lastRangerReward() === t;
  const reward = link(t.items[0]) + (t.items.length > 1 ? ' ×' + t.items.length : '');
  return '<div class="epic-banner">' + glyph('trophy', 17) +
    '<strong>' + title(t.c) + ' · ' + (last ? L('Final step', '最后一步') : L('Epic reward', '史诗奖励')) +
    '</strong><span>' + reward + '</span>' + (done(t) ? '<small>✓ ' + stepState(t) + '</small>' : '') + '</div>';
}
function card(t) {
  const deps = need(t),
    ok = done(t);
  const text = t[zh ? 'zh' : 'en'];
  return (
    '<article id="step-' +
    t.id +
    '" data-id="' +
    t.id +
    '" class="' +
    (focus === t.id ? 'focused ' : '') +
    (ok ? 'done' : '') +
    '">' + epicBanner(t) + '<div class="row">' +
    check(t.id, ok, L('Complete ', '完成 ') + t.id) +
    badge(t.c) +
    '<h4>' +
    reference(t) +
    '</h4><span class="flex"></span>' +
    (anywhere(t) ? '' : tip('map:' + t.id, 'map', L('View map', '查看地图'))) +
    '</div>' +
    '<div class="body"><div class="mini">' +
    (mode !== 'route' ? (anywhere(t) ? L('Anywhere', '任意地点') : link(ZONES[t.z])) + ' · ' : '') +
    t.id +
    (optional(t) ? ' · ' + L('Recovery', '补救') : '') +
    (t.p.length
      ? ' · ' +
        act(
          'map:' + t.id,
          glyph('pin', 13) +
            coordinates(ZONES[t.z], t.p[0], t.area) +
            (t.p.length > 1 ? ' +' + (t.p.length - 1) : ''),
          'loc',
        )
      : '') +
    (ok || deps.length
      ? ''
      : '<span class="ready">● ' +
        (t.id === 'S21' ? L('Check ally first', '先确认 ally') : L('Ready', '可做')) +
        '</span>') +
    '</div>' +
    travelHint(t) +
    (mode === 'items'
      ? act('jump:' + t.id, L('Step details', '查看步骤'), 'text')
      : '<p>' + rich(text, t) + '</p>') +
    items(t) +
    (!ok && deps.length
      ? '<div class="needs">' +
        L('First ', '前置 ') +
        deps.map((id) => act('jump:' + id, id, 'chip', 'title="' + E(byId[id].n) + '"')).join('') +
        '</div>'
      : '') +
    (t.dep.length && !ok && t.dep.some((k) => !done(byId[k]))
      ? act('catchup:' + t.id, L('Already here?', '已做到这里？'), 'text catchup')
      : '') +
    '</div></article>'
  );
}
function list() {
  let groups = [];
  if (mode === 'route') {
    groups = route.map((g) => ({ ...g }));
    if (status === 'all' || status === 'done') {
      for (const z of Object.keys(ZONES)) {
        const batch = QUESTS.filter((t) => selected.includes(t.c) && t.z === z && done(t));
        if (batch.length) groups.push({ z, batch, i: '✓' });
      }
    }
  } else {
    for (const c of selected) groups.push({ c, batch: QUESTS.filter((t) => t.c === c) });
  }
  const q = normalize(filter);
  for (const g of groups) {
    g.batch = g.batch.filter(
      (t) =>
        (!zone || t.z === zone) &&
        (mode !== 'items' || parts(t).length) &&
        (status === 'all' ||
          (status === 'done'
            ? done(t)
            : !done(t) && relevant(t, marks) && (status !== 'ready' || !need(t).length))) &&
        (q === 'ah' || q === '可交易' || q === '拍卖行'
          ? parts(t).some(auctionable)
          : !q ||
          normalize(
            [t.id, t.c, ...CLASSES[t.c], ZONES[t.z], t.n, ...parts(t), t.zh, t.en].join(' '),
          ).includes(q)),
    );
  }
  groups = groups.filter((g) => g.batch.length);
  if (mode === 'route') {
    // The index and list share numbers after filtering, before pagination.
    visibleStops = groups;
    visibleStops.forEach((g, i) => (g.i ??= String(i + 1).padStart(2, '0')));
    $('#tour').textContent = L('Stops', '站点目录') + ' · ' + visibleStops.length;
    $('#tour').disabled = !visibleStops.length;
  }
  seen = groups.flatMap((g) => g.batch);
  let n = 0,
    html = '';
  for (const g of groups) {
    if (n >= limit) break;
    const batch = g.batch.slice(0, limit - n);
    html +=
      '<div class="stop">' +
      (g.c
        ? badge(g.c) + '<h3>' + title(g.c) + '</h3>' + act('class:' + g.c, CLASSES[g.c][2], 'text')
        : '<span class="num">' + g.i + '</span><h3>' +
          (g.batch.every(anywhere) ? L('Anywhere', '任意地点') : link(ZONES[g.z])) + '</h3>') +
      '<small>' +
      g.batch.length +
      '</small></div>' +
      batch.map(card).join('');
    n += batch.length;
  }
  $('#list').innerHTML =
    html +
    (n < seen.length
      ? act('more', L('Show more', '查看更多') + ' · ' + (seen.length - n), 'more wide')
      : n === 0
        ? '<div class="empty">' +
          L('No steps match.', '没有符合条件的步骤。') +
          ' ' +
          act('clear', L('Show all', '显示全部'), 'text') +
          '</div>'
        : '');
  if (!focus || !$('#step-' + focus)) focus = seen[0]?.id || '';
  $('#step-' + (focus || 'none'))?.classList.add('focused');
  panel();
}
function render() {
  frame();
  list();
}
function move(id) {
  const idx = seen.findIndex((t) => t.id === id);
  if (idx < 0 || mode === 'items') {
    status = 'all';
    filter = zone = '';
    mode = 'class';
    if (!selected.includes(byId[id].c)) {
      checkpoint();
      selected.push(byId[id].c);
      replan();
      save();
    }
    limit = QUESTS.length;
    focus = id;
    render();
  } else if (idx >= limit) {
    limit = idx + 20;
    list();
  }
  selectStep(id);
  $('#step-' + id)?.scrollIntoView({ block: 'center' });
}
function selectStep(id) {
  document.querySelectorAll('.focused').forEach((e) => e.classList.remove('focused'));
  focus = id;
  $('#step-' + id)?.classList.add('focused');
  panel();
}
