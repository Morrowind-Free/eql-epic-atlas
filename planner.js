'use strict';
const byId = Object.fromEntries(QUESTS.map((t) => [t.id, t]));
const codes = Object.keys(CLASSES).sort();
const optional = (t) => /^[DQ]\d/.test(t.id);
const anywhere = (t) => ['DRU11', 'RNG11', 'SHD15'].includes(t.id);
const main = (c) => QUESTS.filter((t) => t.c === c && !optional(t));
const slot = (t, i) => t.id + '.' + i;
const parts = (t) => [...t.items, ...(t.materials || [])];
// Keep the original D4/Q5 save keys. The trade, the optional drop and
// the corresponding R12 material are three views of one item.
const recoveryIds = ['D4', 'Q5'];
function realSlot(t, i) {
  if (recoveryIds.includes(t.id)) return t.id;
  if (t.id === 'R12' && i > 0) return recoveryIds[i - 1];
  if (t.bonus && i >= t.items.length) return t.bonus;
  return slot(t, i);
}
const flags = new Set([
  ...codes,
  ...QUESTS.flatMap((t) => [t.id, ...parts(t).map((_, i) => realSlot(t, i))]),
]);
const normalize = (s) =>
  s
    .trim()
    .replace(/[’`]/g, "'")
    .replace(/\s+\+\d+$/, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
const want = new Map();
for (const t of QUESTS)
  parts(t).forEach((s, i) => {
    // Inventory can't prove a hand-in and return. Index shared Rogue
    // items only once, at R12, so one copy still has one import match.
    if (t.returned || (t.id !== 'R12' && recoveryIds.includes(realSlot(t, i)))) return;
    const key = normalize(s);
    if (!want.has(key)) want.set(key, []);
    want.get(key).push([t, i]);
  });
function complete(t, marks) {
  return (
    marks.has(t.c) ||
    marks.has(t.id) ||
    (t.items.length > 0 && t.items.every((_, i) => marks.has(realSlot(t, i))))
  );
}
// Both classes use the pattern at the wheel and the green stone at Foloal.
const loreTrades = { DRU16: 23, RNG16: 23, DRU25: 26, RNG25: 26 };
const spiritTrades = ['S2', 'S5', 'S7', 'S10', 'S11', 'S13', 'S17', 'S18', 'S19', 'S20', 'S21'];
function required(t, selected, marks) {
  const ids = t.dep.slice();
  if (t.id === 'R12') ids.push(...recoveryIds);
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
  // SHD16 may already be checked (e.g. an imported token). The reset
  // happens at SHD17, so guard the turn-in even when resuming mid-finale.
  const knightFinale = t.id === 'SHD16' || t.id === 'SHD17';
  if (knightFinale && selected.includes('WIZ')) ids.push('WIZ13');
  // Start building True Spirit after the Wizard loss and Shadow Knight reset.
  // If Shaman trades have already started, protect that progress through S22.
  const beforeReset = knightFinale && !complete(byId.SHD17, marks);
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
const startAt = (z) => z ? { z, p: [] } : null;
const firstPin = (g) => g.batch.find((t) => t.p.length) || g.batch[0];
const lastPin = (g) => g.batch.findLast((t) => t.p.length) || g.batch.at(-1);
const costTo = (a, b) => b ? journey(a, b).cost : 0;
function pendingTasks(selected, marks) {
  return new Set(
    QUESTS.filter((t) => selected.includes(t.c) && !complete(t, marks) && relevant(t, marks)),
  );
}

// Accept a saved order only if it is still an exact, legal permutation of
// the remaining work. Replay dynamic faction, Lore and recovery rules too.
function remainingRoute(ids, selected, marks) {
  if (!Array.isArray(ids)) return null;
  const pending = pendingTasks(selected, marks);
  if (ids.length !== pending.size) return null;
  const stops = [], seen = new Set(marks);
  for (const id of ids) {
    if (typeof id !== 'string') return null;
    const t = byId[id];
    if (!pending.delete(t) || required(t, selected, seen).length) return null;
    seen.add(t.id);
    if (stops.at(-1)?.z !== t.z) stops.push({ z: t.z, batch: [] });
    stops.at(-1).batch.push(t);
  }
  return stops;
}

// A zone-wide objective can be done along the way. Don't reset the player's
// position to an unknown point between two measured legs.
function routeTrips(stops, from) {
  const trips = new Map();
  for (const g of stops) {
    const arrival = g.batch.find((t) => !anywhere(t));
    if (!arrival) continue;
    const first = g.batch.find((t) => t.p.length) || arrival;
    for (const t of g.batch) {
      if (!t.p.length && t !== first) continue;
      const trip = journey(from, t);
      trips.set(t === first ? arrival : t, { ...trip, from, target: t });
      from = t;
    }
  }
  return trips;
}

// A locally short first walk can force several long return visits. Try a
// nearest-first seed and a grouped seed, then compare the actual itineraries
// including mandatory walks within steps and the wait at each zone change.
function plan(selected, marks, start = '') {
  const nearest = buildRoute(selected, marks, start, false);
  if (nearest.length < 2) return nearest;
  const grouped = buildRoute(selected, marks, start, true);
  const total = stops => {
    let sum = 0;
    for (const trip of routeTrips(stops, startAt(start)).values()) sum += trip.cost;
    return sum;
  };
  return total(grouped) < total(nearest) ? grouped : nearest;
}
function seedCost(last, g, grouped) {
  const run = costTo(last, firstPin(g));
  if (!grouped) return run;
  return last?.z === g.z ? -1 : run / Math.sqrt(g.batch.length);
}
// Groups are topologically ordered. A stop can unlock more work without leaving.
// Reserve a second visit when an outside requirement cannot yet be met.
function buildRoute(selected, marks, start, grouped) {
  const pending = pendingTasks(selected, marks);
  const route = [],
    met = new Set(marks);
  let last = startAt(start);
  while (pending.size) {
    const possible = new Map();
    for (const t of pending) {
      if (required(t, selected, met).length) continue;
      if (!possible.has(t.z)) possible.set(t.z, []);
      possible.get(t.z).push(t);
    }
    if (!possible.size) throw Error('Dependency cycle: ' + [...pending].map((t) => t.id));
    // Seed with the shortest available run. Honour a fixed start.
    if (possible.has('airplane') && last?.z !== 'airplane' && pending.has(byId.M2))
      possible.delete('airplane');
    let z, best = Infinity;
    for (const [zone, batch] of possible) {
      const value = !route.length && zone === start ? -2 : seedCost(last, { z: zone, batch }, grouped);
      if (value < best) {
        z = zone;
        best = value;
      }
    }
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
    last = lastPin(route.at(-1));
  }
  return consolidate(route, selected, marks, start, grouped);
}

// Merge two stops only if no outside stop lies on a dependency path
// between them. Keep an explicit starting visit.
function consolidate(stops, selected, marks, start, grouped) {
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
  let last = startAt(start);
  while (edges.size) {
    let best, score = Infinity;
    for (const [g, req] of edges) {
      if (req.size) continue;
      const value = g === fixed ? -2 : seedCost(last, g, grouped);
      if (value < score) {
        best = g;
        score = value;
      }
    }
    if (!best) throw Error('Invalid stop order');
    edges.delete(best);
    for (const req of edges.values()) req.delete(best);
    if (best.z === last?.z && result.length) result.at(-1).batch.push(...best.batch);
    else result.push(best);
    last = lastPin(best);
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
  // Alternate whole-visit moves with ordering the pins within each visit.
  // The latter can change which exit is closest for the following visit.
  for (let pass = 0; pass < 2; pass++) {
    shortenRoute(result, owner, deps, start);
    for (let i = 0; i < result.length; i++) {
      const g = result[i];
      if (g.z === 'airplane' || g.batch.length < 2) continue;
      const prev = i ? lastPin(result[i - 1]) : startAt(start);
      const next = result[i + 1] && firstPin(result[i + 1]);
      g.batch = orderPins(g.batch, deps, prev, next);
    }
  }
  return result;
}

// Small visits admit an exact path through the ready pins. Only compare
// legal orders, and keep timed follow-ups with their triggers.
const immediate = { C2: 'C1', C15: 'C14', M14: 'M13', S6: 'S5', R9: 'R8', SHD17: 'SHD16' };
function orderPins(batch, deps, prev, next) {
  if (batch.length > 10) return batch;
  const hasPins = batch.some((t) => t.p.length);
  const needs = batch.map((t) => batch.reduce((mask, u, i) =>
    deps.get(t.id).includes(u.id) ? mask | (1 << i) : mask, 0));
  const memo = new Map(), full = (1 << batch.length) - 1;
  function visit(mask, last) {
    const from = batch[last] || prev;
    if (mask === full) return { cost: costTo(from, next) };
    const key = mask * (batch.length + 1) + last;
    if (memo.has(key)) return memo.get(key);
    let best;
    for (let i = 0; i < batch.length; i++) {
      if ((mask & (1 << i)) || (needs[i] & ~mask)) continue;
      const t = batch[i];
      const pinned = t.p.length || (!mask && !hasPins);
      const tail = visit(mask | (1 << i), pinned ? i : last);
      const cost = tail.cost + (pinned ? costTo(from, t) : 0);
      if (!best || cost < best.cost) best = { cost, task: t, tail };
      if (last >= 0 && immediate[t.id] === from.id) {
        best = { cost, task: t, tail };
        break;
      }
    }
    memo.set(key, best);
    return best;
  }
  const ordered = [];
  for (let item = visit(0, -1); item.task; item = item.tail) ordered.push(item.task);
  return ordered;
}

// Relocate up to three consecutive visits together. Single moves alone
// cannot improve two cheap runs separated from a third by a free port.
// A block stays between all its outside prerequisites and dependants.
function shortenRoute(stops, owner, deps, start) {
  const n = stops.length;
  if (n < 2) return;
  const first = stops[0].z === start ? 1 : 0;
  const parents = new Map(), children = new Map();
  for (const g of stops) {
    parents.set(g, new Set());
    children.set(g, new Set());
    for (const t of g.batch) owner.set(t.id, g);
  }
  for (const [id, needs] of deps) {
    for (const need of needs) {
      const a = owner.get(need), b = owner.get(id);
      if (a === b) continue;
      parents.get(b).add(a);
      children.get(a).add(b);
    }
  }
  // Visit identities stay fixed as the order changes. Index n represents
  // the starting location on departure and the free end on arrival.
  const entries = stops.map(firstPin);
  const costs = [...stops.map(lastPin), startAt(start)].map((a) =>
    [...entries.map((b) => costTo(a, b)), 0]);
  const ids = new Map(stops.map((g, i) => [g, i]));
  while (true) {
    const index = new Map(stops.map((g, i) => [g, i]));
    const order = [n, ...stops.map((g) => ids.get(g)), n];
    let best = 0, from, to, count;
    for (let i = first; i < n; i++) {
      let lower = first;
      for (let end = i + 1; end <= Math.min(n, i + 3); end++) {
        for (const p of parents.get(stops[end - 1])) {
          if (index.get(p) < i) lower = Math.max(lower, index.get(p) + 1);
        }
        let upper = n;
        for (let k = i; k < end; k++)
          for (const c of children.get(stops[k])) {
            if (index.get(c) >= end) upper = Math.min(upper, index.get(c));
          }
        const head = order[i + 1], tail = order[end];
        const before = order[i], after = order[end + 1];
        const saved = costs[before][head] + costs[tail][after] - costs[before][after];
        for (let j = lower; j <= upper; j++) {
          if (j >= i && j <= end) continue;
          const a = order[j], b = order[j + 1];
          const gain = saved - costs[a][head] - costs[tail][b] + costs[a][b];
          if (gain > best) {
            best = gain;
            from = i;
            to = j;
            count = end - i;
          }
        }
      }
    }
    if (!best) return;
    const block = stops.splice(from, count);
    stops.splice(to > from ? to - count : to, 0, ...block);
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
  const types = new Set();
  for (const raw of texts) {
    const lines = raw.replace(/^\uFEFF/, '').split(/\r?\n/);
    const inventory = /^Location\tName\tID\tCount(?:\t|$)/i.test(lines[0]);
    if (inventory) types.add('inventory');
    for (const line of lines) {
      const [loc, name, id, count] = line.split('\t');
      if (!name) continue;
      if (inventory) {
        if (/^(Augmentation|Exaltation)/i.test(loc) || /\(Exaltation\)/i.test(name)) continue;
        // Older exports omit the count. An explicit zero or invalid count isn't a copy.
        const qty = count?.trim() ? Number(count) : 1;
        if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0 ||
            !Number.isSafeInteger(qty) || qty <= 0) continue;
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
        if (want.has(item)) stock.set(item, (stock.get(item) || 0) + qty);
      } else {
        const label = normalize(name).replace('shadowknight', 'shadow knight');
        for (const c of codes)
          if (label === normalize(CLASSES[c][0]) + ' epic 1.0') {
            types.add('achievements');
            if (loc === 'C') achievements.add(c);
          }
      }
    }
  }
  // Each file must contribute its own distinct export type.
  const recognized = texts.length > 0 && types.size === texts.length;
  return { stock, achievements, notes, recognized };
}
function readBackup(raw) {
  return validateBackup(JSON.parse(raw));
}
function validateBackup(o) {
  if (
    o?.format !== 'epic-atlas/1' ||
    !Array.isArray(o.marks) ||
    !Array.isArray(o.selected) ||
    !o.selected.length ||
    o.selected.some((c) => !codes.includes(c)) ||
    o.marks.some((x) => !flags.has(x))
  )
    throw Error('Invalid data');
  return { selected: [...new Set(o.selected)], marks: new Set(o.marks) };
}
