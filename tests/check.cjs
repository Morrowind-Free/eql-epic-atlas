// Run from the project root with Node 20+. 在项目根目录用 Node 20+ 运行。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['quests', 'planner', 'maps'])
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
assert(data.notes.has('book'));
assert.equal([...data.achievements].join(), 'MAG');
assert.throws(() => readBackup('{"format":"epic-atlas/1","selected":["MAG"],"marks":["BAD"]}'));

// Exercise the actual click handler and Remaining list with a five-class East Freeport stop.
const handlers = {};
const element = { classList: { add() {} }, dataset: {} };
Object.assign(context, {
  navigator: { language: 'zh-CN' },
  localStorage: {
    getItem: () => JSON.stringify({
      format: 'epic-atlas/1',
      selected: ['CLR', 'ENC', 'MNK', 'ROG', 'WAR'],
      marks: ['W2', 'E1.0'],
    }),
    setItem() {},
  },
  document: {
    documentElement: element,
    querySelector: () => element,
    addEventListener: (type, fn) => (handlers[type] = fn),
  },
  modal: { close() {} },
  panel() {},
  setTimeout() {},
  clearTimeout() {},
});
for (const file of ['app', 'events']) vm.runInContext(fs.readFileSync(file + '.js', 'utf8'), context);
const remaining = () => Array.from(vm.runInContext('seen', context), (t) => t.id);
function click(act) {
  const target = { dataset: { act }, closest: (selector) => selector === '[data-act]' ? target : null };
  handlers.click({ target });
}
const before = remaining();
assert.deepEqual(before.slice(0, 2), ['E1', 'R2']);
click('more');
click('mark:R2.0');
assert.deepEqual(remaining(), before);
assert.equal(vm.runInContext('limit', context), 70);
click('mark:R2.1');
assert.deepEqual(remaining(), before.filter((id) => id !== 'R2'));
assert.equal(vm.runInContext('limit', context), 70);
click('undo');
assert.deepEqual(remaining(), before);
click('mark:R2');
assert.deepEqual(remaining(), before.filter((id) => id !== 'R2'));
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
for (const zh of [true, false]) {
  vm.runInContext(`zh = ${zh}; guide();`, context);
  checkGuideCopy(element.innerHTML, zh ? '使用指南' : 'Field guide');
}
console.log('OK');
