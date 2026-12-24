// Offline second opinion for disconnected Recast corridors. Like EQL Farmer,
// keep separate floors in each column, directed steps and swimmable volumes.
// Work in /loc Y, X, Z. Never join points on the strength of proximity alone.
import { geometry } from './world.mjs';
import { basename } from 'node:path';

// Probe levels near the main bodies of water. A cell still has to be water
// in the zone's region tree, with overhead room and no intersecting wall.
const surfaces = {
  lakerathe: -46, timorous: -6, oot: -22, lakeofillomen: 64, cauldron: -9,
  erudsxing: -22, firiona: -128, everfrost: -107, tox: -62, overthere: -183,
  emeraldjungle: -366, fieldofbone: -181, qcat: -44, guktop: -86,
};

// Corroborating the local map layers with the actual floor is especially
// important for old Sky marker heights and multi-storey guild halls.
const hints = {
  airplane: [[1415, 547, -666], [1419, 839, -687], [1612, 533, -687], [774, -996, 163]],
  freportw: [[-245, -710, -24]],
  karnor: [[102, -611, 16]],
  fieldofbone: [[3454, 2920, -142]],
  fearplane: [[804, 413, 202]],
  akanon: [[2000, -260, -196]],
  hateplane: [[-371, -164, 47]],
  overthere: [[-27, 1359, -53], [536, -902, -525]],
};

// Clip one triangle to a strip (then a cell). A centre sample alone misses
// thin vertical walls. Reuse scratch buffers instead of allocating per cell.
function cut(src, n, dst, axis, edge, sign) {
  let count = 0;
  for (let i = 0, j = n - 3; i < n; j = i, i += 3) {
    const a = sign * (src[j + axis] - edge), b = sign * (src[i + axis] - edge);
    if ((a >= 0) !== (b >= 0)) {
      const t = a / (a - b);
      for (let k = 0; k < 3; k++) dst[count++] = src[j + k] + t * (src[i + k] - src[j + k]);
    }
    if (b >= 0) for (let k = 0; k < 3; k++) dst[count++] = src[i + k];
  }
  return count;
}

function raster({ vertices: v, indices }, size, y0, x0, width, height, bottom) {
  const top = new Int32Array(width * height);
  let cap = top.length + 1, next = new Int32Array(cap), low = new Float32Array(cap);
  let high = new Float32Array(cap), walk = new Uint8Array(cap), count = 0;
  function grow(a) {
    const b = new a.constructor(cap);
    b.set(a);
    return b;
  }
  function span(cell, min, max, solid) {
    // Insert by height, merging overlapping faces.
    let prev = 0, cur = top[cell];
    while (cur && high[cur] < min - 0.2) {
      prev = cur;
      cur = next[cur];
    }
    let idx;
    while (cur && low[cur] <= max + 0.2) {
      idx = cur;
      min = Math.min(min, low[cur]);
      if (high[cur] > max + 0.1) solid = walk[cur];
      else if (high[cur] >= max - 0.1) solid ||= walk[cur];
      max = Math.max(max, high[cur]);
      cur = next[cur];
    }
    if (!idx) {
      idx = ++count;
      if (idx >= cap) {
        cap *= 2;
        next = grow(next); low = grow(low); high = grow(high); walk = grow(walk);
      }
    }
    if (prev) next[prev] = idx;
    else top[cell] = idx;
    low[idx] = min;
    high[idx] = max;
    walk[idx] = solid;
    next[idx] = cur;
  }
  const [tri, t, strip, box] = Array.from({ length: 4 }, () => new Float64Array(30));
  for (let i = 0; i < indices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const k = indices[i + j] * 3;
      tri[3 * j] = (v[k] - y0) / size;
      tri[3 * j + 1] = (v[k + 2] - x0) / size;
      tri[3 * j + 2] = v[k + 1];
    }
    if (Math.max(tri[2], tri[5], tri[8]) <= bottom) continue;
    const a = tri[3] - tri[0], b = tri[4] - tri[1], c = tri[5] - tri[2];
    const d = tri[6] - tri[0], e = tri[7] - tri[1], f = tri[8] - tri[2];
    const nz = (b * d - a * e) * size;
    const standing = nz > 0.45 * Math.hypot(nz, b * f - c * e, a * f - c * d);
    const end = Math.min(height - 1, Math.floor(Math.max(tri[0], tri[3], tri[6])));
    for (let y = Math.max(0, Math.floor(Math.min(tri[0], tri[3], tri[6]))); y <= end; y++) {
      const n = cut(t, cut(tri, 9, t, 0, y, 1), strip, 0, y + 1, -1);
      let from = width, to = 0;
      for (let j = 1; j < n; j += 3) {
        from = Math.min(from, Math.floor(strip[j]));
        to = Math.max(to, Math.floor(strip[j]));
      }
      for (let x = Math.max(0, from); x <= Math.min(width - 1, to); x++) {
        const m = cut(t, cut(strip, n, t, 1, x, 1), box, 1, x + 1, -1);
        let min = Infinity, max = -Infinity;
        for (let j = 2; j < m; j += 3) {
          min = Math.min(min, box[j]);
          max = Math.max(max, box[j]);
        }
        if (m) span(y * width + x, min, max, +standing);
      }
    }
  }
  return { top, high, low, walk, next };
}

export function supplement(file, data) {
  const n = data.points.length;
  if (n < 2 || data.distances.filter(Boolean).length === n * (n - 1)) return;
  fillGaps(basename(file, '.s3d'), geometry(file), data);
}

export function fillGaps(id, world, { points, distances, heights }) {
  const n = points.length;
  const { vertices: v, region } = world;
  let min = Infinity, radius = 0;
  for (let i = 0; i < v.length; i += 3) {
    min = Math.min(min, v[i + 1]);
    radius = Math.max(radius, Math.abs(v[i]), Math.abs(v[i + 2]));
  }
  const levels = points.map(([y, x, z], i) => {
    const marker = hints[id]?.find(p => p[0] === y && p[1] === x);
    if (marker && z == null) heights[i] = marker[2];
    return marker?.[2] ?? z ?? heights[i];
  });
  const ys = points.map(p => p[0]), xs = points.map(p => p[1]);
  const margin = Math.min(1600, Math.max(380, radius / 3));
  const y0 = Math.min(...ys) - margin, x0 = Math.min(...xs) - margin;
  const dy = Math.max(...ys) + margin - y0, dx = Math.max(...xs) + margin - x0;
  const size = Math.max(1.8, Math.ceil(Math.max(dy, dx) / 1900 * 2) / 2);
  const width = Math.ceil(dx / size), height = Math.ceil(dy / size);
  const bottom = radius > 2000 && !levels.some(h => h != null && h < min + 10) ? min + 7 : -Infinity;
  const s = raster(world, size, y0, x0, width, height, bottom);
  const heads = new Int32Array(width * height);
  const links = [0], cells = [0], zs = [0], wet = [false], roofs = [0];
  const sea = surfaces[id];
  const volumes = ['kedge', 'guktop', 'paineel', 'hole', 'highpass', 'halas', 'qcat',
    'cabeast', 'cabwest', 'freporte', 'karnor', 'unrest'].includes(id);
  for (let cell = 0; cell < heads.length; cell++) {
    const y = y0 + (Math.floor(cell / width) + 0.5) * size, x = x0 + (cell % width + 0.5) * size;
    let floor = -Infinity;
    const put = (z, roof, water) => {
      links.push(heads[cell]); cells.push(cell); zs.push(z); wet.push(water); roofs.push(roof);
      heads[cell] = zs.length - 1;
    };
    for (let p = s.top[cell]; ; p = s.next[p]) {
      const roof = p ? s.low[p] : Infinity;
      if (sea != null && floor < sea - 2 && roof > sea + 3 && region(y, x, sea) === 'water')
        put(sea, roof, true);
      if (volumes && Number.isFinite(floor)) {
        for (let h = Math.ceil((floor + 2) / 6) * 6; h < Math.min(roof - 2, floor + 240); h += 6)
          if (region(y, x, h) === 'water') put(h, roof, true);
      }
      if (!p) break;
      floor = s.high[p];
      const ceiling = s.next[p] ? s.low[s.next[p]] : Infinity;
      if (!s.walk[p] || ceiling - floor < 5.5 || floor <= bottom) continue;
      const kind = region(y, x, floor + 3.8);
      if (kind === 'water' || kind === 'lava' || kind === 'exit') continue;
      put(floor + 3.8, ceiling, false);
    }
  }

  const pins = points.map(([y, x], i) => {
    const row = Math.floor((y - y0) / size), col = Math.floor((x - x0) / size);
    const radius = Math.ceil(18 / size);
    const hits = [];
    for (let r = row - radius; r <= row + radius; r++) for (let c = col - radius; c <= col + radius; c++) {
      const offset = Math.hypot(y0 + (r + 0.5) * size - y, x0 + (c + 0.5) * size - x);
      if (offset > 18) continue;
      for (let q = heads[r * width + c]; q; q = links[q]) {
        const dz = levels[i] == null ? 0 : zs[q] - levels[i];
        if (dz > 11 && wet[q] && zs[q] === sea && offset <= size) {
          // A submerged objective can use the surface only when this
          // entire column is open water (no cave roof or solid shelf).
          let clear = true;
          for (let k = s.top[r * width + c]; k; k = s.next[k])
            if (s.high[k] > levels[i] + 5 && s.low[k] < sea) clear = false;
          for (let h = levels[i] + 4; clear && h < sea; h += 3)
            if (region(y, x, h) !== 'water') clear = false;
          if (clear) hits.push({ q, offset: Math.hypot(offset, dz), score: offset });
        } else if (dz <= 11 && dz >= -14) hits.push({ q, offset, score: Math.hypot(offset, dz) });
      }
    }
    hits.sort((a, b) => a.score - b.score);
    if (!hits.length) return [];
    const h = zs[hits[0].q];
    if (levels[i] == null) {
      if (hits[0].offset > Math.max(6, size) ||
          hits.some(p => p.offset <= Math.max(6, size) && Math.abs(zs[p.q] - h) > 9)) return [];
      if (!wet[hits[0].q]) heights[i] = Math.round(h - 3.8);
    }
    return hits.filter(p => Math.abs(zs[p.q] - h) < 6 && p.score <= hits[0].score + 3).slice(0, 6);
  });
  const steps = [-1, 1, -width, width, -width - 1, -width + 1, width - 1, width + 1];
  const dist = new Float64Array(zs.length);
  function passable(cell, z, swim) {
    for (let q = heads[cell]; q; q = links[q])
      if (Math.abs(zs[q] - z) <= (swim && wet[q] ? 6 : 4.5)) return true;
    return false;
  }
  for (let i = 0; i < n; i++) {
    if (!pins[i].length || !pins.some((p, j) => p.length && j !== i && !distances[i * n + j])) continue;
    // Relax actual 3D edge lengths until every reachable label settles.
    dist.fill(Infinity);
    // Dial buckets. Even the shortest move is longer than one unit,
    // so all entries in the current bucket can settle in any order.
    const queue = [];
    function enqueue(q, d) {
      if (d >= dist[q]) return;
      dist[q] = d;
      (queue[Math.floor(d)] ??= []).push(q);
    }
    for (const { q, offset } of pins[i]) enqueue(q, offset);
    for (let bucket = 0; bucket < queue.length; bucket++) for (const p of queue[bucket] || []) {
      if (dist[p] < bucket) continue;
      const cell = cells[p];
      const row = Math.floor(cell / width), col = cell % width;
      if (!row || row === height - 1 || !col || col === width - 1) continue;
      for (let k = 0; k < (wet[p] ? 9 : 8); k++) {
        const delta = steps[k] || 0;
        for (let q = heads[cell + delta]; q; q = links[q]) {
          const dz = zs[q] - zs[p], swim = wet[p] && wet[q];
          if (!delta && !swim) continue;
          if (dist[q] <= dist[p] || dz > (swim ? 6 : 4.5) || dz < (swim ? -6 : -10)) continue;
          if (Math.min(roofs[p], roofs[q]) < Math.max(zs[p], zs[q]) + 1.7) continue;
          if (k >= 4 && k < 8) {
            // No diagonal squeeze between blocked columns.
            const side = k % 2 ? 1 : -1;
            const z = (zs[p] + zs[q]) / 2;
            if (!passable(cell + side, z, swim) || !passable(cell + delta - side, z, swim)) continue;
          }
          const flat = k === 8 ? 0 : k < 4 ? size : size * Math.SQRT2;
          enqueue(q, dist[p] + Math.sqrt(flat * flat + dz * dz));
        }
      }
    }
    for (let j = 0; j < n; j++) {
      if (i === j || distances[i * n + j]) continue;
      const run = Math.min(...pins[j].map(({ q, offset }) => dist[q] + offset));
      const direct = Math.hypot(ys[i] - ys[j], xs[i] - xs[j]);
      if (run <= direct * 3 + 450) distances[i * n + j] = Math.round(Math.max(direct, run));
    }
  }
}
