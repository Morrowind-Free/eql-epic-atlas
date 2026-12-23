// Read only the static, collidable zone triangles. No textures, character
// files, instance data or client resources go into the generated table.
// Layout: https://docs.eqemu.dev/client/guides/file-formats/wld-by-windcatcher/
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

function* worlds(archive) {
  const dir = archive.readUInt32LE(0);
  if (archive.toString('ascii', 4, 8) !== 'PFS ') throw Error('Expected PFS');
  for (let i = 0; i < archive.readUInt32LE(dir); i++) {
    let offset = archive.readUInt32LE(dir + 8 + 12 * i);
    const size = archive.readUInt32LE(dir + 12 + 12 * i);
    const blocks = [];
    for (let done = 0; done < size;) {
      const next = offset + 8 + archive.readUInt32LE(offset);
      const block = inflateSync(archive.subarray(offset + 8, next));
      if (!blocks.length && (block.length < 28 || block.readUInt32LE(0) !== 0x54503d02)) break;
      if (!block.length || block.length !== archive.readUInt32LE(offset + 4)) throw Error('Bad WLD block');
      blocks.push(block);
      offset = next;
      done += block.length;
    }
    if (blocks.length) yield Buffer.concat(blocks);
  }
}

export function geometry(file) {
  const vertices = [], indices = [];
  for (const w of worlds(readFileSync(file))) {
    const uvSize = w.readUInt32LE(4) === 0x1000c800 ? 8 : 4;
    let next = 28 + w.readUInt32LE(20);
    for (let i = 0; i < w.readUInt32LE(8); i++) {
      const f = next;
      next += 8 + w.readUInt32LE(f);
      if (w.readUInt32LE(f + 4) !== 0x36) continue;
      const base = f + 12;
      const x = w.readFloatLE(base + 20), y = w.readFloatLE(base + 24), z = w.readFloatLE(base + 28);
      const count = n => w.readUInt16LE(base + 72 + 2 * n);
      const start = vertices.length / 3, scale = 2 ** -count(9);
      let p = base + 92;
      for (let v = 0; v < count(0); v++, p += 6) {
        vertices.push(x + w.readInt16LE(p) * scale, z + w.readInt16LE(p + 4) * scale,
          y + w.readInt16LE(p + 2) * scale);
      }
      p += uvSize * count(1) + 3 * count(2) + 4 * count(3);
      if (p + 8 * count(4) > next) throw Error('Unsupported mesh layout');
      for (let t = 0; t < count(4); t++, p += 8) {
        if (w.readUInt16LE(p) & 0x10) continue;
        // The client's clockwise faces become CCW after swapping Y/Z.
        for (const j of [2, 4, 6]) {
          const index = w.readUInt16LE(p + j);
          if (index >= count(0)) throw Error('Invalid mesh index');
          indices.push(start + index);
        }
      }
    }
  }
  if (!indices.length) throw Error('Missing static geometry for ' + file);
  return { vertices, indices };
}
