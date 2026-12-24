// Small synthetic maps test the fallback builder without any client files.
import assert from 'node:assert/strict';
import { fillGaps } from '../tools/field.mjs';

const floor = (a, b, z) => [[a, z, -50], [a, z, 50], [b, z, 50], [b, z, -50]];
const wall = x => [[0, 0, -50], [0, 18, -50], [0, 18, x], [0, 0, x]];
const ground = floor(-50, 50, 0);
function check(faces, points = [[-35, 0, 0], [35, 0, 0]], region = () => undefined, id = 'sample') {
  const vertices = faces.flat(2);
  const indices = faces.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map(j => 4 * i + j));
  const data = { points, distances: [0, 0, 0, 0], heights: [null, null] };
  fillGaps(id, { vertices, indices, region }, data);
  return data.distances.slice(1, 3);
}
const straight = check([ground]);
assert(straight.every(d => d >= 70 && d < 75));
assert(check([ground, wall(28)]).every(d => d > 85));
assert.deepEqual(check([ground, wall(50)]), [0, 0]);
assert.deepEqual(check([ground, floor(-50, 50, 25)], [[-35, 0], [35, 0, 0]]), [0, 0]);
assert.deepEqual(check([ground], undefined, y => Math.abs(y) < 10 ? 'lava' : ''), [0, 0]);
const [down, up] = check([floor(-50, 0, 7), floor(0, 50, 0)], [[-35, 0, 7], [35, 0, 0]]);
assert(down > 70);
assert.equal(up, 0);
// The surface is reachable only if the dive is clear all the way down.
const dive = [[-35, 0, -6], [35, 0, -60]];
const water = (y, x, z) => Math.abs(y) < 50 && Math.abs(x) < 50 && z < -4 ? 'water' : '';
const bed = floor(-50, 50, -80);
assert(check([bed], dive, water, 'timorous').every(d => d >= 120));
assert.deepEqual(check([bed, floor(10, 50, -30)], dive, water, 'timorous'), [0, 0]);
