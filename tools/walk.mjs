import { init, NavMeshQuery } from 'recast-navigation';
import { generateTiledNavMesh } from 'recast-navigation/generators';
import { geometry } from './world.mjs';
import { basename } from 'node:path';

await init();

// WLD uses the first /loc component along its first horizontal axis.
// Recast's vertical axis is Y. Never measure a gap between two zones.
function project(query, [y, x, z], bottom, retry = false) {
  const point = { x: y, y: z ?? 0, z: x };
  if (z != null) {
    const radius = retry ? 20 : 15;
    const n = query.findNearestPoly(point, { halfExtents: { x: radius, y: 15, z: radius } });
    if (!n.success || !n.nearestRef) return;
    const v = n.nearestPoint;
    if (Math.hypot(v.x - y, v.y - z, v.z - x) <= radius && v.y - z <= 6 &&
        z - v.y <= 15 && v.y > bottom) return n;
    return;
  }
  // With no Z, collect *all* floors nearby. Guessing a floor in a stacked
  // dungeon can be much worse than leaving a leg unmeasured.
  const r = query.queryPolygons(point, { x: 5, y: 4500, z: 5 }, { maxPolys: 512 });
  if (!r.success || r.polyRefs.length >= 512) return;
  const hits = [];
  for (const ref of r.polyRefs) {
    const { success, closestPoint: v } = query.closestPointOnPoly(ref, point);
    const dist = Math.hypot(v.x - y, v.z - x);
    if (success && v.y > bottom && dist <= 5) hits.push({ nearestRef: ref, nearestPoint: v, dist });
  }
  hits.sort((a, b) => a.dist - b.dist);
  if (hits.some(n => Math.abs(n.nearestPoint.y - hits[0].nearestPoint.y) > 8)) return;
  return hits[0];
}

const success = 0x40000000; // Reject partial paths, exhausted nodes and truncated buffers.
function distance(q, a, b, first, last, bottom) {
  if (!first || !last || a === b) return 0;
  const start = first.nearestPoint, end = last.nearestPoint;
  const path = q.findPath(first.nearestRef, last.nearestRef, start, end, { maxPathPolys: 4096 });
  let line;
  try {
    if (path.status !== success || path.polys.toTypedArray().at(-1) !== last.nearestRef) return 0;
    line = q.findStraightPath(start, end, path.polys, {
      maxStraightPathPoints: 4096, straightPathOptions: 2, // include every polygon crossing
    });
    const count = line.straightPathCount;
    if (line.status !== success || !count || !(line.straightPathFlags.toTypedArray()[count - 1] & 2)) return 0;
    const v = line.straightPath.toTypedArray();
    for (let i = 1; i < count * 3; i += 3) if (v[i] <= bottom) return 0;
    let run = Math.hypot(start.x - a[0], start.z - a[1]) + Math.hypot(end.x - b[0], end.z - b[1]);
    for (let i = 3; i < count * 3; i += 3)
      run += Math.hypot(v[i] - v[i - 3], v[i + 1] - v[i - 2], v[i + 2] - v[i - 1]);
    const direct = Math.hypot(a[0] - b[0], a[1] - b[1]);
    // Leave room for stairs. Very large detours often indicate a missing
    // bridge, door, jump, lift or swim link in the static geometry.
    if (!Number.isFinite(run) || run > direct * 3 + 450) return 0;
    return Math.round(Math.max(direct, run));
  } finally {
    path.polys.destroy();
    line?.straightPath.destroy();
    line?.straightPathFlags.destroy();
    line?.straightPathRefs.destroy();
  }
}

export function compute(file, points, floors = [], prior = null) {
  const zone = basename(file, '.s3d');
  const { vertices, indices } = geometry(file);
  let radius = 0, min = Infinity;
  for (let i = 0; i < vertices.length; i += 3) {
    radius = Math.max(radius, Math.abs(vertices[i]), Math.abs(vertices[i + 2]));
    min = Math.min(min, vertices[i + 1]);
  }
  // Some zones enclose the world in a box. Its bottom appears under
  // every island as a second walkable floor. Exclude that flat sheet.
  let area = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = 3 * indices[i], b = 3 * indices[i + 1], c = 3 * indices[i + 2];
    if ([a, b, c].some(k => vertices[k + 1] > min + 5)) continue;
    area += Math.abs((vertices[b] - vertices[a]) * (vertices[c + 2] - vertices[a + 2]) -
      (vertices[c] - vertices[a]) * (vertices[b + 2] - vertices[a + 2])) / 2;
  }
  // Detour will happily walk along the seabed. Retain on-shore paths,
  // reject submerged segments and avoid inferring a swimmer's Z.
  const water = ['oot', 'timorous', 'cauldron', 'lakerathe', 'lakeofillomen', 'erudsxing'].includes(zone);
  const bottom = zone === 'kedge' ? Infinity : water ? -8 :
    area > radius * radius * 0.2 ? min + 7 : -Infinity;
  const cs = prior ? Math.max(0.75, Math.min(3, Math.ceil(radius / 220) / 10)) :
    Math.max(0.5, Math.ceil(radius / 240) / 10);
  // Coarser outdoor cells need additional vertical clearance per step
  // to avoid breaking continuous slopes into separate islands.
  const outdoor = cs >= 1.5;
  // A second raster catches thresholds and narrow ramps lost to cell
  // rounding. Use a 4.5 unit step for jumpable lips, never bridge gaps
  // between disjoint polygons or splice incomplete paths together.
  const mesh = generateTiledNavMesh(vertices, indices, {
    cs, ch: outdoor ? 0.75 : 0.5, tileSize: 192, walkableHeight: outdoor ? 7 : 10,
    walkableRadius: 1, walkableClimb: outdoor ? 5 : 6, walkableSlopeAngle: 50,
    minRegionArea: 3, mergeRegionArea: 8,
    maxEdgeLen: 32, maxSimplificationError: 1.1, detailSampleDist: 6, detailSampleMaxError: 1,
    ...(prior && {
      ch: 0.5, walkableHeight: 11, walkableClimb: 9, walkableSlopeAngle: 60,
      walkableRadius: cs >= 1.5 ? 0 : 1, tileSize: 224, maxSimplificationError: 0.9,
    }),
  });
  if (!mesh.success) throw Error(file + ' ' + mesh.error);
  const q = new NavMeshQuery(mesh.navMesh, { maxNodes: 32000 });
  try {
    const hints = points.map(([y, x, z]) => z == null && floors.find(p => p[0] === y && p[1] === x));
    const snaps = points.map((p, i) => {
      // The Cazic-Thule port spell lands above the courtyard. Use the
      // sole walkable floor directly below it after the character drops.
      if (zone === 'cazicthule' && p.join() === '253,-466,23') {
        const floor = project(q, p.slice(0, 2), bottom);
        return floor && Math.abs(floor.nearestPoint.y) <= 3 ? floor : undefined;
      }
      const h = prior?.heights[i];
      return project(q, h != null ? [...p, h] : hints[i] || p, bottom, !!prior);
    });
    const heights = snaps.map((n, i) => prior?.heights[i] ?? (hints[i] ? hints[i][2] :
      n && points[i].length === 2 ? Math.round(n.nearestPoint.y) : null));
    const distances = points.flatMap((a, i) =>
      points.map((b, j) => prior?.distances[i * points.length + j] ||
        distance(q, a, b, snaps[i], snaps[j], bottom)));
    return { points, heights, distances };
  } finally {
    q.destroy();
    mesh.navMesh.destroy();
  }
}
