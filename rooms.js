// Furnishes rooms. A room is a rectangle on one floor plus the cells that must stay walkable:
// { kind, y, x0, x1, z0, z1, keep: [[x, z], ...] }. Pieces are described relative to a wall and only
// placed where they fit, leave windows clear, and leave every kept cell connected.
function decorator(K, o, Q) {
  const { put, get, P, wood } = K;
  const SIDE = {
    N: { len: r => r.x1 - r.x0 + 1, at: (r, a, d) => [r.x0 + a, r.z0 + d], f: { in: 'south', out: 'north', L: 'west', R: 'east' } },
    S: { len: r => r.x1 - r.x0 + 1, at: (r, a, d) => [r.x0 + a, r.z1 - d], f: { in: 'north', out: 'south', L: 'west', R: 'east' } },
    W: { len: r => r.z1 - r.z0 + 1, at: (r, a, d) => [r.x0 + d, r.z0 + a], f: { in: 'east', out: 'west', L: 'north', R: 'south' } },
    E: { len: r => r.z1 - r.z0 + 1, at: (r, a, d) => [r.x1 - d, r.z0 + a], f: { in: 'west', out: 'east', L: 'north', R: 'south' } },
  };
  const OPP = { N: 'S', S: 'N', W: 'E', E: 'W' };
  const inside = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  const clear = (x, y, z) => { const b = get(x, y, z); return !b || /carpet|_door/.test(b.n); };
  const kept = (r, x, z) => r.keep.some(k => k[0] === x && k[1] === z);
  const connected = (r, also) => {
    const seen = new Set(), todo = [r.keep[0]], key = (x, z) => x + ',' + z;
    seen.add(key(...r.keep[0]));
    while (todo.length) {
      const [x, z] = todo.pop();
      for (const [a, b] of [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]])
        if (inside(r, a, b) && !seen.has(key(a, b)) && clear(a, r.y, b) && clear(a, r.y + 1, b)) { seen.add(key(a, b)); todo.push([a, b]); }
    }
    return r.keep.every(k => seen.has(key(...k))) && (!also || !also.length || also.some(k => seen.has(key(...k))));
  };
  // cells: [x, height, z, block, props]; all or nothing
  const attempt = (r, cells, reach) => {
    for (const [x, h, z] of cells) if (!inside(r, x, z) || get(x, r.y + h, z) || (h < 2 && kept(r, x, z))) return false;
    for (const [x, h, z, n, p] of cells) put(x, r.y + h, z, n, p);
    if (connected(r, reach)) return true;
    for (const [x, h, z] of cells) put(x, r.y + h, z, 'air');
    return false;
  };
  const spots = (n, how) => {
    const l = Array.from({ length: Math.max(0, n) }, (_, i) => i);
    if (how === 'corner') { const flip = Q.next() < .5 ? 1 : -1; return l.sort((a, b) => Math.min(a, n - 1 - a) - Math.min(b, n - 1 - b) || (a - b) * flip); }   // no dice inside a sort: browsers would disagree
    if (how === 'center') return l.sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2));
    if (typeof how === 'number') return l.sort((a, b) => Math.abs(a - how) - Math.abs(b - how));
    return l.map(v => [Q.next(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  };
  const shuffled = l => l.map(v => [Q.next(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  // piece: { w, c: [[along, depth, height, block, props, optional]], reach: [[along, depth]] }
  const place = (r, piece, how = 'corner', sides = shuffled(['N', 'S', 'W', 'E'])) => {
    for (const s of sides) {
      const S = SIDE[s];
      next: for (const i of spots(S.len(r) - piece.w + 1, how)) {
        const cells = [];
        for (let a = 0; a < piece.w; a++) {        // needs a real wall behind it
          const [x, z] = S.at(r, i + a, -1), b = get(x, r.y, z);
          if (!b || /_door|fence|campfire|stairs|_pane/.test(b.n)) continue next;
        }
        for (const [a, d, h, n, p, opt] of piece.c) {
          const [x, z] = S.at(r, i + a, d);
          if (h && d === 0) { const [bx, bz] = S.at(r, i + a, -1), w = get(bx, r.y + h, bz); if (!w || /_pane|_door/.test(w.n)) { if (opt) continue; continue next; } }
          const q = p && { ...p }; if (q?.facing && S.f[q.facing]) q.facing = S.f[q.facing];
          cells.push([x, h, z, n, q]);
        }
        if (attempt(r, cells, piece.reach?.map(([a, d]) => S.at(r, i + a, d)))) return { side: s, at: i + (piece.w - 1) / 2 };
      }
    }
    return null;
  };

  // ---- pieces
  const st = (facing, w = dark) => [w + '_stairs', { facing, half: 'bottom', shape: 'straight' }];
  const slab = (w = dark) => [w + '_slab', { type: 'top' }], barrel = ['barrel', { facing: 'in' }], up = ['barrel', { facing: 'up' }];
  const lamp = ['lantern', { hanging: 'false' }], leaf = { persistent: 'true' };
  const pots = ['potted_fern', 'potted_poppy', 'potted_blue_orchid', 'potted_cactus', 'potted_azalea_bush'], pot = () => [Q.pick(pots)];
  const under = P.floor.replace('_planks', '');       // furniture should stand out from the floor
  const sofaWood = Q.pick(['dark_oak', 'spruce', 'birch', 'mangrove', 'warped', 'crimson'].filter(w => w !== under)), dark = Q.pick(/dark|spruce/.test(under) ? ['birch', 'oak'] : ['dark_oak', 'spruce']);
  const PIECE = {
    sofa: n => ({ w: n + 2, c: [[0, 0, 0, ...up], [0, 0, 1, ...lamp], ...Array.from({ length: n }, (_, i) => [i + 1, 0, 0, ...st('out', sofaWood)]), [n + 1, 0, 0, ...up], [n + 1, 0, 1, ...pot(), undefined, true], ...Array.from({ length: Math.max(1, n - 1) }, (_, i) => [i + 1, 2, 0, ...slab(dark)])], reach: [[1, 1]] }),
    loveseat: () => ({ w: 3, c: [[0, 0, 0, ...st('out', sofaWood)], [1, 0, 0, ...st('out', sofaWood)], [2, 0, 0, ...up], [2, 0, 1, ...lamp]], reach: [[0, 1]] }),
    armchair: () => ({ w: 2, c: [[0, 0, 0, ...st('out', sofaWood)], [1, 0, 0, ...slab(dark)], [1, 0, 1, ...pot(), undefined, true]], reach: [[0, 1]] }),
    tv: () => ({ w: 5, c: [[0, 0, 0, 'note_block'], [4, 0, 0, 'note_block'], ...[1, 2, 3].flatMap(a => [[a, 0, 0, ...slab(dark)], [a, 0, 1, 'black_concrete']])] }),
    tvSmall: () => ({ w: 3, c: [0, 1, 2].flatMap(a => [[a, 0, 0, ...slab(dark)], ...(a === 1 ? [[a, 0, 1, 'black_concrete']] : [[a, 0, 1, ...pot(), undefined, true]])]) }),
    books: n => ({ w: n, c: Array.from({ length: n }, (_, a) => [0, 1, 2].map(h => [a, 0, h, 'bookshelf'])).flat() }),
    shelf: () => ({ w: 2, c: [[0, 0, 0, 'bookshelf'], [1, 0, 0, 'bookshelf'], [0, 0, 1, ...pot(), undefined, true], [1, 0, 1, ...lamp]] }),
    tree: () => ({ w: 1, c: [[0, 0, 0, 'composter'], [0, 0, 1, Q.pick(['oak_leaves', 'flowering_azalea_leaves', 'spruce_leaves']), leaf]] }),
    floorlamp: () => ({ w: 1, c: [[0, 0, 0, dark + '_fence'], [0, 0, 1, dark + '_fence'], [0, 0, 2, ...lamp]] }),
    piano: () => ({ w: 3, c: [[0, 0, 0, 'note_block'], [1, 0, 0, 'note_block'], [2, 0, 0, 'note_block'], [0, 0, 1, dark + '_planks'], [1, 0, 1, dark + '_planks'], [2, 0, 1, dark + '_planks'], [1, 1, 0, ...st('in', dark)]], reach: [[0, 1], [2, 1]] }),
    sideboard: n => ({ w: n, c: Array.from({ length: n }, (_, a) => [[a, 0, 0, ...barrel], a % 2 ? [a, 0, 1, ...lamp] : [a, 0, 1, ...pot(), undefined, true]]).flat() }),
    desk: () => ({ w: 3, c: [[0, 0, 0, ...slab()], [1, 0, 0, ...slab()], [2, 0, 0, ...barrel], [0, 0, 1, ...pot(), undefined, true], [2, 0, 1, ...lamp], [1, 1, 0, ...st('in')], [0, 0, 2, 'bookshelf', undefined, true], [1, 0, 2, 'bookshelf', undefined, true]], reach: [[0, 1], [2, 1], [1, 2]] }),
    bed2: c => ({ w: 4, c: [[0, 0, 0, ...up], [0, 0, 1, ...lamp], [3, 0, 0, ...up], [3, 0, 1, ...pot(), undefined, true], ...[1, 2].flatMap(a => [[a, 0, 0, c + '_bed', { facing: 'out', part: 'head', occupied: 'false' }], [a, 1, 0, c + '_bed', { facing: 'out', part: 'foot', occupied: 'false' }], [a, 0, 1, dark + '_trapdoor', { facing: 'in', half: 'bottom', open: 'true' }, true]])], reach: [[0, 1], [3, 1]] }),
    bed1: c => ({ w: 2, c: [[0, 0, 0, c + '_bed', { facing: 'out', part: 'head', occupied: 'false' }], [0, 1, 0, c + '_bed', { facing: 'out', part: 'foot', occupied: 'false' }], [1, 0, 0, ...up], [1, 0, 1, ...lamp]], reach: [[1, 1]] }),
    dresser: () => ({ w: 3, c: [[0, 0, 0, ...barrel], [1, 0, 0, ...barrel], [2, 0, 0, ...barrel], [0, 0, 1, ...pot(), undefined, true], [2, 0, 1, ...lamp]], reach: [[1, 1]] }),
    wardrobe: () => ({ w: 2, c: [0, 1].flatMap(a => [[a, 0, 0, ...barrel], [a, 0, 1, ...barrel], [a, 0, 2, dark + '_planks']]), reach: [[0, 1]] }),
    chest: () => ({ w: 2, c: [[0, 0, 0, 'chest', { facing: 'in' }], [1, 0, 0, Q.pick(['crafting_table', 'loom', 'jukebox', 'bookshelf']), undefined]], reach: [[0, 1]] }),
    tub: n => ({ w: n, c: Array.from({ length: n }, (_, a) => [a, 0, 0, 'water_cauldron', { level: '3' }]), reach: [[0, 1], [n - 1, 1]] }),
    toilet: () => ({ w: 1, c: [[0, 0, 0, ...st('out', 'smooth_quartz')]], reach: [[0, 1]] }),
    vanity: n => ({ w: n, c: Array.from({ length: n }, (_, a) => [[a, 0, 0, ...(a % 2 ? ['water_cauldron', { level: '3' }] : [P.cab])], [a, 0, 1, ...(a % 2 ? ['white_wall_banner', { facing: 'in' }] : lamp), true]]).flat(), reach: [[1, 1]] }),
    towel: () => ({ w: 1, c: [[0, 0, 0, ...barrel], [0, 0, 1, ...barrel, true], [0, 0, 2, ...pot(), undefined, true]] }),
    washer: () => ({ w: 3, c: [[0, 0, 0, 'blast_furnace', { facing: 'in' }], [1, 0, 0, 'furnace', { facing: 'in' }], [2, 0, 0, 'water_cauldron', { level: '3' }], [0, 0, 2, ...barrel, true], [1, 0, 2, ...barrel, true]], reach: [[0, 1], [1, 1]] }),
    bench: () => ({ w: 4, c: [[0, 0, 0, 'smithing_table'], [1, 0, 0, 'crafting_table'], [2, 0, 0, ...slab()], [3, 0, 0, ...barrel], [0, 0, 2, ...barrel, true], [1, 0, 2, ...barrel, true], [3, 0, 1, ...lamp]], reach: [[1, 1]] }),
    rack: () => ({ w: 3, c: [0, 1, 2].flatMap(a => [0, 1, 2].map(h => [a, 0, h, ...((a + h) % 3 === 1 ? [dark + '_planks'] : barrel)])) }),
    bar: () => ({ w: 4, c: [...[0, 1, 2, 3].map(a => [a, 0, 0, ...(a === 2 ? ['water_cauldron', { level: '3' }] : [P.cab])]), [0, 0, 1, ...pot(), undefined, true], [0, 0, 2, ...barrel, true], [1, 0, 2, 'bookshelf', undefined, true], [2, 0, 2, 'bookshelf', undefined, true], [3, 0, 2, ...barrel, true], [3, 0, 1, ...lamp]], reach: [[1, 1]] }),
  };
  const cols = ['red', 'blue', 'light_gray', 'yellow', 'green', 'cyan', 'white', 'orange', 'gray', 'light_blue'], beds = shuffled(cols);
  // a rug under whatever stands in the middle; never lifts furniture
  const rug = (r, x0, z0, x1, z1, col) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (inside(r, x, z) && !get(x, r.y, z)) put(x, r.y, z, col + '_carpet'); };
  const middle = r => [Math.round((r.x0 + r.x1) / 2), Math.round((r.z0 + r.z1) / 2)];
  // free-standing group, tried from the middle outwards
  const island = (r, w, d, cellsAt, near) => {
    const q = r.zone || r, [mx, mz] = near || middle(q), c = [];       // zone narrows where it may stand
    for (let x = q.x0; x + w - 1 <= q.x1; x++) for (let z = q.z0; z + d - 1 <= q.z1; z++) c.push([(x + (w - 1) / 2 - mx) ** 2 + (z + (d - 1) / 2 - mz) ** 2, x, z]);
    for (const [, x, z] of c.sort((a, b) => a[0] - b[0])) if (attempt(r, cellsAt(x, z), [[x - 1, z], [x + w, z], [x, z - 1], [x, z + d]])) return [x, z];
    return null;
  };
  const table = r => {            // dining table along the longer side with chairs down both sides
    const W = r.x1 - r.x0 + 1, D = r.z1 - r.z0 + 1;
    for (const [n, wide] of [[4, W >= D], [3, W >= D], [3, W < D], [2, W >= D], [2, W < D]]) for (const t of [2, 1]) {
      const make = (x, z) => {
        const c = [];
        for (let i = 0; i < n; i++) {
          for (let j = 1; j <= t; j++) { const q = wide ? [x + i, z + j] : [x + j, z + i]; c.push([q[0], 0, q[1], ...slab(dark)]); }
          const a = wide ? [x + i, z] : [x, z + i], b = wide ? [x + i, z + t + 1] : [x + t + 1, z + i];
          c.push([a[0], 0, a[1], ...st(wide ? 'north' : 'west', dark)], [b[0], 0, b[1], ...st(wide ? 'south' : 'east', dark)]);
        }
        const m = wide ? [x + 1, z + 1] : [x + 1, z + 1]; c.push([m[0], 1, m[1], ...pot()]);
        return c;
      };
      if (island(r, wide ? n : t + 2, wide ? t + 2 : n, make)) return true;
    }
    return false;
  };
  const lounge = (r, col) => {    // sofa and TV on facing walls
    const across = shuffled(['N', 'S', 'W', 'E']).sort((a, b) => SIDE[b].len(r) - SIDE[a].len(r));
    for (const n of [4, 3, 2]) for (const s of across) {
      const p = place(r, PIECE.sofa(n), 'center', [s]);
      if (!p) continue;
      place(r, PIECE.tv(), Math.round(p.at - 2), [OPP[s]]) || place(r, PIECE.tvSmall(), Math.round(p.at - 1), [OPP[s]]) || place(r, PIECE.tvSmall());
      const S = SIDE[s], a = S.at(r, Math.round(p.at) - 2, 1), b = S.at(r, Math.round(p.at) + 2, 3);
      rug(r, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), col);
      return true;
    }
    return place(r, PIECE.loveseat(), 'center');
  };
  const circle = (r, col) => {    // two sofas facing each other over a coffee table, for the middle of a big room
    for (const wide of shuffled([true, false])) {
      const spot = island(r, wide ? 5 : 4, wide ? 4 : 5, (x, z) => {
        const c = [], at = (a, b) => wide ? [x + b, z + a] : [x + a, z + b];
        for (let b = 1; b < 4; b++) { const p = at(0, b), q = at(3, b); c.push([p[0], 0, p[1], ...st(wide ? 'north' : 'west', sofaWood)], [q[0], 0, q[1], ...st(wide ? 'south' : 'east', sofaWood)]); }
        for (const a of [0, 3]) { const p = at(a, 0); c.push([p[0], 0, p[1], ...up], [p[0], 1, p[1], ...lamp]); }
        return c;
      });
      if (!spot) continue;
      const [x, z] = spot, m = wide ? [x + 2, z + 1] : [x + 1, z + 2];
      attempt(r, [[m[0], 0, m[1], ...slab()], [m[0], 1, m[1], ...pot()]]);
      rug(r, x - 1, z - 1, x + (wide ? 5 : 4), z + (wide ? 4 : 5), col);
      return true;
    }
    return false;
  };
  const hearth = (r, lz, col) => { // sofa facing a fireplace on the west wall
    for (const x of [r.x0 + 4, r.x0 + 3]) {
      const c = [-1, 0, 1].map(d => [x, 0, lz + d, ...st('east', sofaWood)]);
      for (const d of [-2, 2]) if (lz + d >= r.z0 && lz + d <= r.z1) c.push([x, 0, lz + d, ...up], [x, 1, lz + d, ...lamp]);
      if (x > r.x0 + 3) c.push([x - 2, 0, lz, ...slab(dark)], [x - 2, 0, lz + 1, ...slab(dark)]);
      if (attempt(r, c, [[x - 1, lz]])) { rug(r, x - 3, lz - 2, x - 1, lz + 2, col); return true; }
    }
    return false;
  };
  const kitchen = (r, open) => {
    const run = [], bad = x => { const b = get(x, r.y, r.z0 - 1); return !b || /_door/.test(b.n); };
    for (let x = r.x0; x <= r.x1; x++) if (!bad(x) && !kept(r, x, r.z0) && !(kept(r, x, r.z0 + 1) && open && x === r.x1)) run.push(x); else if (run.length) break;
    const glass = x => /_pane/.test(get(x, r.y + 1, r.z0 - 1)?.n || ''), win = run.filter(glass);
    const sink = win.length ? win[win.length >> 1] : run[2], solid = run.filter(x => !glass(x) && x !== run[0]);
    const stove = solid.filter(x => Math.abs(x - sink) > 1).pop() ?? solid.pop() ?? run[1];
    run.forEach((x, i) => {
      const one = i === 0 ? [[x, 0, r.z0, 'iron_block'], [x, 1, r.z0, 'iron_block']] : x === sink ? [[x, 0, r.z0, 'water_cauldron', { level: '3' }]] : x === stove ? [[x, 0, r.z0, 'smoker', { facing: 'south', lit: 'false' }]] : [[x, 0, r.z0, P.cab]];
      if (!glass(x)) one.push(x === stove ? [x, 2, r.z0, 'smooth_stone_slab', { type: 'top' }] : [x, 2, r.z0, P.cab]);
      else if (x !== sink && Q.chance(.5)) one.push([x, 1, r.z0, ...pot()]);
      attempt(r, one);
    });
    for (let z = r.z0 + 1; z <= r.z0 + 3; z++) attempt(r, [[r.x0, 0, z, z === r.z0 + 2 ? P.cab : P.cab]]);      // the L
    const D = r.z1 - r.z0 + 1, w = Math.min(4, r.x1 - r.x0 - 2);
    if (w > 1 && D >= 5 && !r.eat) attempt(r, Array.from({ length: w }, (_, i) => [[r.x0 + 2 + i, 0, r.z0 + 2, P.cab], [r.x0 + 2 + i, 0, r.z0 + 3, ...st('south')]]).flat().concat([[r.x0 + 2, 1, r.z0 + 2, ...pot()]]), [[r.x0 + 2, r.z0 + 1]]);
    place(r, { w: 2, c: [0, 1].flatMap(a => [[a, 0, 0, ...barrel], [a, 0, 1, ...barrel], [a, 0, 2, 'bookshelf']]), reach: [[0, 1]] }, 'corner', ['S', 'E']);
  };
  const car = (r, cx, zEnd) => {  // three wide, five long, nose to the back wall
    const paint = Q.pick(['red', 'blue', 'light_gray', 'white', 'green', 'gray']) + '_concrete', c = [];
    for (let z = 0; z < 5; z++) for (let x = -1; x <= 1; x++) {
      const zz = zEnd - 4 + z;
      c.push([cx + x, 0, zz, x && (z === 1 || z === 3) ? 'black_concrete' : (z === 0 || z === 4) && !x ? 'iron_block' : paint]);
      if (z > 0 && z < 4) c.push([cx + x, 1, zz, 'gray_stained_glass']);
      if (z === 2 || z === 3) c.push([cx + x, 2, zz, 'smooth_stone_slab', { type: 'bottom' }]);
    }
    return attempt(r, c, [[cx + 2, zEnd - 2], [cx - 2, zEnd - 2]]);
  };

  // ---- what goes in each kind of room
  const extras = (r, list, goal) => {     // keep adding pieces until the room is comfortably full
    const area = (r.x1 - r.x0 + 1) * (r.z1 - r.z0 + 1), used = () => { let n = 0; for (let x = r.x0; x <= r.x1; x++) for (let z = r.z0; z <= r.z1; z++) if (!clear(x, r.y, z)) n++; return n / area; };
    for (let round = 0; round < 3; round++) for (const f of shuffled(list)) { if (used() >= goal) return; place(r, f()); }
  };
  const col = () => Q.pick(cols);
  const DO = {
    living: r => { const c = P.rug; if (!(r.fire && hearth(r, r.fire, c))) lounge(r, c); const wide = r.x1 - r.x0 + 1; if (wide >= 11) circle(r, c); if (wide >= 19) circle(r, c); if (r.fire) place(r, PIECE.tvSmall()); extras(r, [() => PIECE.books(3), PIECE.armchair, PIECE.tree, PIECE.piano, PIECE.floorlamp, () => PIECE.sideboard(3), PIECE.loveseat, PIECE.shelf, PIECE.armchair, () => PIECE.books(2)], .36); },
    family: r => { DO.living(r); },
    den: r => { lounge(r, col()); place(r, PIECE.bar()); extras(r, [() => PIECE.books(2), PIECE.armchair, PIECE.tree, PIECE.desk, PIECE.shelf, PIECE.floorlamp], .42); },
    game: r => {
      island(r, 2, 4, (x, z) => [0, 1].flatMap(a => [0, 1, 2, 3].flatMap(b => [[x + a, 0, z + b, ...slab(dark)], [x + a, 1, z + b, 'green_carpet']]))) || island(r, 4, 2, (x, z) => [0, 1, 2, 3].flatMap(a => [0, 1].flatMap(b => [[x + a, 0, z + b, ...slab(dark)], [x + a, 1, z + b, 'green_carpet']])));
      place(r, PIECE.bar()); place(r, PIECE.loveseat()); extras(r, [PIECE.tvSmall, () => PIECE.books(2), PIECE.armchair, PIECE.tree, PIECE.shelf], .4);
    },
    kitchen: r => { kitchen(r, r.open); if (r.eat) table({ ...r, zone: { x0: r.x0 + 1, x1: r.x1, z0: r.z0 + 2, z1: r.z1 } }); extras(r, [PIECE.tree, PIECE.towel, () => PIECE.sideboard(2)], .42); },
    sun: r => { place(r, PIECE.loveseat(), 'center'); extras(r, [PIECE.armchair, PIECE.tree, PIECE.tree, PIECE.floorlamp], .4); soft(r); },
    dining: r => { table(r); extras(r, [() => PIECE.sideboard(3), PIECE.tree, () => PIECE.sideboard(2), PIECE.floorlamp], .45); },
    main: r => { place(r, PIECE.bed2(beds.pop()), 'center') || place(r, PIECE.bed1(col())); extras(r, [PIECE.dresser, PIECE.wardrobe, PIECE.armchair, PIECE.desk, PIECE.tree, PIECE.shelf, PIECE.tvSmall], .48); soft(r); },
    bedroom: r => { const c = beds.pop() || col(); if (!(r.x1 - r.x0 > 4 && Q.chance(.5) && place(r, PIECE.bed2(c), 'center'))) { place(r, PIECE.bed1(c)); if (Q.chance(.35)) place(r, PIECE.bed1(c)); } place(r, PIECE.desk()); extras(r, [PIECE.dresser, () => PIECE.books(2), PIECE.chest, PIECE.wardrobe, PIECE.tree, PIECE.shelf], .48); soft(r); },
    study: r => { place(r, PIECE.desk(), 'center'); place(r, PIECE.books(3)); extras(r, [() => PIECE.books(2), PIECE.armchair, PIECE.tree, PIECE.shelf, PIECE.floorlamp, PIECE.loveseat], .46); soft(r); },
    bath: r => { place(r, PIECE.tub(3)) || place(r, PIECE.tub(2)); place(r, PIECE.vanity(3), 'center') || place(r, PIECE.vanity(2)); place(r, PIECE.toilet()); if ((r.x1 - r.x0) > 2) place(r, PIECE.towel()); soft(r, 'white'); },
    half: r => { place(r, PIECE.vanity(2)); place(r, PIECE.toilet()); if (Q.chance(.6)) place(r, PIECE.tub(2)); place(r, PIECE.towel()); },
    laundry: r => { place(r, PIECE.washer()); extras(r, [PIECE.rack, PIECE.towel, () => PIECE.sideboard(2)], .45); },
    shop: r => { place(r, PIECE.bench()); extras(r, [PIECE.rack, PIECE.chest, PIECE.rack, () => PIECE.sideboard(3)], .45); },
    garage: r => { for (const cx of r.cars) car(r, cx, r.z1 - 1) || car(r, cx, r.z1); place(r, PIECE.bench()); extras(r, [PIECE.rack, PIECE.chest, PIECE.towel, PIECE.rack], .55); },
  };
  const soft = (r, c) => { const [x, z] = middle(r); rug(r, x - 1, z - 1, x + 1, z + 1, c || col()); };
  return {
    room: r => { r.keep = r.keep.filter(k => inside(r, ...k)); DO[r.kind](r); },
    runner: (y, x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (!get(x, y, z)) put(x, y, z, P.rug + '_carpet'); },
    // a walk-in-reach closet in the corner of a bedroom, on the hall side
    closet: (y, x0, x1, z, dir, wall, top) => {
      const fx = x0 - 1;
      for (let h = 0; h < top; h++) { put(fx, y + h, z, wall); for (let x = fx; x <= x1; x++) put(x, y + h, z + dir, wall); }
      const f = dir > 0 ? 'south' : 'north', m = x0 + 1;
      for (const [h, half] of [[0, 'lower'], [1, 'upper']]) put(m, y + h, z + dir, 'oak_door', { half, facing: f, hinge: 'left', open: 'false' });
      for (const x of [x0, x1]) { put(x, y, z, 'chest', { facing: f }); }
      for (let x = x0; x <= x1; x++) put(x, y + 2, z, dark + '_planks');
      return [m, z + 2 * dir];
    },
  };
}
if (typeof module !== 'undefined') module.exports = { decorator };
