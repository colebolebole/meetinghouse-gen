// Draws a set of plan sheets for one building. planSheets(H, shoot, info) returns [{ name, draw(ctx) }].
// shoot(w, h, options) returns a canvas with a flat 3D picture of the building; everything else is drawn here.
const SHEET = { w: 2000, h: 1414 };
const INK = '#2a1c18', SOFT = '#7a675d', PAPER = '#fffdf8', RED = '#a33a26';
const niceName = n => n.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());

function planSheets(H, shoot, info) {
  const F = 'Jost, Futura, "Century Gothic", sans-serif';
  const mix = (hex, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + 255 * t).toString(16).padStart(2, '0')).join('');
  const ALIAS = [[/^(.+)_(carpet|bed|wall_banner)$/, m => 'wool_' + m[1]], [/^potted/, () => 'potted'], [/cauldron/, () => 'metal'], [/^iron_trapdoor/, () => 'vent'], [/lantern|torch/, () => 'glow'], [/glass_pane/, () => 'glass'], [/campfire/, () => 'ember'], [/iron_bars/, () => 'bars']];
  const color = n => { for (const [re, f] of ALIAS) { const m = re.exec(n || ''); if (m && TEX[f(m)]) return TEX[f(m)][1]; } return base(n); };
  const base = n => (TEX[n] || TEX[(n + '').replace(/_(slab|stairs|fence|trapdoor)$/, '_planks')] || TEX[MATERIAL[(n + '').replace(/_(slab|stairs)$/, '')]] || TEX[n === 'grass_block' ? 'grass_top' : 'stone'])[1];
  const text = (g, s, x, y, size, o = {}) => { g.font = `${o.w || 400} ${size}px ${F}`; g.fillStyle = o.c || INK; g.textAlign = o.a || 'left'; g.textBaseline = o.b || 'alphabetic'; g.fillText(s, x, y); };
  const line = (g, x0, y0, x1, y1, w = 2, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const dim = (g, x0, y0, x1, y1, label) => {        // dimension line with end ticks
    const v = x0 === x1; line(g, x0, y0, x1, y1, 2, SOFT);
    for (const [x, y] of [[x0, y0], [x1, y1]]) v ? line(g, x - 9, y, x + 9, y, 2, SOFT) : line(g, x, y - 9, x, y + 9, 2, SOFT);
    g.save(); g.translate((x0 + x1) / 2, (y0 + y1) / 2); if (v) g.rotate(-Math.PI / 2);
    g.font = `500 24px ${F}`; const w = g.measureText(label).width + 18; g.fillStyle = PAPER; g.fillRect(-w / 2, -16, w, 32); text(g, label, 0, 1, 24, { a: 'center', b: 'middle', w: 500 }); g.restore();
  };
  const at = (h, x, y, z) => x < 0 || y < 0 || z < 0 || x >= h.sx || y >= h.sy || z >= h.sz ? null : h.cells[h.at(x, y, z)];
  const DIR = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };

  // ---- a floor plan straight from the block grid
  const floor = (g, sheet, bx, by, bw, bh) => {
    const { H, plain: B, plan } = sheet, r = plan.view, nx = r.x1 - r.x0 + 1, nz = r.z1 - r.z0 + 1, s = Math.floor(Math.min(bw / nx, bh / nz)), ox = bx + (bw - nx * s) / 2, oy = by + (bh - nz * s) / 2;
    const px = x => ox + (x - r.x0) * s, pz = z => oy + (z - r.z0) * s;
    const level = (x, z) => { let y = null; for (const q of plan.zones) if (x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1) y = q.y; return y; };
    const rect = (x, z, c, a = 0, b = 0, w = 1, d = 1) => { g.fillStyle = c; g.fillRect(px(x) + a * s, pz(z) + b * s, w * s + .6, d * s + .6); };
    const kind = (x, z) => {
      const y = level(x, z); if (y === null) return null;
      const a = at(B, x, y, z), b = at(B, x, y + 1, z), c = at(B, x, y + 2, z), q = at(H, x, y, z), q1 = at(H, x, y + 1, z);
      if (/_door$/.test(q?.n || '')) return 'door';
      if ([a, b, c].some(t => t?.n === 'glass_pane')) return 'window';
      if (/^(dirt|grass_block)$/.test(a?.n || '')) return 'earth';
      if (a && b && isFull(a.n) && isFull(b.n)) return a.n === 'blast_furnace' ? 'unit' : 'wall';
      if (q?.n === 'oak_planks' && q1?.n === 'oak_planks') return 'closet';
      if (a?.n === 'campfire') return 'fire';
      return 'open';
    };
    const cells = []; for (let z = r.z0; z <= r.z1; z++) for (let x = r.x0; x <= r.x1; x++) { const k = kind(x, z); if (k) cells.push([x, z, k, level(x, z)]); }
    const K = new Map(cells.map(c => [c[0] + ',' + c[1], c[2]]));
    // floors, looking down to whatever is below
    const flights = [];
    for (const [x, z, k, y] of cells) {
      let d = y - 1, b = at(B, x, d, z); while (d > y - 7 && (!b || /_fence|bars|torch|leaves|lantern/.test(b.n))) b = at(B, x, --d, z);
      const here = at(B, x, y, z), st = [y + 2, y + 1, y].map(v => at(B, x, v, z)).find(v => /_stairs$/.test(v?.n || '')) || (/_stairs$/.test(b?.n || '') ? b : null);
      if (!b && !here) continue;
      const deep = y - 1 - d, inside = x >= plan.house.x0 && x <= plan.house.x1 && z >= plan.house.z0 && z <= plan.house.z1;
      const own = plan.rooms.find(q => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1 && (!q.set || q.set.has(x + ',' + z)));
      if (own) rect(x, z, GROUPS[own.group].tint);
      else if (b && (inside || deep < 4)) rect(x, z, mix(color(b.n), b.n === 'grass_block' ? .72 : .6 + Math.min(.2, deep * .05)));
      if (st) flights.push([x, z, st.p.facing, [y + 2, y + 1, y].some(v => at(B, x, v, z) === st) ? 'Up' : 'Down', inside, deep]);
    }
    g.globalAlpha = .13; for (let x = r.x0; x <= r.x1 + 1; x++) line(g, px(x), pz(r.z0), px(x), pz(r.z1 + 1), 1); for (let z = r.z0; z <= r.z1 + 1; z++) line(g, px(r.x0), pz(z), px(r.x1 + 1), pz(z), 1); g.globalAlpha = 1;
    // stairs: treads, with an arrow for each flight
    const done = new Set();
    for (let [x, z, f, way] of flights) {
      if (done.has(x + ',' + z)) continue;
      const pack = [[x, z]]; done.add(x + ',' + z);
      for (let i = 0; i < pack.length; i++) for (const [a, b] of Object.values(DIR)) { const o = flights.find(q => q[0] === pack[i][0] + a && q[1] === pack[i][1] + b && q[2] === f); if (o && !done.has(o[0] + ',' + o[1])) { done.add(o[0] + ',' + o[1]); pack.push([o[0], o[1]]); } }
      const own = pack.map(p => flights.find(q => q[0] === p[0] && q[1] === p[1]));
      if (!own[0][4] && Math.min(...own.map(q => q[5])) > 1) continue;      // steps out in the yard, a floor below
      if (own.some(q => q[3] === 'Up')) way = 'Up';
      for (const [a, b] of pack) { rect(a, b, '#efe6da'); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(px(a), pz(b), s, s); }
      const xs = pack.map(p => p[0]), zs = pack.map(p => p[1]), cx = px((Math.min(...xs) + Math.max(...xs) + 1) / 2), cz = pz((Math.min(...zs) + Math.max(...zs) + 1) / 2);
      const [a, b] = DIR[f].map(v => way === 'Up' ? v : -v), len = (a ? Math.max(...xs) - Math.min(...xs) + 1 : Math.max(...zs) - Math.min(...zs) + 1) * s * .36;
      line(g, cx - a * len, cz - b * len, cx + a * len, cz + b * len, 3, RED);
      g.fillStyle = RED; g.beginPath(); g.moveTo(cx + a * (len + 10), cz + b * (len + 10)); g.lineTo(cx + a * (len - 6) - b * 9, cz + b * (len - 6) + a * 9); g.lineTo(cx + a * (len - 6) + b * 9, cz + b * (len - 6) - a * 9); g.fill();
      if (pack.length > 1) { g.font = `600 19px ${F}`; const w = g.measureText(way).width + 10; g.fillStyle = PAPER; g.fillRect(cx - w / 2, cz - 12, w, 24); text(g, way, cx, cz + 1, 19, { a: 'center', b: 'middle', c: RED, w: 600 }); }
    }
    // furniture, seen from above
    const item = (x, z) => { const k = K.get(x + ',' + z), y = level(x, z); if (k !== 'open' && k !== 'unit') return null; const q = at(H, x, y, z), a = at(B, x, y, z); if (k === 'unit') return q; return q && (!a || a.n !== q.n) && !/_door/.test(q.n) ? q : null; };
    const rounded = (x, z, i, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(px(x) + i * s, pz(z) + i * s, s * (1 - 2 * i), s * (1 - 2 * i), s * .16); g.fill(); };
    const disc = (x, z, rad, c) => { g.fillStyle = c; g.beginPath(); g.arc(px(x) + s / 2, pz(z) + s / 2, rad * s, 0, 7); g.fill(); };
    const side = (x, z, f, t, c, i = 0) => { const [a, b] = DIR[f]; g.fillStyle = c; g.fillRect(px(x) + (a > 0 ? 1 - t : a < 0 ? 0 : i) * s, pz(z) + (b > 0 ? 1 - t : b < 0 ? 0 : i) * s, (a ? t : 1 - 2 * i) * s, (b ? t : 1 - 2 * i) * s); };
    for (const [x, z, , y] of cells) { const q = item(x, z); if (q && /_carpet$/.test(q.n)) rect(x, z, mix(TEX['wool_' + q.n.slice(0, -7)][1], .62)); }
    for (const [x, z, , y] of cells) {
      const q = item(x, z); if (!q || /_carpet$/.test(q.n)) continue;
      const n = q.n, over = at(H, x, y + 1, z)?.n || '', wood = mix(color(n), .3);
      if (/_bed$/.test(n)) { const c = TEX['wool_' + n.slice(0, -4)][1]; rect(x, z, mix(c, .25)); if (q.p.part === 'head') { rect(x, z, '#ffffff'); side(x, z, q.p.facing, .14, mix(TEX.oak_planks[1], .1)); } }
      else if (/_stairs$/.test(n)) { rounded(x, z, .06, mix(color(n), .5)); side(x, z, q.p.facing, .3, mix(color(n), .1), .06); }
      else if (n === 'water_cauldron') { rect(x, z, '#d9dcde'); rounded(x, z, .16, '#8fb4e8'); }
      else if (n === 'smoker' || n === 'furnace' || n === 'blast_furnace') { rect(x, z, '#8d8f92'); for (const [a, b] of [[.3, .3], [.7, .3], [.3, .7], [.7, .7]]) { g.fillStyle = INK; g.beginPath(); g.arc(px(x) + a * s, pz(z) + b * s, s * .11, 0, 7); g.fill(); } }
      else if (n === 'composter' || n.startsWith('potted')) { rect(x, z, mix(color('composter'), .55)); disc(x, z, .4, '#5f9c45'); disc(x, z, .2, '#7cba5e'); }
      else if (n === 'bookshelf') { rect(x, z, '#b58b57'); for (let i = 0; i < 4; i++) rect(x, z, ['#96463a', '#4e7355', '#48618c', '#9a7a3c'][i], .08 + i * .22, .2, .16, .6); }
      else if (/_fence$/.test(n)) disc(x, z, .22, mix(color(n), .1));
      else if (/_concrete$|iron_block/.test(n) && /stained_glass|_concrete|iron_block/.test(over + at(H, x + 1, y + 1, z)?.n + at(H, x - 1, y + 1, z)?.n + at(H, x, y + 1, z + 1)?.n + at(H, x, y + 1, z - 1)?.n)) rect(x, z, over === 'gray_stained_glass' ? '#5b6670' : mix(color(n), .15));
      else rect(x, z, wood);
      if (/^potted/.test(over)) disc(x, z, .22, '#5f9c45'); if (over === 'lantern') disc(x, z, .18, '#f3b63f'); if (over === 'black_concrete') { rect(x, z, INK, .08, .3, .84, .4); }
      if (over === 'green_carpet') rect(x, z, '#4f8a4a');
    }
    const same = (x, z, a, b) => { const p = item(x, z), q = item(x + a, z + b); if (!q || /_carpet$/.test(q.n)) return false; const f = n => /_bed$/.test(n) ? n : /_stairs$/.test(n) ? 's' : /slab/.test(n) ? 't' : /concrete|iron/.test(n) ? 'c' : n; return f(p.n) === f(q.n); };
    for (const [x, z] of cells) { const q = item(x, z); if (!q || /_carpet$|_fence$/.test(q.n)) continue; if (!same(x, z, 1, 0)) line(g, px(x + 1), pz(z), px(x + 1), pz(z + 1), 1.5, '#5b483f'); if (!same(x, z, -1, 0)) line(g, px(x), pz(z), px(x), pz(z + 1), 1.5, '#5b483f'); if (!same(x, z, 0, 1)) line(g, px(x), pz(z + 1), px(x + 1), pz(z + 1), 1.5, '#5b483f'); if (!same(x, z, 0, -1)) line(g, px(x), pz(z), px(x + 1), pz(z), 1.5, '#5b483f'); }
    // walls, windows, doors
    const wallish = (x, z) => /wall|window|door|fire/.test(K.get(x + ',' + z) || '');
    for (const [x, z, k, y] of cells) {
      const across = wallish(x - 1, z) && wallish(x + 1, z);         // the wall runs left to right here
      if (k === 'wall') rect(x, z, INK);
      else if (k === 'earth') rect(x, z, '#e3d3c2');
      else if (k === 'closet') rect(x, z, '#8a6a4a');
      else if (k === 'fire') { rect(x, z, '#e9d8c9'); disc(x, z, .34, '#ee7a2c'); disc(x, z, .17, '#ffd36b'); }
      else if (k === 'window') { rect(x, z, '#ffffff'); if (across) { rect(x, z, '#8cc4dc', 0, .36, 1, .28); line(g, px(x), pz(z) + 1, px(x + 1), pz(z) + 1, 2); line(g, px(x), pz(z + 1) - 1, px(x + 1), pz(z + 1) - 1, 2); } else { rect(x, z, '#8cc4dc', .36, 0, .28, 1); line(g, px(x) + 1, pz(z), px(x) + 1, pz(z + 1), 2); line(g, px(x + 1) - 1, pz(z), px(x + 1) - 1, pz(z + 1), 2); } }
      else if (k === 'door') {
        rect(x, z, '#ffffff'); const q = at(H, x, y, z), [a, b] = DIR[q.p.facing];
        // the leaf stands open at its hinge, with an arc back to where it closes
        const left = q.p.hinge !== 'right', [i, j] = HINGE_LEFT[q.p.facing].map(v => left ? v : -v), r = s * .92;
        const hx = b ? px(x + (i > 0 ? 1 : 0)) : px(x + (a > 0 ? 1 : 0)), hz = b ? pz(z + (b > 0 ? 1 : 0)) : pz(z + (j > 0 ? 1 : 0));
        const open = Math.atan2(b, a), shut = Math.atan2(-j, -i), turn = Math.atan2(Math.sin(shut - open), Math.cos(shut - open));
        g.strokeStyle = RED; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hz); g.lineTo(hx + a * r, hz + b * r); g.stroke();
        g.lineWidth = 1.5; g.beginPath(); g.arc(hx, hz, r, open, shut, turn < 0);
        g.stroke();
      }
    }
    if (sheet.showDucts) {
      const on = new Set(sheet.ducts.map(q => q[0] + ',' + q[2]));
      for (const [x, z] of [...on].map(k => k.split(',').map(Number))) { g.fillStyle = '#7fb0d2'; g.globalAlpha = .85; g.fillRect(px(x), pz(z), s + .6, s + .6); g.globalAlpha = 1; for (const [a, b, x0, z0, x1, z1] of [[1, 0, 1, 0, 1, 1], [-1, 0, 0, 0, 0, 1], [0, 1, 0, 1, 1, 1], [0, -1, 0, 0, 1, 0]]) if (!on.has((x + a) + ',' + (z + b))) line(g, px(x + x0), pz(z + z0), px(x + x1), pz(z + z1), 2, '#2f5f82'); }
    }
    for (const [x, , z] of sheet.vents) { g.fillStyle = PAPER; g.fillRect(px(x) + s * .12, pz(z) + s * .12, s * .76, s * .76); g.strokeStyle = RED; g.lineWidth = 2; g.strokeRect(px(x) + s * .12, pz(z) + s * .12, s * .76, s * .76); line(g, px(x) + s * .12, pz(z) + s * .12, px(x) + s * .88, pz(z) + s * .88, 2, RED); }
    if (sheet.showDucts) return;
    // room names and areas, wrapped to fit, the way the published plans label them
    for (const q of plan.rooms) {
      const nx = q.x1 - q.x0 + 1, nz = q.z1 - q.z0 + 1, w = nx * s - 8, h = nz * s - 6, cx = px((q.x0 + q.x1 + 1) / 2), cz = pz((q.z0 + q.z1 + 1) / 2), words = [...q.name.split(' '), `${sqft(q.n ?? nx * nz).toLocaleString('en-US')} sf`];
      const wrap = fs => { g.font = `600 ${fs}px ${F}`; const out = []; words.forEach((t, i) => { const k = out.length - 1; if (i && i < words.length - 1 && g.measureText(out[k] + ' ' + t).width <= w) out[k] += ' ' + t; else out.push(t); }); return out; };
      let fs = Math.min(24, s * 1.15), lines = wrap(fs); while (fs > 9 && (lines.some(t => g.measureText(t).width > w) || lines.length * fs * 1.08 > h)) lines = wrap(--fs);
      const tw = Math.max(...lines.map(t => g.measureText(t).width)) + 8, th = lines.length * fs * 1.08 + 4;
      g.fillStyle = 'rgba(255,253,248,.86)'; g.beginPath(); g.roundRect(cx - tw / 2, cz - th / 2, tw, th, 4); g.fill();
      lines.forEach((t, i) => text(g, t, cx, cz - th / 2 + 2 + fs * 1.08 * (i + .5), fs, { a: 'center', b: 'middle', w: i === lines.length - 1 ? 400 : 600, c: i === lines.length - 1 ? SOFT : INK }));
    }
    const h = plan.house;
    dim(g, px(h.x0), oy - 26, px(h.x1 + 1), oy - 26, `${h.x1 - h.x0 + 1} blocks`); dim(g, ox - 28, pz(h.z0), ox - 28, pz(h.z1 + 1), `${h.z1 - h.z0 + 1} blocks`);
    if (plan.front === 'below') text(g, 'Front', px((r.x0 + r.x1 + 1) / 2), oy + nz * s + 26, 22, { a: 'center', c: SOFT });
    else { g.save(); g.translate(ox - 56, oy + nz * s / 2); g.rotate(-Math.PI / 2); text(g, 'Front', 0, 0, 22, { a: 'center', c: SOFT }); g.restore(); }
  };

  // ---- sheets
  const frame = (g, name, i, n) => {
    g.fillStyle = PAPER; g.fillRect(0, 0, SHEET.w, SHEET.h);
    text(g, name, 70, 104, 54, { w: 600 }); line(g, 70, SHEET.h - 84, SHEET.w - 70, SHEET.h - 84, 2);
    text(g, `${H.facts.style}, ${H.facts.w} by ${H.facts.d} blocks, ${sqft(H.area.total).toLocaleString('en-US')} sq ft`, 70, SHEET.h - 42, 24, { w: 500 });
    text(g, 'Seed ' + info.seed, SHEET.w * .62, SHEET.h - 42, 24, { a: 'center', c: SOFT }); text(g, `Sheet ${i + 1} of ${n}`, SHEET.w - 70, SHEET.h - 42, 24, { a: 'right', c: SOFT });
  };
  const key = (g, x, y) => {
    for (const k of Object.values(GROUPS)) { g.fillStyle = k.tint; g.fillRect(x, y, 30, 30); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(x, y, 30, 30); text(g, k.label, x + 42, y + 23, 23); g.font = `400 23px ${F}`; x += 42 + g.measureText(k.label).width + 34; }
    text(g, 'One grid square is one block, ' + scaleNote(), SHEET.w - 70, y + 23, 23, { a: 'right', c: SOFT });
  };
  const put = (g, pic, x, y, w, h) => { const k = Math.min(w / pic.width, h / pic.height); g.drawImage(pic, x + (w - pic.width * k) / 2, y + (h - pic.height * k) / 2, pic.width * k, pic.height * k); };
  const list = [['Overview', g => {
    put(g, shoot(1300, 1060, { view: 'out', a: H.o.mirror ? -.5 : .5, b: .28, yard: true, persp: true }), 70, 140, 1240, 1150);
    const x = 1380, gap = 31, size = 23; let y = 140;
    const head = (t, more) => { text(g, t, x, y, 29, { w: 600 }); if (more) text(g, more, SHEET.w - 70, y, 21, { a: 'right', c: SOFT }); y += 38; }, row = (a, b) => { text(g, a, x, y, size); text(g, b, SHEET.w - 70, y, size, { a: 'right', c: SOFT }); y += gap; };
    head('Floor area', 'at ' + scaleNote()); row('Building', bothUnits(H.area.total)); for (const [t, v] of H.area.groups) row(t, `${sqft(v).toLocaleString('en-US')} sq ft`); y += 18;
    head('Program'); for (const [a, b] of info.program) row(a, b); y += 18;
    head('Materials'); for (const [a, b] of info.materials) row(a, b);
  }]];
  const sheet = H.sheet();
  list.push(['Floor plan', g => { floor(g, sheet, 150, 190, SHEET.w - 220, SHEET.h - 420); key(g, 70, SHEET.h - 146); }]);
  list.push(['Ducts and vents', g => {
    floor(g, { ...sheet, showDucts: true }, 150, 170, SHEET.w - 220, SHEET.h - 400);
    const y = SHEET.h - 146; g.fillStyle = '#7fb0d2'; g.fillRect(70, y, 30, 30); g.strokeStyle = '#2f5f82'; g.lineWidth = 2; g.strokeRect(70, y, 30, 30); text(g, 'Hollow duct in the attic', 112, y + 23, 23);
    g.strokeStyle = RED; g.strokeRect(384, y + 4, 22, 22); line(g, 384, y + 4, 406, y + 26, 2, RED); text(g, 'Iron trapdoor vent', 418, y + 23, 23);
    text(g, `${sheet.vents.length} vents and ${sheet.ducts.length} blocks of duct, fed by the furnace in the mechanical room`, SHEET.w - 70, y + 23, 23, { a: 'right', c: SOFT });
  }]);
  list.push(['Elevations', g => {
    [['Front', 0], ['Rear', Math.PI], ['Left side', -Math.PI / 2], ['Right side', Math.PI / 2]].forEach(([n, a], i) => {
      const x = 70 + (i % 2) * 940, y = 150 + (i >> 1) * 580; put(g, shoot(1380, 760, { view: 'out', a, b: 0 }), x, y, 920, 507); text(g, n, x + 460, y + 545, 28, { a: 'center', w: 500 });
    });
  }]);
  list.push(['Section', g => { put(g, shoot(1840, 1040, { view: 'cut', a: H.cutX !== undefined ? (H.o.mirror ? -1 : 1) * Math.PI / 2 : 0, b: 0 }), 70, 150, SHEET.w - 140, 1040); text(g, 'Cut along the middle of the building', SHEET.w / 2, 1270, 28, { a: 'center', w: 500 }); }]);
  list.push(['Site and roof', g => { put(g, shoot(1500, 1100, { view: 'out', a: 0, b: Math.PI / 2, yard: true }), 70, 140, SHEET.w - 140, 1090); text(g, `Lot ${H.sx} by ${H.sz} blocks, ${H.program.stalls} parking stalls, front at the bottom`, SHEET.w / 2, 1290, 26, { a: 'center', w: 500 }); }]);
  list.push(['Blocks needed', g => {
    const rows = info.blocks, per = Math.ceil(rows.length / 3), step = Math.min(44, 1090 / per);
    rows.forEach(([n, c], i) => { const x = 70 + Math.floor(i / per) * 640, y = 180 + (i % per) * step, f = Math.min(25, step * .66); g.fillStyle = mix(color(n), .05); g.fillRect(x, y - f * .8, f, f); text(g, niceName(n), x + f + 14, y, f); text(g, c.toLocaleString(), x + 560, y, f, { a: 'right', w: 500 }); line(g, x, y + step * .28, x + 560, y + step * .28, 1, '#e4d9ce'); });
    text(g, 'Lawn and dirt not counted', SHEET.w - 70, 104, 24, { a: 'right', c: SOFT });
  }]);
  return list.map(([name, draw], i) => ({ name, draw: g => { frame(g, name, i, list.length); draw(g); } }));
}

// One JPEG per page, landscape A4.
function picturesToPdf(pages) {
  const enc = new TextEncoder(), parts = [], at = []; let n = 0;
  const add = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); n += b.length; }, obj = (i, f) => { at[i] = n; add(i + ' 0 obj\n'); f(); add('\nendobj\n'); };
  add('%PDF-1.4\n');
  obj(1, () => add('<</Type/Catalog/Pages 2 0 R>>')); obj(2, () => add(`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`));
  pages.forEach((p, i) => {
    const o = 3 + i * 3, c = 'q 842 0 0 595.3 0 0 cm /I Do Q';
    obj(o, () => add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 842 595.3]/Contents ${o + 1} 0 R/Resources<</XObject<</I ${o + 2} 0 R>>>>>>`));
    obj(o + 1, () => add(`<</Length ${c.length}>>stream\n${c}\nendstream`));
    obj(o + 2, () => { add(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.data.length}>>stream\n`); add(p.data); add('\nendstream'); });
  });
  const x = n, k = at.length; add(`xref\n0 ${k}\n0000000000 65535 f \n` + at.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size ${k}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
