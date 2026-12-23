"""Build generalized contour layers from a directory of EQL maps.
从游戏 maps 目录提取简化轮廓和默认出口。 Python 3.10+
"""
import base64
import json
import re
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
directory = Path(sys.argv[1])
source = (ROOT / 'quests.js').read_text('utf8')
zones = json.loads(source.split('const ZONES = ')[1].split(';\n')[0])


def project(zone):
    # A map file stores (-X, -Y, Z). Quantize the plan, group heights
    # and discard colors, tiny details, overlaps and all custom labels.
    contours = set()
    for line in (directory / (zone + '.txt')).read_text('latin1').splitlines():
        if not line.startswith('L '):
            continue
        ax, ay, az, bx, by, bz = map(float, line[2:].split(',')[:6])
        a = (round(ax / 2), round(ay / 2))
        b = (round(bx / 2), round(by / 2))
        if a != b:
            contours.add((*min(a, b), *max(a, b), round((az + bz) / 16)))
    assert contours, zone
    exits = []
    layer = directory / (zone + '_1.txt')
    if layer.exists():
        for line in layer.read_text('latin1').splitlines():
            if not line.startswith('P '):
                continue
            fields = line[2:].split(',', 7)
            if len(fields) != 8:
                continue
            label = fields[-1].strip().replace('_', ' ')
            if not re.match('^(?:portal )?to ', label, re.I):
                continue
            x, y, z = map(float, fields[:3])
            name = re.sub('^(?:portal )?to ', '', label, flags=re.I)
            if '(ferry to ship)' in name:
                continue
            name = name.replace('boat or translocator', 'translocator')
            exits.append([round(-y), round(-x), round(z), name.replace('Firiona Vie', "Tomar's Terrorfields")])
    if zone == 'oot':
        exits.append([262, -9202, 2, 'East Freeport / Butcherblock (translocator)'])
    packed = b''.join(struct.pack('<5h', *edge) for edge in sorted(contours))
    return [exits, base64.b64encode(packed).decode()]


atlas = {z: project(z) for z in sorted(zones)}
(ROOT / 'maps.js').write_text('const MAPS = {\n' + ',\n'.join(
    json.dumps(k) + ':' + json.dumps(v) for k, v in atlas.items()) + '\n};\n', 'utf8')
print(len(atlas), 'zones / 区域')
