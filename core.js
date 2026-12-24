// Shared pieces with no design in them: the seeded dice, block facts, real-life scale, and file export.

// Any text is a seed. Four hashes feed a 128-bit generator, so different seeds don't run into each other.
function rngFrom(text) {
  let a = 1779033703, b = 3144134277, c = 1013904242, d = 2773480762;
  for (const ch of String(text)) {
    const k = ch.codePointAt(0);
    a = b ^ Math.imul(a ^ k, 597399067); b = c ^ Math.imul(b ^ k, 2869860233);
    c = d ^ Math.imul(c ^ k, 951274213); d = a ^ Math.imul(d ^ k, 2716044179);
  }
  const next = () => {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (a + b | 0) + d | 0;
    d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = (c << 21 | c >>> 11) + t | 0;
    return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 16; i++) next();
  return { next, int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), pick: l => l[Math.floor(next() * l.length)], chance: q => next() < q };
}

// Blocks that do not fill their whole cell.
const PARTIAL = /composter|daylight_detector|_banner|slab|stairs|pane|iron_bars|wall_torch|fence|door|carpet|_bed|(?<!sea_)lantern|campfire|cauldron|leaves|poppy|dandelion|bluet|daisy|cornflower|allium|tulip|potted|azalea|wheat|farmland|water$|air$|wall$/;
const isFull = n => !!n && !PARTIAL.test(n);
const WALKABLE = /air$|carpet|_door|poppy|dandelion|bluet|daisy|cornflower|allium|tulip/;
const FLIP = { east: 'west', west: 'east', north: 'north', south: 'south', left: 'right', right: 'left' };

// Minecraft's own scale is one meter to a block. Meetinghouses are laid out at two feet to a block, so
// that scale gives real-life sizes and is the default.
const SCALES = { meter: { label: '1 block = 1 meter (Minecraft)', short: '1 block = 1 meter', side: 1 }, real: { label: '1 block = 2 feet (real-life size)', short: '1 block = 2 feet', side: .6096 } };
let scale = 'real';
const setScale = v => { if (SCALES[v]) scale = v; };
const scaleNote = () => SCALES[scale].short;
const sqm = n => Math.round(n * SCALES[scale].side ** 2);
const sqft = n => Math.round(n * SCALES[scale].side ** 2 * 10.76391);
const bothUnits = n => `${sqft(n).toLocaleString('en-US')} sq ft (${sqm(n).toLocaleString('en-US')} m²)`;

// Walk the building from the main entry; returns the rooms a player can get to.
function reachable(H) {
  const { sx, sy, sz, cells, at } = H, name = (x, y, z) => cells[at(x, y, z)]?.n;
  const open = (x, y, z) => { const n = name(x, y, z); return !n || WALKABLE.test(n); };
  const ok = (x, y, z) => x >= 0 && z >= 0 && x < sx && z < sz && y > 0 && y < sy - 1 && open(x, y, z) && open(x, y + 1, z) && !open(x, y - 1, z);
  const seen = new Uint8Array(cells.length), todo = [H.door];
  seen[at(...H.door)] = 1;
  while (todo.length) {
    const [x, y, z] = todo.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const d of [0, 1, -1]) {
      const X = x + a, Y = y + d, Z = z + b;
      if (!ok(X, Y, Z) || seen[at(X, Y, Z)]) continue;
      if (d) { // a one-block change needs a stair or slab, and headroom
        const s = name(d > 0 ? X : x, (d > 0 ? Y : y) - 1, d > 0 ? Z : z);
        if (!/stairs|slab/.test(s) || (d > 0 ? !open(x, y + 2, z) : !open(X, Y + 2, Z))) continue;
      }
      seen[at(X, Y, Z)] = 1; todo.push([X, Y, Z]);
    }
  }
  return H.rooms.filter(r => seen[at(r.x, r.y, r.z)]).map(r => r.name);
}

const stateName = b => {
  if (!b) return 'minecraft:air';
  const p = b.p && Object.keys(b.p).sort().map(k => k + '=' + b.p[k]).join(',');
  return 'minecraft:' + b.n + (p ? '[' + p + ']' : '');
};

// ---- file export: a small NBT writer, then the two formats
function nbt(root) {
  let buf = new Uint8Array(1 << 16), n = 0;
  const enc = new TextEncoder();
  const need = k => { if (n + k > buf.length) { const b = new Uint8Array(Math.max(buf.length * 2, n + k)); b.set(buf); buf = b; } };
  const int = (v, bytes) => { need(bytes); for (let i = bytes - 1; i >= 0; i--) buf[n++] = (v >> (8 * i)) & 255; };
  const str = s => { const b = enc.encode(s); int(b.length, 2); need(b.length); buf.set(b, n); n += b.length; };
  const long = v => { int(Number(BigInt.asIntN(32, v >> 32n)), 4); int(Number(BigInt.asIntN(32, v)), 4); };
  const ids = { short: 2, int: 3, long: 4, bytes: 7, string: 8, list: 9, compound: 10, ints: 11, longs: 12 };
  const body = ([t, v, et]) => {
    if (t === 'short') int(v, 2);
    else if (t === 'int') int(v, 4);
    else if (t === 'long') long(BigInt(v));
    else if (t === 'string') str(v);
    else if (t === 'bytes') { int(v.length, 4); need(v.length); buf.set(v, n); n += v.length; }
    else if (t === 'ints') { int(v.length, 4); for (const a of v) int(a, 4); }
    else if (t === 'longs') { int(v.length, 4); for (const a of v) long(a); }
    else if (t === 'list') { int(v.length ? ids[et] : 0, 1); int(v.length, 4); for (const a of v) body([et, a]); }
    else { for (const k in v) { int(ids[v[k][0]], 1); str(k); body(v[k]); } int(0, 1); }
  };
  int(10, 1); str(root.name); body(['compound', root.value]);
  return buf.slice(0, n);
}
async function gzip(bytes) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
}
const DATA_VERSION = 3465; // Java 1.20.1; newer games update it on load
const indexStates = H => {
  const pal = new Map([['minecraft:air', 0]]), blocks = [null], ids = H.cells.map(b => {
    const s = stateName(b);
    if (!pal.has(s)) { pal.set(s, pal.size); blocks.push(b); }
    return pal.get(s);
  });
  return { pal, blocks, ids };
};
function toSchem(H) {
  const { pal, ids } = indexStates(H), data = [];
  for (let v of ids) { while (v > 127) { data.push(v & 127 | 128); v >>>= 7; } data.push(v); }
  const off = H.foot.map(v => -v), P = {};
  for (const [s, i] of pal) P[s] = ['int', i];
  return gzip(nbt({ name: 'Schematic', value: {
    Version: ['int', 2], DataVersion: ['int', DATA_VERSION],
    Width: ['short', H.sx], Height: ['short', H.sy], Length: ['short', H.sz],
    Offset: ['ints', off], PaletteMax: ['int', pal.size], Palette: ['compound', P],
    BlockData: ['bytes', Uint8Array.from(data)], BlockEntities: ['list', [], 'compound'],
    Metadata: ['compound', { WEOffsetX: ['int', off[0]], WEOffsetY: ['int', off[1]], WEOffsetZ: ['int', off[2]] }],
  } }));
}
function toLitematic(H, title) {
  const { blocks, ids } = indexStates(H), bits = Math.max(2, Math.ceil(Math.log2(blocks.length)));
  const longs = new Array(Math.ceil(ids.length * bits / 64)).fill(0n);
  ids.forEach((v, i) => {
    const bit = i * bits, a = Math.floor(bit / 64), s = bit % 64;
    longs[a] |= BigInt(v) << BigInt(s);
    if (s + bits > 64) longs[a + 1] |= BigInt(v) >> BigInt(64 - s);
  });
  const vec = (x, y, z) => ['compound', { x: ['int', x], y: ['int', y], z: ['int', z] }], now = Date.now();
  const pal = blocks.map(b => {
    const e = { Name: ['string', 'minecraft:' + (b ? b.n : 'air')] };
    if (b?.p && Object.keys(b.p).length) e.Properties = ['compound', Object.fromEntries(Object.entries(b.p).map(([k, v]) => [k, ['string', v]]))];
    return e;
  });
  return gzip(nbt({ name: '', value: {
    MinecraftDataVersion: ['int', DATA_VERSION], Version: ['int', 6], SubVersion: ['int', 1],
    Metadata: ['compound', { Name: ['string', title], Author: ['string', 'Meetinghouse generator'], Description: ['string', ''], RegionCount: ['int', 1], TotalBlocks: ['int', ids.filter(Boolean).length], TotalVolume: ['int', ids.length], TimeCreated: ['long', now], TimeModified: ['long', now], EnclosingSize: vec(H.sx, H.sy, H.sz) }],
    Regions: ['compound', { meetinghouse: ['compound', {
      Position: vec(0, 0, 0), Size: vec(H.sx, H.sy, H.sz), BlockStatePalette: ['list', pal, 'compound'],
      BlockStates: ['longs', longs.map(v => BigInt.asIntN(64, v))],
      Entities: ['list', [], 'compound'], TileEntities: ['list', [], 'compound'], PendingBlockTicks: ['list', [], 'compound'], PendingFluidTicks: ['list', [], 'compound'],
    }] }],
  } }));
}
// Uncompressed zip, since the page may only save common file types.
function zip(files) {
  const T = Array.from({ length: 256 }, (_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1; return i >>> 0; });
  const parts = [], dir = [], enc = new TextEncoder(); let pos = 0, dirSize = 0;
  const rec = f => { const a = new DataView(new ArrayBuffer(f.reduce((t, [b]) => t + b, 0))); let i = 0; for (const [b, v] of f) { b === 4 ? a.setUint32(i, v, true) : a.setUint16(i, v, true); i += b; } return new Uint8Array(a.buffer); };
  for (const [name, data] of files) {
    const nm = enc.encode(name); let c = 0xffffffff;
    for (const b of data) c = T[(c ^ b) & 255] ^ (c >>> 8);
    c = (c ^ 0xffffffff) >>> 0;
    const common = [[2, 20], [2, 0], [2, 0], [2, 0], [2, 0x5c21], [4, c], [4, data.length], [4, data.length], [2, nm.length], [2, 0]];
    const head = rec([[4, 0x04034b50], ...common]);
    parts.push(head, nm, data);
    const d = rec([[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, pos]]);
    dir.push(d, nm); dirSize += d.length + nm.length; pos += head.length + nm.length + data.length;
  }
  return new Blob([...parts, ...dir, rec([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, dirSize], [4, pos], [2, 0]])]);
}
