// Run from the project root with Node 20+. 在项目根目录用 Node 20+ 运行。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['quests', 'distances', 'travel', 'planner', 'maps'])
  vm.runInContext(fs.readFileSync(file + '.js', 'utf8'), context);
const {
  QUESTS,
  CLASSES,
  ZONES,
  MAPS,
  codes,
  byId,
  plan,
  complete,
  required,
  relevant,
  parseGameFiles,
  realSlot,
  readBackup,
} = vm.runInContext(
  '({QUESTS,CLASSES,ZONES,MAPS,codes,byId,plan,complete,required,relevant,parseGameFiles,realSlot,readBackup})',
  context,
);
assert.equal(codes.length, 16);
assert.equal(QUESTS.length, Object.keys(byId).length);
// Bank landmarks are useful. Advice about a player's stored items or loot settings is not.
function checkGuideCopy(text, source) {
  assert.doesNotMatch(text, /自动(?:出售|卖出?)|拾取过滤|auto[- ]?sell|loot filters?/i, source);
  assert.doesNotMatch(text, /查包|[查核]背包|银行(?:里)?(?:查|是否|还有)|装备钥匙环/, source);
  assert.doesNotMatch(
    text,
    /gear storage|tradeskill depot|check (?:your |the )?(?:bank|bags|inventory)\b/i,
    source,
  );
}
for (const t of QUESTS) {
  assert(CLASSES[t.c] && ZONES[t.z] && MAPS[t.z][1] && t.en && t.zh, t.id);
  checkGuideCopy(t.zh + '\n' + t.en, t.id);
  assert(!/[\u4e00-\u9fff]/.test(t.en), t.id);
  const commands = (text) => Array.from(text.matchAll(/\{([^{}]+)\}/g), (m) => m[1]);
  assert.deepEqual(commands(t.en), commands(t.zh), 'Bilingual commands ' + t.id);
  assert(
    t.dep.every((id) => byId[id]?.c === t.c),
    t.id,
  );
  for (const p of t.p) assert([2, 3].includes(p.length) && p.every(Number.isFinite), t.id);
}
function verify(selected, marks, start = '') {
  const route = plan(selected, marks, start),
    seen = new Set(marks);
  const tasks = route.flatMap((g) => g.batch);
  assert.equal(
    tasks.length,
    QUESTS.filter((t) => selected.includes(t.c) && !complete(t, marks) && relevant(t, marks)).length,
  );
  for (const t of tasks) {
    assert(!complete(t, seen), 'duplicate ' + t.id);
    const unmet = required(t, selected, seen);
    assert.equal(unmet.length, 0, t.id + ' needs ' + unmet.join(','));
    seen.add(t.id);
  }
  return route;
}
const all = verify(codes, new Set());
console.log(
  QUESTS.length,
  'steps / 步骤',
  Object.keys(ZONES).length,
  'zones / 区域',
  all.length,
  'stops / 站',
);
assert.equal(verify(codes, new Set(), 'butcher')[0].z, 'butcher');
for (const c of codes) verify([c], new Set());
// The live trigger and optional dialogue must remain copyable, in order.
for (const [id, phrases] of Object.entries({
  RNG1: ['What action should I take?'],
  DRU1: ['I will take action'],
  BER2: ['defeat'],
  BER7: ['I am ready.', 'Never control the rage?', 'Face one?', 'Enraged essence?'],
  NEC11: ['I have a symbol of testing'],
  M3: ['I am prepared'],
  W3: ['/target Hand of the Maestro', 'danger'],
})) {
  let pos = -1;
  for (const phrase of phrases) {
    pos = byId[id].en.indexOf('{' + phrase + '}', pos + 1);
    assert(pos >= 0, id + ' missing ' + phrase);
  }
}
// Trade supplies are optional and must never count as the sword blade.
const trade = new Set(['W1.1', 'W1.2', 'W1.3', 'W1.4']);
assert.equal(byId.W1.materials.filter((s) => s === 'Rebreather').length, 2);
assert(!complete(byId.W1, trade));
assert(complete(byId.W1, new Set(['W1.0'])));
// Protect hand-ins even when starting in the kill zone or resuming partway.
for (const [first, last] of [
  ['PAL16', 'Q4'],
  ['S19', 'MAG13'],
  ['M3', 'NEC21'],
  ['W10', 'NEC21'],
  ['E5', 'R7'],
  ['R11', 'MAG1'],
  ['SHD7', 'WIZ13'],
  ['SHD13', 'WIZ13'],
  ['SHD14', 'WIZ13'],
  ['WIZ13', 'SHD16'],
  ['WIZ13', 'S2'],
  ['SHD17', 'S2'],
]) {
  const a = byId[first], b = byId[last];
  const pair = [a.c, b.c];
  const partial = new Set(b.dep);
  assert(required(b, pair, partial).includes(first));
  assert(!required(b, [b.c], partial).includes(first));
  assert(!required(b, pair, new Set([...partial, a.c])).includes(first));
  const order = verify(pair, partial, b.z).flatMap((g) => g.batch.map((t) => t.id));
  assert(order.indexOf(first) >= 0 && order.indexOf(first) < order.indexOf(last));
}
const shaman = verify(['SHM'], new Set());
assert(shaman.some((g) => ['S19', 'S21'].every((id) => g.batch.includes(byId[id]))));
assert.equal(required(byId.S21, ['SHM'], new Set(['S19', 'S9'])).length, 0);
assert(required(byId.S22, ['SHM'], new Set(['S21'])).includes('S20'));
assert(required(byId.S22, ['SHM'], new Set(['S20'])).includes('S21'));
// Only the faction hand-ins count as starting Shaman, not a standalone drop.
const trio = ['WIZ', 'SHD', 'SHM'];
function ordered(selected, marks, expected) {
  const steps = verify(selected, new Set(marks)).flatMap((g) => g.batch.map((t) => t.id));
  assert.deepEqual([...steps].filter((id) => expected.includes(id)), expected);
}
for (const progress of [[], ['S9.0', 'S15', 'S16']]) {
  ordered(trio, progress, ['WIZ13', 'SHD16', 'SHD17', 'S2', 'S22']);
}
for (const progress of [['S2'], ['S20'], ['S21.0']]) {
  ordered(trio, progress, ['S22', 'WIZ13', 'SHD16', 'SHD17']);
}
// A token import skips SHD16, but the final trade can still reset faction.
ordered(trio, ['SHD16.0'], ['WIZ13', 'SHD17', 'S2', 'S22']);
for (const token of ['SHD16', 'SHD16.0']) {
  ordered(trio, [token, 'S2'], ['S22', 'WIZ13', 'SHD17']);
  ordered(['SHD', 'SHM'], [token, 'S21.0'], ['S22', 'SHD17']);
  assert(!required(byId.SHD17, ['SHD'], new Set([token])).length);
}
// Imported intermediate outputs do not prove the other items are ready.
for (const [id, marked, requiredIds] of [
  ['C13', 'C12', ['C10']],
  ['C14', 'C13.0', ['C6', 'C9']],
  ['M14', 'M13', ['M9']],
]) {
  assert.deepEqual(Array.from(required(byId[id], [byId[id].c], new Set([marked]))), requiredIds);
}
const pair = ['DRU', 'RNG'];
for (const [pickup, use] of [[16, 23], [25, 26]]) {
  const druid = 'DRU' + pickup, ranger = 'RNG' + pickup;
  ordered(pair, [], [druid, 'DRU' + use, ranger, 'RNG' + use]);
  ordered(pair, [ranger + '.0'], ['RNG' + use, druid, 'DRU' + use]);
  assert(!required(byId[druid], pair, new Set([ranger, 'DRU' + use])).includes('RNG' + use));
}
verify(codes, new Set(['RNG25']));
verify(codes, new Set(['D4', 'Q5', 'WIZ']));
assert.equal(realSlot(byId.R12, 0), 'R12.0');
assert.equal(realSlot(byId.R12, 1), 'D4');
assert.equal(realSlot(byId.R12, 2), 'Q5');
for (const [recovery, drop, name] of [
  ['D4', 'R9', 'Jagged Diamond Dagger'], ['Q5', 'R11', 'Cazic Quill'],
]) {
  assert.equal(byId[recovery].items[0], name);
  assert.equal(realSlot(byId[recovery], 0), recovery);
  assert.equal(realSlot(byId[drop], 1), recovery);
  const have = new Set([recovery]);
  assert(complete(byId[recovery], have));
  assert(!complete(byId[drop], have) && !complete(byId.R12, have));
}
for (const id of ['M12', 'M13', 'BST9', 'BST10', 'BST11', 'BST12', 'BST13', 'WIZ3', 'WIZ5']) {
  assert(complete(byId[id], new Set([id + '.0'])), id);
}
for (const id of ['S13', 'S14', 'W10']) {
  const t = byId[id];
  assert(!complete(t, new Set(t.materials.map((_, i) => realSlot(t, i)))), id);
}
let seed = 41;
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
for (let i = 0; i < 120; i++) {
  const selection = codes.filter(() => random() < 0.65);
  verify(selection, new Set(QUESTS.filter(() => random() < 0.3).map((t) => t.id)));
}
const data = parseGameFiles([
  'Location\tName\tID\tCount\tSlots\nBank\tBottle of Milk\t1\t2\t1\nEquipment\tGnarled Staff +4\t2\nAugmentation\tRobe of the Kedge (Exaltation)\t3\nGeneral\tCelestial Fists\t4',
  'I\tWarrior Epic 1.0\nC\tMagician Epic 1.0',
]);
assert.equal(data.stock.get('bottle of milk'), 2);
assert.equal(data.stock.get('gnarled staff'), 1);
assert.equal(data.stock.size, 2);
const aliases = parseGameFiles([
  'Location\tName\tID\tCount\nBank\tA Shovel\t1\t1\nBank\tA Broom\t2\t1\nBank\tSkyiron Shard\t3\t1\nBank\tRebreather\t4\t2',
]);
for (const name of ['shovel', 'broom', 'shard of skyiron']) assert.equal(aliases.stock.get(name), 1);
assert.equal(aliases.stock.get('rebreather'), 2);
const inventory = '\uFEFFLocation\tName\tID\tCount\r\n';
const achievement = 'C\tMagician Epic 1.0';
assert(data.recognized);
assert(parseGameFiles([achievement, inventory]).recognized);
for (const files of [[], [achievement, achievement], [inventory, inventory],
  [inventory, 'unknown'], [achievement, '{"format":"epic-atlas/1"}']]) {
  assert.equal(parseGameFiles(files).recognized, false);
}
const quantities = parseGameFiles([inventory + [
  'Bank\tGnarled Staff +4  \t1\t2', 'Bank\tGnarled Staff\t2\t0',
  'Bank\tGnarled Staff\t3\t-1', 'Bank\tGnarled Staff\t4\t2x',
  'Bank\tGnarled Staff\t-1\t3', 'Bank\tGnarled Staff\t6\t1.5',
].join('\r\n')]);
assert.equal(quantities.stock.get('gnarled staff'), 2);
assert(data.notes.has('book'));
assert.equal([...data.achievements].join(), 'MAG');
assert.throws(() => readBackup('{"format":"epic-atlas/1","selected":["MAG"],"marks":["BAD"]}'));

// Exercise the real handlers, including partial items, undo and a saved start.
const handlers = {};
const element = { classList: { add() {} }, dataset: {}, scrollIntoView() {}, close() {} };
const list = {}, tour = {}, mast = {};
const five = ['CLR', 'ENC', 'MNK', 'ROG', 'WAR'];
let saved = JSON.stringify({
  format: 'epic-atlas/1', selected: five, marks: ['W2', 'E1.0'], start: 'freporte',
});
Object.assign(context, {
  navigator: { language: 'zh-CN' },
  localStorage: {
    getItem: () => saved,
    setItem: (_, value) => (saved = value),
  },
  document: {
    documentElement: element,
    querySelector: (s) => ({ '#list': list, '#tour': tour, '#mast': mast }[s] || element),
    querySelectorAll: () => [],
    addEventListener: (type, fn) => (handlers[type] = fn),
  },
  modal: { close() {} },
  panel() {},
  setTimeout() {},
  clearTimeout() {},
});
for (const file of ['app', 'events']) vm.runInContext(fs.readFileSync(file + '.js', 'utf8'), context);
// In a combined route the preceding card may be for a different class.
// Check the actual instruction links independently of the heading and loot row.
const { rich, normalize, parts } = vm.runInContext('({ rich, normalize, parts })', context);
const { want, epicBanner, items } = vm.runInContext('({ want, epicBanner, items })', context);
for (const [item, id] of [['Jagged Diamond Dagger', 'D4'], ['Cazic Quill', 'Q5']]) {
  const matches = want.get(normalize(item));
  assert.equal(matches.length, 1);
  assert.equal(realSlot(...matches[0]), id);
  assert.match(items(byId[id]), new RegExp('data-act="mark:' + id + '"'));
}
for (const id of ['M13', 'WIZ3', 'WIZ5', 'BST10']) {
  const t = byId[id];
  assert(!want.get(normalize(t.items[0]))?.some(([step]) => step === t), id);
}
for (const c of codes) {
  const steps = QUESTS.filter(t => t.c === c);
  assert.equal(steps.filter(t => epicBanner(t).includes('最后一步')).length, 1, c);
  for (const name of CLASSES[c][2].split(' & ')) {
    assert(steps.some(t => t.items.includes(name) && epicBanner(t)), name);
  }
}
assert(!epicBanner(byId.D4) && !epicBanner(byId.Q5));
for (const last of ['RNG33', 'RNG35']) {
  const first = last === 'RNG33' ? 'RNG35' : 'RNG33';
  vm.runInContext(`{
    const savedRoute = route;
    route = [{ batch: [byId.${first}, byId.${last}] }];
    if (lastRangerReward().id !== '${last}') throw Error('Ranger reward order');
    route = savedRoute;
  }`, context);
}
assert(!rich('D9 {M4} TEST123').includes('preview:'));
assert.match(rich('M4'), /preview:M4/);
assert.match(rich('WIZ2–5'), /preview:WIZ2.*preview:WIZ3.*preview:WIZ4.*preview:WIZ5/);
assert.match(rich('D1–D4'), /preview:D1.*preview:D2.*preview:D3.*preview:D4/);
for (const t of QUESTS) {
  for (const lang of ['zh', 'en']) {
    const label = t.id + ' ' + lang;
    assert.doesNotMatch(t[lang], /下列物品|冰心|红绿鳞|冰图腾|保留 a brigand|the listed (?:item|drop)/i, label);
    const html = rich(t[lang], t);
    for (const [id] of t[lang].replace(/\{[^}]+\}/g, '').matchAll(/\b[A-Z]+\d+\b/g)) {
      assert(byId[id] && html.includes('data-act="preview:' + id + '"'), label + ' reference ' + id);
    }
    const links = new Map(Array.from(html.matchAll(/href="([^"]+)">([^<]+)<\/a>/g),
      ([, href, name]) => [normalize(name.replaceAll('&#39;', "'")), href]));
    for (const name of [...parts(t), ...t.n.split(/ → | ⇄ | \/ /)]) {
      assert(links.get(normalize(name))?.startsWith('https://eqlwiki.com/'), label + ' missing ' + name);
    }
    if (['D4', 'Q5'].includes(t.id)) {
      assert.match(t[lang], /不要击杀 a brigand|Do not kill a brigand/);
      assert.match(t[lang], /自行消失|despawn/);
      assert.equal(links.get('a brigand'), 'https://eqlwiki.com/A_brigand');
    }
    if (t.id === 'W16') {
      for (const name of ["Redblade's Legacy", 'Heart of Frost', 'Totem of the Freezing War',
        'Red Dragon Scales', 'Green Dragon Scales', 'Hand of the Maestro']) {
        assert.equal(links.get(normalize(name)), 'https://eqlwiki.com/' + name.replaceAll(' ', '_').replace("'", '%27'));
      }
    }
    if (t.id === 'W3') {
      assert.equal(links.get('hand of the maestro (mob)'), 'https://eqlwiki.com/Hand_of_the_Maestro_(Mob)');
      assert.equal(links.get('hand of the maestro'), 'https://eqlwiki.com/Hand_of_the_Maestro');
    }
  }
}
assert.equal(vm.runInContext('title("WAR")', context), CLASSES.WAR[1]);
const remaining = () => Array.from(vm.runInContext('seen', context), (t) => t.id);
vm.runInContext(`{
  const before = { mode, filter, status };
  mode = 'items';
  status = 'all';
  for (const term of ['AH', '拍卖行', '可交易']) {
    filter = term;
    list();
    if (!seen.length || seen.some(t => !parts(t).some(auctionable)))
      throw Error('Incorrect AH results for ' + term);
  }
  ({mode, filter, status} = before);
  list();
}`, context);
assert.equal(vm.runInContext('items(byId.MAG19).match(/class="auction"/g).length', context), 2);
assert(vm.runInContext('[...AH_ITEMS].every(k => WIKI[k] && want.has(k))', context));
for (const name of ['Tiny Gem', 'Snow Blossoms', '1st Piece of Staff', '3rd Piece of Staff'])
  assert.equal(vm.runInContext(`auctionable("${name}")`, context), false);
function click(act) {
  const target = { dataset: { act }, closest: (selector) => selector === '[data-act]' ? target : null };
  handlers.click({ target });
}
const change = (id, value) => handlers.change({ target: { id, value } });
function checkFreshPlan() {
  const { selected, marks } = readBackup(saved);
  const fresh = verify(selected, marks, JSON.parse(saved).start);
  const batches = (route) => Array.from(route, (g) => [g.z, ...g.batch.map((t) => t.id)]);
  assert.deepEqual(batches(vm.runInContext('route', context)), batches(fresh));
  assert.deepEqual(remaining(), batches(fresh).flatMap(([, ...ids]) => ids));
}
const before = remaining();
assert.deepEqual(before.slice(0, 2), ['E1', 'R2']);
click('more');
click('mark:R2.0');
assert.deepEqual(remaining(), before);
assert.equal(vm.runInContext('limit', context), 70);
click('mark:R2.1');
checkFreshPlan();
assert(!remaining().includes('R2'));
assert.equal(vm.runInContext('limit', context), 70);
click('undo');
assert.deepEqual(remaining(), before);
click('mark:R2');
checkFreshPlan();
assert(!remaining().includes('R2'));
click('mark:D4');
assert(!remaining().includes('D1') && remaining().includes('Q1'));
click('mark:Q5');
assert(!remaining().includes('Q1'));
click('mark:D4');
assert(remaining().includes('D1'));
click('mark:R12.0');
assert(!remaining().includes('D1'));
element.open = true;
vm.runInContext(fs.readFileSync('dialogs.js', 'utf8'), context);
// Finishing the first steps must preserve the suffix even when an explicit
// replan from the default start would choose a different order.
const progress = 'E11 M3 W10 W11 M4 E15 C8 W12 E22 W2 E1 R2 R3 E3 W3 M2 R4 E4 E2 E6 M10 W15 C5'.split(' ');
context.resume = { selected: five, marks: new Set(progress) };
vm.runInContext('restore = resume', context);
click('restore');
change('start', '');
assert.equal(JSON.parse(saved).start, '');
const numbers = (html) => Array.from(html.matchAll(/class="num">([^<]+)/g), (m) => m[1]);
function checkNumbers() {
  click('tour');
  const directory = numbers(element.innerHTML);
  assert(tour.textContent.endsWith(' · ' + directory.length));
  assert.deepEqual(directory, directory.map((_, i) => String(i + 1).padStart(2, '0')));
  const shown = numbers(list.innerHTML);
  assert(shown.length);
  assert.deepEqual(shown, directory.slice(0, shown.length));
}
for (const id of ['E5', 'R5.0']) {
  const before = remaining();
  click('mark:' + id);
  if (before[0] === id.split('.')[0]) assert.deepEqual(remaining(), before.slice(1));
  else checkFreshPlan();
  checkNumbers();
}
click('plan');
checkFreshPlan();
assert.equal(remaining().length, 77);
// These drops can be collected independently. Only the later trades require them.
for (const id of ['W4', 'W7', 'E8']) {
  assert(remaining().includes(id));
  assert.equal(required(byId[id], five, new Set()).length, 0);
}
assert(required(byId.W16, five, new Set(['W8'])).includes('W4'));
assert(required(byId.W19, five, new Set(['W9', 'W14'])).includes('W7'));
const route = vm.runInContext('route', context);
assert.equal(route.length, 48);
assert(route.some((g) => g.batch.includes(byId.W7) && g.batch.includes(byId.E8)));
const { journey, routeTrips, remainingRoute, PORTS, GATES } = vm.runInContext(
  '({journey,routeTrips,remainingRoute,PORTS,GATES})', context,
);
const tokenMarks = new Set(['SHD16.0', 'S2']);
const resumedIds = verify(trio, tokenMarks, 'citymist').flatMap(g => g.batch.map(t => t.id));
assert(remainingRoute(resumedIds, trio, tokenMarks));
assert.equal(remainingRoute(['SHD17', ...resumedIds.filter(id => id !== 'SHD17')], trio, tokenMarks), null);
assert.equal(PORTS.filter((p) => p.kind === 'DRU').length, 14);
assert.equal(PORTS.filter((p) => p.kind === 'WIZ').length, 12);
// Cross-zone directions belong to the calculated trip. Scan both languages
// for embedded zone lines, including the Unicode minus used in the guides.
const gateCoords = new Set(Object.values(GATES).flat().map(([, y, x]) => y + ',' + x));
for (const { id, zh, en } of QUESTS) {
  for (const text of [zh, en]) {
    for (const [, y, x] of text.replaceAll('−', '-').matchAll(/(-?\d+)\s*,\s*(-?\d+)/g))
      assert(!gateCoords.has(y + ',' + x), id + ' hard-coded zone line ' + y + ',' + x);
  }
}
for (const id of ['E9', 'E10', 'MAG3', 'Q3', 'D2']) {
  const gate = journey(null, byId[id]).gates.at(-1);
  const live = id === 'D2';
  assert.deepEqual([...gate.exit], live ? [1111, 621, -90] : [1539, -78, -99]);
  assert.deepEqual([...gate.entry], live ? [1110, 635, -90] : [1510, -33, -100]);
  assert(MAPS.gukbottom[0].some((p) => gate.entry.every((v, i) => v === p[i])));
}
for (const p of PORTS) {
  assert(GATES[p.zone] && p.point.length === 3 && p.point.every(Number.isFinite));
}
for (const t of QUESTS) {
  const trip = journey(null, t);
  assert(trip.port && Number.isFinite(trip.run) && trip.run >= 0, t.id);
  assert.equal(trip.gates.at(-1)?.to ?? trip.port.zone, ZONES[t.z]);
}
// A port out of a one-way plane incurs exactly one load.
// Two pins on the same map can be closer to different rings.
const sky = journey(byId.W7, byId.C11);
assert.equal(sky.port.kind, 'WIZ');
assert.equal(sky.gates.length, 0);
assert.equal(sky.cost, sky.run + 39 * 75);
assert(sky.run >= 130 && sky.run < 180);
assert.equal(sky.legs[0].method, 'path');
assert.equal(journey(null, byId.W15).port.kind, 'DRU');
assert.equal(journey(byId.W15, byId.C11).port.kind, 'WIZ');
assert.equal(journey(byId.W15, byId.PAL13).port, undefined);
assert.equal(journey(byId.W15, byId.PAL13).run, 0);
assert.equal(journey(byId.S5, byId.S6).run, 0);
// Emerald Jungle WIZ -> gate -> City of Mist entrance -> Neh'Ashiir.
const mist = journey(null, byId.S19);
assert.equal(mist.port.kind, 'WIZ');
assert.equal(mist.gates.length, 1);
assert.deepEqual([...mist.gates[0].entry], [0, -852, -1]);
assert.equal(mist.legs.at(-1).method, 'direct');
assert.equal(mist.legs.at(-1).run, Math.round(Math.hypot(144, 1049)));
assert(mist.legs[0].run >= Math.round(Math.hypot(1560, 5417)));
const fear = journey(null, byId.W7);
assert.equal(fear.port.zone, 'The Feerrott');
assert.deepEqual(Array.from(fear.gates, (g) => g.to), ['Plane of Fear']);
assert(!journey(byId.W7, byId.W6).gates.some((g) => g.from === 'Plane of Fear'));
assert.equal(journey(null, byId.DRU10).partial, true);
assert.deepEqual([...journey(null, byId.W1).gates.at(-1).entry], [459, -9000, 14]);
assert.equal(journey(byId.PAL16, byId.Q4).port, undefined);
assert.equal(journey(byId.W1, byId.Q4).loads, 2);
// Compare travel costs, with the extra loads accounted for in both plans.
const legs = [...routeTrips(route, null).values()];
assert(legs.reduce((n, l) => n + l.cost, 0) <= 687753);
assert(legs.reduce((n, l) => n + l.cost, 0) < legs.reduce((n, l) =>
  n + journey(null, l.target).cost + (l.from ? 39 * 75 : 0), 0));
change('status', 'ready');
checkNumbers();
change('zone', 'permafrost');
checkNumbers();
assert.deepEqual(remaining(), ['W4']);
click('stop:W4');
assert.deepEqual(remaining(), ['W4']);
change('zone', '');
change('status', 'done');
assert(!list.innerHTML.includes('0✓'));
assert.equal(remaining().length, 25);
change('status', 'open');
change('start', 'permafrost');
assert.equal(JSON.parse(saved).start, 'permafrost');
assert.equal(remaining()[0], 'W4');
const pinned = remaining();
click('mark:W4');
assert.deepEqual(remaining(), pinned.slice(1));
assert.equal(JSON.parse(saved).itinerary.anchor, 'W4');
checkNumbers();
click('undo');
assert.equal(remaining()[0], 'W4');
checkFreshPlan();
for (const zh of [true, false]) {
  vm.runInContext(`zh = ${zh}; guide();`, context);
  checkGuideCopy(element.innerHTML, zh ? '使用指南' : 'Field guide');
}
// Reproduce the old NEC1 -> NEC13 jump. A saved route must survive reload,
// view changes, auto-completion via the final item, and undo.
function resetTo(selected, marks = []) {
  context.resume = { selected, marks: new Set(marks) };
  vm.runInContext('restore = resume', context);
  click('restore');
  change('start', '');
}
// The same card can start from a port or the actual preceding zone. In
// class view there is no previous stop, so show the independent approach.
resetTo(['CLR'], QUESTS.filter((t) => t.c === 'CLR' && t.id !== 'C4').map((t) => t.id));
for (const zh of [true, false]) {
  vm.runInContext(`zh = ${zh}; render()`, context);
  assert.match(list.innerHTML, /(?:DRU port|德鲁伊传送) · Lavastorm Mountains → Temple of Solusek Ro/);
  assert.match(list.innerHTML, /1339, 328, 145/);
  assert.doesNotMatch(list.innerHTML, /Nektulos/);
  assert.match(list.innerHTML, /09:00–21:00/);
  change('start', 'soltemple');
  assert(!list.innerHTML.includes('Lavastorm'));
  click('mode:class');
  assert.match(list.innerHTML, /Lavastorm Mountains → Temple of Solusek Ro/);
  click('mode:route');
  assert(!list.innerHTML.includes('Lavastorm'));
  change('start', '');
}
resetTo(['ENC'], QUESTS.filter((t) => t.c === 'ENC' && t.id !== 'E16').map((t) => t.id));
assert.match(list.innerHTML, /WIZ port · Greater Faydark → North Felwithe → South Felwithe/);
assert.match(list.innerHTML, /344, -721, -15/);
assert(!byId.E16.en.includes('Greater Faydark') && !byId.E16.zh.includes('Greater Faydark'));
resetTo(['SHD'], QUESTS.filter((t) => t.c === 'SHD' && t.id !== 'SHD15').map((t) => t.id));
assert.match(list.innerHTML, /Anywhere/);
assert.doesNotMatch(list.innerHTML, /The Hole|class="trip"|map:SHD15/);
resetTo(['NEC'], ['NEC4']);
const nec = remaining();
assert.equal(nec[0], 'NEC1');
assert.equal(nec[1], 'NEC13');
click('mark:NEC1');
assert.deepEqual(remaining(), nec.slice(1));
assert.equal(JSON.parse(saved).itinerary.anchor, 'NEC1');
assert(list.innerHTML.includes('East Freeport → Plane of Sky'));
const reloaded = vm.createContext({
  document: { ...context.document, addEventListener() {} }, navigator: context.navigator, localStorage: context.localStorage,
  panel() {}, modal: context.modal, setTimeout() {}, clearTimeout() {},
});
for (const file of ['quests', 'distances', 'travel', 'planner', 'app', 'events'])
  vm.runInContext(fs.readFileSync(file + '.js', 'utf8'), reloaded);
assert.deepEqual(Array.from(vm.runInContext('seen', reloaded), (t) => t.id), nec.slice(1));
assert.equal(vm.runInContext('anchor.id', reloaded), 'NEC1');
click('mode:class');
click('mode:route');
assert.deepEqual(remaining(), nec.slice(1));
click('mark:NEC13.0');
assert.deepEqual(remaining(), nec.slice(2));
click('undo');
assert.deepEqual(remaining(), nec.slice(1));
click('plan');
checkFreshPlan();
assert.equal(JSON.parse(saved).itinerary.anchor, undefined);
assert.equal(remainingRoute(nec.slice(1), ['NEC'], new Set()), null);
assert.equal(remainingRoute(nec.toReversed(), ['NEC'], new Set()), null);
assert.equal(remainingRoute(nec.map(() => 'NEC1'), ['NEC'], new Set()), null);
// Follow the full combined run through dynamic faction, Lore and recovery
// transitions. Every click should remove exactly one leading step.
resetTo([...codes]);
const sequence = remaining();
assert.match(mast.innerHTML, /<small>0%<\/small>/);
for (const [i, id] of sequence.entries()) {
  click('mark:' + id);
  if (i === 0) assert.match(mast.innerHTML, /<small>0\.3%<\/small>/);
  if (mast.innerHTML.includes('369 / 370')) assert.match(mast.innerHTML, /<small>99\.7%<\/small>/);
  assert.deepEqual(remaining(), sequence.slice(i + 1), 'order changed after ' + id);
}
assert.equal(remaining().length, 0);
assert.match(mast.innerHTML, /<small>100%<\/small>/);
require('./navigation.cjs');
require('node:child_process').execFileSync(process.execPath, ['tests/field.mjs'], { stdio: 'inherit' });

async function checkTrackerDownload() {
  const releases = 'https://github.com/Morrowind-Free/EQL_Tracker/releases/';
  const fallback = releases + 'latest';
  assert(fs.readFileSync('index.html', 'utf8').includes(`class="portable" href="${fallback}"`));
  const downloads = [], portable = {
    cloneNode: () => ({ href: fallback, click() { downloads.push(this.href); } }),
  };
  const page = {
    $: (selector) => selector === '.portable' ? portable : null,
    document: { addEventListener() {} }, replan() {}, render() {}, savedRoute: null, AbortSignal,
  };
  vm.runInNewContext(fs.readFileSync('events.js', 'utf8'), page);
  const clickDownload = () => portable.onclick({ preventDefault() {} });
  for (const version of ['v2.0', 'v2.1']) {
    const name = `EQL_Tracker-${version}-win-x64.zip`;
    const url = releases + `download/${version}/${name}`;
    const zip = { name, browser_download_url: url, state: 'uploaded', size: 1024 };
    const assets = [
      { ...zip, name: name + '.sha256', browser_download_url: url + '.sha256' },
      { ...zip, browser_download_url: 'https://example.org/' + name },
      zip,
    ];
    page.fetch = async () => ({ ok: true, json: async () => ({ assets }) });
    await Promise.all([clickDownload(), clickDownload()]);
    assert.deepEqual(downloads.splice(0), [url]);
  }
  page.fetch = async () => ({ ok: true, json: async () => ({ assets: [] }) });
  await clickDownload();
  page.fetch = async () => ({ ok: false, status: 403 });
  await clickDownload();
  page.fetch = async () => { throw new Error('offline'); };
  await clickDownload();
  assert.deepEqual(downloads, [fallback, fallback, fallback]);
}
checkTrackerDownload().then(() => console.log('OK'));
