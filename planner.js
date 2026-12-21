'use strict';
const byId = Object.fromEntries(QUESTS.map((t) => [t.id, t]));
const codes = Object.keys(CLASSES).sort();
const optional = (t) => /^[DQ]\d/.test(t.id);
const main = (c) => QUESTS.filter((t) => t.c === c && !optional(t));
const slot = (t, i) => t.id + '.' + i;
const parts = (t) => [...t.items, ...(t.materials || [])];
const realSlot = (t, i) => (t.id === 'R12' && i > 0 ? ['D4', 'Q5'][i - 1] : slot(t, i));
const flags = new Set([
  ...codes,
  ...QUESTS.flatMap((t) => [t.id, ...parts(t).map((_, i) => realSlot(t, i))]),
]);
const normalize = (s) =>
  s
    .replace(/[’`]/g, "'")
    .replace(/\s+\+\d+$/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
const want = new Map();
for (const t of QUESTS)
  parts(t).forEach((s, i) => {
    const key = normalize(s);
    if (!want.has(key)) want.set(key, []);
    want.get(key).push([t, i]);
  });
function complete(t, marks) {
  return (
    marks.has(t.c) ||
    marks.has(t.id) ||
    (t.items.length > 0 && t.items.every((_, i) => marks.has(slot(t, i))))
  );
}
// Both classes use the pattern at the wheel and the green stone at Foloal.
const loreTrades = { DRU16: 23, RNG16: 23, DRU25: 26, RNG25: 26 };
const spiritTrades = ['S2', 'S5', 'S7', 'S10', 'S11', 'S13', 'S17', 'S18', 'S19', 'S20', 'S21'];
function required(t, selected, marks) {
  const ids = t.dep.slice();
  if (t.id === 'R12') ids.push('D4', 'Q5');
  // A kill can remove the other class's quest giver, even across separate visits.
  if (t.id === 'Q4' && selected.includes('PAL')) ids.push('PAL16');
  if (t.id === 'MAG13' && selected.includes('SHM')) ids.push('S19');
  // The princess leaves after the necromancer trade. Secure the other
  // classes' first-island keys before triggering it.
  if (t.id === 'NEC21') {
    if (selected.includes('MNK')) ids.push('M3');
    if (selected.includes('WAR')) ids.push('W10');
  }
  // Do the friendly hand-ins before a different epic lowers the same faction.
  if (t.id === 'R7' && selected.includes('ENC')) ids.push('E5');
  if (t.id === 'MAG1' && selected.includes('ROG')) ids.push('R11');
  if (t.id === 'WIZ13' && selected.includes('SHD')) ids.push('SHD7', 'SHD13', 'SHD14');
  if (t.id === 'SHD16' && selected.includes('WIZ')) ids.push('WIZ13');
  // Start building True Spirit after the Wizard loss and Shadow Knight reset.
  // If Shaman trades have already started, protect that progress through S22.
  const beforeReset = t.id === 'SHD16' && !complete(byId.SHD17, marks);
  if (selected.includes('SHM') && (spiritTrades.includes(t.id) || t.id === 'WIZ13' || beforeReset)) {
    const started = spiritTrades.some((id) => complete(byId[id], marks));
    if (started && t.c !== 'SHM') ids.push('S22');
    if (!started && t.c === 'SHM') {
      if (selected.includes('WIZ')) ids.push('WIZ13');
      if (selected.includes('SHD')) ids.push('SHD17');
    }
  }
  const trade = loreTrades[t.id];
  if (trade && selected.includes('RNG') && selected.includes('DRU') && !complete(byId[t.c + trade], marks)) {
    if (t.c === 'RNG') ids.push('DRU' + trade);
    else if (complete(byId['RNG' + t.id.slice(3)], marks)) ids.push('RNG' + trade);
  }
  return ids.filter((id) => !complete(byId[id], marks));
}
function relevant(t, marks) {
  return (
    !optional(t) ||
    (!complete(byId.R12, marks) && (!marks.has(t.id[0] === 'D' ? 'D4' : 'Q5') || marks.has(t.id)))
  );
}
const regions = [
  'butcher gfaydark lfaydark kaladimb steamfont akanon mistmoore felwithea felwitheb cauldron unrest kedge',
  'freportn freporte freportw ecommons commons nektulos neriakc lavastorm soldunga soldungb soltemple najena kithicor highpass highkeep misty oasis sro',
  'qcat qeynos2 qey2hh1 qrg permafrost everfrost halas eastkarana northkarana southkarana paw',
  'lakerathe rathemtn feerrott oggok innothule guktop gukbottom fearplane',
  'erudsxing erudnext erudnint tox hole paineel stonebrunt kerraridge',
  'firiona dreadlands karnor lakeofillomen frontiermtns nurga cabeast fieldofbone kaesora swampofnohope trakanon sebilis emeraldjungle citymist',
  'skyfire burningwood chardok overthere dalnir warslikswood',
].map((s) => s.split(' '));
const region = (z) => regions.findIndex((r) => r.includes(z));
// Groups are topologically ordered. A stop can unlock more work without leaving.
// Reserve a second visit when an outside requirement cannot yet be met.
function plan(selected, marks, start = '') {
  const pending = new Set(
    QUESTS.filter((t) => selected.includes(t.c) && !complete(t, marks) && relevant(t, marks)),
  );
  const route = [],
    met = new Set(marks);
  let last = start;
  const priority = new Set(
    'M2 S1 W2 E1 R1 MAG10 BRD1 BRD6 BST1 BER1 DRU1 RNG1 WIZ1 NEC1 S11 E14 W13 C1'.split(' '),
  );
  while (pending.size) {
    const possible = new Map();
    for (const t of pending) {
      if (required(t, selected, met).length) continue;
      if (!possible.has(t.z)) possible.set(t.z, []);
      possible.get(t.z).push(t);
    }
    if (!possible.size) throw Error('Dependency cycle: ' + [...pending].map((t) => t.id));
    const score = ([z, list]) =>
      (z === last ? 1000 : 0) +
      (last && region(last) >= 0 && region(z) === region(last) ? 4 : 0) +
      list.reduce((sum, t) => sum + (priority.has(t.id) ? 7 : 1) + (t.dep.length ? 1 : 0), 0);
    // Bring the Charred Scale on the first Sky trip when Monk is selected.
    if (possible.has('airplane') && last !== 'airplane' && pending.has(byId.M2)) possible.delete('airplane');
    const [z] = [...possible].sort((a, b) => score(b) - score(a))[0];
    const batch = [];
    let changed;
    do {
      changed = false;
      for (const t of pending) {
        if (t.z !== z || required(t, selected, met).length) continue;
        batch.push(t);
        met.add(t.id);
        pending.delete(t);
        changed = true;
      }
    } while (changed);
    route.push({ z, batch });
    last = z;
  }
  return consolidate(route, selected, marks, start);
}

// Merge two stops only if no outside stop lies on a dependency path
// between them. Keep an explicit starting visit and within-stop order.
function consolidate(stops, selected, marks, start) {
  const owner = new Map(),
    deps = new Map();
  for (const g of stops)
    for (const t of g.batch) {
      owner.set(t.id, g);
      deps.set(t.id, required(t, selected, marks));
    }
  const fixed = start && stops[0]?.z === start ? stops[0] : null;
  const edges = new Map();
  const rebuild = () => {
    edges.clear();
    for (const g of stops) {
      const req = new Set(g.batch.flatMap((t) => deps.get(t.id).map((id) => owner.get(id))));
      req.delete(g);
      edges.set(g, req);
    }
  };
  rebuild();
  for (const b of [...stops].reverse()) {
    if (!edges.has(b) || b === fixed) continue;
    const blocked = new Set();
    function visit(x) {
      if (blocked.has(x)) return;
      blocked.add(x);
      edges.get(x).forEach(visit);
    }
    for (const parent of edges.get(b)) edges.get(parent).forEach(visit);
    // The current order may differ after previous contractions.
    const earlier = stops.slice(0, stops.indexOf(b)).reverse();
    for (const a of earlier) {
      if (a.z !== b.z || a === fixed || blocked.has(a)) continue;
      const seen = new Set();
      function after(g) {
        if (g === b) return true;
        if (seen.has(g)) return false;
        seen.add(g);
        return [...edges.get(g)].some(after);
      }
      if (after(a)) continue;
      for (const t of b.batch) {
        a.batch.push(t);
        owner.set(t.id, a);
      }
      stops.splice(stops.indexOf(b), 1);
      rebuild();
      break;
    }
  }
  const result = [];
  let last = start;
  while (edges.size) {
    let best,
      score = -1;
    for (const [g, req] of edges) {
      if (req.size) continue;
      const value =
        (!result.length && g.z === 'freporte' ? 40 : 0) +
        (g === fixed ? 1e4 : 0) +
        (last === g.z ? 500 : 0) +
        (region(last) >= 0 && region(last) === region(g.z) ? 16 : 0) +
        g.batch.length;
      if (value > score) {
        best = g;
        score = value;
      }
    }
    if (!best) throw Error('Invalid stop order');
    edges.delete(best);
    for (const req of edges.values()) req.delete(best);
    if (best.z === last && result.length) result.at(-1).batch.push(...best.batch);
    else result.push(best);
    last = best.z;
  }
  // Order independent Sky objectives by island. Keep the turn-ins after their drops.
  const islands = [
    'E11',
    'M3',
    'W10',
    'NEC13',
    'NEC14',
    'MAG32',
    'RNG28',
    'NEC15',
    'SHD3',
    'W11',
    'MAG33',
    'NEC16',
    'MAG34',
    'MAG35',
    'PAL18',
    'NEC21',
  ];
  for (const g of result)
    if (g.z === 'airplane') {
      g.batch.sort((a, b) => islands.indexOf(a.id) - islands.indexOf(b.id));
    }
  return shortenRoute(result, owner, deps, start);
}

// GATES lists entrances by destination. A reverse breadth-first search gives
// the fewest zone crossings to each destination, including transit zones.
const distances = Object.create(null);
function crossings(from, to) {
  if (!from || !to || from === to) return 0;
  if (!distances[to]) {
    const queue = [ZONES[to]];
    const hops = new Map([[queue[0], 0]]);
    for (const zone of queue) {
      for (const [source] of GATES[zone] || []) {
        if (hops.has(source)) continue;
        hops.set(source, hops.get(zone) + 1);
        queue.push(source);
      }
    }
    // A one-way exit needs unmodelled transport. Prefer any mapped path.
    const penalty = Object.keys(GATES).length;
    distances[to] = Object.fromEntries(
      Object.entries(ZONES).map(([id, name]) => [id, hops.get(name) ?? penalty]),
    );
  }
  return distances[to][from];
}

// Move whole visits so within-zone ordering and shared hand-ins stay intact.
// Each move strictly lowers the cost and stays between all prerequisites
// and dependants. Keep the requested first visit when it was feasible.
function shortenRoute(stops, owner, deps, start) {
  if (stops.length < 2) return stops;
  const first = stops[0].z === start ? 1 : 0;
  const edges = [];
  for (const g of stops) for (const t of g.batch) owner.set(t.id, g);
  for (const [id, needs] of deps) {
    for (const need of needs) {
      const a = owner.get(need), b = owner.get(id);
      if (a !== b) edges.push([a, b]);
    }
  }
  const distance = crossings;
  const extra = (a, z, b) => distance(a, z) + distance(z, b) - distance(a, b);
  while (true) {
    const index = new Map(stops.map((g, i) => [g, i]));
    const lower = Array(stops.length).fill(first);
    const upper = Array(stops.length).fill(stops.length);
    for (const [a, b] of edges) {
      const i = index.get(a), j = index.get(b);
      lower[j] = Math.max(lower[j], i + 1);
      upper[i] = Math.min(upper[i], j);
    }
    let best = 0, from, to;
    for (let i = first; i < stops.length; i++) {
      const z = stops[i].z;
      const saved = extra(stops[i - 1]?.z ?? start, z, stops[i + 1]?.z);
      for (let j = lower[i]; j <= upper[i]; j++) {
        if (j === i || j === i + 1) continue;
        const gain = saved - extra(stops[j - 1]?.z ?? start, z, stops[j]?.z);
        if (gain > best) {
          best = gain;
          from = i;
          to = j;
        }
      }
    }
    if (!best) return stops;
    const [visit] = stops.splice(from, 1);
    stops.splice(to > from ? to - 1 : to, 0, visit);
  }
}
function ancestors(t) {
  const ids = new Set();
  function visit(x) {
    for (const id of x.dep)
      if (!ids.has(id)) {
        ids.add(id);
        visit(byId[id]);
      }
  }
  visit(t);
  return ids;
}
function parseGameFiles(texts) {
  const stock = new Map(),
    achievements = new Set(),
    notes = new Set();
  let recognized = false;
  for (const raw of texts) {
    const lines = raw.replace(/^\uFEFF/, '').split(/\r?\n/);
    const inventory = /^Location\tName\tID\tCount/i.test(lines[0]);
    if (inventory) recognized = true;
    for (const line of lines) {
      const [loc, name, id, count] = line.split('\t');
      if (!name) continue;
      if (inventory) {
        if (/^(Augmentation|Exaltation)/i.test(loc) || /\(Exaltation\)/i.test(name) || !Number(id)) continue;
        let item = normalize(name);
        if (item === 'skyiron shard') item = 'shard of skyiron';
        if (item === 'a shovel' || item === 'a broom') item = item.slice(2);
        if (item === 'a metal pipe' || item === 'metal pipe') {
          notes.add('pipe');
          continue;
        }
        if (item === 'celestial fists' && !/hands|equipment/i.test(loc)) {
          notes.add('book');
          continue;
        }
        if (want.has(item)) stock.set(item, (stock.get(item) || 0) + Math.max(1, parseInt(count) || 1));
      } else {
        const label = normalize(name).replace('shadowknight', 'shadow knight');
        for (const c of codes)
          if (label === normalize(CLASSES[c][0]) + ' epic 1.0') {
            recognized = true;
            if (loc === 'C') achievements.add(c);
          }
      }
    }
  }
  return { stock, achievements, notes, recognized };
}
function readBackup(raw) {
  const o = JSON.parse(raw);
  if (
    o.format !== 'epic-atlas/1' ||
    !Array.isArray(o.marks) ||
    !Array.isArray(o.selected) ||
    !o.selected.length ||
    o.selected.some((c) => !codes.includes(c)) ||
    o.marks.some((x) => !flags.has(x))
  )
    throw Error('Invalid data');
  return { selected: [...new Set(o.selected)], marks: new Set(o.marks) };
}
