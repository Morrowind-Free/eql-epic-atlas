// Cross-check all port approaches against independent edge relaxation.
// Run from tests/check.cjs or directly with node tests/navigation.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const data = ['quests', 'distances', 'travel', 'planner']
  .map(f => fs.readFileSync(f + '.js', 'utf8')).join('\n');
const {
  QUESTS, ZONES, PORTS, WALK_ROUTES, exitsByZone, localPads, byId, measure, journey,
  stopsAt, departure, preferredEntrance, plan, buildRoute, routeTrips, codes, floorEstimate,
  mountSpeed, loadSeconds, setLoadSeconds,
} = vm.runInNewContext(data + `
  ({QUESTS,ZONES,PORTS,WALK_ROUTES,exitsByZone,localPads,byId,measure,journey,
    stopsAt,departure,preferredEntrance,plan,buildRoute,routeTrips,codes,floorEstimate,
    mountSpeed,loadSeconds,setLoadSeconds})`);

let nPaths = 0, nPoints = 0;
const gates = [...exitsByZone.values()].flat();
const points = new Map([...exitsByZone.keys()].map(z => [z, new Set()]));
const add = (zone, p) => { if (p) points.get(zone).add(p.join()); };
for (const t of QUESTS) for (const p of t.p) add(ZONES[t.z], p);
for (const p of PORTS) add(p.zone, p.point);
for (const [zone, pads] of Object.entries(localPads)) for (const p of pads.flat()) add(zone, p);
for (const g of gates) {
  add(g.from, g.exit);
  add(g.to, g.entry);
  if (g.npc) assert(g.exit.length === 3 && g.entry.length === 3);
}
assert.equal(gates.filter(g => g.npc).length, 18);
assert.equal(Object.keys(WALK_ROUTES).length, points.size);
for (const [zone, keys] of points) {
  const { points: pins, heights, distances } = WALK_ROUTES[zone];
  const n = pins.length;
  assert.deepEqual(new Set(pins.map(p => p.join())), keys, 'Rebuild distances for ' + zone);
  assert.equal(n, keys.size);
  assert.equal(heights.length, n);
  assert.equal(distances.length, n * n);
  nPoints += n;
  for (const [i, a] of pins.entries()) {
    assert(heights[i] === null || (Number.isInteger(heights[i]) && a.length === 2));
    for (const [j, b] of pins.entries()) {
      const d = distances[i * n + j];
      assert(Number.isInteger(d) && d >= 0);
      if (!d) continue;
      assert(i !== j);
      assert(d >= Math.round(Math.hypot(a[0] - b[0], a[1] - b[1])), zone);
      nPaths++;
    }
  }
}
assert(nPaths >= 3400);
assert.equal(floorEstimate('South Karana', [2330, -2340]), -64);
assert.equal(floorEstimate('Timorous Deep', [-11530, -3728]), undefined);
assert.equal(measure('Timorous Deep', [6015, 3483, 1], [-6324, 2832, 5]).method, 'path');
assert.equal(measure('Unknown', [3, 4], [0, 0]).run, 5);
assert.equal(measure('Unknown', undefined, [0, 0]).method, 'unknown');

const states = [...PORTS.map(p => ({ ...p, cost: 0 })),
  ...gates.filter(g => g.entry).map(g => ({ zone: g.to, point: g.entry, gate: g, cost: Infinity }))];
const edges = states.flatMap(a => states.filter(b => b.gate?.from === a.zone)
  .map(b => ({ a, b, d: measure(a.zone, a.point, b.gate.exit).run + mountSpeed * loadSeconds })));
for (let pass = 0; pass < states.length; pass++) {
  let changed = false;
  for (const { a, b, d } of edges) {
    if (a.cost + d >= b.cost) continue;
    b.cost = a.cost + d;
    changed = true;
  }
  if (!changed) break;
}
for (const t of QUESTS) {
  const zone = ZONES[t.z], entry = preferredEntrance(t);
  const available = states.filter(s => s.zone === zone && (!entry || s.gate?.line === entry));
  const min = Math.min(...available.map(s => s.cost + measure(zone, s.point, t.p[0]).run));
  const trip = journey(null, t);
  assert.equal(trip.legs.slice(0, trip.gates.length + 1).reduce((n, l) => n + l.run, 0) +
    trip.gates.length * mountSpeed * loadSeconds, min, t.id);
}
const trips = [...routeTrips(plan(codes, new Set()), null).values()];
for (const grouped of [true, false]) {
  const candidate = buildRoute(codes, new Set(), '', grouped);
  const total = list => list.reduce((sum, t) => sum + t.cost, 0);
  assert(total(trips) <= total([...routeTrips(candidate, null).values()]));
}
let path = 0, direct = 0;
for (const trip of trips) {
  let p = trip.port?.point || (trip.from && departure(trip.from));
  let z = trip.port?.zone || ZONES[trip.from.z];
  let run = 0;
  const pins = stopsAt(trip.target);
  assert.equal(trip.legs.length, trip.gates.length + Math.max(1, pins.length));
  for (const [i, leg] of trip.legs.entries()) {
    const g = trip.gates[i];
    assert.equal(z, g?.from ?? ZONES[trip.target.z]);
    const dest = g?.exit ?? pins[i - trip.gates.length];
    assert.deepEqual(leg, measure(z, p, dest));
    run += leg.run;
    if (leg.method === 'path') path++;
    if (leg.method === 'direct') direct++;
    p = g ? g.entry : dest;
    if (g) z = g.to;
  }
  const portLoad = trip.port && trip.from && ZONES[trip.from.z] !== trip.port.zone ? 1 : 0;
  assert.equal(trip.loads, trip.gates.length + portLoad);
  assert.equal(trip.wait, trip.loads * loadSeconds);
  assert.equal(run + trip.wait * mountSpeed, trip.cost);
  assert.equal(run, trip.run);
  assert.equal(trip.partial, trip.legs.some(l => l.method === 'unknown'));
}
const temple = journey(null, byId.C4);
assert(direct <= 145);
assert.equal(measure('Kedge Keep', [259, -287, 63], [152, -402, -73]).method, 'path');
assert.equal(measure('Plane of Sky', [1419, 839, -671], [454, 1171]).steps.length, 1);
assert.equal(measure('Plane of Sky', [454, 1171], [1419, 839, -671]).method, 'direct');
assert.equal(temple.wait, 39);
assert.deepEqual(Array.from(temple.legs, l => l.method), ['path', 'path']);
assert(temple.legs[1].run > 300 && temple.legs[1].run < 450);
const guild = journey(null, byId.E16);
assert.equal(guild.legs.length, 3);
assert.equal(guild.legs[2].steps.length, 1);
assert.deepEqual([...guild.legs[2].steps[0].exit], [458, -601, 30]);
const north = journey(byId.NEC12, byId.E24);
assert.equal(north.port, undefined);
assert.equal(north.gates.length, 1);
assert(north.gates[0].npc);
assert.deepEqual([...north.gates[0].exit], [5853, 3631, -1]);
assert(north.run < 3500);
assert.equal(measure('Erudin', [-1549, -184, -49], [107, -354, 22]).steps.length, 2);
assert.equal(journey(null, byId.PAL1).legs.at(-1).method, 'path');
assert.deepEqual(departure(byId.BST5), byId.BST5.p[0]);
assert.equal(mountSpeed, 75);
assert.equal(loadSeconds, 39);
assert.equal(journey(byId.W15, byId.C11).wait, 0);
const withLoads = QUESTS.map(t => journey(null, t));
setLoadSeconds(0);
const without = QUESTS.map(t => journey(null, t));
assert(without.some((t, i) => t.loads > withLoads[i].loads));
for (const [i, t] of without.entries()) {
  assert.equal(t.cost, t.run);
  assert(t.run <= withLoads[i].run);
  assert(t.run + t.loads * 75 * 39 >= withLoads[i].cost);
}
setLoadSeconds(12);
for (const invalid of [-1, 0.5, 301, '0', NaN]) setLoadSeconds(invalid);
assert.equal(journey(null, byId.E16).wait, 24);
setLoadSeconds(39);
assert.deepEqual(QUESTS.map(t => journey(null, t)), withLoads);
console.log({ zones: points.size, nPoints, nPaths, path, direct });
