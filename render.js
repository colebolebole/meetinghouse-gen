// Turns a block grid into a textured three.js mesh. All textures are painted here in code.
const TEX = (() => {
  const wood = { crimson: '#653147', mangrove: '#76352f', warped: '#2f6d68', oak: '#a98a55', spruce: '#73532f', birch: '#cdbb84', dark_oak: '#452c17', cherry: '#e3b3ad', bamboo: '#c4ae51' };
  const t = {
    bricks: ['brick', '#96543f', '#b3a297'], stone_bricks: ['block', '#7c7b7c', '#5d5c5e'], cracked_stone_bricks: ['block', '#747375', '#504f51'], mossy_stone_bricks: ['block', '#727a66', '#555c4a'],
    mud_bricks: ['brick', '#8b6a50', '#6d503b'], packed_mud: ['noise', '#8e6b50'], cobblestone: ['cobble', '#828182', '#5b5a5b'], andesite: ['noise', '#8b8c8d'], polished_andesite: ['tile', '#87898a', '#6f7172'],
    smooth_stone: ['tile', '#a3a3a3', '#878787'], deepslate_tiles: ['roof', '#3c3c42', '#232327'], polished_blackstone_bricks: ['roof', '#37323b', '#201c23'], cobbled_deepslate: ['cobble', '#515156', '#343438'],
    smooth_quartz: ['noise', '#ebe5dd', 3], calcite: ['noise', '#dfdfd8', 4], white_concrete: ['noise', '#d5dadc', 2], black_concrete: ['noise', '#0c0e13', 2],
    cyan_terracotta: ['noise', '#5b6c74', 3], yellow_terracotta: ['noise', '#bf8a30', 4], green_terracotta: ['noise', '#6a713f', 4],
    smooth_sandstone: ['noise', '#dfd5a8', 4], cut_sandstone: ['block', '#d8cb9a', '#bfae78'], quartz_bricks: ['brick', '#e9e4dc', '#d2cbc1'], deepslate_bricks: ['block', '#4b4b50', '#303034'], cracked_deepslate_bricks: ['block', '#454549', '#29292d'],
    white_terracotta: ['noise', '#d1b2a1', 3], light_gray_concrete: ['noise', '#7d7d73', 2], gray_concrete: ['noise', '#373a3e', 2], light_blue_concrete: ['noise', '#2489c7', 2], lime_terracotta: ['noise', '#677535', 3], red_terracotta: ['noise', '#8f3d2e', 3],
    polished_deepslate: ['tile', '#48484c', '#38383c'], polished_granite: ['tile', '#9a6a58', '#7d5344'],
    flowering_azalea_leaves: ['leaf', '#a0628c'], birch_leaves: ['leaf', '#6f9440'], gravel: ['cobble', '#8a8583', '#6c6765'], dirt_path: ['noise', '#94793f', 12], farmland: ['noise', '#5a3a20', 16], wheat: ['crop', '#c9a840'],
    vent: ['grille', '#c9ccce', '#55595d'], composter: ['planks', '#7a4e29'], note_block: ['front', '#5b3a2a', '#3a2419'], loom: ['front', '#b39a70', '#6d5130'], furnace: ['front', '#77777a', '#2b2b2d'], gray_stained_glass: ['glass', '#39424b'],
    red_concrete: ['noise', '#8e2121', 2], blue_concrete: ['noise', '#2d2f8f', 2], green_concrete: ['noise', '#495b24', 2],
    stone: ['noise', '#7e7e7e', 10], bars: ['noise', '#2f3034', 6],
    dirt: ['noise', '#86603f', 20], grass_top: ['noise', '#74a84a', 18], grass_side: ['grass', '#86603f', '#74a84a'], iron_block: ['tile', '#dcdcdc', '#bcbcbc'],
    oak_leaves: ['leaf', '#4f8a32'], spruce_leaves: ['leaf', '#3c6444'], potted: ['leaf', '#4f9a3a'], pot: ['noise', '#83452f'],
    glass: ['glass', '#a9d0de'], glow: ['noise', '#ffd98a', 10], metal: ['noise', '#3d424d', 6], ember: ['noise', '#ff9a35', 40], water: ['noise', '#3b67c4', 8],
    bookshelf: ['books', '#a98a55'], barrel: ['planks', '#80592f'], barrel_top: ['tile', '#8a6335', '#5c4022'], smoker: ['front', '#6b6157', '#2a2522'], blast_furnace: ['front', '#6f6e70', '#2a2a2c'],
    crafting_table: ['front', '#9c7042', '#5e3f22'], smithing_table: ['front', '#4a3a3c', '#2c2224'], jukebox: ['front', '#7a5239', '#4a2f20'], chest: ['front', '#a2762f', '#5b3f16'],
    orange_terracotta: ['noise', '#a15426', 3], light_gray_terracotta: ['noise', '#876b62', 3], gray_terracotta: ['noise', '#3a2a24', 3], tuff: ['noise', '#6d6e67', 9], mossy_cobblestone: ['cobble', '#6f7a5f', '#535a48'],
    smooth_red_sandstone: ['noise', '#b5621f', 5], cut_red_sandstone: ['block', '#bd6722', '#9a5019'], cherry_leaves: ['leaf', '#e5adc6'], dark_oak_leaves: ['leaf', '#3f7328'], cherry_log: ['bark', '#54333f'], dark_oak_log: ['bark', '#3c2f1b'],
    cornflower: ['flower', '#4668d8'], allium: ['flower', '#b87ce0'], pink_tulip: ['flower', '#eeb5d8'], orange_tulip: ['flower', '#e5792a'],
    purpur: ['tile', '#6b4a78', '#57395f'], sea_lantern: ['tile', '#eaf6f2', '#cfe3df'], podzol: ['noise', '#5e4224', 16], sand: ['noise', '#dbcfa3', 8], cactus: ['bark', '#5b8a34'], 
    daylight_detector: ['tile', '#24304f', '#6f7c96'], poppy: ['flower', '#d8301f'], dandelion: ['flower', '#f5cf2a'], azure_bluet: ['flower', '#eef0e4'], oxeye_daisy: ['flower', '#ffffff'],
  };
  for (const w in wood) { t[w + '_planks'] = ['planks', wood[w]]; t[w + '_door'] = ['door', wood[w]]; t[w + '_door_r'] = ['door', wood[w], 13]; t[w + '_door_l'] = ['door', wood[w], 3]; }     // _r and _l have the handle at that side of the picture
  Object.assign(t, { birch_log: ['bark', '#d5d3ca'], oak_log: ['bark', '#6b5232'], spruce_log: ['bark', '#3b2614'], stripped_birch_log: ['bark', '#c8b57a'], stripped_dark_oak_log: ['bark', '#604327'] });
  for (const [n, c] of Object.entries({ red: '#a62a22', gray: '#4a4f54', light_blue: '#3fafd6', orange: '#ee7a16', brown: '#744a2b', lime: '#74ba1c', blue: '#37409f', light_gray: '#92928b', yellow: '#f5c52b', green: '#58702a', cyan: '#168c94', white: '#eceeee', black: '#1b1c20' })) t['wool_' + n] = t[n + '_wool'] = ['noise', c, 8];
  return t;
})();
const SIDE = 16, PAD = 16, CELL = 48, COLS = 16;
const texNames = Object.keys(TEX), texId = Object.fromEntries(texNames.map((n, i) => [n, i]));

function paintAtlas() {
  const rows = Math.ceil(texNames.length / COLS), cv = document.createElement('canvas');
  cv.width = COLS * CELL; cv.height = rows * CELL;
  const g = cv.getContext('2d'), tile = document.createElement('canvas'); tile.width = tile.height = 16;
  const q = tile.getContext('2d');
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  texNames.forEach((name, id) => {
    const [kind, a, b] = TEX[name], R = rngFrom(name), im = q.createImageData(16, 16), A = rgb(a), B = typeof b === 'string' ? rgb(b) : A;
    const bump = Array.from({ length: 16 }, () => R.next() * 16 - 8);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let c = A, d = (R.next() - .5) * 12, alpha = 255;
      if (kind === 'noise') d = (R.next() - .5) * (typeof b === 'number' ? b : 12) * 1.6;
      if (kind === 'brick') { const r = y >> 2, o = (x + (r % 2) * 4) % 8; if (y % 4 === 3 || o === 7) c = B; else d += bump[(r * 5 + ((x + (r % 2) * 4) >> 3)) % 16]; }
      if (kind === 'block') { const r = y >> 3, o = (x + r * 8) % 16; if (y % 8 === 7 || o === 15) c = B; else if (y % 8 === 0) d += 14; }
      if (kind === 'roof') { const r = y >> 2, o = (x + (r % 2) * 2) % 4; if (y % 4 === 3) c = B; else if (o === 3) d -= 12; else d += 8 - (y % 4) * 5 + bump[(r * 3 + (x >> 2)) % 16] * .6; }
      if (kind === 'cobble') { const v = Math.sin(x * 1.3 + Math.sin(y * 1.1) * 2) + Math.cos(y * 1.5 + Math.sin(x * .8) * 2); if (v < -.7) c = B; else d += v * 8; }
      if (kind === 'tile') { if (x === 0 || y === 0 || x === 15 || y === 15) c = B; else d *= .5; }
      if (kind === 'planks') { d = d * .8 + bump[(y >> 2) * 3] * .8; if (y % 4 === 3) d -= 28; if (x === [3, 11, 7, 14][y >> 2]) d -= 18; }
      if (kind === 'bark') d = bump[x] * 1.6 + d * .7;
      if (kind === 'grass') { if (y < 3 + (bump[x] > 0 ? 1 : 0)) { c = B; d *= 1.4; } else d *= 1.6; }
      if (kind === 'leaf') { d = (R.next() - .5) * 60; if (R.next() < .16) d = -52; }
      if (kind === 'glass') { const e = x === 0 || y === 0 || x === 15 || y === 15; d = e ? 40 : (x + y) % 11 < 2 ? 26 : 0; }
      if (kind === 'books') { if (y % 8 === 7 || y === 0) d -= 10; else { c = [[150, 50, 40], [60, 90, 60], [50, 70, 120], [150, 120, 60], [90, 60, 90]][(x + (y >> 3) * 2) >> 1 & 7] || [110, 70, 40]; if (x % 2) d -= 12; } }
      if (kind === 'front') { if (x > 3 && x < 12 && y > 5 && y < 13) c = B; else if (x === 0 || y === 0 || x === 15 || y === 15) d -= 26; }
      if (kind === 'door') { const m = (x > 2 && x < 13) && ((y > 1 && y < 7) || (y > 8 && y < 14)); d = d * .6 + (m ? -18 : 6); if (b && (x === b || x === b - 1) && (y === 1 || y === 2)) { c = [220, 190, 90]; d = 0; } }
      if (kind === 'grille') { const e = x < 2 || y < 2 || x > 13 || y > 13; if (!e && y % 3 === 0) c = B; else d *= .5; }
      if (kind === 'crop') { if ((x % 4 === 1 || x % 4 === 2) && y > bump[x >> 2] / 4 + 2) d = y < 7 ? 14 : -22; else alpha = 0; }
      if (kind === 'flower') { const r = Math.hypot(x - 7.5, y - 6); if (r < 3.2) c = r < 1.2 ? [240, 200, 60] : A; else if (y > 7 && (x === 7 || x === 8 || (y > 10 && Math.abs(x - 7.5) < 13 - y + 1))) c = [80, 140, 50]; else alpha = 0; }
      const i = (y * 16 + x) * 4; for (let k = 0; k < 3; k++) im.data[i + k] = c[k] + d; im.data[i + 3] = alpha;
    }
    q.putImageData(im, 0, 0);
    const ox = (id % COLS) * CELL, oy = Math.floor(id / COLS) * CELL;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.drawImage(tile, ox + i * 16, oy + j * 16);
  });
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.encoding = THREE.sRGBEncoding; t.flipY = false; t.anisotropy = 4;
  t.userData = { w: cv.width, h: cv.height };
  return t;
}

const MATERIAL = { purpur: 'purpur', brick: 'bricks', stone_brick: 'stone_bricks', mud_brick: 'mud_bricks', deepslate_tile: 'deepslate_tiles', polished_blackstone_brick: 'polished_blackstone_bricks', deepslate_brick: 'deepslate_bricks', mangrove: 'mangrove_planks', crimson: 'crimson_planks', warped: 'warped_planks', oak: 'oak_planks', spruce: 'spruce_planks', birch: 'birch_planks', dark_oak: 'dark_oak_planks', cherry: 'cherry_planks', bamboo: 'bamboo_planks' };
const rot = ([x0, y0, z0, x1, y1, z1], f) => f === 'north' ? [x0, y0, z0, x1, y1, z1] : f === 'south' ? [16 - x1, y0, 16 - z1, 16 - x0, y1, 16 - z0] : f === 'east' ? [16 - z1, y0, x0, 16 - z0, y1, x1] : [z0, y0, 16 - x1, z1, y1, 16 - x0];
// block -> list of [texture, box]; boxes are in sixteenths and drawn as if facing north
function shape(b) {
  const n = b.n, p = b.p || {}, stem = n.replace(/_(slab|stairs|fence|trapdoor)$/, ''), m = MATERIAL[stem] || stem;
  if (n.endsWith('_slab')) return [[m, p.type === 'top' ? [0, 8, 0, 16, 16, 16] : [0, 0, 0, 16, 8, 16]]];
  if (n === 'daylight_detector') return [[n, [0, 0, 0, 16, 6, 16]]];
  if (n.endsWith('_stairs') && p.half === 'top') return [[m, [0, 8, 0, 16, 16, 16]], [m, rot([0, 0, 0, 16, 8, 8], p.facing)]];
  if (n.endsWith('_stairs')) return [[m, [0, 0, 0, 16, 8, 16]], [m, rot([0, 8, 0, 16, 16, 8], p.facing)]];
  if (n === 'iron_bars') { const out = [['bars', [7, 0, 7, 9, 16, 9]]]; for (const d of ['north', 'south', 'east', 'west']) if (p[d] === 'true') out.push(['bars', rot([7, 13, 0, 9, 16, 7], d)], ['bars', rot([7, 1, 0, 9, 3, 7], d)], ['bars', rot([7, 3, 2, 9, 13, 4], d)]); return out; }
  if (n.endsWith('_wall_banner')) return [['wool_' + n.slice(0, -12), rot([1, -13, 14, 15, 13, 16], p.facing)]];
  if (n === 'wall_torch') return [['oak_planks', rot([7, 3, 11, 9, 11, 16], p.facing === 'south' ? 'south' : p.facing)], ['glow', rot([6, 10, 10, 10, 14, 14], p.facing)]];
  if (n.endsWith('_fence') || n === 'glass_pane') {
    const g = n === 'glass_pane', out = [], arms = ['north', 'south', 'east', 'west'].filter(d => p[d] === 'true');
    if (g) { for (const d of arms) out.push(['glass', rot([7, 0, 0, 9, 16, 8], d)]); if (!arms.length) out.push(['glass', [7, 0, 7, 9, 16, 9]]); return out; }
    out.push([m, [6, 0, 6, 10, 16, 10]]);
    for (const d of arms) out.push([m, rot([7, 6, 0, 9, 9, 6], d)], [m, rot([7, 12, 0, 9, 15, 6], d)]);
    return out;
  }
  if (n === 'cactus') return [['cactus', [1, 0, 1, 15, 16, 15]]];
  if (n === 'lightning_rod') return [['iron_block', [7, 0, 7, 9, 12, 9]], ['iron_block', [6, 12, 6, 10, 16, 10]]];
  if (n === 'lectern') return [['oak_planks', [4, 0, 4, 12, 10, 12]], ['oak_planks', [0, 10, 1, 16, 13, 15]], ['wool_white', [3, 13, 4, 13, 14, 12]]];
  if (n === 'water') return [['water', [0, 0, 0, 16, 16, 16]]];
  if (n === 'farmland') return [['farmland', [0, 0, 0, 16, 15, 16]]];
  if (n.endsWith('_trapdoor') && p.open === 'false') { const v = n === 'iron_trapdoor' ? 'vent' : m; return [[v, p.half === 'top' ? [0, 13, 0, 16, 16, 16] : [0, 0, 0, 16, 3, 16]]]; }
  if (n.endsWith('_trapdoor')) return [[n === 'iron_trapdoor' ? 'vent' : m, rot([0, 0, 13, 16, 16, 16], p.facing)]];
  if (n.endsWith('_door')) return [[p.half === 'lower' ? f => n + handle(p, f) : n, rot([0, 0, 13, 16, 16, 16], p.facing)]];
  if (n.endsWith('_carpet')) return [['wool_' + n.slice(0, -7), [0, 0, 0, 16, 1, 16]]];
  if (n.endsWith('_bed')) { const w = 'wool_' + n.slice(0, -4), l = [['oak_planks', [0, 0, 0, 16, 4, 16]]]; return p.part === 'head' ? [...l, ['wool_white', rot([0, 4, 0, 16, 10, 8], p.facing)], [w, rot([0, 4, 8, 16, 9, 16], p.facing)]] : [...l, [w, [0, 4, 0, 16, 9, 16]]]; }
  if (n === 'lantern') { const y = p.hanging === 'true' ? 1 : 0; return [['glow', [5, y, 5, 11, y + 7, 11]], ['metal', [6, y + 7, 6, 10, y + 9, 10]], ...(y ? [['metal', [7, 10, 7, 9, 16, 9]]] : [])]; }
  if (n === 'campfire') return [['oak_log', [0, 0, 1, 16, 4, 5]], ['oak_log', [0, 0, 11, 16, 4, 15]], ['oak_log', [1, 3, 0, 5, 7, 16]], ['oak_log', [11, 3, 0, 15, 7, 16]], ['ember', [4, 1, 4, 12, 13, 12]]];
  if (n === 'water_cauldron') return [['metal', [0, 0, 0, 16, 16, 2]], ['metal', [0, 0, 14, 16, 16, 16]], ['metal', [0, 0, 2, 2, 16, 14]], ['metal', [14, 0, 2, 16, 16, 14]], ['water', [2, 3, 2, 14, 14, 14]]];
  if (n.startsWith('potted')) return [['pot', [5, 0, 5, 11, 6, 11]], ['potted', [3, 6, 3, 13, 14, 13]]];
  return null;
}
const faceTex = (n, f) => n === 'grass_block' ? (f === 2 ? 'grass_top' : f === 3 ? 'dirt' : 'grass_side') : n === 'barrel' && f === 2 ? 'barrel_top' : TEX[n] ? n : (console.warn('no texture', n), 'dirt');

const FACES = [ // normal, then the two in-plane axes
  { n: [1, 0, 0], u: 2, v: 1, us: -1, l: .8 }, { n: [-1, 0, 0], u: 2, v: 1, us: 1, l: .8 },
  { n: [0, 1, 0], u: 0, v: 2, us: 1, l: 1 }, { n: [0, -1, 0], u: 0, v: 2, us: 1, l: .6 },
  { n: [0, 0, 1], u: 0, v: 1, us: 1, l: .92 }, { n: [0, 0, -1], u: 0, v: 1, us: -1, l: .92 },
];
// The handle is on the side away from the hinge. Opposite faces are drawn mirrored, so each face works out its own picture.
const HINGE_LEFT = { north: [-1, 0], south: [1, 0], east: [0, -1], west: [0, 1] };
const handle = (p, f) => { const F = FACES[f], [x, z] = HINGE_LEFT[p.facing], away = p.hinge === 'left' ? -1 : 1, side = (F.u === 0 ? x : z) * away * (F.us || 1); return F.n[1] || !side ? '' : side > 0 ? '_r' : '_l'; };
// hide(x, y, z, roofTag) says which blocks the current view leaves out
function meshHouse(H, hide, atlas) {
  const { sx, sy, sz, cells, roofTag, at } = H, solid = new Uint8Array(cells.length), seen = new Uint8Array(cells.length);
  for (let y = 0, i = 0; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++, i++) {
    const b = cells[i]; if (!b || hide(x, y, z, roofTag[i])) continue;
    seen[i] = 1; if (isFull(b.n)) solid[i] = 1;
  }
  const S = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= sx || y >= sy || z >= sz ? 0 : solid[at(x, y, z)];
  const bufs = { main: { p: [], n: [], t: [], c: [], i: [] }, glow: { p: [], n: [], t: [], c: [], i: [] } };
  const W = atlas.userData.w, HH = atlas.userData.h;
  const box = (x, y, z, tex, b) => FACES.forEach((F, f) => {
    const ax = f >> 1, pos = !(f & 1), edge = pos ? b[ax + 3] === 16 : b[ax] === 0;
    if (edge && S(x + F.n[0], y + F.n[1], z + F.n[2])) return;
    if (tex === 'water' && edge && cells[at(x, y, z) + F.n[0] + F.n[2] * sx + F.n[1] * sx * sz]?.n === 'water') return;
    const name = typeof tex === 'function' ? tex(f) : tex, id = texId[name], o = [x, y, z];
    const buf = bufs[name === 'glow' || name === 'sea_lantern' || name === 'ember' || name === 'glass' ? 'glow' : 'main'], k = buf.p.length / 3, ao = [];
    const U = F.u, V = F.v, ox = (id % COLS) * CELL + PAD, oy = Math.floor(id / COLS) * CELL + PAD;
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const q = [0, 0, 0]; q[ax] = pos ? b[ax + 3] : b[ax]; q[U] = s ? b[U + 3] : b[U]; q[V] = t ? b[V + 3] : b[V];
      buf.p.push(x + q[0] / 16, y + q[1] / 16, z + q[2] / 16); buf.n.push(...F.n);
      const uu = F.us > 0 ? q[U] : 16 - q[U], vv = V === 1 ? 16 - q[V] : q[V];
      buf.t.push((ox + uu) / W, (oy + vv) / HH);
      let a = 1;
      if (edge) { const e = [...F.n], g = [...F.n], h = [...F.n]; e[U] += s ? 1 : -1; g[V] += t ? 1 : -1; h[U] += s ? 1 : -1; h[V] += t ? 1 : -1;
        const A = S(o[0] + e[0], o[1] + e[1], o[2] + e[2]), B = S(o[0] + g[0], o[1] + g[1], o[2] + g[2]), C = S(o[0] + h[0], o[1] + h[1], o[2] + h[2]);
        a = [.5, .68, .84, 1][A && B ? 0 : 3 - A - B - C]; }
      ao.push(a); const l = a * F.l; buf.c.push(l, l, l);
    }
    const tri = ao[0] + ao[2] >= ao[1] + ao[3] ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0];
    const ccw = f === 1 || f === 4 || f === 3;   // winding depends on which way the face looks
    for (let j = 0; j < 6; j += 3) buf.i.push(k + tri[j], k + tri[ccw ? j + 1 : j + 2], k + tri[ccw ? j + 2 : j + 1]);
  });
  const cross = (x, y, z, name) => {
    const id = texId[name], ox = (id % COLS) * CELL + PAD, oy = Math.floor(id / COLS) * CELL + PAD, B = bufs.main;
    for (const [a, b, c, d] of [[.15, .15, .85, .85], [.15, .85, .85, .15]]) {
      const k = B.p.length / 3;
      B.p.push(x + a, y, z + b, x + c, y, z + d, x + c, y + 1, z + d, x + a, y + 1, z + b);
      B.t.push(ox / W, (oy + 16) / HH, (ox + 16) / W, (oy + 16) / HH, (ox + 16) / W, oy / HH, ox / W, oy / HH);
      for (let j = 0; j < 4; j++) { B.n.push(0, 1, 0); B.c.push(1, 1, 1); }
      B.i.push(k, k + 1, k + 2, k, k + 2, k + 3, k, k + 2, k + 1, k, k + 3, k + 2);
    }
  };
  for (let y = 0, i = 0; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++, i++) {
    if (!seen[i]) continue;
    const b = cells[i];
    if (/^(flower|crop)$/.test(TEX[b.n]?.[0])) { cross(x, y, z, b.n); continue; }
    const s = shape(b);
    if (s) for (const [t, bx] of s) box(x, y, z, t, bx); else box(x, y, z, f => faceTex(b.n, f), [0, 0, 0, 16, 16, 16]);
  }
  const geo = B => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.t, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); g.setIndex(B.i); return g; };
  return { main: geo(bufs.main), glow: geo(bufs.glow) };
}
