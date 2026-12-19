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
for (const t of QUESTS) {
  assert(CLASSES[t.c] && ZONES[t.z] && MAPS[t.z][1] && t.en && t.zh, t.id);
  assert(!/[\u4e00-\u9fff]/.test(t.en), t.id);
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
assert(data.notes.has('book'));
assert.equal([...data.achievements].join(), 'MAG');
assert.throws(() => readBackup('{"format":"epic-atlas/1","selected":["MAG"],"marks":["BAD"]}'));
console.log('OK');
