'use strict';
const cache = new Map();
let view = null;
let loadingMaps = true;
function mapsSettled() {
  loadingMaps = false;
  panel();
}
function retryMap() {
  if (loadingMaps || typeof MAPS !== 'undefined') return;
  loadingMaps = true;
  panel();
  const script = document.createElement('script');
  script.src = $('#map-data').src;
  script.onload = script.onerror = () => {
    script.remove();
    mapsSettled();
  };
  document.head.append(script);
}
// Keep the instance trigger visible even if this visit starts inside the
// plane. Its coordinates come from the same zone line used for navigation.
const planeGate = (z) => GATES[ZONES[z]][0].slice(1).join(', ');
const travel = {
  airplane: [
    'Click the sphere in East Freeport bay at ' + planeGate('airplane') + '. On island 1 buy Efreeti’s Key at 1386,601 for the quest room pad at 1612,533. Return at 1471,646. For the outer islands kill a thunder spirit princess for Key of the Misplaced and use the pad at 1360,370. Get keys before the Necromancer starts NEC21, which makes a thunder spirit princess leave. Kill each boss for the next key. Island 2 Protector of Sky → Key of Misfortune. Island 3 Gorgalosk → Key of Beasts. Island 4 Keeper of Souls → Avian Key. Island 5 The Spiroc Lord → Key of the Swarm. On island 6 kill the central Bzzazzt and its successive spawns through Bazzt Zzzt for Key of Scale. Use the exits below.',
    '在 East Freeport 海湾 ' + planeGate('airplane') + ' 点击传送球。第 1 岛在 1386,601 买 Efreeti’s Key，点击 1612,533 的传送台去任务房，在 1471,646 返回。前往外岛需击杀 a thunder spirit princess 取得 Key of the Misplaced，再点 1360,370 的传送台。死灵法师做 NEC21 会让 a thunder spirit princess 离开，请先拿齐钥匙。其余各岛击杀首领取钥匙。第 2 岛 Protector of Sky → Key of Misfortune，第 3 岛 Gorgalosk → Key of Beasts，第 4 岛 Keeper of Souls → Avian Key，第 5 岛 The Spiroc Lord → Key of the Swarm。第 6 岛击杀中央的 Bzzazzt 和依次分裂出的敌人，直到击杀 Bazzt Zzzt 取得 Key of Scale。逐岛出口见下方。',
  ],
  hateplane: [
    'Oasis tower ' + planeGate('hateplane') + '. Sword for normal zone, Hail voidling and say {danger} for raid. Gate out.',
    'Oasis 塔顶 ' + planeGate('hateplane') + '。普通区点剑，团本 Hail voidling 说 {danger}。用 Gate 离开。',
  ],
  fearplane: [
    'Feerrott ' + planeGate('fearplane') + '. One-way gate for normal Fear. Hail voidling and say {danger} for raid. Bring Gate.',
    'Feerrott ' + planeGate('fearplane') + '。普通区走单向门，团本 Hail voidling 说 {danger}。准备 Gate。',
  ],
  citymist: [
    'Captain of the Guard near −101,−540 drops A Stone Key for palace 0,337. Key of Torsis or lockpick for elevator at 0,442.',
    '−101,−540 附近 Captain of the Guard 掉 A Stone Key，开 0,337 的宫殿门。0,442 电梯用 Key of Torsis 或开锁。',
  ],
  chardok: [
    'For A Metal Pipe (Fi), kill an iksar betrayer by the bridge in normal Chardok. Click the castle door at −520,824 for the Royals instance. Bring lockpicking at −651,1129.',
    '要拿 A Metal Pipe (Fi)，在普通区桥边击杀 an iksar betrayer。要进王室实例，点击 −520,824 的城堡门。−651,1129 需要开锁。',
  ],
  kedge: [
    'Use water breathing before diving to the entrance. Inside, hail the voidling and say {danger} for the raid.',
    '入口在水下，先上水呼吸。进去后 Hail voidling 说 {danger} 开团本。',
  ],
  hole: [
    'Use the Hole Key at the submerged door in Paineel or get help opening it.',
    'Paineel 的水下门需用 Hole Key，缺钥可请人开门。',
  ],
  karnor: [
    'See the Voidling for the Drusella Sathir raid. Verify the boss before committing to a lockout.',
    '找 Voidling 选择 Drusella Sathir 团本，锁定前核对首领。',
  ],
  sebilis: [
    'Check raid availability before clearing to Trakanon.',
    '打 Trakanon 前查团本锁定。',
  ],
  timorous: [
    'The underwater tunnel to the hidden cove starts at −11530,−3728.',
    '隐湾水下入口在 −11530,−3728。',
  ],
  skyfire: [
    'At the entrance to Veeshan’s Peak (2714,2889), hail the Voidling and say {danger} for Guardians of the Peak. The Cleric fight with Zordakalicus Ragefire (C12) takes place in the normal zone.',
    '在 Veeshan’s Peak 门前 2714,2889 找 Voidling，Hail 后说 {danger} 开启 Guardians of the Peak 团本。牧师在普通区完成击杀 Zordakalicus Ragefire 的事件（C12）。',
  ],
};
let origin = '';
function directions(from, to) {
  const trip = from && bestTrip([arrivals([{ zone: from, cost: 0 }])], byId[focus]);
  const legs = from
    ? trip?.gates.map(g => [g.from, g.exit, g.to])
    : GATES[to].map(([name, ...p]) => [name, p, to]);
  if (!legs)
    return L(
      'No mapped route. Gate or port to a nearby zone, then choose that origin.',
      '没有连通的标记路线。回城或传到邻区后重选起点。',
    );
  if (!legs.length) return L('Already in this zone.', '已在本区。');
  return (
    '<p>' +
    L(
      'Use these coordinates in the departure zone. Talk to marked translocators. Check keys and faction.',
      '在出发区域前往下列坐标，标注传送人时找 NPC 传送。注意门锁和阵营条件。',
    ) +
    '</p>' +
    legs
      .map(
        ([name, p, dest]) =>
          '<p>' + link(name) + ' <span class="loc">' + p.join(', ') + '</span>' +
          gateTip(name, dest, p) + ' → ' + link(dest) + '</p>',
      )
      .join('')
  );
}
function access(z) {
  const to = ZONES[z];
  return (
    '<details><summary>' +
    L('Routes without wizard or druid ports', '不靠巫师或德鲁伊传送怎么走') +
    '</summary><select id="from" aria-label="' + L('Departure zone', '出发区域') + '">' +
    option('', L('All nearby entrances', '所有相邻入口'), !origin) +
    Object.keys(GATES)
      .sort()
      .map((s) => option(s, s, s === origin))
      .join('') +
    '</select><div id="legs">' +
    directions(origin, to) +
    '</div></details>'
  );
}
document.addEventListener('change', (e) => {
  if (e.target.id === 'from') {
    origin = e.target.value;
    $('#legs').innerHTML = directions(origin, ZONES[byId[focus].z]);
  }
});
function panel() {
  const t = byId[focus];
  view = null;
  if (!t) {
    closeMap();
    $('#atlas').innerHTML = '';
    return;
  }
  if (anywhere(t)) {
    closeMap();
    $('#atlas').innerHTML = '<h3>' + L('Anywhere', '任意地点') + '</h3><p>' +
      L('You can combine these items where you are.', '可在当前位置合成，无需跑图。') + '</p>';
    return;
  }
  const z = t.z,
    peers = QUESTS.filter(
      (x) => x.z === z && !anywhere(x) && selected.includes(x.c) && x !== t && !done(x) && relevant(x, marks),
    );
  const loaded = typeof MAPS !== 'undefined';
  const exits = loaded ? MAPS[z][0] : [];
  const ports = PORTS.filter((p) => p.zone === ZONES[z]);
  $('#atlas').innerHTML =
    '<div class="row"><div><div class="over">' +
    L('Zone atlas', '区域地图') +
    '</div><h3>' +
    link(ZONES[z]) +
    '</h3></div>' +
    tip('expand', 'expand', L('Expand map', '放大地图')) +
    '</div>' +
    (!loaded
      ? '<p role="status">' + (loadingMaps
          ? L('Loading zone maps…', '正在加载区域地图…')
          : L('Map data unavailable. ', '地图数据加载失败。') + act('retryMap', L('Retry', '重试'), 'text')) + '</p>'
      : '<div id="mapwrap"><canvas aria-label="' +
    E(ZONES[z]) +
    '"></canvas><div class="north">N<img src="rose.svg" alt=""></div><div class="zoom">' +
    act('zoom:+', '+', '', 'aria-label="' + L('Zoom in', '放大') + '"') +
    act('zoom:-', '−', '', 'aria-label="' + L('Zoom out', '缩小') + '"') +
    tip('fit', 'expand', L('Fit zone', '查看全区')) +
    '</div><output>/loc Y, X, Z</output></div>') +
    '<div class="details"><div class="row">' +
    badge(t.c) +
    '<b>' +
    reference(t) +
    '</b></div>' +
    (t.p.length
      ? '<div class="points">' +
        t.p.map((p, i) => act('point:' + i, '<em>' + (i + 1) + '</em>' + coordinates(ZONES[z], p), 'loc')).join('') +
        '</div>'
      : '') +
    '<small>' +
    (!t.p.length
      ? L(
          'Zone-wide or no verified pin. Use the landmarks in this step.',
          '全区适用或无可靠定点，请按步骤中的地标寻找。',
        )
      : t.area
        ? L('Dashed rings mark search areas, not spawn guarantees.', '虚圈为搜索范围，刷新位置可能变化。')
        : L('Select a coordinate to zoom. North and west are positive.', '点击坐标放大。北、西为正。')) +
    '</small></div>' +
    (ports.length
      ? '<div class="points">' + ports.map((port) =>
          act('port:' + PORTS.indexOf(port), portName(port) + L(' port ', '落点 ') + port.point.join(', '), 'loc'),
        ).join('') + '</div>'
      : '') +
    access(z) +
    (travel[z]
      ? '<details><summary>' +
        L('Access & keys', '入口与钥匙') +
        '</summary><p>' +
        rich(L(...travel[z])) +
        '</p></details>'
      : '') +
    (exits.length
      ? '<details><summary>' +
        L('Exits & portals', '出口与传送') +
        ' · ' +
        exits.length +
        '</summary>' +
        exits
          .map((a, i) =>
            act('exit:' + i, E(a[3].replace('(translocator)', L('(Translocator)', '（传送人）'))) + '<small>' + a.slice(0, 3).join(', ') + '</small>', 'peer'),
          )
          .join('') +
        '</details>'
      : '') +
    '<div class="over peers">' +
    L('Also in this zone', '同区待办') +
    ' · ' +
    peers.length +
    '</div>' +
    peers
      .map((x) => act('jump:' + x.id, badge(x.c) + E(x.n) + (need(x).length ? '' : '<i>●</i>'), 'peer'))
      .join('') +
    '<div class="source">' +
    wikiClass(t.c) +
    ' ↗ · ' +
    act('help', L('Guide & sources', '指南与来源'), 'text') +
    '</div>';
  if (loaded) mountMap(t, peers);
  if ($('#atlas').classList.contains('expanded')) setMapExpanded(true);
}
function mountMap(t, peers) {
  const canvas = $('canvas'),
    wrap = $('#mapwrap'),
    ctx = canvas.getContext('2d');
  const z = t.z;
  if (!cache.has(z)) {
    const bytes = Uint8Array.from(atob(MAPS[z][1]), (v) => v.charCodeAt(0)),
      v = new DataView(bytes.buffer),
      edges = [];
    let x0 = Infinity,
      x1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity;
    for (let i = 0; i < bytes.length; i += 10) {
      const [x, y, b, c, h] = [0, 2, 4, 6, 8].map((j) => v.getInt16(i + j, true) * (j === 8 ? 8 : 2));
      x0 = Math.min(x0, x, b);
      x1 = Math.max(x1, x, b);
      y0 = Math.min(y0, y, c);
      y1 = Math.max(y1, y, c);
      edges.push([x, y, b, c, h]);
    }
    if (cache.size > 5) cache.delete(cache.keys().next().value);
    cache.set(z, { edges, x0, x1, y0, y1 });
  }
  const { edges, x0, x1, y0, y1 } = cache.get(z);
  let cx,
    cy,
    k,
    floor,
    marker,
    drag,
    lastHit = [],
    w,
    h;
  function size() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
  }
  function fit() {
    size();
    cx = (x0 + x1) / 2;
    cy = (y0 + y1) / 2;
    k = Math.min((w - 36) / (x1 - x0), (h - 38) / (y1 - y0));
    floor = null;
    marker = null;
    draw();
  }
  function point(p, exit = false) {
    size();
    cx = -p[1];
    cy = -p[0];
    floor = p[2] ?? floorEstimate(ZONES[z], p);
    marker = exit ? p : null;
    k = Math.max(k, Math.min(w, h) / (Math.max(x1 - x0, y1 - y0) > 8000 ? 1600 : 480));
    draw();
  }
  function zoom(f, x = w / 2, y = h / 2) {
    const prev = k;
    k = Math.min(9, Math.max(0.003, k * f));
    cx += (x - w / 2) * (1 / prev - 1 / k);
    cy += (y - h / 2) * (1 / prev - 1 / k);
    draw();
  }
  function draw() {
    size();
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio, 2);
    canvas.width = w * d;
    canvas.height = h * d;
    ctx.scale(d, d);
    const X = (x) => (x - cx) * k + w / 2,
      Y = (y) => (y - cy) * k + h / 2;
    const bounds = [cx - w / 2 / k, cx + w / 2 / k, cy - h / 2 / k, cy + h / 2 / k];
    const lines = [new Path2D(), new Path2D()];
    for (const [a, b, c, e, f] of edges) {
      if (c < bounds[0] || a > bounds[1] || Math.max(b, e) < bounds[2] || Math.min(b, e) > bounds[3])
        continue;
      const path = lines[floor != null && Math.abs(floor - f) > 55 ? 0 : 1];
      path.moveTo(X(a), Y(b));
      path.lineTo(X(c), Y(e));
    }
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.strokeStyle = light ? '#577567' : '#8eb8b1';
    ctx.globalAlpha = 0.21;
    ctx.stroke(lines[0]);
    ctx.globalAlpha = 0.83;
    ctx.stroke(lines[1]);
    ctx.globalAlpha = 1;
    lastHit = [];
    function pin(p, n, id, area) {
      const x = X(-p[1]),
        y = Y(-p[0]);
      const col = n ? '#f5c575' : '#59cdbc';
      if (area) {
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.strokeStyle = col;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath();
      ctx.arc(x, y, n ? 10 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = '#142028';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      if (n) {
        ctx.fillStyle = '#131f29';
        ctx.textAlign = 'center';
        ctx.font = 'bold 12px system-ui';
        ctx.fillText(n, x, y + 4);
      }
      lastHit.push({ x, y, id, p });
    }
    for (const peer of peers) for (const p of peer.p) pin(p, '', peer.id);
    t.p.forEach((p, i) => pin(p, i + 1, t.id, t.area));
    if (marker) pin(marker, '✦', t.id);
    $('output').textContent = floor == null ? '/loc  Y, X, Z' : 'Z ≈ ' + floor + '  ±55';
  }
  canvas.onwheel = (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.25 : 0.8, e.offsetX, e.offsetY);
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, cx, cy];
  };
  canvas.onpointermove = (e) => {
    if (drag) {
      cx = drag[2] - (e.clientX - drag[0]) / k;
      cy = drag[3] - (e.clientY - drag[1]) / k;
      draw();
    } else
      $('output').textContent =
        '/loc ' +
        Math.round(-cy - (e.offsetY - h / 2) / k) +
        ', ' +
        Math.round(-cx - (e.offsetX - w / 2) / k);
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerup = (e) => {
    if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 5) {
      const hit = lastHit.findLast((m) => Math.hypot(e.offsetX - m.x, e.offsetY - m.y) < 11);
      if (hit) {
        if (hit.id !== t.id) move(hit.id);
        else point(hit.p);
      }
    }
    drag = null;
  };
  view = { fit, zoom, point, draw };
  fit();
}
window.addEventListener('resize', () => view?.fit());
window.addEventListener('DOMContentLoaded', mapsSettled);
