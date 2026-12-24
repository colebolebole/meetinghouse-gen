// Side-split house generator. Pure logic, no drawing: makeHouse(options) -> block grid.
// Axes: x runs along the front, y is up, z runs from the back yard (0) to the street.
// The house is designed with the garage wing on the right, then mirrored if asked.

if (typeof module !== 'undefined') globalThis.decorator = require('./rooms.js').decorator;   // in the page, rooms.js loads first

const PALETTES = {
  colonial: { label: 'Red brick and birch', base: ['bricks'], siding: 'birch_planks', trim: 'smooth_quartz', roof: 'deepslate_tile', wood: 'dark_oak', step: 'brick', drive: 'smooth_stone', floor: 'oak_planks', rug: 'red', leaf: 'oak' },
  ranch: { label: 'Fieldstone and white', base: ['stone_bricks', 'stone_bricks', 'stone_bricks', 'andesite', 'cracked_stone_bricks'], siding: 'white_concrete', trim: 'stripped_dark_oak_log', roof: 'dark_oak', wood: 'spruce', step: 'stone_brick', drive: 'polished_andesite', floor: 'spruce_planks', rug: 'gray', leaf: 'oak' },
  slate: { label: 'Slate blue and brick', base: ['bricks'], siding: 'cyan_terracotta', trim: 'smooth_quartz', roof: 'polished_blackstone_brick', wood: 'birch', step: 'brick', drive: 'smooth_stone', floor: 'birch_planks', rug: 'light_blue', leaf: 'spruce' },
  redwood: { label: 'Redwood and stone', base: ['stone_bricks', 'stone_bricks', 'cobblestone', 'andesite'], siding: 'spruce_planks', trim: 'stripped_birch_log', roof: 'cobbled_deepslate', wood: 'dark_oak', step: 'stone_brick', drive: 'polished_andesite', floor: 'oak_planks', rug: 'orange', leaf: 'spruce' },
  mustard: { label: '1970s mustard', base: ['mud_bricks', 'mud_bricks', 'mud_bricks', 'packed_mud'], siding: 'yellow_terracotta', trim: 'stripped_dark_oak_log', roof: 'spruce', wood: 'dark_oak', step: 'mud_brick', drive: 'smooth_stone', floor: 'dark_oak_planks', rug: 'brown', leaf: 'oak' },
  avocado: { label: 'Avocado and stone', base: ['stone_bricks', 'stone_bricks', 'stone_bricks', 'mossy_stone_bricks'], siding: 'green_terracotta', trim: 'smooth_quartz', roof: 'deepslate_tile', wood: 'birch', step: 'stone_brick', drive: 'polished_andesite', floor: 'oak_planks', rug: 'lime', leaf: 'oak' },
};
const RANDOM_PALETTES = Object.keys(PALETTES);   // the original design set draws from these
PALETTES.photo = { label: 'Cream siding, red brick', base: ['bricks'], siding: 'smooth_sandstone', trim: 'smooth_sandstone', roof: 'dark_oak', wood: 'dark_oak', door: 'warped', gdoor: 'smooth_quartz', step: 'brick', drive: 'smooth_stone', floor: 'oak_planks', rug: 'gray', leaf: 'oak' };
Object.assign(PALETTES, {     // new ones go at the end, so links keep pointing at the same choice
  atomic: { label: 'Atomic teal', base: ['bricks'], siding: 'warped_planks', trim: 'smooth_quartz', roof: 'polished_blackstone_brick', wood: 'birch', door: 'bamboo', step: 'brick', drive: 'smooth_stone', floor: 'birch_planks', rug: 'orange', leaf: 'oak' },
  desert: { label: 'Desert adobe', base: ['cut_red_sandstone', 'smooth_red_sandstone'], siding: 'white_terracotta', trim: 'stripped_dark_oak_log', roof: 'smooth_red_sandstone', wood: 'spruce', door: 'warped', step: 'smooth_red_sandstone', drive: 'smooth_sandstone', floor: 'spruce_planks', rug: 'orange', leaf: 'oak' },
  lodge: { label: 'Mountain lodge', base: ['cobblestone', 'cobblestone', 'mossy_cobblestone', 'andesite'], siding: 'dark_oak_planks', trim: 'stripped_birch_log', roof: 'warped', wood: 'spruce', step: 'stone_brick', drive: 'cobblestone', floor: 'spruce_planks', rug: 'red', leaf: 'spruce' },
  blush: { label: '1950s blush', base: ['quartz_bricks'], siding: 'cherry_planks', trim: 'smooth_quartz', roof: 'andesite', wood: 'birch', door: 'warped', step: 'smooth_quartz', drive: 'smooth_stone', floor: 'birch_planks', rug: 'cyan', leaf: 'cherry' },
  harvest: { label: 'Harvest gold', base: ['mud_bricks', 'mud_bricks', 'packed_mud'], siding: 'bamboo_planks', trim: 'stripped_dark_oak_log', roof: 'dark_oak', wood: 'dark_oak', door: 'mangrove', step: 'mud_brick', drive: 'polished_granite', floor: 'oak_planks', rug: 'brown', leaf: 'oak' },
  storm: { label: 'Storm gray and blackstone', base: ['polished_blackstone_bricks'], siding: 'light_gray_concrete', trim: 'smooth_quartz', roof: 'cobbled_deepslate', wood: 'dark_oak', door: 'mangrove', step: 'polished_blackstone_brick', drive: 'polished_deepslate', floor: 'dark_oak_planks', rug: 'light_blue', leaf: 'birch' },
  farmhouse: { label: 'Modern farmhouse', base: ['white_concrete'], siding: 'white_concrete', trim: 'black_concrete', roof: 'polished_blackstone_brick', wood: 'dark_oak', gdoor: 'black_concrete', step: 'stone_brick', drive: 'cobblestone', floor: 'oak_planks', rug: 'white', leaf: 'birch' },
  cedar: { label: 'Cedar and tuff', base: ['tuff', 'tuff', 'andesite'], siding: 'mangrove_planks', trim: 'black_concrete', roof: 'deepslate_tile', wood: 'dark_oak', step: 'andesite', drive: 'polished_andesite', floor: 'birch_planks', rug: 'gray', leaf: 'spruce' },
});
const EXPANDED_PALETTES = Object.keys(PALETTES).filter(k => k !== 'photo');     // likewise for the Expanded set
Object.assign(PALETTES, {
  ivory: { label: 'White stucco and red brick', base: ['bricks'], siding: 'white_concrete', trim: 'smooth_quartz', roof: 'deepslate_tile', wood: 'birch', shut: 'dark_oak', door: 'birch', step: 'smooth_stone', drive: 'smooth_stone', floor: 'oak_planks', rug: 'gray', leaf: 'oak' },
  greige: { label: 'Greige stucco and brown brick', base: ['mud_bricks'], siding: 'light_gray_concrete', trim: 'smooth_quartz', roof: 'cobbled_deepslate', wood: 'birch', door: 'warped', step: 'smooth_stone', drive: 'smooth_stone', floor: 'spruce_planks', rug: 'light_blue', leaf: 'oak' },
});
const TYPES = { side: 'Side-split', entry: 'Split-entry', back: 'Back-split', front: 'Front-split', quad: 'Side-split with garage wing', raised: 'Split-entry with garage wing',     // new ones go at the end, so links keep pointing at the same choice
  sidebreeze: 'Side-split with breezeway', entrybreeze: 'Split-entry with breezeway', backbreeze: 'Back-split with breezeway',
  sidesuite: 'Side-split with in-law suite', entrysuite: 'Split-entry with in-law suite', frontsuite: 'Front-split with in-law suite',
  bonus: 'Side-split with room over garage', sidesun: 'Side-split with sunroom', entrysun: 'Split-entry with sunroom', frontsun: 'Front-split with sunroom',
  five: 'Five-level split', fivewing: 'Five-level split with garage wing',
  sidepair: 'Side-split pair', entrypair: 'Split-entry pair', backpair: 'Back-split pair', frontpair: 'Front-split pair', siderow: 'Side-split row of four', entryrow: 'Split-entry row of four',
  tri: 'Side-split, garage by living room', trigable: 'Side-split, gabled garage by living room', tricourt: 'Side-split, long front garage',
  trisun: 'Side-split, garage by living room and sunroom', trisuite: 'Side-split, garage by living room and in-law suite', tripair: 'Side-split pair, garages at the ends', trirow: 'Side-split row of four, garages by living rooms' };
const FIRST_TYPES = 6;      // the Expanded design set only draws from this many
// The newer types are one of the six basic shapes (base) plus extra parts:
// gap: breezeway width, suite: one-story apartment, bonus: room over the garage wing, sun: sunroom in back, five: a level over the main floor
// tri: the garage stands at the living room end at lawn level, under the same roof (flush), with a street gable (gable), or reaching far forward (court)
// pair: which end wall is shared with a mirrored twin, row: mirror the pair again into four homes
const FORMS = {
  sidebreeze: { base: 'quad', gap: 6, name: 'side-split with breezeway' }, entrybreeze: { base: 'raised', gap: 6, name: 'split-entry with breezeway' }, backbreeze: { base: 'back', gap: 6, name: 'back-split with breezeway' },
  sidesuite: { base: 'side', suite: true, name: 'side-split with in-law suite' }, entrysuite: { base: 'entry', suite: true, name: 'split-entry with in-law suite' }, frontsuite: { base: 'front', suite: true, name: 'front-split with in-law suite' },
  bonus: { base: 'quad', bonus: true, name: 'side-split with room over garage' }, sidesun: { base: 'side', sun: true, name: 'side-split with sunroom' }, entrysun: { base: 'entry', sun: true, name: 'split-entry with sunroom' }, frontsun: { base: 'front', sun: true, name: 'front-split with sunroom' },
  five: { base: 'side', five: true, name: 'five-level split' }, fivewing: { base: 'quad', five: true, name: 'five-level split with garage wing' },
  sidepair: { base: 'side', pair: 'east', name: 'pair of side-splits' }, entrypair: { base: 'entry', pair: 'east', name: 'pair of split-entries' }, backpair: { base: 'back', pair: 'west', name: 'pair of back-splits' }, frontpair: { base: 'front', pair: 'east', name: 'pair of front-splits' },
  siderow: { base: 'side', pair: 'east', row: true, name: 'row of four side-splits' }, entryrow: { base: 'entry', pair: 'east', row: true, name: 'row of four split-entries' },
  tri: { base: 'side', tri: 'flush', name: 'side-split with garage by living room' }, trigable: { base: 'side', tri: 'gable', name: 'side-split with gabled garage' }, tricourt: { base: 'side', tri: 'court', name: 'side-split with long front garage' },
  trisun: { base: 'side', tri: 'gable', sun: true, name: 'side-split with end garage and sunroom' }, trisuite: { base: 'side', tri: 'flush', suite: true, name: 'side-split with end garage and in-law suite' },
  tripair: { base: 'side', tri: 'gable', pair: 'east', name: 'pair of side-splits with end garages' }, trirow: { base: 'side', tri: 'flush', pair: 'east', row: true, name: 'row of four side-splits with end garages' },
};
const SIZES = {
  small: { label: 'Small', main: [13, 14], split: [12, 14], depth: [14, 15] },
  medium: { label: 'Medium', main: [14, 17], split: [13, 16], depth: [15, 17] },
  large: { label: 'Large', main: [17, 21], split: [15, 20], depth: [16, 19] },
  huge: { label: 'Huge', main: [20, 27], split: [19, 26], depth: [18, 22] },
};
const ROOFS = { side: 'Side gable', front: 'Front gable', hip: 'Hip', cross: 'Cross gable', dutch: 'Dutch gable', saltbox: 'Saltbox', gambrel: 'Gambrel', mansard: 'Mansard', shed: 'Shed', flat: 'Flat', butterfly: 'Butterfly', boxed: 'Boxed gable' };
const RULES = { classic: 'Original', expanded: 'Expanded', full: 'Everything' };    // links made before this menu existed have no entry for it and open as the first choice

// Details that can each be set by hand or read off a listing photo. Every one maps to real blocks.
const DETAILS = {
  siding: { label: 'Siding', opts: { white: 'White', cream: 'Cream', tan: 'Tan', pale_yellow: 'Pale yellow', yellow: 'Mustard yellow', light_gray: 'Light gray', gray: 'Dark gray', slate: 'Slate blue', light_blue: 'Light blue', sage: 'Sage green', green: 'Olive green', red: 'Barn red', brown: 'Brown wood', dark_brown: 'Dark brown wood', natural: 'Natural wood', blush: 'Blush pink', teal: 'Teal', redwood: 'Redwood', golden: 'Golden wood', terracotta: 'Terracotta', taupe: 'Taupe', espresso: 'Espresso', stone_gray: 'Stone gray' },
    set: { white: 'white_concrete', cream: 'smooth_sandstone', tan: 'white_terracotta', pale_yellow: 'birch_planks', yellow: 'yellow_terracotta', light_gray: 'light_gray_concrete', gray: 'gray_concrete', slate: 'cyan_terracotta', light_blue: 'light_blue_concrete', sage: 'lime_terracotta', green: 'green_terracotta', red: 'red_terracotta', brown: 'spruce_planks', dark_brown: 'dark_oak_planks', natural: 'oak_planks', blush: 'cherry_planks', teal: 'warped_planks', redwood: 'mangrove_planks', golden: 'bamboo_planks', terracotta: 'orange_terracotta', taupe: 'light_gray_terracotta', espresso: 'gray_terracotta', stone_gray: 'tuff' } },
  base: { label: 'Garage level walls', opts: { red_brick: 'Red brick', brown_brick: 'Brown brick', tan_brick: 'Tan brick or stone', white_brick: 'White painted brick', gray_stone: 'Gray stone', dark_stone: 'Dark stone', siding: 'Same as siding', blackstone: 'Blackstone', red_sandstone: 'Red sandstone', tuff: 'Tuff', mossy: 'Mossy stone' } },
  front: { label: 'Main floor front', opts: { masonry: 'Brick or stone', siding: 'Siding', wainscot: 'Brick or stone, lower half' } },
  roofc: { label: 'Roof color', opts: { black: 'Black', charcoal: 'Charcoal', gray: 'Gray', brown: 'Brown', dark_brown: 'Dark brown', red: 'Red', tan: 'Tan', green: 'Green', cedar: 'Cedar', slate: 'Slate', clay: 'Clay tile' },
    set: { black: 'polished_blackstone_brick', charcoal: 'deepslate_tile', gray: 'andesite', brown: 'spruce', dark_brown: 'dark_oak', red: 'brick', tan: 'mud_brick', green: 'warped', cedar: 'mangrove', slate: 'cobbled_deepslate', clay: 'smooth_red_sandstone' } },
  trim: { label: 'Trim', opts: { white: 'White', gray: 'Gray', black: 'Black', brown: 'Brown', tan: 'Tan' }, set: { white: 'smooth_quartz', gray: 'light_gray_concrete', black: 'black_concrete', brown: 'stripped_dark_oak_log', tan: 'stripped_birch_log' } },
  shut: { label: 'Shutters', opts: { none: 'None', white: 'White', black: 'Black', brown: 'Brown', red: 'Red', green: 'Green or blue', yellow: 'Yellow', pink: 'Pink' } },
  door: { label: 'Front door', opts: { white: 'White', black: 'Black', brown: 'Brown', red: 'Red', green: 'Green or blue', yellow: 'Yellow', pink: 'Pink' } },
  gdoor: { label: 'Garage door', opts: { white: 'White', gray: 'Gray', black: 'Black', brown: 'Brown', teal: 'Teal', red: 'Red' }, set: { white: 'smooth_quartz', gray: 'light_gray_concrete', black: 'black_concrete', brown: 'spruce_planks', teal: 'warped_planks', red: 'mangrove_planks' } },
  mainwin: { label: 'Living room window', opts: { picture: 'One wide window', two: 'Two windows' } },
  windows: { label: 'Upper front windows', opts: { 2: 'Two', 3: 'Three', 4: 'Four' } },
  porch: { label: 'Front porch', opts: { full: 'Full width', stoop: 'Small step' } },
  chimney: { label: 'Chimney', opts: { yes: 'Yes', no: 'No' } },
  over: { label: 'Upper floor overhang', opts: { yes: 'Yes', no: 'No' } },
  drive: { label: 'Driveway', opts: { concrete: 'Concrete', asphalt: 'Asphalt', pavers: 'Pavers', cobble: 'Cobblestone', sandstone: 'Sandstone' }, set: { concrete: 'smooth_stone', asphalt: 'polished_deepslate', pavers: 'polished_granite', cobble: 'cobblestone', sandstone: 'smooth_sandstone' } },
  yard: { label: 'Back yard', opts: { pool: 'Pool', garden: 'Garden', firepit: 'Fire pit', lawn: 'Lawn', patio: 'Pergola patio', pond: 'Pond', play: 'Playground', greenhouse: 'Greenhouse', orchard: 'Orchard', hottub: 'Hot tub deck' } },
  floor: { label: 'Indoor floors', opts: { light: 'Light wood', medium: 'Medium wood', brown: 'Brown wood', dark: 'Dark wood', red: 'Red wood', golden: 'Golden wood' }, set: { light: 'birch_planks', medium: 'oak_planks', brown: 'spruce_planks', dark: 'dark_oak_planks', red: 'mangrove_planks', golden: 'bamboo_planks' } },
  cab: { label: 'Kitchen cabinets', opts: { white: 'White', wood: 'Wood', dark: 'Dark wood', gray: 'Gray', teal: 'Teal', pink: 'Pink' }, set: { white: 'smooth_quartz', wood: 'oak_planks', dark: 'dark_oak_planks', gray: 'gray_concrete', teal: 'warped_planks', pink: 'cherry_planks' } },
  clad: { label: 'Siding pattern', opts: { plain: 'Plain', batten: 'Board and batten', gable: 'Contrasting gables', panel: 'Panels at windows' } },
  land: { label: 'Front garden', opts: { beds: 'Flower beds', hedge: 'Hedges', rock: 'Rock garden', cottage: 'Cottage garden', grove: 'Shade trees' } },
  gwing: { label: 'Garage wing', opts: { garage: 'Garage', carport: 'Carport' } },
  bay: { label: 'Bay window', opts: { yes: 'Yes', no: 'No' } },
  arch: { label: 'Arched windows and garage doors', opts: { yes: 'Yes', no: 'No' } },
  solar: { label: 'Solar panels', opts: { yes: 'Yes', no: 'No' } },
};
// How many choices each material menu had in the original design set.
const CLASSIC = { siding: 15, base: 7, roofc: 7, trim: 5, shut: 6, door: 5, gdoor: 4, drive: 3, floor: 4, cab: 4 };
const BASES = { red_brick: [['bricks'], 'brick'], brown_brick: [['mud_bricks'], 'mud_brick'], tan_brick: [['cut_sandstone', 'cut_sandstone', 'smooth_sandstone'], 'smooth_sandstone'], white_brick: [['quartz_bricks'], 'smooth_quartz'], gray_stone: [['stone_bricks', 'stone_bricks', 'cobblestone', 'andesite'], 'stone_brick'], dark_stone: [['deepslate_bricks', 'deepslate_bricks', 'cracked_deepslate_bricks'], 'deepslate_brick'], blackstone: [['polished_blackstone_bricks'], 'polished_blackstone_brick'], red_sandstone: [['cut_red_sandstone', 'smooth_red_sandstone'], 'smooth_red_sandstone'], tuff: [['tuff', 'tuff', 'andesite'], 'andesite'], mossy: [['mossy_stone_bricks', 'stone_bricks', 'mossy_cobblestone'], 'stone_brick'] };
const PAINT = { white: 'birch', black: 'dark_oak', brown: 'spruce', red: 'mangrove', green: 'warped', yellow: 'bamboo', pink: 'cherry' };
function materials(o) {
  const P = { cab: 'smooth_quartz', gdoor: 'smooth_quartz', ...PALETTES[o.palette] };
  P.shut = P.shut || P.wood; P.door = P.door || P.wood;
  if (o.leaf) P.leaf = o.leaf;
  if (o.rug) P.rug = o.rug;
  const has = k => o[k] && o[k] !== 'any';
  for (const k of ['siding', 'trim', 'drive', 'floor', 'cab', 'gdoor']) if (has(k)) P[k] = DETAILS[k].set[o[k]];
  if (has('roofc')) P.roof = DETAILS.roofc.set[o.roofc];
  if (has('base')) [P.base, P.step] = o.base === 'siding' ? [[P.siding], 'stone_brick'] : BASES[o.base];
  if (has('shut')) P.shut = o.shut === 'none' ? null : PAINT[o.shut];
  if (has('door')) P.door = PAINT[o.door];
  return P;
}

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
const PARTIAL = /composter|daylight_detector|_banner|slab|stairs|pane|iron_bars|wall_torch|fence|door|carpet|_bed|lantern|campfire|cauldron|leaves|poppy|dandelion|bluet|daisy|cornflower|allium|tulip|potted|azalea|wheat|farmland|water$|air$|wall$/;
const isFull = n => !!n && !PARTIAL.test(n);
const WALKABLE = /air$|carpet|_door|poppy|dandelion|bluet|daisy|cornflower|allium|tulip/;
const FLIP = { east: 'west', west: 'east', north: 'north', south: 'south', left: 'right', right: 'left' };

// Everything the house plans share: the grid, block helpers, planting, back yards.
function kit(o, E, D) {
  const R = rngFrom(o.seed + '/build'), P = materials(o), G = 3;       // G is the lawn layer
  const WX = o.west || 0, MX = 5, MW = MX + WX, MB = o.back, MF = o.fore;            // yard: sides, back, front
  const sx = E + 1 + MX * 2 + WX, sz = D + MB + MF, sy = 32;
  const cells = new Array(sx * sy * sz).fill(null), roofTag = new Uint8Array(cells.length);
  const at = (x, y, z) => (y * sz + z) * sx + x;
  const X = x => o.garage === 'left' ? sx - 1 - (x + MW) : x + MW;
  const fix = p => {
    if (!p || o.garage !== 'left') return p;
    const q = { ...p };
    if (q.facing) q.facing = FLIP[q.facing] || q.facing;
    if (q.hinge) q.hinge = FLIP[q.hinge];
    return q;
  };
  let tag = 0;
  const setTag = v => { tag = v; };
  const put = (x, y, z, n, p) => {
    const a = X(x), b = z + MB;
    if (a < 0 || b < 0 || y < 0 || a >= sx || b >= sz || y >= sy) return;
    const i = at(a, y, b);
    cells[i] = n === 'air' ? null : { n, p: fix(p) };
    roofTag[i] = tag;
  };
  const get = (x, y, z) => {
    const a = X(x), b = z + MB;
    return a < 0 || b < 0 || y < 0 || a >= sx || b >= sz || y >= sy ? null : cells[at(a, y, b)];
  };
  const fill = (x0, y0, z0, x1, y1, z1, n, p) => {
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) put(x, y, z, typeof n === 'function' ? n(x, y, z) : n, p);
  };
  const base = () => R.pick(P.base);
  const inner = 'calcite', wood = P.wood, plank = wood + '_planks';
  const log = P.trim.endsWith('_log');
  const trim = (x, y, z) => put(x, y, z, P.trim, log ? { axis: 'y' } : undefined);
  const door = (x, y, z, w, facing, hinge = 'left') => {
    put(x, y, z, w + '_door', { half: 'lower', facing, hinge, open: 'false' });
    put(x, y + 1, z, w + '_door', { half: 'upper', facing, hinge, open: 'false' });
  };
  const lamp = (x, y, z) => put(x, y, z, 'lantern', { hanging: 'true' });
  const rooms = [];

  // ---- ground
  fill(-MW, 0, -MB, E + MX, G - 1, D - 1 + MF, 'dirt');
  fill(-MW, G, -MB, E + MX, G, D - 1 + MF, 'grass_block');

  const pane = (x0, x1, y0, y1, z) => fill(x0, y0, z, x1, y1, z, 'glass_pane');
  const paneX = (x, z0, z1, y0, y1) => fill(x, y0, z0, x, y1, z1, 'glass_pane');
  const shutters = (x0, x1, y0, y1, z, dir) => {
    if (!P.shut) return;
    for (const x of [x0 - 1, x1 + 1]) for (let y = y0; y <= y1; y++)
      put(x, y, z + (dir === 'south' ? 1 : -1), P.shut + '_trapdoor', { facing: dir, half: 'bottom', open: 'true' });
  };
  const span = (a, b, w) => { const s = a + Math.round((b - a + 1 - w) / 2); return [s, s + w - 1]; };
  const divide = (a, b, n) => {              // n rooms between a and b with a wall between each
    const free = b - a + 1 - (n - 1), out = [];
    for (let i = 0, x = a; i < n; i++) { const w = Math.floor(free / n) + (i < free % n ? 1 : 0); out.push([x, x + w - 1]); x += w + 1; }
    return out;
  };
  const full = ({ dark_oak: 'dark_oak_planks', spruce: 'spruce_planks', deepslate_tile: 'deepslate_tiles', polished_blackstone_brick: 'polished_blackstone_bricks', cobbled_deepslate: 'cobbled_deepslate', andesite: 'andesite', brick: 'bricks', mud_brick: 'mud_bricks', warped: 'warped_planks', mangrove: 'mangrove_planks', smooth_red_sandstone: 'smooth_red_sandstone' })[P.roof];
  const lay = (x, z, n, y0, onWall) => {     // one roof slab, n half blocks above the eave
    const y = y0 + Math.floor(n / 2);
    if (n % 2 && onWall) put(x, y, z, full); else put(x, y, z, P.roof + '_slab', { type: n % 2 ? 'top' : 'bottom' });
  };
  // steep roofs jump more than half a block at a time: fill the face below each jump so no daylight shows
  const seal = (nf, x0, x1, z0, z1, y0, face) => {
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const n = nf(x, z); if (n === null) continue;
      const m = Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const v = x + a < x0 || x + a > x1 || z + b < z0 || z + b > z1 ? null : nf(x + a, z + b); return v === null ? n : v; }));
      if (n - m < 2) continue;
      for (let y = y0 + Math.floor((m + 1) / 2); y < y0 + Math.floor(n / 2); y++) { const b = get(x, y, z); if (!b || (!face && b.n === P.siding)) put(x, y, z, face || full); }
      if (n % 2) put(x, y0 + Math.floor(n / 2), z, full);
    }
  };
  const stair = (x, y, z, facing, w = wood) => put(x, y, z, w + '_stairs', { facing, half: 'bottom', shape: 'straight' });
  const leaf = { persistent: 'true' }, leafy = P.leaf + '_leaves', flowers = ['poppy', 'dandelion', 'azure_bluet', 'oxeye_daisy'];
  const plant = (x, z, n, p) => { const g = get(x, G, z); if (g && g.n === 'grass_block' && !get(x, G + 1, z)) put(x, G + 1, z, n, p); };
  const tree = (x, z, h) => {
    if (P.leaf === 'spruce') {
      for (let y = 2; y <= h + 2; y++) { const r = y > h ? 0 : (h - y) % 2 ? 1 : Math.min(2, 1 + Math.floor((h - y) / 2)); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.abs(a) + Math.abs(b) <= r + (r > 1 ? 1 : 0)) put(x + a, G + y, z + b, leafy, leaf); }
    } else for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let y = -2; y <= 1; y++) {
      const r = y < 0 ? 2 : 1; if (Math.abs(a) > r || Math.abs(b) > r) continue;
      if (Math.abs(a) === r && Math.abs(b) === r && (y === 1 || R.chance(.5))) continue;
      put(x + a, G + h + y, z + b, leafy, leaf);
    }
    for (let y = 1; y <= h; y++) put(x, G + y, z, P.leaf + '_log', { axis: 'y' });
    put(x, G, z, 'dirt');
  };
  const backYard = (yx0, yx1, yz0, zn, lawnTree) => {
  if (o.yard === 'pool') {
    fill(yx0, G, yz0, yx1, G, zn, P.drive);
    fill(yx0 + 1, 0, yz0 + 1, yx1 - 1, 0, zn - 1, P.drive);
    fill(yx0 + 1, 1, yz0 + 1, yx1 - 1, G, zn - 1, 'water');
    for (const x of [yx0, yx1]) fill(x, 1, yz0, x, G - 1, zn, P.drive);
    for (const z of [yz0, zn]) fill(yx0, 1, z, yx1, G - 1, z, P.drive);
  } else if (o.yard === 'garden') {
    for (let z = yz0; z <= zn; z++) for (let x = yx0; x <= yx1; x++) {
      if ((z - yz0) % 3 === 2) { put(x, G, z, x === yx0 + 4 ? 'dirt_path' : 'gravel'); continue; }
      if ((x - yx0) % 5 === 4) { put(x, G, z, 'gravel'); continue; }
      put(x, G, z, 'farmland', { moisture: '7' }); put(x, G + 1, z, 'wheat', { age: '7' });
    }
  } else if (o.yard === 'firepit') {
    const cx = Math.round((yx0 + yx1) / 2), cz = Math.round((yz0 + zn + 1) / 2);
    fill(cx - 2, G, cz - 2, cx + 2, G, cz + 2, 'gravel');
    put(cx, G + 1, cz, 'campfire', { facing: 'north', lit: 'true' });
    for (const d of [-1, 0]) { put(cx + d, G + 1, cz - 2, wood + '_stairs', { facing: 'north', half: 'bottom', shape: 'straight' }); put(cx + d, G + 1, cz + 2, wood + '_stairs', { facing: 'south', half: 'bottom', shape: 'straight' }); }
    put(cx + 2, G + 1, cz, wood + '_stairs', { facing: 'east', half: 'bottom', shape: 'straight' });
  } else if (o.yard === 'patio') {
    const x1 = Math.min(yx1, yx0 + 8), mx = (yx0 + x1) >> 1, mz = (yz0 + zn) >> 1;
    fill(yx0, G, yz0, x1, G, zn, P.drive);
    for (const x of [yx0, x1]) for (const z of [yz0, zn]) fill(x, G + 1, z, x, G + 3, z, wood + '_fence');
    for (let x = yx0; x <= x1; x++) for (let z = yz0; z <= zn; z++) if (x % 2 === 0 || z === yz0 || z === zn) put(x, G + 4, z, wood + '_slab', { type: 'bottom' });
    for (const x of [mx, mx + 1]) { put(x, G + 1, mz, wood + '_slab', { type: 'top' }); stair(x, G + 1, mz - 1, 'north'); stair(x, G + 1, mz + 1, 'south'); }
    put(yx0 + 1, G + 1, yz0, 'smoker', { facing: 'south', lit: 'false' }); put(yx0 + 2, G + 1, yz0, 'barrel', { facing: 'up' });
  } else if (o.yard === 'pond') {
    const cx = (yx0 + yx1) / 2, cz = (yz0 + zn) / 2, rx = (yx1 - yx0) / 2 + .3, rz = (zn - yz0) / 2 + .5;
    for (let x = yx0; x <= yx1; x++) for (let z = yz0; z <= zn; z++) {
      const d = ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2; if (d > 1) continue;
      if (d > .55) { put(x, G, z, R.pick(['gravel', 'mossy_cobblestone', 'andesite'])); if (R.chance(.2)) put(x, G + 1, z, leafy, leaf); }
      else { put(x, G, z, 'water'); put(x, G - 1, z, 'gravel'); }
    }
  } else if (o.yard === 'play') {
    fill(yx0, G, yz0, Math.min(yx1, yx0 + 11), G, zn, 'gravel');
    const z = (yz0 + zn) >> 1;                       // a swing set, then a tower with a slide
    for (const x of [yx0 + 1, yx0 + 5]) fill(x, G + 1, z, x, G + 3, z, wood + '_fence');
    fill(yx0 + 1, G + 4, z, yx0 + 5, G + 4, z, plank);
    for (const x of [yx0 + 2, yx0 + 4]) { fill(x, G + 2, z, x, G + 3, z, 'iron_bars'); put(x, G + 1, z, P.wood + '_slab', { type: 'top' }); }
    for (const x of [yx0 + 7, yx0 + 8]) for (const q of [z, z + 1]) { put(x, G + 1, q, wood + '_fence'); put(x, G + 2, q, plank); }
    fill(yx0 + 7, G + 3, z + 1, yx0 + 8, G + 3, z + 1, wood + '_fence'); stair(yx0 + 9, G + 2, z, 'west', 'smooth_quartz'); put(yx0 + 9, G + 1, z, 'smooth_quartz'); stair(yx0 + 10, G + 1, z, 'west', 'smooth_quartz');
  } else if (o.yard === 'greenhouse') {
    const x1 = Math.min(yx1, yx0 + 8);
    for (let x = yx0; x <= x1; x++) for (let z = yz0; z <= zn; z++) {
      const edge = x === yx0 || x === x1 || z === yz0 || z === zn, post = (x === yx0 || x === x1) && (z === yz0 || z === zn);
      put(x, G, z, edge ? 'bricks' : 'gravel');
      if (post) fill(x, G + 1, z, x, G + 3, z, plank); else if (edge) fill(x, G + 1, z, x, G + 3, z, 'glass_pane');
      put(x, G + 4, z, edge ? plank : 'glass');
      if (!edge && z < zn - 1) { put(x, G, z, 'farmland', { moisture: '7' }); put(x, G + 1, z, 'wheat', { age: '7' }); }
    }
    door(yx0 + 2, G + 1, zn, wood, 'north');
  } else if (o.yard === 'orchard') {
    for (let x = yx0 + 2; x < yx1 - 1; x += 5) { const h = R.int(3, 4); tree(x, (yz0 + zn) >> 1, h); put(x + 1, G + 1, zn, 'barrel', { facing: 'up' }); }
  } else if (o.yard === 'hottub') {
    const x1 = Math.min(yx1, yx0 + 8);
    fill(yx0, G + 1, yz0, x1, G + 1, zn, plank);
    fill(yx0 + 1, G + 1, zn - 3, yx0 + 3, G + 1, zn - 1, 'water'); fill(yx0 + 1, G, zn - 3, yx0 + 3, G, zn - 1, 'smooth_quartz');
    for (const x of [x1 - 1, x1 - 3]) stair(x, G + 2, zn - 2, 'north');
    for (let x = yx0; x <= x1; x++) { put(x, G + 2, yz0, wood + '_fence'); stair(x, G + 1, zn + 1, 'north'); }
    put(x1, G + 3, yz0, 'lantern', { hanging: 'false' }); put(yx0, G + 3, yz0, 'lantern', { hanging: 'false' });
  } else lawnTree();
  };
  const fenceYard = (e = E) => {          // e: the wall the fence along the back meets, when a garage wing stops short of it
  if (o.fence) {
    for (let z = -MB; z <= 0; z++) for (const x of [-MW, E + MX]) put(x, G + 1, z, wood + '_fence');
    for (let x = -MW; x <= E + MX; x++) put(x, G + 1, -MB, wood + '_fence');
    for (let x = -MW; x < -WX; x++) put(x, G + 1, 0, wood + '_fence');
    for (let x = e + 1; x <= E + MX; x++) if (e === E || !get(x, G + 1, 0)) put(x, G + 1, 0, wood + '_fence');
  }
  };
  // Siding patterns, applied to the finished shell. split(x, z) says which ceiling height belongs to a wall.
  const dress = (split, mc, uc) => {
    if (!o.clad || o.clad === 'plain') return;
    const other = P.siding !== plank ? plank : P.trim, is = (x, y, z) => get(x, y, z)?.n === P.siding, todo = [];
    for (let y = G + 1; y < sy; y++) for (let z = -2; z < D + 2; z++) for (let x = -WX; x <= E; x++) {
      if (!is(x, y, z)) continue;
      if (o.clad === 'batten') { const wide = is(x - 1, y, z) || is(x + 1, y, z), deep = is(x, y, z - 1) || is(x, y, z + 1); if ((wide && !deep && x % 3 === 0) || (deep && !wide && ((z % 3) + 3) % 3 === 0)) todo.push([x, y, z]); }
      else if (o.clad === 'gable') { if (y >= (split(x, z) ? uc : mc)) todo.push([x, y, z]); }
      else if (get(x, y - 1, z)?.n === 'glass_pane' || get(x, y + 1, z)?.n === 'glass_pane') todo.push([x, y, z]);
    }
    const block = o.clad === 'batten' ? TONE[P.siding] || P.trim : other;
    for (const [x, y, z] of todo) { const t = roofTag[at(X(x), y, z + MB)], was = tag; setTag(t); put(x, y, z, block, block.endsWith('_log') ? { axis: 'y' } : undefined); setTag(was); }
  };
  // Front gardens: only ever planted on open lawn. z0 is the first row in front of the house, z1 the edge of the front yard proper.
  const frontGarden = (z0, z1) => {
    const Q = rngFrom(o.seed + '/garden'), end = D + MF - 1, open = (x, z) => get(x, G, z)?.n === 'grass_block' && !get(x, G + 1, z);
    if (o.land === 'hedge') {
      for (let x = -MW; x <= E + MX; x++) plant(x, end - 1, leafy, leaf);
      for (let z = z1; z < end; z++) for (const x of [-MW, E + MX]) plant(x, z, leafy, leaf);
    } else if (o.land === 'rock') {
      for (let i = 0; i < 7; i++) {
        const cx = Q.int(-MW + 2, E + MX - 2), cz = Q.int(z1 + 2, end - 2), r = Q.int(1, 2);
        for (let x = cx - r; x <= cx + r; x++) for (let z = cz - r; z <= cz + r; z++) if ((x - cx) ** 2 + (z - cz) ** 2 <= r * r + 1 && open(x, z)) put(x, G, z, 'gravel');
        if (!get(cx, G + 1, cz) && get(cx, G, cz)?.n === 'gravel') put(cx, G + 1, cz, Q.pick(['mossy_cobblestone', 'andesite', 'cobblestone', 'flowering_azalea_leaves']), undefined);
      }
    } else if (o.land === 'cottage') {
      for (let x = -MW; x <= E + MX; x++) plant(x, end, wood + '_fence');
      for (let i = 0; i < 90; i++) plant(Q.int(-MW, E + MX), Q.int(z1, end - 1), Q.pick([...flowers, 'cornflower', 'allium', 'pink_tulip', 'orange_tulip']));
    } else if (o.land === 'grove') {
      for (let i = 0, n = 0; i < 40 && n < 4; i++) {
        const x = Q.int(-MW + 2, E + MX - 2), z = Q.int(z1 + 3, end - 2), h = Q.int(5, 7); let ok = true;
        for (let a = -2; a <= 2 && ok; a++) for (let b = -2; b <= 2 && ok; b++) for (let y = 3; y <= h + 2 && ok; y++) if (get(x + a, G + y, z + b)) ok = false;
        if (ok && open(x, z)) { tree(x, z, h); n++; }
      }
    }
  };
  // a driveway cut down to a garage below lawn level, ramping up to the street
  const cutDrive = (d0, d1, zd, low, lawn) => {
    for (let z = zd; z < zd + MF; z++) {
      const s = z < zd + 2 ? 0 : Math.min(4, Math.floor((z - zd - 2) / 2) + 1);
      for (let x = d0; x <= d1; x++) {
        const y = low + Math.ceil(s / 2); fill(x, low, z, x, lawn, z, 'air'); fill(x, low, z, x, y, z, P.drive);
        if (s % 2) put(x, y, z, P.drive + '_slab', { type: 'bottom' });
      }
      if (s < 4) for (const x of [d0 - 1, d1 + 1]) { fill(x, low, z, x, lawn, z, base); put(x, lawn + 1, z, P.step + '_slab', { type: 'bottom' }); }
    }
  };
  // Box bay: the window a..b in the wall at z moves one block toward the street. sill is the row under the glass, low where the box starts.
  const bay = (a, b, sill, z, low, wall) => {
    for (const x of [a, b]) for (let y = sill + 1; y < sill + 4; y++) put(x, y, z, wall(y));
    fill(a + 1, sill + 1, z, b - 1, sill + 3, z, 'air');
    for (let x = a; x <= b; x++) { for (let y = low; y <= sill; y++) put(x, y, z + 1, wall(y)); put(x, sill + 4, z + 1, plank); }
    pane(a, b, sill + 1, sill + 3, z + 1);
    for (let x = a + 1; x < b; x += 2) put(x, sill + 1, z, 'potted_fern');
  };
  // rounds off the top of an opening a..b: upside-down stairs in the corners of row y
  const arch = (a, b, y, z, n = 'glass', back = -1) => { for (let x = a; x <= b; x++) if (x === a || x === b) { put(x, y, z + back, inner); put(x, y, z, 'smooth_quartz_stairs', { facing: x === a ? 'west' : 'east', half: 'top', shape: 'straight' }); } else put(x, y, z, n); };      // the block behind each corner closes the gap a stair leaves
  // Solar panels on the street slope. Daylight detectors are as high as a slab, so each odd and even roof row makes one flat step.
  const solar = (nf, x0, x1, eave, y0) => {
    const w = Math.min(9, x1 - x0 + 1), a = x0 + ((x1 - x0 + 1 - w) >> 1); setTag(1);
    for (let x = a; x < a + w; x++) for (let z = eave - 6; z <= eave - 3; z++) {
      const n = nf(x, z), y = y0 + Math.floor(n / 2), top = get(x, y, z), even = n % 2 === 0;
      if (n < 1 || !top || (top.n !== P.roof + '_slab' && top.n !== full)) continue;
      if (!even) { if (!get(x, y + 1, z)) put(x, y + 1, z, 'daylight_detector', { inverted: 'true', power: '0' }); continue; }
      put(x, y, z, 'daylight_detector', { inverted: 'true', power: '0' }); if (!get(x, y - 1, z)) put(x, y - 1, z, P.roof + '_slab', { type: 'top' });
    }
    setTag(0);
  };
  const joinUp = () => {
  // ---- join up panes and fences
  const dirs = [['east', 1, 0], ['west', -1, 0], ['south', 0, 1], ['north', 0, -1]];
  for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++) {
    const b = cells[at(x, y, z)];
    if (!b || !/_pane$|^iron_bars$|_fence$/.test(b.n)) continue;
    b.p = {};
    for (const [d, a, c2] of dirs) {
      const xx = x + a, zz = z + c2, q = xx < 0 || zz < 0 || xx >= sx || zz >= sz ? null : cells[at(xx, y, zz)];
      b.p[d] = String(!!q && (isFull(q.n) || q.n === b.n));
    }
  }

  };
  // Hollow ducts: carve() marks the air channel, enclose() walls it in with white concrete. Every room gets an
  // iron trapdoor vent that opens straight into the channel, fed from a furnace in the garage.
  const DUCT = 'white_concrete', ducts = [], vents = [], key = (x, y, z) => x + ',' + y + ',' + z, air = new Set();
  const carve = (x, y, z) => { if (!air.has(key(x, y, z))) { air.add(key(x, y, z)); ducts.push([x, y, z]); put(x, y, z, 'air'); } };
  const furnace = (x, y, z, top) => { put(x, y, z, 'blast_furnace', { facing: 'south' }); for (let h = y + 1; h < top; h++) put(x, h, z, 'iron_block'); };
  // list: [room, x0, x1, z0, z1, 'floor' | 'ceil']; each vent gets a branch off the main run at z = trunk
  const supply = (list, y, trunk, from, ok = () => true) => {
    let lo = from, hi = from; const cols = [];
    for (const [name, x0, x1, z0, z1, kind] of list) {
      const ceil = kind === 'ceil', vy = ceil ? y - 1 : y + 1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, all = [];
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const near = get(x, ceil ? vy - 1 : vy + 1, z), face = get(x, vy, z);
        if (!face || !isFull(face.n) || (near && !(!ceil && /carpet/.test(near.n)))) continue;
        let clear = true;
        for (let q = Math.min(z, trunk); q <= Math.max(z, trunk) && clear; q++) {
          const b = get(x, y, q), under = get(x, y - 1, q);
          if ((b && !isFull(b.n) && b.n !== 'lantern') || !under || !(isFull(under.n) || under.n === 'iron_trapdoor') || !ok(x, y, q)) clear = false;
        }
        const side = Math.sign(z - trunk), crowd = cols.some(c => c[1] === side && Math.abs(c[0] - x) === 1);   // keep branches a wall apart
        if (clear) all.push([(ceil ? Math.sqrt((x - mx) ** 2 + (z - mz) ** 2) : -Math.abs(z - trunk) * 2 + Math.abs(x - mx)) + (crowd ? 40 : 0), x, z, side]);   // floor vents sit by the windows
      }
      const best = all.sort((a, b) => a[0] - b[0])[0];
      if (!best) continue;
      const [, x, z, side] = best;
      cols.push([x, side]);
      for (let q = Math.min(z, trunk); q <= Math.max(z, trunk); q++) carve(x, y, q);
      if (!ceil && get(x, vy + 1, z)) put(x, vy + 1, z, 'air');
      put(x, vy, z, 'iron_trapdoor', { facing: 'north', half: ceil ? 'bottom' : 'top', open: 'false' });
      vents.push([name, x, vy, z]); lo = Math.min(lo, x); hi = Math.max(hi, x);
    }
    for (let x = lo; x <= hi; x++) carve(x, y, trunk);
  };
  // walls (and a lid, for ducts in an open attic) around the channel at height y; lights go back in what is left
  const enclose = (y, lid, x0, x1, z0, z1, lidTag) => {
    const line = (x, yy, z) => { const b = get(x, yy, z); if (!air.has(key(x, yy, z)) && (!b || b.n === 'lantern' || b.n === inner)) put(x, yy, z, DUCT); };
    const here = ducts.filter(d => d[1] === y);
    for (const [x, , z] of here) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) line(x + a, y, z + b);
    if (lid) { const t = tag; setTag(lidTag); for (const [x, , z] of here) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!get(x + a, y + 1, z + b)) put(x + a, y + 1, z + b, DUCT); setTag(t); return; }
    const seen = new Set();
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const free = (a, b) => a >= x0 && a <= x1 && b >= z0 && b <= z1 && !air.has(key(a, y, b)) && (!get(a, y, b) || get(a, y, b).n === 'lantern') && isFull(get(a, y - 1, b)?.n) && isFull(get(a, y + 1, b)?.n);
      if (seen.has(key(x, y, z)) || !free(x, z)) continue;
      const pocket = [[x, z]]; seen.add(key(x, y, z)); let lights = 0;
      for (let i = 0; i < pocket.length; i++) {
        const [a, b] = pocket[i]; if (get(a, y, b)) lights++;
        for (const [m, n] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (free(m, n) && !seen.has(key(m, y, n))) { seen.add(key(m, y, n)); pocket.push([m, n]); }
      }
      if (!lights) { const [a, b] = pocket[pocket.length >> 1]; put(a, y, b, 'lantern', { hanging: 'false' }); }
    }
  };
  return { bay, arch, solar, carve, enclose, ducts, vents, furnace, supply, DUCT, R, P, MX, MB, MF, sx, sy, sz, cells, roofTag, at, X, setTag, put, get, fill, base, inner, wood, plank, trim, door, lamp, rooms, pane, paneX, shutters, span, divide, lay, stair, leaf, leafy, flowers, plant, tree, backYard, fenceYard, joinUp, full, seal, dress, frontGarden, cutDrive };
}
// the block that stands in for battens on each siding; anything else uses the trim
const TONE = { white_concrete: 'smooth_quartz', smooth_quartz: 'white_concrete', smooth_sandstone: 'birch_planks', white_terracotta: 'smooth_sandstone', birch_planks: 'stripped_birch_log', light_gray_concrete: 'andesite', gray_concrete: 'black_concrete', cyan_terracotta: 'light_gray_concrete', spruce_planks: 'dark_oak_planks', dark_oak_planks: 'spruce_planks', oak_planks: 'spruce_planks', mangrove_planks: 'dark_oak_planks', cherry_planks: 'smooth_quartz', bamboo_planks: 'oak_planks', tuff: 'andesite' };

// Rooms along the back of the bedroom floor: a main bedroom, with its own bath and a study when there is space.
function backPlan(a, b, divide) {
  const w = b - a + 1;
  if (w < 10) return [[a, b, 'Main bedroom']];
  const e = w >= 14 ? 4 : 3;
  const rest = w - e - 1 >= 13 ? divide(a, b - e - 1, 2) : [[a, b - e - 1]];
  return [...rest.map((r, i) => [...r, i === rest.length - 1 ? 'Main bedroom' : 'Study']), [b - e + 1, b, 'Ensuite']];
}

function buildSideSplit(o) {
  const { W1, W2, D, k, c } = o;            // main width, split width, depth, porch recess, upper overhang
  const E = W1 + W2, MD = D - k;            // east wall, main wing depth
  const M = 4, G = M - 1, L = M - 3, U = M + 4;      // main floor, ground, lower floor, upper floor
  const LC = U - 2;                         // lower ceiling; the block between LC and U is left empty for ducts
  const MC = M + 5, UC = U + 5;             // main ceiling, upper ceiling
  const h0 = D >= 20 ? 7 : D >= 16 ? 6 : 5, h1 = h0 + 3;  // hall walls; stairs line up with these
  const EW = o.wing ? E + wingSpan(o) : E;          // outside wall of the garage wing, when there is one
  const X0 = o.tri ? -(o.bays === 1 ? 12 : o.bays * 6 + 2) : 0;     // west end of the house: the outside wall of a garage beside the living room
  o = { ...o, west: -X0 };
  const eastEnd = /east|both/.test(o.party) && !o.wing, westEnd = /west|both/.test(o.party);        // ends whose roof carries on into the home next door
  const chim = o.chimney && !o.tri, stack = o.chimney && o.tri && !/east|both/.test(o.party) && !o.wing;      // with a garage at the fireplace end, the chimney serves the lower floor instead
  const moved = o.tri || (o.wing && o.wing !== 'suite');             // the garage is in the wing instead of under the bedrooms
  const T = U + 3, TC = T + 5, RC = o.five ? TC : MC;     // five-level: top floor over the main one and its ceiling; the main roof sits on RC
  const kitOut = kit(o, EW, D), { full, seal, dress, frontGarden } = kitOut;
  const { R, P, MX, MB, MF, sx, sy, sz, cells, roofTag, at, X, setTag, put, get, fill, base, inner, wood, plank, trim, door, lamp, rooms, pane, paneX, shutters, span, divide, lay, stair, leaf, leafy, flowers, plant, tree, backYard, fenceYard, joinUp } = kitOut;

  // ---- roof height in half blocks above the eave
  const mainEnd = o.porch === 'full' ? D - 1 : MD;   // full porch: the roof runs out over it
  const gf = mainEnd - 1 + ({ gable: 2, court: 7 }[o.tri] || 0), jut = gf >= mainEnd;       // front wall of that garage; jut: it stands out from the living room
  const newRoof = !/^(side|front|hip)$/.test(o.roof);
  const mainN = (x, z) => jut && x <= 1 ? Math.max(z <= mainEnd ? mainRoof(x, z) : -1, gable(x, z)) : mainRoof(x, z);
  const gable = (x, z) => {                          // street gable over the garage, with a strip of hip below it
    const d = gf + 1 - z; if (d < 0) return -1;
    return MODERN.test(o.roof) ? 3 : Math.min(x - X0 + 1, 1 - x, z + 1, d < 3 ? d : 99);
  };
  const mainRoof = (x, z) => {
    if (MODERN.test(o.roof)) return Math.min(8, 3 + Math.floor((mainEnd - z) / 2));
    const a = Math.min(z + 1, mainEnd - z);
    const left = westEnd ? 99 : x - X0 + 1, end = o.five ? Math.min(left, W1 + 1 - x) : left;        // the top floor's roof stands clear of the bedrooms, so it has two ends
    if (o.roof === 'mansard') return [0, 3, 6, 7][Math.min(3, a, end)];
    return Math.min(a, /hip|boxed/.test(o.roof) || (o.roof === 'dutch' && x - X0 < 3) ? end : 99);
  };
  const uz = D - 1 + c, shape = newRoof && roofShape(o.roof, W1, E, 0, uz, eastEnd && 'east'), upN = (x, z) => {
    if (shape) return shape(x, z);
    const a = Math.min(z + 1, uz + 1 - z), b = Math.min(x - W1 + 1, eastEnd && o.roof === 'hip' ? 99 : E + 1 - x);
    return o.roof === 'side' ? a : o.roof === 'front' ? b : Math.min(a, b);
  };

  const top = [];                           // rooms on the top floor of a five-level split

  // ---- main wing shell
  fill(0, 0, 0, W1, M - 1, MD - 1, base);
  fill(1, M, 1, W1 - 1, M, MD - 2, P.floor);
  const mainWall = (x, z) => {
    const front = z === MD - 1, corner = (x === 0) && (z === 0 || front);
    put(x, M, z, base());
    const top = RC + Math.floor(mainN(x, z) / 2);
    for (let y = M + 1; y < Math.max(top, RC); y++)
      if (corner && y < RC) trim(x, y, z);
      else put(x, y, z, front && y < MC && (o.brickFront || y === M + 1 || (o.wains && y === M + 2)) ? base() : P.siding);
  };
  for (let x = 0; x < W1; x++) { mainWall(x, 0); mainWall(x, MD - 1); }
  for (let z = 1; z < MD - 1; z++) mainWall(0, z);
  fill(1, MC, 1, W1 - 1, MC, MD - 2, inner);

  // ---- split wing shell: garage level in masonry, bedrooms above in siding
  fill(W1, 0, 0, E, 0, D - 1, base);
  fill(W1 + 1, L, 1, E - 1, L, D - 2, (x, y, z) => z > h0 && !moved ? 'smooth_stone' : P.floor);
  fill(W1 + 1, L + 1, 1, E - 1, sy - 1, D - 2, 'air');
  for (let x = W1; x <= E; x++) for (let z = 0; z < D; z++)
    if (x === W1 || x === E || z === 0 || z === D - 1) fill(x, L, z, x, U - 1, z, base);
  fill(W1, U, 0, E, U, uz, P.siding);
  fill(W1 + 1, U, 1, E - 1, U, uz - 1, P.floor);
  for (let x = W1; x <= E; x++) for (let z = 0; z <= uz; z++) {
    if (!(x === W1 || x === E || z === 0 || z === uz)) continue;
    const corner = (x === W1 || x === E) && (z === 0 || z === uz);
    const top = UC + Math.floor(upN(x, z) / 2);
    if (z === 0 || z === uz || x === E || x === W1) put(x, U, z, plank);
    for (let y = U + 1; y < Math.max(UC, top); y++) corner && y < UC ? trim(x, y, z) : put(x, y, z, P.siding);
  }
  fill(W1 + 1, UC, 1, E - 1, UC, uz - 1, inner);
  // the shared wall reads as an indoor wall from the living room
  fill(W1, M + 1, 1, W1, MC - 1, MD - 2, inner);
  fill(W1, M, 1, W1, M, MD - 2, P.floor);

  fill(W1 + 1, LC, 1, E - 1, LC, D - 2, inner);

  // ---- hall, bedroom and garage partitions, all on the same line
  fill(W1 + 1, L + 1, h0, E - 1, U - 1, h0, inner);
  fill(W1 + 1, U + 1, h0, E - 1, UC - 1, h0, inner);
  fill(W1 + 1, U + 1, h1, E - 1, UC - 1, h1, inner);

  // ---- the two half flights, side by side
  for (const z of [h0 + 1, h0 + 2]) {
    const st = { facing: 'east', half: 'bottom', shape: 'straight' };
    fill(W1, M + 1, z, W1, M + 4, z, 'air');
    fill(W1 + 1, LC, z, W1 + 3, U, z, 'air');
    for (let i = 1; i < 4; i++) fill(W1 + i, L + 1, z, W1 + i, M + i, z, inner);
    put(W1, M + 1, z, wood + '_stairs', st);
    put(W1 + 1, M + 2, z, wood + '_stairs', st);
    put(W1 + 2, M + 3, z, wood + '_stairs', st);
    put(W1 + 3, M + 4, z, wood + '_stairs', st);
  }
  fill(W1 + 1, LC, h1, W1 + 3, U - 1, h1, inner);     // closes the gap off from the stairwell
  for (const z of [h0 - 2, h0 - 1]) {
    const st = { facing: 'west', half: 'bottom', shape: 'straight' };
    fill(W1, M + 1, z, W1, M + 3, z, 'air');
    put(W1, M, z, wood + '_stairs', st);
    put(W1 + 1, LC, z, 'air'); put(W1 + 1, LC + 1, z, inner);   // headroom at the top step
    fill(W1 + 1, L + 1, z, W1 + 1, M - 2, z, inner);
    put(W1 + 1, M - 1, z, wood + '_stairs', st);
    put(W1 + 2, M - 2, z, wood + '_stairs', st);
  }

  // ---- windows

  // ---- main level
  const dx = W1 - 3, kx = W1 - 8, ks = kx >= 11 ? 7 : 1, lz0 = h0 + 1, lz1 = MD - 2, lc = Math.round((lz0 + lz1) / 2);
  const two = o.mainwin === 'two' && !o.bay;
  const pw = o.bay ? span(1, dx - 3, Math.max(4, Math.min(o.pic, 6))) : two ? [2, dx - 3] : span(1, dx - 2, o.pic);
  if (two) {
    const w = dx - 4 >= 8 ? 3 : 2;
    for (const a of [2, dx - 2 - w]) { pane(a, a + w - 1, M + 2, M + 3, MD - 1); shutters(a, a + w - 1, M + 2, M + 3, MD - 1, 'south'); }
  } else {
    pane(pw[0], pw[1], M + 2, M + 4, MD - 1);
    if (o.pic >= 6) for (const x of [pw[0] + 2, pw[1] - 2]) fill(x, M + 2, MD - 1, x, M + 4, MD - 1, plank);
    if (o.bay) { kitOut.bay(pw[0], pw[1], M + 1, MD - 1, G + 1, y => y < G + 3 || o.brickFront ? base() : P.siding); shutters(pw[0], pw[1], M + 2, M + 4, MD - 1, 'south'); }
  }
  door(dx, M + 1, MD - 1, P.door, 'north');
  pane(dx + 1, dx + 1, M + 1, M + 2, MD - 1);
  fill(dx, M + 3, MD - 1, dx + 1, M + 3, MD - 1, plank);
  fill(1, M + 1, h0, kx, MC - 1, h0, inner);
  const px = two ? (dx >= 18 ? 8 : 0) : pw[0] - 2 >= 7 ? pw[0] - 2 : 0;   // wide houses get a family room by the fire
  if (px) {
    fill(px, M + 1, lz0, px, MC - 1, lz1, inner);
    fill(px, M + 1, lz0 + 1, px, M + 3, lz0 + 2, 'air');
    if (!two) { const w = span(1, px - 1, 3); pane(w[0], w[1], M + 2, M + 3, MD - 1); }
    rooms.push(['Family room', px - 1, M + 1, lz0 + 1]);
  }
  rooms.push(['Living room', dx, M + 1, lz1 - 1]);
  if (ks > 1) {
    fill(6, M + 1, 1, 6, MC - 1, h0 - 1, inner);
    door(4, M + 1, h0, 'oak', 'north');
    rooms.push(['Office', 4, M + 1, h0 - 1]);
  }
  rooms.push(['Kitchen', ks + 1, M + 1, 2]);
  rooms.push(['Dining area', W1 - 1, M + 1, 2]);
  door(W1 - 2, M + 1, 0, wood, 'south');
  pane(W1 - 5, W1 - 3, M + 2, M + 3, 0);
  const sink = Math.min(ks + 2 + Math.floor((kx - ks - 4) / 2), kx - 1);
  pane(sink - 1, sink + 1, M + 2, M + 3, 0);
  if (!o.tri) paneX(0, 2, 3, M + 2, M + 3);
  if (chim) {
    const ridge = RC + Math.ceil((mainEnd + 1) / 4) + 1;
    fill(-1, G + 1, lc - 1, -1, ridge, lc + 1, base);
    fill(-1, G, lc - 1, -1, G, lc + 1, base);
    fill(0, M, lc - 1, 0, M + 3, lc + 1, base);
  } else if (!o.tri) paneX(0, lc - 1, lc + 1, M + 2, M + 3);

  // ---- upper level: two front bedrooms, bath and main bedroom at the back
  const I = E - W1 - 1, bw = W1 + 6, iw = 'oak';
  const beds = divide(W1 + 1, E - 1, Math.max(2, Math.min(o.beds, o.windows, Math.floor((I + 1) / (o.five ? 8 : 6)))));
  const backs = backPlan(bw + 1, E - 1, divide);
  const fw = beds.map(b => span(b[0], b[1], o.ww));
  beds.forEach(([a, b], i) => {
    if (i) fill(a - 1, U + 1, h1 + 1, a - 1, UC - 1, uz - 1, inner);
    const w = fw[i], at2 = i ? a + 1 : b - 1;
    if (o.windows > beds.length + i) {       // a pair in place of one window
      const q = span(a, b, 5);
      pane(q[0], q[0] + 1, U + 2, U + 3, uz); pane(q[1] - 1, q[1], U + 2, U + 3, uz);
      if (o.arch) { kitOut.arch(q[0], q[0] + 1, U + 4, uz); kitOut.arch(q[1] - 1, q[1], U + 4, uz); }
    } else {
      pane(w[0], w[1], U + 2, U + 3, uz); shutters(w[0], w[1], U + 2, U + 3, uz, 'south');
      if (o.arch) kitOut.arch(w[0], w[1], U + 4, uz);
      if (o.boxes) for (let x = w[0]; x <= w[1]; x++) put(x, U + 1, uz + 1, 'flowering_azalea_leaves', { persistent: 'true' });
    }
    door(at2, U + 1, h1, iw, 'south');
    rooms.push(['Bedroom ' + (i + 2), at2, U + 1, h1 + 1]);
  });
  fill(bw, U + 1, 1, bw, UC - 1, h0 - 1, inner);
  pane(W1 + 3, W1 + 3, U + 3, U + 3, 0);
  door(W1 + 4, U + 1, h0, iw, 'north');
  rooms.push(['Bathroom', W1 + 4, U + 1, h0 - 1]);
  backs.forEach(([a, b, name], i) => {
    if (i) fill(a - 1, U + 1, 1, a - 1, UC - 1, h0 - 1, inner);
    const w = span(a, b, name === 'Ensuite' ? 1 : 3); pane(w[0], w[1], U + (name === 'Ensuite' ? 3 : 2), U + 3, 0);
    if (name === 'Ensuite') door(a - 1, U + 1, h0 - 1, iw, 'east'); else door(a + 1, U + 1, h0, iw, 'north');
    rooms.push([name, name === 'Ensuite' ? a : a + 1, U + 1, h0 - 1]);
  });
  paneX(E, h1 + 2, h1 + 3, U + 2, U + 3);
  paneX(E, h0 + 1, h0 + 2, U + 2, U + 3);
  if (/^(front|boxed)$/.test(o.roof)) {
    const mid = Math.floor((W1 + E) / 2);
    for (const x of (W1 + E) % 2 ? [mid, mid + 1] : [mid]) o.roof === 'boxed' ? put(x, UC + 2, uz - 1, 'birch_trapdoor', { facing: 'south', half: 'bottom', open: 'true' }) : put(x, UC + 1, uz + 1, wood + '_trapdoor', { facing: 'south', half: 'bottom', open: 'true' });
  }

  // ---- lower level
  const lw = span(W1 + 4, I >= 14 ? E - 6 : E - 1, 4);
  pane(lw[0], lw[1], M, M + 1, 0);
  door(W1 + 5, L + 1, h0, iw, 'south');
  const lx = I >= 14 ? E - 5 : 0;
  if (lx) { fill(lx, L + 1, 1, lx, LC - 1, h0 - 1, inner); door(lx, L + 1, 2, iw, 'east'); rooms.push(['Laundry', lx + 1, L + 1, 2]); }
  rooms.push(['Den', W1 + 4, L + 1, h0 - 1], [moved ? 'Rec room' : 'Garage', W1 + 5, L + 1, h0 + 1]);
  const bn = o.bays === 3 && I < 13 ? 2 : o.bays;
  const bays = bn === 1 ? (() => { const w = Math.min(I - 5, 8); return [[E - 1 - w, E - 2]]; })()
    : (() => { const w = Math.min(5, Math.floor((I - 1 - bn) / bn)), a = span(W1 + 1, E - 1, w * bn + bn - 1)[0]; return Array.from({ length: bn }, (_, i) => [a + i * (w + 1), a + i * (w + 1) + w - 1]); })();
  if (moved) for (const [a, b] of divide(W1 + 1, E - 1, 2)) { const w = span(a, b, Math.min(4, b - a)); pane(w[0], w[1], M, M + 1, D - 1); }
  else for (const [a, b] of bays) {
    fill(a, L + 1, D - 1, b, L + 3, D - 1, 'air');
    fill(a, L + 4, D - 1, b, L + 4, D - 1, plank);
    if (!o.open) {
      fill(a, L + 1, D - 2, b, L + 2, D - 2, P.gdoor);
      pane(a, b, L + 3, L + 3, D - 2);
      fill(a, L + 4, D - 2, b, L + 4, D - 2, P.gdoor);
    }
  }
  if (bn === 1 && !moved) pane(W1 + 2, W1 + 3, M, M + 1, D - 1);
  put(E - 2, LC, D - 3, 'oak_trapdoor', { facing: 'north', half: 'bottom', open: 'false' });   // hatch into the duct space
  for (let x = W1 + 5; x < E; x += 7) for (const z of [2, D - 4]) put(x, LC + 1, z, 'lantern', { hanging: 'false' });
  // porch lights either side of the garage doors
  for (const x of [bays[0][0] - 1, bays[bays.length - 1][1] + 1]) if (!c && !moved) {
    put(x, L + 5, D, wood + '_fence'); put(x, L + 4, D, 'lantern', { hanging: 'true' });
  }

  // ---- driveway cut, ramping up to the street
  const d0 = moved ? EW : bays[0][0] - 1, d1 = bays[bays.length - 1][1] + 1;
  if (!moved) for (let z = D; z < D + MF; z++) {
    const s = z < D + 2 ? 0 : Math.min(4, Math.floor((z - D - 2) / 2) + 1);   // half blocks climbed
    for (let x = d0; x <= d1; x++) {
      fill(x, L, z, x, G, z, 'air');
      const y = L + Math.ceil(s / 2);
      fill(x, L, z, x, y, z, P.drive);
      if (s % 2) put(x, y, z, P.drive + '_slab', { type: 'bottom' });
    }
    if (s < 4) for (const x of [d0 - 1, d1 + 1]) { fill(x, L, z, x, G, z, base); put(x, G + 1, z, P.step + '_slab', { type: 'bottom' }); }
  }

  // ---- porch, front walk, back deck
  const px0 = o.porch === 'full' ? 0 : dx - 2;
  if (k) {
    fill(px0, G, MD, W1 - 1, G, D - 1, base);
    fill(px0, M, MD, W1 - 1, M, D - 1, P.drive);
    if (o.porch === 'full') {
      const posts = [0, dx - 2, W1 - 1];
      if (dx - 2 > 8) posts.push(Math.round((dx - 2) / 2));
      for (const x of posts) for (let y = M + 1; y < MC + (newRoof ? Math.floor(mainN(x, D - 1) / 2) : 0); y++) trim(x, y, D - 1);
      for (let x = 1; x < dx - 2; x++) if (!posts.includes(x)) put(x, M + 1, D - 1, wood + '_fence');
    }
  }
  for (const x of [dx - 1, dx, dx + 1]) {
    put(x, M, D, P.step + '_stairs', { facing: 'north', half: 'bottom', shape: 'straight' });
    for (let z = D; z < D + MF; z++) if (x > dx - 2 && x < d0 - 1) put(x, G, z, P.drive);
  }
  if (k) put(dx - 2, M + 1, MD, 'potted_fern');
  put(dx - 1, M + 3, MD, 'lantern', { hanging: 'false' }); put(dx - 1, M + 2, MD, wood + '_fence'); put(dx - 1, M + 1, MD, wood + '_fence');
  const sun = o.sun && sunroom(kitOut, { x0: W1 - 9, x1: W1 - 1, z0: -6, y: M + 1, exit: [W1 - 4, -6], keep: [[W1 - 2, -1], [W1 - 4, -5]] });
  if (sun) for (const x of [W1 - 5, W1 - 4, W1 - 3]) stair(x, M, -7, 'south');
  else {
  fill(W1 - 7, M, -4, W1 - 1, M, -1, wood + '_planks');
  for (const x of [W1 - 3, W1 - 2]) put(x, M, -5, wood + '_stairs', { facing: 'south', half: 'bottom', shape: 'straight' });
  for (let x = W1 - 7; x < W1; x++) if (x < W1 - 3 || x > W1 - 2) put(x, M + 1, -4, wood + '_fence');
  for (let z = -3; z < 0; z++) { put(W1 - 7, M + 1, z, wood + '_fence'); put(W1 - 1, M + 1, z, wood + '_fence'); }
  put(W1 - 7, M + 2, -4, 'lantern', { hanging: 'false' }); put(W1 - 1, M + 2, -4, 'lantern', { hanging: 'false' });
  }

  if (o.five) topFloor();
  const side = o.tri && endGarage();

  // ---- roofs, slabs at a half block per step
  setTag(1);
  for (let x = X0 - 1; x < (o.five ? W1 + 2 : W1); x++) for (let z = -1; z <= (jut && x <= 1 ? gf + 1 : mainEnd); z++) {
    if (chim && x === -1 && Math.abs(z - lc) < 2) continue;
    lay(x, z, mainN(x, z), RC, x === X0 || z === 0 || z === (x <= 0 && o.tri ? gf : MD - 1) || (jut && x === 0 && z >= MD) || (o.five && x === W1));
  }
  for (let x = W1 - 1; x <= E + 1; x++) for (let z = -1; z <= uz + 1; z++) {
    if (stack && x === E + 1 && Math.abs(z - 3) < 2) continue;
    const n = upN(x, z), y = UC + Math.floor(n / 2);
    if (o.five && x <= W1 && z < MD) continue;           // the top floor's wall stands here
    if (o.five && x === W1 + 1 && z <= mainEnd && RC + Math.floor(mainN(x, z) / 2) <= y) continue;
    if (x === W1 - 1 && z >= -1 && z <= mainEnd && RC + Math.floor(mainN(x, z) / 2) >= y) continue;
    lay(x, z, n, UC, x === W1 || x === E || z === 0 || z === uz);
  }
  if (jut && !newRoof) seal((x, z) => z <= (x <= 1 ? gf + 1 : mainEnd) ? mainN(x, z) : null, X0 - 1, W1 - 1, -1, gf + 1, RC, P.siding);
  if (newRoof) {
    seal((x, z) => jut && z > (x <= 1 ? gf + 1 : mainEnd) ? null : mainN(x, z), X0 - 1, o.five ? W1 + 1 : W1 - 1, -1, jut ? gf + 1 : mainEnd, RC, o.roof === 'dutch' || (jut && !/gambrel|mansard/.test(o.roof)) ? P.siding : null);
    seal((x, z) => o.five && x <= W1 && z < MD ? null : upN(x, z), W1 - 1, E + 1, -1, uz + 1, UC, /dutch|boxed/.test(o.roof) ? P.siding : null);
  }
  if (jut && !MODERN.test(o.roof)) for (const x of X0 % 2 ? [(X0 - 1) / 2, (X0 + 1) / 2] : [X0 / 2]) { setTag(1); put(x, MC + 2, gf - 1, 'birch_trapdoor', { facing: 'south', half: 'bottom', open: 'true' }); setTag(0); }   // attic vent
  if (o.solar) kitOut.solar(mainN, 2, W1 - 3, mainEnd, RC);
  if (stack) {
    let top = 0; for (let z = 0; z <= uz; z++) top = Math.max(top, upN(E, z));
    setTag(0); fill(E + 1, G, 2, E + 1, UC + Math.ceil(top / 2) + 2, 4, base);
    fill(E, L, 2, E, L + 3, 4, base); put(E, L + 1, 3, 'campfire', { facing: 'west', lit: 'true' });
  }
  // keep mobs out of the attics
  for (let x = 3; x < W1; x += 6) put(x, RC + 1, Math.floor(mainEnd / 2), 'lantern', { hanging: 'false' });
  for (let x = W1 + 4; x < E; x += 6) if (!newRoof || upN(x, Math.floor(uz / 2)) >= 4) put(x, UC + 1, Math.floor(uz / 2), 'lantern', { hanging: 'false' });
  // indoor ceilings hide with the roof
  setTag(0);
  for (let i = 0; i < cells.length; i++) if (cells[i] && cells[i].n === inner) {
    const y = Math.floor(i / (sx * sz)), x = i % sx, split = o.garage === 'left' ? x <= X(W1) : x >= X(W1);
    if (y === (split ? UC : MC) || (o.five && y === TC)) roofTag[i] = 1;
  }

  // ---- lighting and furniture
  lamp(Math.round((ks + kx) / 2), MC - 1, 2); if (ks > 1) lamp(3, MC - 1, 2); lamp(W1 - 5, MC - 1, 2); lamp(Math.round((1 + dx) / 2), MC - 1, lc);
  lamp(dx, MC - 1, lc); lamp(Math.round((W1 + E) / 2) + 1, UC - 1, h0 + 1);
  for (const [a, b] of beds) lamp(Math.round((a + b) / 2), UC - 1, h1 + 3);
  for (const [a, b] of backs) lamp(Math.round((a + b) / 2), UC - 1, 2);
  lamp(W1 + 3, UC - 1, 2);
  lamp(W1 + 6, LC - 1, 2); lamp(E - 3, LC - 1, 2); lamp(W1 + 5, LC - 1, D - 4); lamp(E - 4, LC - 1, D - 4);
  if (chim) {
    put(0, M + 1, lc, 'campfire', { facing: 'east', lit: 'true' });
    fill(1, M, lc - 1, 1, M, lc + 1, base);
  }
  let wing = null;
  if (o.wing) {                       // two steps up from the rec room to the garage floor
    const dz = h0 + 3;
    wing = o.wing !== 'suite' ? garageWing(kitOut, o, { E, EW, z0: D - 14, z1: D - 2, cap: 3, D, dz }) : suiteWing(kitOut, o, { E, EW, z0: dz - 8, z1: D - 2, cap: 3, D, dz });
    door(E, G + 1, dz, 'oak', 'east');
    stair(E - 2, L + 1, dz, 'east'); put(E - 1, L + 1, dz, inner); stair(E - 1, L + 2, dz, 'east');
  }
  const over = o.bonus && bonusRoom();
  dress((x, z) => x >= W1, RC, UC);
  kitOut.furnace(E - 1, L + 1, h0 + 1, LC);
  setTag(4);
  fill(W1 + 1, U + 1, h0 - 2, W1 + 3, UC - 1, h0 - 1, kitOut.DUCT);      // boxed-in shaft in the bathroom, up to the attic ducts
  setTag(0);
  if (o.furnish) furnish();

  // five-level split: a loft, bedroom, bath and study over the main floor, half a flight up from the bedroom hall
  function topFloor() {
    const zs = h1 + 1, w = W1 - 7, B = T + 1, z1 = MD - 2;           // the flight runs along z = zs; w is the wall between loft and rooms
    for (let z = 0; z < MD; z++) {                                   // east wall, above the bedroom roof
      const corner = z === 0 || z === MD - 1;
      for (let y = U + 1; y < Math.max(RC, RC + Math.floor(mainN(W1, z) / 2)); y++) if (y > UC && corner && y < RC) trim(W1, y, z); else if (y > UC || z > 0) put(W1, y, z, P.siding);
    }
    fill(1, T, 1, W1 - 1, T, z1, P.floor);
    fill(1, TC, 1, W1 - 1, TC, z1, inner);
    for (let x = 0; x < W1; x++) for (const z of [0, MD - 1]) put(x, T, z, plank);
    for (let z = 0; z < MD; z++) put(0, T, z, plank);
    // the flight, boxed in along the side of the first front bedroom
    fill(W1 + 1, U + 1, zs + 1, W1 + 4, UC - 1, zs + 1, inner); fill(W1 + 4, U + 1, zs, W1 + 4, UC - 1, zs, inner);
    fill(W1 + 3, U + 1, h1, W1 + 3, U + 3, h1, 'air');
    fill(W1, T + 1, zs, W1, T + 3, zs, 'air'); put(W1 + 1, UC, zs, 'air'); put(W1 + 1, UC + 1, zs, full);
    for (let i = 0; i < 3; i++) { fill(W1 + 2 - i, U + 1, zs, W1 + 2 - i, U + i, zs, inner); stair(W1 + 2 - i, U + 1 + i, zs, 'west'); }
    // rooms: loft along the stairs, the rest to its side
    fill(w, B, 1, w, TC - 1, z1, inner); fill(1, B, h0, w - 1, TC - 1, h0, inner);
    const s = w >= 11 ? w - 6 : 0;                                   // study beside the bath when it fits
    door(w, B, h0 + 2, 'oak', 'east'); door(w, B, h0 - 2, 'oak', 'east');
    top.push({ name: 'Loft', kind: 'study', y: B, x0: w + 1, x1: W1 - 1, z0: 1, z1, keep: [[W1 - 1, zs], [w + 1, h0 + 2], [w + 1, h0 - 2]] });
    top.push({ name: 'Top bedroom', kind: 'main', y: B, x0: 1, x1: w - 1, z0: h0 + 1, z1, keep: [[w - 1, h0 + 2], ...(s ? [[2, h0 + 1]] : [])] });
    top.push({ name: 'Top bath', kind: 'bath', y: B, x0: s + 1, x1: w - 1, z0: 1, z1: h0 - 1, keep: [[w - 1, h0 - 2]] });
    fill(s + 1, T, 1, w - 1, T, h0 - 1, 'smooth_quartz');
    if (s) { fill(s, B, 1, s, TC - 1, h0 - 1, inner); door(2, B, h0, 'oak', 'north'); top.push({ name: 'Top study', kind: 'study', y: B, x0: 1, x1: s - 1, z0: 1, z1: h0 - 1, keep: [[2, h0 - 1]] }); }
    for (const r of top) {
      const n = r.kind === 'bath' ? 1 : r.kind === 'main' ? 4 : 3, q = span(r.x0, r.x1, n), y = r.kind === 'bath' ? T + 3 : T + 2;
      if (r.z1 === z1) { pane(q[0], q[1], y, T + 3, MD - 1); shutters(q[0], q[1], y, T + 3, MD - 1, 'south'); }
      if (r.z0 === 1) pane(q[0], q[1], y, T + 3, 0);
      rooms.push([r.name, r.keep[0][0], B, r.keep[0][1]]);
      lamp((r.x0 + r.x1) >> 1, TC - 1, (r.z0 + r.z1) >> 1);
    }
    if (!chim) paneX(0, h0 + 2, h0 + 3, T + 2, T + 3);
  }

  // a room over the garage wing, level with the bedrooms and opening off their hall
  function bonusRoom() {
    const z0 = D - 14, z1 = D - 2, cap = /hip|dutch|mansard|boxed/.test(o.roof), flat = MODERN.test(o.roof), h = (x, z) => flat ? 2 : Math.min(z - z0 + 1, z1 + 1 - z, cap && !/east|both/.test(o.party) ? EW + 1 - x : 99);
    fill(E, U + 1, z0 + 1, E, UC - 1, z1 - 1, inner);                // covers the old end windows
    fill(E + 1, U, z0 + 1, EW - 1, U, z1 - 1, P.floor);
    for (let x = E + 1; x <= EW; x++) for (let z = z0; z <= z1; z++) {
      if (x !== EW && z !== z0 && z !== z1) { setTag(1); put(x, UC, z, inner); setTag(0); continue; }
      put(x, U, z, plank);
      const corner = x === EW && (z === z0 || z === z1);
      for (let y = U + 1; y < Math.max(UC, UC + Math.floor(h(x, z) / 2)); y++) corner && y < UC ? trim(x, y, z) : put(x, y, z, P.siding);
    }
    setTag(1);
    for (let z = z0 - 1; z <= z1 + 1; z++) for (let x = EW + 1; x > W1 + 1; x--) {      // runs back into the bedroom roof until it meets the slope
      if (x <= E + 1 && h(x, z) <= upN(x, z)) break;
      if (x <= E + 1) put(x, UC + Math.floor(upN(x, z) / 2), z, x === E && z > z0 && z < z1 ? P.siding : 'air');
      lay(x, z, h(x, z), UC, x === EW || z === z0 || z === z1);
    }
    setTag(0);
    door(E, U + 1, h0 + 2, 'oak', 'east');
    for (const [a, b] of divide(E + 1, EW - 1, EW - E > 12 ? 2 : 1)) { const w = span(a, b, 3); pane(w[0], w[1], U + 2, U + 3, z1); shutters(w[0], w[1], U + 2, U + 3, z1, 'south'); pane(w[0], w[1], U + 2, U + 3, z0); }
    const m = (z0 + z1) >> 1; paneX(EW, m - 1, m + 1, U + 2, U + 3);
    for (let x = E + 4; x < EW; x += 5) lamp(x, UC - 1, m);
    put(EW - 1, U + 1, z0 + 1, 'blast_furnace', { facing: 'south' });
    rooms.push(['Bonus room', E + 1, U + 1, h0 + 2]);
    return { name: 'Bonus room', x0: E + 1, x1: EW - 1, z0: z0 + 1, z1: z1 - 1 };
  }

  // garage at the living room end, level with the lawn and under the living room's roof
  function endGarage() {
    const F = G + 1, dz = h0 + 2, m = o.tri === 'court' ? h0 + 4 : 0, n = o.bays, I = -X0 - 1;      // m: wall between the workshop in back and the cars
    fill(X0, 0, 0, -1, G - 1, gf, base); fill(X0, G, 0, -1, G, gf, base); fill(X0 + 1, G, 1, -1, G, gf - 1, 'smooth_stone');
    const wall = (x, z) => {
      const front = z === gf, corner = (x === X0 && (z === 0 || front)) || (gf >= MD && x === 0 && front), top = Math.max(MC, MC + Math.floor(mainN(x, z) / 2));
      for (let y = F; y < top; y++) corner && y < MC ? trim(x, y, z) : put(x, y, z, y < MC && (y < F + 2 || (front && (o.brickFront || (o.wains && y === F + 2)))) ? base() : P.siding);
    };
    for (let z = 0; z <= gf; z++) wall(X0, z);
    for (let x = X0 + 1; x < 0; x++) { wall(x, 0); wall(x, gf); }
    for (let z = MD; z <= gf; z++) { fill(0, 0, z, 0, G, z, base); wall(0, z); }
    fill(X0 + 1, F, 1, -1, MC - 1, gf - 1, 'air'); fill(X0 + 1, MC, 1, -1, MC, gf - 1, inner);
    const w = n === 1 ? I - 3 : 5, a0 = X0 + 1 + Math.floor((I - (w * n + n - 1)) / 2), bays = Array.from({ length: n }, (_, i) => [a0 + i * (w + 1), a0 + i * (w + 1) + w - 1]);
    for (const [a, b] of bays) {
      fill(a, F, gf, b, F + 2, gf, o.open ? 'air' : P.gdoor);
      if (o.arch) kitOut.arch(a, b, F + 3, gf, o.open ? 'air' : P.gdoor); else fill(a, F + 3, gf, b, F + 3, gf, plank);
    }
    for (const x of [bays[0][0] - 1, bays[n - 1][1] + 1]) put(x, F + 2, gf + 1, 'wall_torch', { facing: 'south' });
    door(0, M + 1, dz, 'oak', 'east'); stair(-1, M, dz, 'east');
    door(X0 + 3, F, 0, wood, 'south'); pane(X0 + 5, X0 + 7, F + 1, F + 2, 0);
    paneX(X0, 3, 4, F + 1, F + 2);
    if (m) { fill(X0 + 1, F, m, -1, MC - 1, m, inner); door(-4, F, m, 'oak', 'south'); paneX(X0, gf - 5, gf - 4, F + 1, F + 2); paneX(0, MD + 2, MD + 3, F + 1, F + 2); }
    for (let x = X0 + 3; x < 0; x += 5) { lamp(x, MC - 1, 3); lamp(x, MC - 1, gf - 3); }
    fill(bays[0][0] - 1, G, gf + 1, bays[n - 1][1] + 1, G, D - 1 + MF, P.drive);
    const list = [{ name: 'Garage', kind: 'garage', y: F, x0: X0 + 1, x1: -1, z0: m + 1, z1: gf - 1, keep: m ? [[-4, m + 1]] : [[-2, dz], [X0 + 3, 1]], cars: bays.map(([a, b]) => Math.round((a + b) / 2)) }];
    if (m) list.push({ name: 'Workshop', kind: 'shop', y: F, x0: X0 + 1, x1: -1, z0: 1, z1: m - 1, keep: [[-2, dz], [-4, m - 1], [X0 + 3, 1]] });
    for (const r of list) rooms.push([r.name, ...[r.keep[0][0], F, r.keep[0][1]]]);
    return { name: 'Garage', bays, boxes: list, area: -X0 * (gf + 1), furnish: dec => { for (const r of list) dec.room(r); } };
  }

  function furnish() {
    const F = M + 1, B = U + 1, N = L + 1, dec = decorator(kitOut, o, rngFrom(o.seed + '/rooms')), go = (kind, y, x0, x1, z0, z1, keep, more) => dec.room({ kind, y, x0, x1, z0, z1, keep, ...more });
    const fire = chim ? lc : 0, west = o.tri ? [[1, h0 + 2]] : [], stairs = [[W1 - 1, h0 + 1], [W1 - 1, h0 + 2]];
    const front = [[dx, lz1], [dx, lz1 - 1], ...stairs, [W1 - 3, lz0], [W1 - 5, lz0]];
    if (px) {
      go('family', F, 1, px - 1, lz0, lz1, [[px - 1, lz0 + 1], [px - 1, lz0 + 2], ...(ks > 1 ? [[4, lz0]] : []), ...(fire ? [[1, lc]] : []), ...west], { fire });
      go('living', F, px + 1, W1 - 1, lz0, lz1, [...front, [px + 1, lz0 + 1], [px + 1, lz0 + 2]]);
    } else go('living', F, 1, W1 - 1, lz0, lz1, [...front, ...(ks > 1 ? [[4, lz0]] : []), ...(fire ? [[1, lc]] : []), ...west], { fire });
    go('kitchen', F, ks, kx, 1, h0 - 1, [[ks + 1, 2], [kx, 2]], { open: true });
    go('dining', F, kx + 1, W1 - 1, 1, h0 - 1, [[W1 - 2, 1], [W1 - 1, h0 - 1], [W1 - 1, h0 - 2], [kx + 1, 2], [W1 - 3, h0 - 1], [W1 - 1, 2]]);
    if (ks > 1) go('study', F, 1, 5, 1, h0 - 1, [[4, h0 - 1]]);
    beds.forEach(([a, b], i) => {
      const at2 = i ? a + 1 : b - 1, keep = [[at2, h1 + 1]];
      if (b - a >= 5 && i && uz - h1 >= 7) keep.push(dec.closet(B, b - 2, b, h1 + 1, 1, 'oak_planks', 4));
      if (o.five && !i) go('bedroom', B, a, b, h1 + 3, uz - 1, [[at2, h1 + 3]]);      // clear of the flight up
      else go('bedroom', B, a, b, h1 + 1, uz - 1, keep);
    });
    fill(W1 + 1, U, 1, bw - 1, U, h0 - 1, 'smooth_quartz');
    go('bath', B, W1 + 1, bw - 1, 1, h0 - 1, [[W1 + 4, h0 - 1]]);
    backs.forEach(([a, b, name], i) => {
      if (name === 'Ensuite') { fill(a, U, 1, b, U, h0 - 1, 'smooth_quartz'); go('bath', B, a, b, 1, h0 - 1, [[a, h0 - 1]]); }
      else go(name === 'Study' ? 'study' : 'main', B, a, b, 1, h0 - 1, [[a + 1, h0 - 1], ...(backs[i + 1]?.[2] === 'Ensuite' ? [[b, h0 - 1]] : [])]);
    });
    dec.runner(B, W1 + 5, h0 + 1, E - 2, h0 + 1);
    if (stack) fill(E - 1, L, 2, E - 1, L, 4, base);
    go('den', N, W1 + 1, lx ? lx - 1 : E - 1, 1, h0 - 1, [...(stack && !lx ? [[E - 1, 3]] : []), [W1 + 4, h0 - 1], [W1 + 3, h0 - 2], [W1 + 5, h0 - 1], ...(lx ? [[lx - 1, 2]] : [])]);
    if (lx) go('laundry', N, lx + 1, E - 1, 1, h0 - 1, [[lx + 1, 2], ...(stack ? [[E - 1, 3]] : [])]);
    if (wing && (!moved || side)) wing.furnish(dec);
    if (sun) sun.furnish(dec);
    if (over) dec.room({ ...over, kind: 'game', y: B, keep: [[E + 1, h0 + 2]] });
    for (const r of top) dec.room(r);
    if (moved) go('game', N, W1 + 1, E - 1, h0 + 1, D - 2, [[W1 + 5, h0 + 1], [E - 3, h0 + 3]]), (side || wing).furnish(dec);
    else go('garage', N, W1 + 1, E - 1, h0 + 1, D - 3, [[W1 + 5, h0 + 1], ...(wing ? [[E - 3, h0 + 3]] : [])], { cars: bays.map(([a, b]) => Math.round((a + b) / 2)) });
    put(dx, F, lz1, P.rug + '_carpet');
  }

  // ---- ducts: one run in the gap under the bedrooms, one in the attic over the main floor
  {
    const { carve, enclose, supply, DUCT } = kitOut, gap = U - 1, tz = h0 - 1;
    const vented = (x, y, z) => get(x, y + 1, z)?.n === 'iron_trapdoor' && !(Math.abs(x - (E - 2)) < 2 && Math.abs(z - (D - 3)) < 2);
    const hatch = (x, y, z) => isFull(get(x, y + 1, z)?.n || 'air') && !(Math.abs(x - (E - 2)) < 2 && Math.abs(z - (D - 3)) < 2);
    carve(E - 1, LC, h0 + 1); carve(E - 1, gap, h0 + 1);
    const upper = [
      ['Bathroom', W1 + 4, bw - 1, 1, h0 - 1], ...backs.map(([a, b, name]) => [name, a, b, 1, h0 - 1]),
      ...beds.map(([a, b], i) => ['Bedroom ' + (i + 2), Math.max(a, W1 + 4), b, o.five && !i ? h1 + 3 : h1 + 1, D - 2])].map(v => [...v, 'floor']);
    supply([...upper, ['Den', W1 + 4, lx ? lx - 1 : E - 1, 1, h0 - 1, 'ceil'], ...(lx ? [['Laundry', lx + 1, E - 1, 1, h0 - 1, 'ceil']] : []), [moved ? 'Rec room' : 'Garage', W1 + 5, E - 2, h0 + 1, D - 3, 'ceil']], gap, h0, E - 1, (x, y, z) => vented(x, y, z) || hatch(x, y, z));
    for (let x = W1 + 4; x < E; x++) carve(x, gap, h0);
    for (let x = W1 + 2; x < W1 + 5; x++) carve(x, gap, tz);
    enclose(gap, false, W1 + 1, E - 1, 1, D - 2);
    for (let y = U; y <= MC + 1; y++) carve(W1 + 2, y, tz);
    setTag(2);
    for (let x = W1; x < W1 + 2; x++) carve(x, MC + 1, tz);
    const mainVents = [['Kitchen', ks, kx, 1, h0 - 1], ['Dining area', kx + 1, W1 - 1, 1, h0 - 1], ['Living room', px ? px + 1 : 1, W1 - 1, lz0, lz1]];
    if (px) mainVents.push(['Family room', 1, px - 1, lz0, lz1]);
    if (ks > 1) mainVents.push(['Office', 1, 5, 1, h0 - 1]);
    const solid = (x, y, z) => { const b = get(x, y + 1, z); return !!b && (isFull(b.n) || b.n === 'iron_trapdoor'); };
    supply([...mainVents.map(v => [...v, 'ceil']), ...top.map(r => [r.name, r.x0, r.x1, r.z0, r.z1, 'floor'])], MC + 1, tz, W1 - 1, o.five ? solid : (x, y, z) => (o.rules === 'full' ? [-1, 0, 1] : [0]).every(d => mainN(x + d, z) >= 5));     // the first two sets keep their looser check so old links still match
    enclose(MC + 1, !o.five, 1, W1 - 1, 1, MD - 2, 3);
    setTag(0);
    if (!o.five) for (let x = 3; x < W1; x += 5) for (const z of [Math.floor(mainEnd / 2) + 2, Math.floor(mainEnd / 2) - 2, 3]) if (mainN(x, z) >= 4 && !get(x, MC + 1, z) && !kitOut.ducts.some(d => d[0] === x && d[1] === MC + 1 && d[2] === z) && isFull(get(x, MC, z)?.n)) { put(x, MC + 1, z, 'lantern', { hanging: 'false' }); break; }
  }

  // ---- planting
  const bedZ = o.porch === 'full' && k ? D : MD;
  for (let x = 0; x < dx - 2; x++) plant(x, bedZ, x % 3 === 1 ? R.pick(flowers) : leafy, x % 3 === 1 ? undefined : leaf);
  for (let z = 1; z < D - 1; z += 2) { plant(E + 1, z, leafy, leaf); if (o.tri) plant(X0 - 1, z, leafy, leaf); }
  for (let x = W1 + 2; x < E; x += 2) if (x < lw[0] || x > lw[1]) plant(x, -1, leafy, leaf);
  const tx = o.tri ? 3 : 1;                 // leaves stay off a garage that reaches into the yard
  tree(R.int(tx, Math.max(tx + 1, dx - 7)), D + R.int(6, 7), R.int(5, 6));
  if (W1 > 18 && !o.tri) tree(R.int(1, 3), D + 4, R.int(4, 5));
  const yx0 = W1 + 2, yx1 = Math.min(E - 1, W1 + 13), yz0 = -MB + 2;
  backYard(yx0, yx1, yz0, -4, () => tree(R.int(W1 + 4, E - 2), -4, R.int(5, 6)));
  if (MB > 8 && !sun && R.chance(.6)) tree(R.int(0, 5), -MB + 3, R.int(5, 6));
  fenceYard(E);
  for (let i = 0; i < 9; i++) plant(R.int(-MX, dx - 3), D + R.int(2, MF - 1), R.pick(flowers));
  put(dx - 3, G + 1, D + MF - 1, wood + '_fence'); put(dx - 3, G + 2, D + MF - 1, 'barrel', { facing: 'south' });

  frontGarden(MD, Math.max(D, jut ? gf + 2 : 0));
  joinUp();

  // ---- what the plan sheets show: which level each part of the floor is drawn at, and the rooms on it
  const box = (x0, x1, z0, z1, more) => ({ x0: Math.min(X(x0), X(x1)), x1: Math.max(X(x0), X(x1)), z0: z0 + MB, z1: z1 + MB, ...more });
  const back = sun ? -8 : -5, extra = [...(sun ? [sun] : []), ...(over ? [over] : []), ...(side ? side.boxes : [])].map(r => box(r.x0, r.x1, r.z0, r.z1, { name: r.name }));
  const plans = [
    { name: 'Main and upper floors', view: box(X0 - 2, (over ? EW : E) + 2, back, Math.max(D + 2, side ? gf + 2 : 0)), house: box(X0, over ? EW : E, 0, Math.max(D - 1, uz, side ? gf : 0)), zones: [box(-2, W1, back, D + 2, { y: M + 1 }), ...(side ? [box(X0 - 2, -1, back, Math.max(D + 2, gf + 2), { y: G + 1 })] : []), box(W1 + 1, (over ? EW : E) + 2, back, D + 2, { y: U + 1 }), box(W1, W1, MD, D + 2, { y: U + 1 })], garage: side ? side.bays.map(([a, b]) => ({ ...box(a, b, 0, 0), z: gf + MB })) : undefined,
      rooms: [...(px ? [box(1, px - 1, lz0, lz1, { name: 'Family room' }), box(px + 1, W1 - 1, lz0, lz1, { name: 'Living room' })] : [box(1, W1 - 1, lz0, lz1, { name: 'Living room' })]), ...(ks > 1 ? [box(1, 5, 1, h0 - 1, { name: 'Office' })] : []), box(ks, kx, 1, h0 - 1, { name: 'Kitchen' }), box(kx + 1, W1 - 1, 1, h0 - 1, { name: 'Dining area' }),
        box(W1 + 1, bw - 1, 1, h0 - 1, { name: 'Bathroom' }), ...backs.map(([a, b, name]) => box(a, b, 1, h0 - 1, { name })), ...beds.map(([a, b], i) => box(a, b, h1 + 1, uz - 1, { name: 'Bedroom ' + (i + 2) })), ...extra] },
    ...(o.five ? [{ name: 'Top floor', view: box(-2, W1 + 2, -2, MD + 1), house: box(0, W1, 0, MD - 1), zones: [box(-2, W1 + 2, -2, MD + 1, { y: T + 1 })], rooms: top.map(r => box(r.x0, r.x1, r.z0, r.z1, { name: r.name })) }] : []),
    { name: 'Lower floor', view: box(W1 - 1, EW + 2, -2, D + 4), house: box(W1, EW, 0, D - 1), zones: [box(W1, E + (wing ? 0 : 2), -2, D + 4, { y: L + 1 }), ...(wing ? [box(...wing.zone, { y: wing.y })] : [])], garage: side ? undefined : moved ? wing.name === 'Carport' ? undefined : wing.bays.map(([a, b]) => ({ ...box(a, b, 0, 0), z: D - 2 + MB })) : bays.map(([a, b]) => ({ ...box(a, b, 0, 0), z: D - 2 + MB })),
      rooms: [box(W1 + 1, lx ? lx - 1 : E - 1, 1, h0 - 1, { name: 'Den' }), ...(lx ? [box(lx + 1, E - 1, 1, h0 - 1, { name: 'Laundry' })] : []), moved ? box(W1 + 1, E - 1, h0 + 1, D - 2, { name: 'Rec room' }) : box(W1 + 1, E - 1, h0 + 1, D - 3, { name: 'Garage' }), ...(wing ? wing.boxes.map(([name, ...b]) => box(...b, { name })) : [])] }];
  const H = { plans, sx, sy, sz, cells, roofTag, at, o, M, G, U, L, LC, MC, UC, ...(o.five ? { T, TC } : {}), ends: [X(X0), X(EW)], front: MB + D, cutZ: MB + h0 + 1, box: [Math.min(X(X0 - 1), X(EW + 1)), Math.max(X(X0 - 1), X(EW + 1)), MB - (sun ? 7 : 1), MB + Math.max(D, side ? gf + 1 : 0) + 1], ducts: kitOut.ducts.map(([x, y, z]) => [X(x), y, z + MB]), vents: kitOut.vents.map(([name, x, y, z]) => [name, X(x), y, z + MB]), rooms: rooms.map(([name, x, y, z]) => ({ name, x: X(x), y, z: z + MB })), door: [X(dx), M + 1, MD + MB], splitX: [Math.min(X(W1), X(over ? EW : E)), Math.max(X(W1), X(over ? EW : E))], foot: [X(dx), G + 1, sz], facts: { w: EW + 1 - X0, d: side ? Math.max(D, gf + 1) : D, name: wing ? 'side-split with ' + wing.name.toLowerCase() : 'side-split' }, area: areas([['Main floor', W1 * MD], ['Upper floor', (W2 + 1) * (uz + 1)], ['Lower floor', (W2 + 1) * D], ...(o.five ? [['Top floor', W1 * MD]] : []), ...(over ? [[over.name, (EW - E) * (D - 1 - over.z0)]] : []), ...(sun ? [[sun.name, sun.area]] : []), ...(side ? [['Garage', side.area]] : []), ...(wing ? wing.areas : [])], side ? side.area : moved ? wing.area : (W2 + 1) * (D - h0)) };
  H.reach = reachable(H);
  H.score = score(H, { pw, dx, fw, bays });
  return H;
}

const ENTRY_SIZES = {
  small: { left: [7, 8], right: [11, 12], depth: [15, 15] },
  medium: { left: [8, 9], right: [12, 14], depth: [15, 16] },
  large: { left: [9, 11], right: [14, 17], depth: [16, 17] },
  huge: { left: [11, 13], right: [17, 22], depth: [17, 19] },
};

// Split-entry (raised ranch): two full floors, with the front door on a landing halfway between them.
function buildSplitEntry(o) {
  const { WL, WR, D, c } = o;                // living side and bedroom side widths, depth, front overhang
  const wl = WL + 1, f0 = WL + 2, f1 = f0 + 4, ex = f0 + 2, rx = f1 + 1, E = rx + WR + 1;   // stair hall f0..f1, door at ex
  const EW = o.wing ? E + wingSpan(o) : E;
  const moved = o.wing && o.wing !== 'suite';
  const eastEnd = /east|both/.test(o.party) && !o.wing, westEnd = /west|both/.test(o.party);        // ends whose roof carries on into the home next door
  const kitOut = kit(o, EW, D), { seal, dress, frontGarden } = kitOut;
  const { R, P, MX, MB, MF, sx, sy, sz, cells, roofTag, at, X, setTag, put, fill, base, inner, wood, plank, trim, door, lamp, rooms, pane, paneX, shutters, span, divide, lay, stair, leaf, leafy, flowers, plant, tree, backYard, fenceYard, joinUp } = kitOut;
  const G = 3, L = G, F = L + 3, U = L + 7;  // ground and lower floor, entry landing, upper floor
  const LC = U - 2, UC = U + 5;              // ceilings; the block between LC and U is left empty for ducts
  const uz = D - 1 + c, bz = D - 10, wz = D - 7, conc = 'smooth_stone';   // upper front wall, back room wall, back of the stairwell
  const inBay = x => x >= f0 && x <= f1;

  // ---- roof height in half blocks above the eave
  const mid = Math.floor(uz / 2), ridge = Math.floor((uz + 2) / 2);
  const newRoof = !/^(side|front|hip)$/.test(o.roof), shape = newRoof && roofShape(o.roof, 0, E, 0, uz, eastEnd ? westEnd ? 'both' : 'east' : westEnd && 'west');
  const roofN = (x, z) => {
    if (o.roof === 'boxed') {              // gable over the bedroom end only, with hipped house ends
      const street = uz + 1 - z, a = Math.min(z + 1, street), g = z >= mid ? Math.min(x - rx + 1, E + 1 - x, ridge, street < 3 ? street : 99) : 0;
      return Math.max(g, Math.min(a, westEnd ? 99 : x + 1, eastEnd ? 99 : E + 1 - x));
    }
    if (shape) return shape(x, z);
    const a = Math.min(z + 1, uz + 1 - z);
    if (o.roof === 'hip') return Math.min(a, westEnd ? 99 : x + 1, eastEnd ? 99 : E + 1 - x);
    if (o.roof === 'front' && z >= mid) return Math.max(a, Math.min(x - rx + 1, E + 1 - x, ridge));
    return a;
  };

  // ---- shell: concrete footing, masonry below, siding above
  fill(0, L, 0, E, L, D - 1, (x, y, z) => x > rx && z > bz && !moved ? conc : P.floor);
  for (let x = 0; x <= E; x++) for (let z = 0; z < D; z++) if (x === 0 || x === E || z === 0 || z === D - 1) {
    fill(x, L, z, x, L + 1, z, conc); fill(x, L + 2, z, x, U - 1, z, base);
  }
  fill(1, LC, 1, E - 1, LC, D - 2, inner);
  fill(0, U, 0, E, U, uz, P.siding);
  fill(1, U, 1, E - 1, U, uz - 1, P.floor);
  fill(1, UC, 1, E - 1, UC, uz - 1, inner);
  const wall = (x, z) => {
    const corner = (x === 0 || x === E) && (z === 0 || z === uz), top = Math.max(UC, UC + Math.floor(roofN(x, z) / 2));
    put(x, U, z, P.siding);
    for (let y = U + 1; y < top; y++) corner && y < UC ? trim(x, y, z) : put(x, y, z, P.siding);
  };
  for (let x = 0; x <= E; x++) { wall(x, 0); if (!inBay(x)) wall(x, uz); }
  for (let z = 1; z < uz; z++) { wall(0, z); wall(E, z); }

  // ---- the entry bay is set back under the eave, with siding running up past both floors
  for (let x = f0; x <= f1; x++) {
    if (c) fill(x, U, D, x, UC, D, 'air');
    fill(x, L, D - 1, x, F, D - 1, conc);
    fill(x, F + 1, D - 1, x, U, D - 1, P.siding);
    wall(x, D - 1); 
  }
  if (c) for (const x of [wl, rx]) fill(x, U, D - 1, x, UC, D - 1, P.siding);

  // ---- floor plan walls
  fill(rx, L + 1, 1, rx, LC - 1, D - 2, inner);                 // lower: hall and family room | laundry, guest room, garage
  fill(rx + 1, L + 1, bz, E - 1, LC - 1, bz, inner);
  fill(wl, L + 1, wz, wl, U - 1, D - 2, inner);                 // either side of the stairwell
  fill(rx, L + 1, wz, rx, UC - 1, D - 2, inner);
  fill(f0, U + 1, bz, E - 1, UC - 1, bz, inner);                // upper hall, back side
  fill(rx, U + 1, wz, E - 1, UC - 1, wz, inner);                // upper hall, front side
  fill(1, U + 1, bz, WL - 3, UC - 1, bz, inner);                // kitchen | living room
  fill(wl, U + 1, 1, wl, UC - 1, bz, inner);                    // kitchen | bathroom

  // ---- stairwell: landing in the middle, one half flight down on the left, one up on the right
  fill(f0, L + 1, wz + 1, f1, UC - 1, D - 2, 'air');
  fill(f0, L + 1, D - 3, f1, F - 1, D - 2, inner);
  fill(f0, F, D - 3, f1, F, D - 2, P.floor);
  fill(f0, LC + 1, wz, ex, LC + 1, wz, inner);                  // closes the duct space off from the stairwell
  for (let i = 0; i < 4; i++) {
    const z = D - 4 - i;
    for (const x of [f0 + 3, f0 + 4]) { fill(x, LC, z, x, U, z, 'air'); fill(x, L + 1, z, x, F + i, z, inner); stair(x, F + 1 + i, z, 'north'); }
    if (i < 3) {
      for (const x of [f0, f0 + 1]) { fill(x, L + 1, z, x, F - 1 - i, z, inner); stair(x, F - i, z, 'south'); }
      fill(ex, L + 1, z, ex, F + 1 + i, z, inner); put(ex, F + 2 + i, z, wood + '_fence');
    } else fill(ex, L + 1, z, ex, LC, z, inner);
  }
  for (let x = f0; x <= ex; x++) put(x, U + 1, wz, wood + '_fence');
  for (let z = wz + 1; z < D - 1; z++) put(wl, U + 1, z, wood + '_fence');

  // ---- front door with sidelights, stoop and steps
  door(ex, F + 1, D - 1, P.door, 'north');
  for (const x of [ex - 1, ex + 1]) pane(x, x, F + 1, F + 2, D - 1);
  for (const x of [f0, f1]) for (let y = F + 1; y < F + 3; y++) trim(x, y, D - 1);
  for (let x = f0; x <= f1; x++) put(x, F + 3, D - 1, plank);
  put(ex, F + 4, D, 'wall_torch', { facing: 'south' });
  fill(f0, G, D, f1, F, D + 1, conc);
  for (const x of [f0, f1]) for (const z of [D, D + 1]) put(x, F + 1, z, 'iron_bars');
  for (let i = 0; i < 3; i++) {
    const z = D + 2 + i;
    fill(f0, G, z, f1, F - 1 - i, z, conc);
    for (let x = ex - 1; x <= ex + 1; x++) stair(x, F - i, z, 'north', 'stone');
    for (const x of [f0, f1]) put(x, F - i, z, 'iron_bars');
  }
  rooms.push(['Living room', WL, U + 1, wz], ['Kitchen', 2, U + 1, 2], ['Family room', WL, L + 1, wz]);

  // ---- upper floor windows and rooms
  const y2 = U + 2, pw = span(1, WL, Math.max(3, Math.min(WL - 2, o.pic)));
  if (o.mainwin === 'two' && WL >= 9 && !o.bay) {
    for (const a of [2, WL - 2]) { pane(a, a + 1, y2, U + 3, uz); shutters(a, a + 1, y2, U + 3, uz, 'south'); }
  } else {
    pane(pw[0], pw[1], y2, U + 4, uz); shutters(pw[0], pw[1], y2, U + 4, uz, 'south');
    if (pw[1] - pw[0] >= 4) for (const x of [pw[0] + 1, pw[1] - 1]) fill(x, y2, uz, x, U + 4, uz, P.trim, P.trim.endsWith('_log') ? { axis: 'y' } : undefined);
    if (o.bay && pw[1] - pw[0] > 2) kitOut.bay(pw[0], pw[1], U + 1, uz, U, () => P.siding);
  }
  const beds = divide(rx + 1, E - 1, Math.max(2, Math.min(o.beds, o.windows, Math.floor((WR + 1) / 6))));
  beds.forEach(([a, b], i) => {
    if (i) fill(a - 1, U + 1, wz + 1, a - 1, UC - 1, uz - 1, inner);
    if (o.windows > beds.length + i) { const q = span(a, b, 5); pane(q[0], q[0] + 1, y2, U + 3, uz); pane(q[1] - 1, q[1], y2, U + 3, uz); if (o.arch) { kitOut.arch(q[0], q[0] + 1, U + 4, uz); kitOut.arch(q[1] - 1, q[1], U + 4, uz); } }
    else { const w = span(a, b, 3); pane(w[0], w[1], y2, U + 3, uz); shutters(w[0], w[1], y2, U + 3, uz, 'south'); if (o.arch) kitOut.arch(w[0], w[1], U + 4, uz); if (o.boxes) for (let x = w[0]; x <= w[1]; x++) put(x, U + 1, uz + 1, 'flowering_azalea_leaves', leaf); }
    door(a + 1, U + 1, wz, 'oak', 'south');
    rooms.push(['Bedroom ' + (i + 2), a + 1, U + 1, wz + 1]);
  });
  const backs = backPlan(rx + 1, E - 1, divide);
  fill(rx, U + 1, 1, rx, UC - 1, bz - 1, inner);
  door(f0 + 3, U + 1, bz, 'oak', 'north'); pane(f0 + 2, f0 + 2, U + 3, U + 3, 0);
  rooms.push(['Bathroom', f0 + 3, U + 1, bz - 1]);
  backs.forEach(([a, b, name], i) => {
    if (i) fill(a - 1, U + 1, 1, a - 1, UC - 1, bz - 1, inner);
    const suite = name === 'Ensuite', w = span(a, b, suite ? 1 : 3); pane(w[0], w[1], suite ? U + 3 : y2, U + 3, 0);
    if (suite) door(a - 1, U + 1, bz - 1, 'oak', 'east'); else door(a + 1, U + 1, bz, 'oak', 'north');
    rooms.push([name, suite ? a : a + 1, U + 1, bz - 1]);
  });
  paneX(E, bz + 1, bz + 2, y2, U + 3);
  pane(3, 5, y2, U + 3, 0);
  door(WL, U + 1, 0, wood, 'south');

  // ---- lower floor
  pane(pw[0], pw[1], L + 2, L + 3, D - 1);
  door(3, L + 1, 0, wood, 'south'); pane(4, 6, L + 1, L + 2, 0);
  const backName = o.beds % 2 || WL < 8 ? 'Guest room' : 'Game room';
  fill(1, L + 1, bz, wl, LC - 1, bz, inner); fill(wl, L + 1, 1, wl, LC - 1, bz - 1, inner);      // back room with the patio door
  door(WL - 1, L + 1, bz, 'oak', 'north');
  fill(f0, L + 1, bz, f0 + 3, LC - 1, bz, inner); fill(f0 + 3, L + 1, 1, f0 + 3, LC - 1, bz - 1, inner);   // half bath, with a passage to the laundry beside it
  door(f0 + 1, L + 1, bz, 'oak', 'north'); pane(f0 + 1, f0 + 1, L + 3, L + 3, 0);
  door(rx, L + 1, 2, 'oak', 'east'); door(rx, L + 1, D - 8, 'oak', 'east');
  fill(rx + 5, L + 1, 1, rx + 5, LC - 1, bz - 1, inner);
  door(rx + 5, L + 1, 3, 'oak', 'east');
  pane(rx + 2, rx + 3, L + 3, L + 3, 0);
  const gw = span(rx + 6, E - 1, 3); pane(gw[0], gw[1], L + 2, L + 3, 0);
  rooms.push(['Laundry', rx + 1, L + 1, 2], [moved ? 'Rec room' : 'Garage', rx + 1, L + 1, D - 8], ['Workshop', rx + 6, L + 1, 3], [backName, WL - 1, L + 1, bz - 1], ['Lower bath', f0 + 1, L + 1, bz - 1]);
  const bn = o.bays === 3 && WR < 13 ? 2 : o.bays, bays = bn === 1 ? (() => { const w = Math.min(WR - 4, 9); return [[E - 1 - w, E - 2]]; })()
    : (() => { const w = Math.min(5, Math.floor((WR - 1 - bn) / bn)), a = span(rx + 1, E - 1, w * bn + bn - 1)[0]; return Array.from({ length: bn }, (_, i) => [a + i * (w + 1), a + i * (w + 1) + w - 1]); })();
  if (moved) for (const [a, b] of divide(rx + 1, E - 1, 2)) { const w = span(a, b, 3); pane(w[0], w[1], L + 2, L + 3, D - 1); }
  else for (const [a, b] of bays) {
    fill(a, L, D - 1, b, L, D - 1, conc);
    fill(a, L + 1, D - 1, b, L + 3, D - 1, o.open ? 'air' : P.gdoor);
    for (let x = a; x <= b; x++) trim(x, L + 4, D - 1);
  }
  put(E - 2, LC, D - 3, 'oak_trapdoor', { facing: 'north', half: 'bottom', open: 'false' });   // hatch into the duct space
  for (let x = 3; x < E; x += 7) if (x < wl || x > rx) for (const z of [2, D - 4]) put(x, LC + 1, z, 'lantern', { hanging: 'false' });
  put(ex, LC + 1, 3, 'lantern', { hanging: 'false' });

  // ---- driveway and front walk, level with the garage
  const dz = D - 6, wing = o.wing && (moved ? garageWing : suiteWing)(kitOut, o, { E, EW, z0: D - 14, z1: D - 2, cap: 6, D, dz });
  if (wing) door(E, L + 1, dz, 'oak', 'east');
  const d0 = moved ? wing.d0 : bays[0][0] - 1, d1 = bays[bays.length - 1][1] + 1;
  if (!moved) fill(d0, G, D, d1, G, D - 1 + MF, P.drive);
  fill(ex - 1, G, D + 5, d0 - 1, G, D + 6, P.drive);

  // ---- raised back deck with stairs down to the yard
  const sun = o.sun && sunroom(kitOut, { x0: 1, x1: wl, z0: -6, y: U + 1, exit: [wl, -3], keep: [[WL, -1], [WL, -3]], posts: true });
  if (!sun) {
  fill(1, U, -4, wl, U, -1, plank);
  for (const x of [1, wl]) fill(x, G + 1, -4, x, U - 1, -4, wood + '_fence');
  for (let x = 1; x <= wl; x++) put(x, U + 1, -4, wood + '_fence');
  for (let z = -3; z < 0; z++) { put(1, U + 1, z, wood + '_fence'); if (z === -1) put(wl, U + 1, z, wood + '_fence'); }
  }
  for (let i = 0; i < 7; i++) for (const z of [-3, -2]) { if (i < 6) put(f0 + i, U - 1 - i, z, plank); stair(f0 + i, U - i, z, 'west'); }
  fill(1, G, sun ? -6 : -4, wl, G, -1, P.drive);

  // ---- chimney with a fireplace on both floors
  const lc = bz + 4;
  if (o.chimney) {
    fill(-1, G, lc - 1, -1, UC + Math.ceil(ridge / 2) + 2, lc + 1, base);
    for (const f of [L, U]) {
      fill(0, f, lc - 1, 0, f + 3, lc + 1, base);
      put(0, f + 1, lc, 'campfire', { facing: 'east', lit: 'true' });
      fill(1, f, lc - 1, 1, f, lc + 1, base);
    }
  } else { paneX(0, lc - 1, lc + 1, y2, U + 3); paneX(0, lc - 1, lc + 1, L + 2, L + 3); }

  // ---- roof
  setTag(1);
  for (let x = -1; x <= E + 1; x++) for (let z = -1; z <= uz + 1; z++) {
    if (o.chimney && x === -1 && Math.abs(z - lc) < 2) continue;
    lay(x, z, roofN(x, z), UC, x === 0 || x === E || z === 0 || (z === uz && !(c && inBay(x))) || (z === D - 1 && inBay(x)));
  }
  if (newRoof) seal(roofN, -1, E + 1, -1, uz + 1, UC, /dutch|boxed/.test(o.roof) ? P.siding : null);
  for (let x = 3; x < E; x += 7) if (!newRoof || roofN(x, mid) >= 4) put(x, UC + 1, mid, 'lantern', { hanging: 'false' });
  setTag(0);
  if (o.solar) kitOut.solar(roofN, 2, E - 2, uz + 1, UC);
  if (o.roof === 'boxed') put(Math.floor((rx + E) / 2), UC + 2, uz - 1, 'birch_trapdoor', { facing: 'south', half: 'bottom', open: 'true' });
  if (o.roof === 'front') put(Math.floor((rx + E) / 2), UC + 1, uz + 1, wood + '_trapdoor', { facing: 'south', half: 'bottom', open: 'true' });
  for (let i = sx * sz * UC; i < sx * sz * (UC + 1); i++) if (cells[i] && cells[i].n === inner) roofTag[i] = 1;

  // ---- lighting
  lamp(3, UC - 1, 2); lamp(4, UC - 1, lc); lamp(WL - 1, UC - 1, uz - 2); lamp(ex, UC - 1, D - 4); lamp(rx + 4, UC - 1, bz + 1); lamp(E - 3, UC - 1, bz + 1); lamp(f0 + 1, UC - 1, 2);
  for (const [a, b] of beds) lamp(Math.round((a + b) / 2), UC - 1, wz + 3);
  for (const [a, b] of backs) lamp(Math.round((a + b) / 2), UC - 1, 2);
  lamp(4, LC - 1, 3); lamp(4, LC - 1, D - 4); lamp(f0 + 1, LC - 1, 2); lamp(f1, LC - 1, bz + 1); lamp(rx + 3, LC - 1, 2); lamp(E - 3, LC - 1, 2); lamp(rx + 3, LC - 1, D - 5); lamp(E - 3, LC - 1, D - 5);
  dress(() => true, UC, UC);
  kitOut.furnace(E - 1, L + 1, bz + 1, LC);
  if (o.furnish) furnish();

  function furnish() {
    const B = U + 1, N = L + 1, dec = decorator(kitOut, o, rngFrom(o.seed + '/rooms')), go = (kind, y, x0, x1, z0, z1, keep, more) => dec.room({ kind, y, x0, x1, z0, z1, keep, ...more });
    const fire = o.chimney ? lc : 0, hearth = fire ? [[1, lc]] : [];
    go('living', B, 1, WL, bz + 1, uz - 1, [[WL, wz], [WL, bz + 1], [WL - 1, bz + 1], ...hearth], { fire });
    go('kitchen', B, 1, WL, 1, bz - 1, [[2, 2], [WL, 1], [WL - 1, bz - 1]], { eat: true });
    beds.forEach(([a, b]) => {
      const keep = [[a + 1, wz + 1]];
      if (b - a >= 5) keep.push(dec.closet(B, b - 2, b, wz + 1, 1, 'oak_planks', 4));
      go('bedroom', B, a, b, wz + 1, uz - 1, keep);
    });
    fill(f0, U, 1, f1, U, bz - 1, 'smooth_quartz');
    go('bath', B, f0, f1, 1, bz - 1, [[f0 + 3, bz - 1]]);
    backs.forEach(([a, b, name], i) => {
      if (name === 'Ensuite') { fill(a, U, 1, b, U, bz - 1, 'smooth_quartz'); go('bath', B, a, b, 1, bz - 1, [[a, bz - 1]]); }
      else go(name === 'Study' ? 'study' : 'main', B, a, b, 1, bz - 1, [[a + 1, bz - 1], ...(backs[i + 1]?.[2] === 'Ensuite' ? [[b, bz - 1]] : [])]);
    });
    dec.runner(B, f0 + 1, bz + 1, E - 2, bz + 1);
    go('family', N, 1, WL, bz + 1, D - 2, [[WL, wz], [WL, bz + 1], [WL - 1, bz + 1], ...hearth], { fire });
    go(backName === 'Game room' ? 'game' : 'main', N, 1, WL, 1, bz - 1, [[WL - 1, bz - 1], [3, 1]]);
    fill(f0, L, 1, f0 + 2, L, bz - 1, conc);
    go('half', N, f0, f0 + 2, 1, bz - 1, [[f0 + 1, bz - 1]]);
    go('laundry', N, rx + 1, rx + 4, 1, bz - 1, [[rx + 1, 2], [rx + 4, 3]]);
    go('shop', N, rx + 6, E - 1, 1, bz - 1, [[rx + 6, 3]]);
    if (sun) sun.furnish(dec);
    if (moved) go('game', N, rx + 1, E - 1, bz + 1, D - 2, [[rx + 1, D - 8], [E - 1, dz]]);
    if (wing) wing.furnish(dec);
    if (!moved) go('garage', N, rx + 1, E - 1, bz + 1, D - 2, [[rx + 1, D - 8], ...(wing ? [[E - 1, dz]] : [])], { cars: bays.map(([a, b]) => Math.round((a + b) / 2)) });
    dec.runner(B - 4, ex, D - 2, ex, D - 2);
  }

  // ---- ducts in the gap between the floors: ceiling vents below, floor vents above
  {
    const { carve, enclose, supply } = kitOut, gap = LC + 1;
    const ok = (x, y, z) => (isFull(kitOut.get(x, y + 1, z)?.n || 'air') || kitOut.get(x, y + 1, z)?.n === 'iron_trapdoor') && !(Math.abs(x - (E - 2)) < 2 && Math.abs(z - (D - 3)) < 2);
    carve(E - 1, LC, bz + 1); carve(E - 1, gap, bz + 1);
    const up = [['Living room', 1, WL, bz + 1, D - 2], ['Kitchen', 1, WL, 1, bz - 1], ['Bathroom', f0, f1, 1, bz - 1], ...backs.map(([a, b, name]) => [name, a, b, 1, bz - 1]), ...beds.map(([a, b], i) => ['Bedroom ' + (i + 2), a, b, wz + 1, D - 2])];
    const down = [['Family room', 1, WL, bz + 1, D - 2], [backName, 1, WL, 1, bz - 1], ['Lower bath', f0, f0 + 2, 1, bz - 1], ['Laundry', rx + 1, rx + 4, 1, bz - 1], ['Workshop', rx + 6, E - 1, 1, bz - 1], [moved ? 'Rec room' : 'Garage', rx + 1, E - 2, bz + 1, D - 2]];
    supply([...up.map(v => [...v, 'floor']), ...down.map(v => [...v, 'ceil'])], gap, bz, E - 1, ok);
    enclose(gap, false, 1, E - 1, 1, D - 2);
  }

  // ---- planting
  for (let x = 0; x < f0; x++) plant(x, D, x % 3 === 1 ? R.pick(flowers) : leafy, x % 3 === 1 ? undefined : leaf);
  for (let x = f1 + 1; x < d0; x++) for (const z of [D, D + 1]) plant(x, z, (x + z) % 2 ? R.pick(flowers) : leafy, (x + z) % 2 ? undefined : leaf);
  for (let z = 1; z < D - 1; z += 2) plant(E + 1, z, leafy, leaf);
  tree(R.int(1, Math.max(2, WL - 5)), D + R.int(6, 8), R.int(5, 6));
  backYard(rx + 2, Math.min(E - 1, rx + 13), -MB + 2, -6, () => tree(R.int(rx + 3, E - 2), -7, R.int(6, 7)));
  if (R.chance(.7)) tree(R.int(1, 6), -MB + 3, R.int(6, 7));
  if (o.fence) fenceYard(E);
  for (let i = 0; i < 9; i++) plant(R.int(-MX, f0), D + R.int(2, MF - 1), R.pick(flowers));
  put(d0 - 2, G + 1, D + MF - 1, wood + '_fence'); put(d0 - 2, G + 2, D + MF - 1, 'barrel', { facing: 'south' });
  frontGarden(D, D + 5);
  joinUp();

  // ---- what the plan sheets show: which level each part of the floor is drawn at, and the rooms on it
  const box = (x0, x1, z0, z1, more) => ({ x0: Math.min(X(x0), X(x1)), x1: Math.max(X(x0), X(x1)), z0: z0 + MB, z1: z1 + MB, ...more });
  const plans = [
    { name: 'Upper floor', view: box(-2, E + 2, sun ? -8 : -5, D + 2), house: box(0, E, 0, uz), zones: [box(-2, E + 2, sun ? -8 : -5, D + 2, { y: U + 1 })],
      rooms: [box(1, WL, bz + 1, uz - 1, { name: 'Living room' }), box(1, WL, 1, bz - 1, { name: 'Kitchen' }), box(f0, f1, 1, bz - 1, { name: 'Bathroom' }), ...backs.map(([a, b, name]) => box(a, b, 1, bz - 1, { name })), ...beds.map(([a, b], i) => box(a, b, wz + 1, uz - 1, { name: 'Bedroom ' + (i + 2) })), ...(sun ? [box(sun.x0, sun.x1, sun.z0, sun.z1, { name: sun.name })] : [])] },
    { name: 'Lower floor and entry', view: box(-2, EW + 2, -4, D + 6), house: box(0, EW, 0, D - 1), zones: [box(-2, EW + 2, -4, D + 6, { y: L + 1 }), box(f0, f1, wz + 1, D + 4, { y: F + 1 })], garage: moved ? wing.name === 'Carport' ? undefined : wing.bays.map(([a, b]) => ({ ...box(a, b, 0, 0), z: D - 2 + MB })) : bays.map(([a, b]) => ({ ...box(a, b, 0, 0), z: D - 1 + MB })),
      rooms: [box(1, WL, bz + 1, D - 2, { name: 'Family room' }), box(1, WL, 1, bz - 1, { name: backName }), box(f0, f0 + 2, 1, bz - 1, { name: 'Lower bath' }), box(rx + 1, rx + 4, 1, bz - 1, { name: 'Laundry' }), box(rx + 6, E - 1, 1, bz - 1, { name: 'Workshop' }), box(rx + 1, E - 1, bz + 1, D - 2, { name: moved ? 'Rec room' : 'Garage' }), ...(wing ? wing.boxes.map(([name, ...b]) => box(...b, { name })) : [])] }];
  const H = { plans, sx, sy, sz, cells, roofTag, at, o, G, L, LC, U, UC, MC: UC, M: U, ends: [X(0), X(EW)], front: MB + D, cutX: X(f0 + 1), box: [Math.min(X(-1), X(EW + 1)), Math.max(X(-1), X(EW + 1)), MB - (sun ? 7 : 1), MB + D + 4], ducts: kitOut.ducts.map(([x, y, z]) => [X(x), y, z + MB]), vents: kitOut.vents.map(([name, x, y, z]) => [name, X(x), y, z + MB]), rooms: rooms.map(([name, x, y, z]) => ({ name, x: X(x), y, z: z + MB })), door: [X(ex), F + 1, D - 1 + MB], splitX: [Math.min(X(0), X(E)), Math.max(X(0), X(E))], foot: [X(ex), G + 1, sz], facts: { w: EW + 1, d: D, name: wing ? 'split-entry with ' + wing.name.toLowerCase() : 'split-entry' }, area: areas([['Upper floor', (E + 1) * (uz + 1) - 5 * c], ['Lower floor', (E + 1) * D], ...(sun ? [[sun.name, sun.area]] : []), ...(wing ? wing.areas : [])], moved ? wing.area : (E + 1 - rx) * (D - bz)) };
  H.reach = reachable(H);
  H.score = 100 - (H.rooms.length - H.reach.length) * 50 + (o.chimney ? 3 : 0) + (c ? 3 : 0) - Math.abs(WL / WR - .65) * 10;
  return H;
}


// ---- roof shapes. Each returns half blocks above the eave at (x, z), for walls standing at x0, x1, z0 and z1.
const MODERN = /^(shed|flat|butterfly)$/;
// party names the end that carries on into a mirrored twin, so hips leave that end out.
function roofShape(kind, x0, x1, z0, z1, party) {
  const mx = (x0 + x1) / 2, c0 = Math.round(mx) - 4, ridge = Math.floor((z1 - z0 + 2) / 2);
  return (x, z) => {
    const back = z - z0 + 1, street = z1 + 1 - z, a = Math.min(back, street), l = x - x0 + 1, r = x1 + 1 - x, b = !party || /front|butterfly|boxed/.test(kind) ? Math.min(l, r) : party === 'both' ? 99 : party === 'east' ? l : r, h = Math.min(a, b);
    switch (kind) {
      case 'boxed': return a < 3 ? h : b;
      case 'front': return b;
      case 'hip': return h;
      case 'gambrel': return a < 4 ? a * 2 : 6 + Math.floor((a - 2) / 2);
      case 'saltbox': return Math.min(street, back < 3 ? back : 2 + Math.floor((back - 2) * .55));
      case 'dutch': return b > 3 ? a : h;
      case 'mansard': return [0, 3, 6, 7][Math.min(3, h)];
      case 'shed': return Math.min(10, 2 + Math.max(0, Math.floor(back / 2)));
      case 'flat': return 2;
      case 'butterfly': return 2 + Math.min(8, Math.floor(Math.abs(x - mx) * .6));
      case 'cross': return street < back ? Math.max(a, Math.min(x - c0 + 1, c0 + 9 - x, ridge)) : a;
      default: return a;
    }
  };
}

// Attached garage or carport, one story at lawn level, on the end of any house. x runs from the shared wall E to EW.
const wingWidth = n => n === 1 ? 10 : n * 6 + 2;
const wingSpan = o => o.wing === 'suite' ? 14 : wingWidth(o.bays) + (o.gap || 0);
function garageWing(K, o, at) {
  if (!o.gap) return garageBox(K, o, at);
  // with a breezeway the garage stands on its own, joined to the house by a covered walk
  const { P, put, get, fill, base, trim, door, plank, wood, lay, setTag, rooms } = K, { E, z0, z1, D, dz } = at, G = 3, C = G + 5, W = E + o.gap, b0 = dz - 2, b1 = dz + 2;
  const wing = garageBox(K, o, { ...at, E: W, west: true });
  fill(E + 1, 0, b0, W - 1, G - 1, b1, base); fill(E + 1, G, b0, W - 1, G, b1, P.drive);
  for (let x = E + 1; x < W; x++) for (let z = b0; z <= b1; z++) {
    const edge = z === b0 || z === b1;
    if (edge && (x === E + 1 || x === W - 1)) for (let y = G + 1; y < C; y++) trim(x, y, z);
    put(x, C, z, plank);
    setTag(1); if (!get(x, C + 1, z)) { if (MODERN.test(o.roof)) put(x, C + 1, z, P.roof + '_slab', { type: 'bottom' }); else lay(x, z, Math.min(z - b0, b1 - z) + 2, C, false); } setTag(0);
  }
  for (const z of [b0, b1]) for (const x of [E + 2, W - 2]) if (z === b0) put(x, G + 1, z, wood + '_fence');
  put(E + 3, C - 1, dz, 'lantern', { hanging: 'true' });
  if (o.wing !== 'carport') door(W, G + 1, dz, 'oak', 'east');
  rooms.push(['Breezeway', E + 3, G + 1, dz]);
  return { ...wing, zone: [E + 1, at.EW + 2, -5, D + 2], areas: [['Breezeway', (o.gap - 1) * 5], ...wing.areas], boxes: [['Breezeway', E + 1, W - 1, b0, b1], ...wing.boxes] };
}
function garageBox(K, o, { E, EW, z0, z1, cap, D, dz, west }) {
  const { P, put, get, fill, base, inner, trim, pane, paneX, door, lamp, span, plank, wood, lay, setTag, rooms, plant, leafy, leaf, MF } = K;
  const G = 3, C = G + 5, car = o.wing === 'carport', n = o.bays, I = EW - E - 1;
  fill(E + 1, 0, z0, EW, G - 1, z1, base);
  fill(E + 1, G, z0, EW, G, z1, 'smooth_stone');
  for (let x = E + 1; x <= EW; x++) for (let z = z0; z <= z1; z++) {
    const edge = x === EW || z === z0 || z === z1; if (!edge) { put(x, C, z, car ? plank : inner); continue; }
    const post = (x === EW || x === E + 1 || (x - E) % 6 === 0) && (z === z0 || z === z1) || (x === EW && (z - z0) % 5 === 0);
    if (car) { if (post) for (let y = G + 1; y < C; y++) trim(x, y, z); put(x, C, z, plank); }
    else for (let y = G + 1; y <= C; y++) (x === EW && (z === z0 || z === z1) && y < C) ? trim(x, y, z) : put(x, y, z, y < G + 3 ? base() : P.siding);
  }
  if (west) for (let z = z0; z <= z1; z++) {
    const corner = z === z0 || z === z1;
    fill(E, 0, z, E, G, z, base);
    if (car) { if (corner || (z - z0) % 5 === 0) for (let y = G + 1; y < C; y++) if (Math.abs(z - dz) > 1) trim(E, y, z); put(E, C, z, plank); }
    else for (let y = G + 1; y <= C; y++) corner && y < C ? trim(E, y, z) : put(E, y, z, y < G + 3 ? base() : P.siding);
  }
  const w = n === 1 ? I - 2 : 5, a0 = E + 1 + Math.floor((I - (w * n + n - 1)) / 2), bays = Array.from({ length: n }, (_, i) => [a0 + i * (w + 1), a0 + i * (w + 1) + w - 1]);
  if (!car) {
    for (const [a, b] of bays) {
      fill(a, G + 1, z1, b, G + 3, z1, o.open ? 'air' : P.gdoor);
      if (!o.open) for (let x = a + 1; x < b; x += 2) put(x, G + 3, z1, 'glass_pane');
      for (let x = a; x <= b; x++) put(x, G + 4, z1, plank);
    }
    const m = (z0 + z1) >> 1; paneX(EW, m - 1, m + 1, G + 2, G + 3);
    door(EW - 2, G + 1, z0, wood, 'south'); pane(E + 3, E + 5, G + 2, G + 3, z0);
  }
  if (!o.bonus) wingRoof(K, o, { E, EW, z0, z1, cap, west });
  for (let x = E + 1; x < EW; x++) for (let z = z0 + 1; z < z1; z++) { const b = get(x, C, z); if (b && (b.n === inner || b.n === plank)) { setTag(1); put(x, C, z, b.n); } }   // the ceiling hides with the roof
  setTag(0);
  for (let x = E + 4; x < EW; x += 5) for (const z of [z0 + 3, z1 - 3]) lamp(x, C - 1, z);
  fill(bays[0][0] - 1, G, z1 + 1, bays[n - 1][1] + 1, G, D - 1 + MF, P.drive);
  if (!car) for (let z = z0 + 1; z < z1; z += 2) plant(EW + 1, z, leafy, leaf);
  const name = car ? 'Carport' : 'Garage';
  rooms.push([name, E + 2, G + 1, dz]);
  return {
    name, bays, d0: bays[0][0] - 1, area: I * (z1 - z0 + 1) + z1 - z0 + 1, areas: [[name, I * (z1 - z0 + 1) + z1 - z0 + 1]], boxes: [[name, E + 1, EW - 1, z0 + 1, z1 - 1]], zone: [E + 1, EW + 2, -5, D + 2], y: G + 1,
    furnish: dec => dec.room({ kind: 'garage', y: G + 1, x0: E + 1, x1: EW - 1, z0: z0 + 1, z1: z1 - 1, keep: [[E + 2, dz], ...(car ? [] : [[EW - 2, z0 + 1]])], cars: bays.map(([a, b]) => Math.round((a + b) / 2)) }),
  };
}

// One-story roof over a wing. west: the wing stands clear of the house, so it has a wall and eave on that side too.
function wingRoof(K, o, { E, EW, z0, z1, cap, west }) {
  const { P, put, get, inner, lay, setTag } = K, C = 8;
  const end = /hip|dutch|mansard|boxed/.test(o.roof), h = (x, z) => MODERN.test(o.roof) ? 1 : Math.min(z - z0 + 1, z1 + 1 - z, cap, end ? Math.min(/east|both/.test(o.party) ? 99 : EW + 1 - x, west ? x - E + 1 : 99) : 99);
  setTag(1);
  for (let x = west ? E - 1 : E + 1; x <= EW + 1; x++) for (let z = z0 - 1; z <= z1 + 1; z++) {
    const q = h(x, z), y = C + Math.floor(q / 2), edge = x === EW || (west && x === E) || z === z0 || z === z1, now = get(x, y, z);
    if ((x === EW || (west && x === E)) && q > 1) for (let v = C; v < y; v++) put(x, v, z, P.siding);
    if (MODERN.test(o.roof)) { if (!get(x, C + 1, z)) put(x, C + 1, z, P.roof + '_slab', { type: 'bottom' }); }
    else if (!now || q < 2 || now.n === inner) lay(x, z, q, C, edge);
  }
  setTag(0);
}

// In-law suite: a one-story apartment at lawn level with its own front door, on the end of any house.
function suiteWing(K, o, { E, EW, z0, z1, cap, D, dz }) {
  const { P, put, get, fill, base, inner, trim, pane, paneX, shutters, door, lamp, span, setTag, rooms, plant, leafy, leaf, plank, MF } = K;
  const G = 3, C = G + 5, F = G + 1, m = dz - 2, bx = E + 5, xd = EW - 3;       // m: wall behind the sitting room, bx: bath | bedroom
  fill(E + 1, 0, z0, EW, G - 1, z1, base);
  fill(E + 1, G, z0, EW, G, z1, base); fill(E + 1, G, z0 + 1, EW - 1, G, z1 - 1, P.floor);
  for (let x = E + 1; x <= EW; x++) for (let z = z0; z <= z1; z++) {
    if (x !== EW && z !== z0 && z !== z1) { put(x, C, z, inner); continue; }
    const corner = x === EW && (z === z0 || z === z1);
    for (let y = F; y <= C; y++) corner && y < C ? trim(x, y, z) : put(x, y, z, y === F || (z === z1 && o.brickFront && y < C) ? base() : P.siding);
  }
  fill(E + 1, F, m, EW - 1, C - 1, m, inner); fill(bx, F, z0 + 1, bx, C - 1, m - 1, inner);
  fill(E + 1, G, z0 + 1, bx - 1, G, m - 1, 'smooth_quartz');
  door(E + 3, F, m, 'oak', 'north'); door(bx + 2, F, m, 'oak', 'north');
  door(xd, F, z1, P.door, 'north'); pane(xd + 1, xd + 1, F, F + 1, z1); fill(xd, F + 2, z1, xd + 1, F + 2, z1, plank);
  put(xd - 1, F + 2, z1 + 1, 'wall_torch', { facing: 'south' });
  pane(E + 3, E + 6, F + 1, F + 2, z1); shutters(E + 3, E + 6, F + 1, F + 2, z1, 'south');
  pane(E + 2, E + 2, F + 2, F + 2, z0); const w = span(bx + 1, EW - 1, 3); pane(w[0], w[1], F + 1, F + 2, z0);
  const q = (dz + z1) >> 1; paneX(EW, q - 1, q, F + 1, F + 2);
  wingRoof(K, o, { E, EW, z0, z1, cap });
  for (let x = E + 1; x < EW; x++) for (let z = z0 + 1; z < z1; z++) if (get(x, C, z)?.n === inner) { setTag(1); put(x, C, z, inner); }
  setTag(0);
  lamp(E + 7, C - 1, q); lamp(E + 2, C - 1, z0 + 2); lamp(bx + 4, C - 1, z0 + 2);
  put(EW - 1, F, m + 1, 'blast_furnace', { facing: 'west' });       // the suite's own heater
  for (let z = z1 + 1; z < D + MF; z++) for (const x of [xd, xd + 1]) put(x, G, z, P.drive);
  for (let x = E + 2; x < xd - 1; x += 2) plant(x, z1 + 1, leafy, leaf);
  for (let z = z0 + 1; z < z1; z += 2) plant(EW + 1, z, leafy, leaf);
  const step = get(E + 1, F, dz) ? 1 : 0, list = [
    { name: 'Suite sitting room', kind: 'den', x0: E + 1, x1: EW - 1, z0: m + 1, z1: z1 - 1, keep: [[E + 2, dz], [xd, z1 - 1], [E + 3, m + 1], [bx + 2, m + 1]] },
    { name: 'Suite bedroom', kind: 'main', x0: bx + 1, x1: EW - 1, z0: z0 + 1, z1: m - 1, keep: [[bx + 2, m - 1]] },
    { name: 'Suite bath', kind: 'bath', x0: E + 1, x1: bx - 1, z0: z0 + 1, z1: m - 1, keep: [[E + 3, m - 1]] }];
  for (const r of list) rooms.push([r.name, ...[r.keep[0][0], F, r.keep[0][1]]]);
  const area = (EW - E) * (z1 - z0 + 1);
  return { name: 'In-law suite', area, areas: [['In-law suite', area]], boxes: list.map(r => [r.name, r.x0, r.x1, r.z0, r.z1]), zone: [E + 1, EW + 2, -5, D + 2], y: F, furnish: dec => { for (const r of list) dec.room({ ...r, y: F, keep: r.kind === 'den' ? [...r.keep, [E + 1, dz]] : r.keep }); } };
}

// Glass room behind the house, in place of the deck. exit is the cell of its outside door; posts: it stands above a patio.
function sunroom(K, { x0, x1, z0, y, exit, keep, posts }) {
  const { P, put, get, fill, base, trim, door, plank, wood, rooms, setTag } = K, G = 3;
  if (posts) for (const x of [x0, (x0 + x1) >> 1, x1]) fill(x, G + 1, z0, x, y - 2, z0, wood + '_fence'); else fill(x0, G, z0, x1, y - 2, -1, base);
  fill(x0, y - 1, z0, x1, y - 1, -1, plank);
  for (let x = x0; x <= x1; x++) for (let z = z0; z < 0; z++) {
    const side = x === x0 || x === x1, edge = side || z === z0;
    if (edge) { if (z === z0 ? side || (x - x0) % 4 === 0 : z === -1) for (let h = 0; h < 3; h++) trim(x, y + h, z); else { put(x, y, z, P.siding); fill(x, y + 1, z, x, y + 2, z, 'glass_pane'); } }
    setTag(1); put(x, y + 3, z, edge || (x - x0) % 4 === 0 ? plank : 'glass'); setTag(0);
  }
  door(exit[0], y, exit[1], wood, exit[1] === z0 ? 'south' : 'west');
  put(x0 + 1, y + 2, z0 + 1, 'lantern', { hanging: 'true' });
  if (posts) for (let i = 0; i < 7; i++) for (const z of [-3, -2]) { if (i < 6) put(x1 + 1 + i, y - 2 - i, z, plank); K.stair(x1 + 1 + i, y - 1 - i, z, 'west'); }
  rooms.push(['Sunroom', ...[keep[0][0], y, keep[0][1]]]);
  const r = { name: 'Sunroom', x0: x0 + 1, x1: x1 - 1, z0: z0 + 1, z1: -1 };
  return { ...r, area: (x1 - x0 + 1) * -z0, furnish: dec => dec.room({ ...r, kind: 'sun', y, keep: [...keep] }) };
}

const DEPTH_SIZES = {
  small: { p: [12, 12], kw: [7, 7], md: [11, 11], back: [13, 13], front: [15, 15], a: [8, 8] },
  medium: { p: [12, 14], kw: [7, 8], md: [11, 12], back: [13, 14], front: [15, 16], a: [8, 9] },
  large: { p: [14, 17], kw: [8, 10], md: [12, 13], back: [14, 15], front: [16, 17], a: [9, 11] },
  huge: { p: [17, 21], kw: [10, 13], md: [13, 15], back: [15, 17], front: [17, 19], a: [11, 14] },
};

// Splits that step from front to back. Back-split: one story at the street with two half-levels behind it.
// Front-split: the garage and bedrooms face the street and the main floor runs behind them, with the door beside.
// `a` counts blocks from the wall the two halves share (z = S) into the split half; Z(a) turns it into z.
function buildDepthSplit(o) {
  const { A, s0, p, E, md, SD, c, flip } = o, full = o.porch === 'full', k = full ? o.k + 1 : 1;
  const S = flip ? md : SD, dir = flip ? 1 : -1, zf = flip ? S : S + md, D = flip ? S + SD + 1 : zf + 1 + k, SU = SD + c;
  const EW = o.wing ? E + wingSpan(o) : E, Z = a => S + dir * a;
  const moved = o.wing && o.wing !== 'suite';
  const eastEnd = /east|both/.test(o.party) && !o.wing, westEnd = /west|both/.test(o.party);        // ends whose roof carries on into the home next door
  const M = 4, G = 3, L = 1, U = 8, LC = 6, MC = 9, UC = 13;
  const kitOut = kit(o, EW, D);
  const { R, P, MX, MB, MF, sx, sy, sz, cells, roofTag, at, X, setTag, put, get, fill, base, inner, wood, plank, trim, door, lamp, rooms, pane, paneX, shutters, span, divide, lay, seal, stair, leaf, leafy, flowers, plant, tree, backYard, fenceYard, joinUp, dress, frontGarden, cutDrive, DUCT } = kitOut;
  const fa = (x0, y0, a0, x1, y1, a1, n, q) => fill(x0, y0, Math.min(Z(a0), Z(a1)), x1, y1, Math.max(Z(a0), Z(a1)), n, q);
  const into = flip ? 'south' : 'north', out = flip ? 'north' : 'south';
  const mi0 = flip ? 1 : S + 1, mi1 = flip ? S - 1 : zf - 1, lz = Math.min(Z(0), Z(SD)), hz = Math.max(Z(0), Z(SD)), lu = Math.min(Z(0), Z(SU)), hu = Math.max(Z(0), Z(SU));
  const inSplit = (x, z) => x >= A && x <= E && z >= lu && z <= hu;
  const paneA = (x, a0, a1, y0, y1) => paneX(x, Math.min(Z(a0), Z(a1)), Math.max(Z(a0), Z(a1)), y0, y1);

  // ---- roof heights
  const mainEnd = zf + (full ? k : 1), modern = MODERN.test(o.roof), hipped = /hip|dutch|mansard|boxed/.test(o.roof), gabled = !flip && !full && /front|cross/.test(o.roof);
  const mainN = (x, z) => {
    const side = hipped ? Math.min(westEnd ? 99 : x + 1, eastEnd ? 99 : E + 1 - x) : 99;
    if (flip && x < A) return modern ? 5 : Math.min(z + 1, mainEnd - z, side);
    const d = flip ? z + 1 : mainEnd - z;
    if (gabled) return Math.min(x + 1, E + 1 - x);
    return Math.min(8, modern ? 5 + Math.max(0, Math.floor((d - 3) / 3)) : d, side);
  };
  const upN = roofShape(o.roof, A, E, lu, hu, westEnd && !A ? eastEnd ? 'both' : 'west' : eastEnd && 'east'), abs = n => n;

  // ---- main floor shell
  const mz0 = flip ? 0 : S + 1, mz1 = flip ? S : zf;
  fill(0, 0, mz0, E, M - 1, mz1, base);
  fill(1, M, mi0, E - 1, M, mi1, P.floor);
  const mainWall = (x, z) => {
    const street = z === zf, corner = (x === 0 || x === E) && (z === zf || z === 0);
    put(x, M, z, base());
    for (let y = M + 1; y < Math.max(MC, MC + Math.floor(mainN(x, z) / 2)); y++)
      corner && y < MC ? trim(x, y, z) : put(x, y, z, y < MC && (y === M + 1 || (street && (o.brickFront || (o.wains && y === M + 2)))) ? base() : P.siding);
  };
  for (let z = mz0; z <= mz1; z++) { mainWall(0, z); if (!flip || z < S) mainWall(E, z); }
  for (let x = 0; x <= E; x++) { if (flip) mainWall(x, 0); if (!flip || x < A) mainWall(x, zf); }
  fill(1, MC, mi0, E - 1, MC, mi1, inner);

  // ---- split half shell: masonry below, siding above
  fill(A, 0, lz, E, 0, hz, base);
  fa(A + 1, L, 1, E - 1, L, SD - 1, flip ? (x, y, z) => z > Z(7) ? 'smooth_stone' : P.floor : P.floor);
  fill(A + 1, L + 1, lz + 1, E - 1, UC - 1, hz - 1, 'air');
  for (let x = A; x <= E; x++) for (let z = lz; z <= hz; z++) if (x === A || x === E || z === lz || z === hz) fill(x, L, z, x, U - 1, z, base);
  fill(A, U, lu, E, U, hu, P.siding);
  fill(A + 1, U, lu + 1, E - 1, U, hu - 1, P.floor);
  for (let x = A; x <= E; x++) for (let z = lu; z <= hu; z++) {
    if (!(x === A || x === E || z === lu || z === hu)) continue;
    const corner = (x === A || x === E) && (z === lu || z === hu);
    put(x, U, z, plank);
    for (let y = U + 1; y < Math.max(UC, UC + Math.floor(upN(x, z) / 2)); y++) corner && y < UC ? trim(x, y, z) : put(x, y, z, P.siding);
  }
  fill(A + 1, UC, lu + 1, E - 1, UC, hu - 1, inner);
  fill(A + 1, LC, lz + 1, E - 1, LC, hz - 1, inner);
  fill(A + 1, M + 1, S, E - 1, MC - 1, S, inner);              // the shared wall is an indoor wall on the main floor
  fill(A + 1, M, S, E - 1, M, S, P.floor);

  // ---- partitions
  const w0 = s0 + 2, w1 = s0 + 5;
  fa(w0, L + 1, 1, w0, U - 1, flip ? 6 : SD - 1, inner);
  fa(flip ? A + 1 : w0, L + 1, 7, E - 1, U - 1, 7, inner);
  fa(A + 1, U + 1, 7, E - 1, UC - 1, 7, inner);                // bedrooms | hall
  fa(A + 1, U + 1, 4, w0, UC - 1, 4, inner); fa(w1, U + 1, 4, E - 1, UC - 1, 4, inner);
  fa(w0, U + 1, 1, w0, UC - 1, 4, inner); fa(w1, U + 1, 1, w1, UC - 1, 4, inner);
  fa(w1, LC, 1, w1, U - 1, 3, inner);                          // closes the gap off from the stairwell
  fill(p, M + 1, mi0, p, MC - 1, mi1, inner);
  const oz = mi0 + 6; fill(p, M + 1, oz, p, M + 3, oz + 1, 'air');

  // ---- the two half flights, side by side
  for (const x of [s0 + 3, s0 + 4]) {
    fa(x, M + 1, 0, x, M + 4, 0, 'air'); fa(x, LC, 1, x, U, 3, 'air');
    for (let i = 1; i < 4; i++) fa(x, L + 1, i, x, M + i, i, inner);
    for (let i = 0; i < 4; i++) stair(x, M + 1 + i, Z(i), into);
  }
  for (const x of [s0, s0 + 1]) {
    fa(x, M + 1, 0, x, M + 3, 0, 'air'); stair(x, M, S, out);
    put(x, LC, Z(1), 'air'); put(x, LC + 1, Z(1), inner);
    fa(x, L + 1, 1, x, M - 2, 1, inner);
    stair(x, M - 1, Z(1), out); stair(x, M - 2, Z(2), out);
  }

  // ---- rooms. Each knows its floor, box, what goes in it, and the cells by its doors.
  const list = [], room = (name, kind, y, x0, x1, za, zb, keep, more) => { const r = { name, kind, y, x0, x1, z0: Math.min(za, zb), z1: Math.max(za, zb), keep, ...more }; list.push(r); rooms.push([name, keep[0][0], y, keep[0][1]]); return r; };
  const F = M + 1, B = U + 1, N = L + 1, dx = flip ? A - 2 : p - 3, lc = Math.round((mi0 + mi1) / 2), dz = mi0 + 7, near = Z(-1), backDoor = flip ? 3 : 0;
  room('Living room', 'living', F, 1, p - 1, mi0, mi1, [[dx, mi1], [dx, mi1 - 1], [p - 1, oz], [p - 1, oz + 1], ...[0, 1, 3, 4].map(i => [s0 + i, near]), ...(o.chimney ? [[1, lc]] : []), ...(backDoor ? [[backDoor, 1]] : [])], { fire: o.chimney ? lc : 0 });
  room('Kitchen', 'kitchen', F, p + 1, E - 1, mi0, mi0 + 4, [[p + 2, mi0 + 4], [E - 1, mi0 + 4]], { open: true });
  room('Dining area', 'dining', F, p + 1, E - 1, mi0 + 5, mi1, [[p + 1, oz], [p + 1, oz + 1], [p + 2, mi0 + 5], ...(o.wing ? [[E - 1, dz]] : [])]);

  // upper half-level: small rooms either side of the stairs, a cross hall, then the bedrooms
  const small = [];
  for (const [a, b] of [[A + 1, s0 - 1], [w1 + 1, E - 1]]) {
    const w = b - a + 1;
    if (w < 3) { if (w > 0) fa(a, U + 1, 1, b, UC - 1, 3, inner); continue; }
    if (w >= 9) { small.push([a, b - 6], [b - 4, b]); fa(b - 5, U + 1, 1, b - 5, UC - 1, 3, inner); } else small.push([a, b]);
  }
  const bath = small.filter(q => q[1] - q[0] > 2).sort((a, b) => (a[1] - a[0]) - (b[1] - b[0]))[0] || small[0], names = ['Study', 'Sewing room', 'Library'];
  for (const q of small) {
    const [a, b] = q, x = a + 1, isBath = q === bath;
    door(x, B, Z(4), 'oak', into);
    if (a === A + 1) paneA(A, 2, 2, isBath ? U + 3 : U + 2, U + 3);
    if (b === E - 1) paneA(E, 2, 2, isBath ? U + 3 : U + 2, U + 3);
    if (isBath) fa(a, U, 1, b, U, 3, 'smooth_quartz');
    room(isBath ? 'Bathroom' : names.shift(), isBath ? 'bath' : 'study', B, a, b, Z(1), Z(3), [[x, Z(3)]]);
  }
  paneA(A, 5, 6, U + 2, U + 3); paneA(E, 5, 6, U + 2, U + 3);
  const far = Z(SU), facing = flip ? 'south' : 'north', eb = E - 4, beds = divide(A + 1, eb - 1, Math.max(1, Math.min(o.beds, Math.floor((eb - A) / 6))));
  fa(eb, U + 1, 8, eb, UC - 1, SU - 1, inner);
  beds.forEach(([a, b], i) => {
    const last = i === beds.length - 1;
    if (i) fa(a - 1, U + 1, 8, a - 1, UC - 1, SU - 1, inner);
    if (o.windows > 2 + i && b - a >= 4) { const q = span(a, b, 5); pane(q[0], q[0] + 1, U + 2, U + 3, far); pane(q[1] - 1, q[1], U + 2, U + 3, far); if (o.arch) { kitOut.arch(q[0], q[0] + 1, U + 4, far, 'glass', -dir); kitOut.arch(q[1] - 1, q[1], U + 4, far, 'glass_pane', -dir); } }
    else { const w = span(a, b, 3); pane(w[0], w[1], U + 2, U + 3, far); shutters(w[0], w[1], U + 2, U + 3, far, facing); if (o.arch) kitOut.arch(w[0], w[1], U + 4, far, 'glass', -dir); if (o.boxes) for (let x = w[0]; x <= w[1]; x++) put(x, U + 1, far + dir, 'flowering_azalea_leaves', leaf); }
    door(a + 1, B, Z(7), 'oak', into);
    room(last ? 'Main bedroom' : 'Bedroom ' + (i + 2), last ? 'main' : 'bedroom', B, a, b, Z(8), Z(SU - 1), [[a + 1, Z(8)], ...(last ? [[b, Z(8)]] : [])]);
  });
  door(eb, B, Z(8), 'oak', 'east');
  { const w = span(eb + 1, E - 1, 1); pane(w[0], w[1], U + 3, U + 3, far); }
  fa(eb + 1, U, 8, E - 1, U, SU - 1, 'smooth_quartz');
  room('Ensuite', 'bath', B, eb + 1, E - 1, Z(8), Z(SU - 1), [[eb + 1, Z(8)]]);

  // lower half-level
  let bays = [], fx = E - 1, fz = Z(flip ? 8 : 6);
  door(w0, N, Z(5), 'oak', 'east');
  const foot = [[s0, Z(3)], [s0 + 1, Z(3)], [s0 + 1, Z(5)]];
  if (flip) {
    room('Laundry', 'laundry', N, A + 1, s0 + 1, Z(1), Z(6), [...foot, [s0, Z(6)]]);
    room('Den', 'den', N, w0 + 1, E - 1, Z(1), Z(6), [[w0 + 1, Z(5)]]);
    paneX(E, Z(3), Z(5), M, M + 1);
    door(s0, N, Z(7), 'oak', 'south');
    const I = E - A - 1, bn = o.bays === 3 && I < 19 ? 2 : o.bays, w = bn === 1 ? Math.min(I - 5, 8) : Math.min(5, Math.floor((I - 1 - bn) / bn));
    const a0 = bn === 1 ? E - 1 - w : span(A + 1, E - 1, w * bn + bn - 1)[0]; bays = Array.from({ length: bn }, (_, i) => [a0 + i * (w + 1), a0 + i * (w + 1) + w - 1]);
    for (const [a, b] of bays) {
      fill(a, L + 1, D - 1, b, L + 3, D - 1, 'air'); fill(a, L + 4, D - 1, b, L + 4, D - 1, plank);
      if (!o.open) { fill(a, L + 1, D - 2, b, L + 2, D - 2, P.gdoor); pane(a, b, L + 3, L + 3, D - 2); fill(a, L + 4, D - 2, b, L + 4, D - 2, P.gdoor); }
    }
    room('Garage', 'garage', N, A + 1, E - 1, Z(8), D - 3, [[s0, Z(8)]], { cars: bays.map(([a, b]) => Math.round((a + b) / 2)) });
    cutDrive(bays[0][0] - 1, bays[bays.length - 1][1] + 1, D, L, G);
  } else {
    room('Family room', 'family', N, A + 1, s0 + 1, Z(1), Z(SD - 1), [...foot, [s0 + 1, Z(9)]]);
    const w = span(A + 1, s0 + 1, 4); pane(w[0], w[1], M, M + 1, 0); paneA(0, 6, 8, M, M + 1);
    const wet = E - w0 >= 11 ? E - 5 : 0;
    if (wet) {
      fa(wet, L + 1, 1, wet, LC - 1, 6, inner); door(wet, N, Z(5), 'oak', 'east'); fx = wet - 1;
      fa(wet + 1, L, 1, E - 1, L, 6, 'smooth_stone');
      room('Lower bath', 'bath', N, wet + 1, E - 1, Z(1), Z(6), [[wet + 1, Z(5)]]);
    }
    room('Laundry', 'laundry', N, w0 + 1, wet ? wet - 1 : E - 1, Z(1), Z(6), [[w0 + 1, Z(5)], ...(wet ? [[wet - 1, Z(5)]] : [])]);
    door(w0, N, Z(9), 'oak', 'east');
    const g = span(w0 + 1, E - 1, 4); pane(g[0], g[1], M, M + 1, 0);
    room('Guest room', 'main', N, w0 + 1, E - 1, Z(8), Z(SD - 1), [[w0 + 1, Z(9)]]);
  }

  // ---- main floor windows and doors
  door(dx, F, zf, P.door, 'north'); pane(dx + 1, dx + 1, F, F + 1, zf);
  fill(dx, M + 3, zf, dx + 1, M + 3, zf, plank);
  const free = dx - 2;
  if (o.mainwin === 'two' && free >= 7 && !o.bay) for (const a of [2, free - 1]) { pane(a, a + 1, M + 2, M + 3, zf); shutters(a, a + 1, M + 2, M + 3, zf, 'south'); }
  else { const w = span(1, free, Math.max(2, Math.min(free - 2, o.pic))); pane(w[0], w[1], M + 2, M + 4, zf); if (o.bay && w[1] - w[0] > 2) kitOut.bay(w[0], w[1], M + 1, zf, G + 1, y => y < G + 3 || o.brickFront ? base() : P.siding); }
  if (!flip) { const w = span(p + 1, E - 1, 4); pane(w[0], w[1], M + 2, M + 3, zf); shutters(w[0], w[1], M + 2, M + 3, zf, 'south'); }
  else {
    door(backDoor, F, 0, wood, 'south'); pane(backDoor + 2, backDoor + 5, M + 2, M + 3, 0);
    const w = span(p + 2, E - 1, 3); pane(w[0], w[1], M + 2, M + 3, 0);
  }
  if (!o.wing) paneX(E, dz - 1, dz + 1, M + 2, M + 3);
  if (o.chimney) {
    fill(-1, G, lc - 1, -1, MC + 6, lc + 1, base); fill(0, M, lc - 1, 0, M + 3, lc + 1, base);
    put(0, F, lc, 'campfire', { facing: 'east', lit: 'true' }); fill(1, M, lc - 1, 1, M, lc + 1, base);
  } else paneX(0, lc - 1, lc + 1, M + 2, M + 3);

  // ---- porch, steps and front walk
  const zp = zf + k, walkEnd = D + MF - 1, px0 = full ? 0 : dx - 1, px1 = full ? (flip ? A - 1 : E) : dx + 1;
  fill(px0, G, zf + 1, px1, G, zp, base); fill(px0, M, zf + 1, px1, M, zp, P.drive);
  if (full) for (let x = px0; x <= px1; x++) {
    const post = x === px0 || x === px1 || x === dx - 2 || (x > dx + 2 && (x - dx) % 6 === 2);
    if (post) for (let y = F; y < MC + Math.floor(mainN(x, zp) / 2); y++) trim(x, y, zp); else if (Math.abs(x - dx) > 1) put(x, F, zp, wood + '_fence');
  }
  for (let x = dx - 1; x <= dx + 1; x++) { put(x, M, zp + 1, P.step + '_stairs', { facing: 'north', half: 'bottom', shape: 'straight' }); for (let z = zp + 1; z <= walkEnd; z++) put(x, G, z, P.drive); }
  put(dx - 1, M + 3, zf + 1, 'wall_torch', { facing: 'south' });
  const sun = o.sun && sunroom(kitOut, { x0: 1, x1: 9, z0: -6, y: F, exit: [4, -6], keep: [[backDoor, -1], [4, -5]] });
  if (sun) for (const x of [3, 4, 5]) stair(x, M, -7, 'south');
  else if (flip) {
    fill(1, M, -4, 8, M, -1, plank);
    for (const x of [3, 4]) stair(x, M, -5, 'south');
    for (let x = 1; x < 9; x++) if (x !== 3 && x !== 4) put(x, F, -4, wood + '_fence');
    for (let z = -3; z < 0; z++) for (const x of [1, 8]) put(x, F, z, wood + '_fence');
  }

  // ---- roofs. Where the two meet, the higher one wins.
  const mainTop = (x, z) => 2 * MC + mainN(x, z), upTop = (x, z) => 2 * UC + upN(x, z), ends = (x, z) => z >= mainEnd ? z === mainEnd && (!flip || x < A) : true;
  const isMain = (x, z) => x >= -1 && x <= E + 1 && (flip ? z >= -1 && (z < S || (x < A && z <= mainEnd)) : z > S && z <= mainEnd);
  const isUp = (x, z) => x >= A - 1 && x <= E + 1 && z >= lu - 1 && z <= hu + 1;
  setTag(1);
  for (let x = -1; x <= E + 1; x++) for (let z = Math.min(-1, lu - 1); z <= Math.max(mainEnd, hu + 1); z++) {
    const m = isMain(x, z), u = isUp(x, z), over = gabled && z <= S && z >= lu && mainTop(x, z) > upTop(x, z);
    if (o.chimney && x === -1 && Math.abs(z - lc) < 2) continue;
    if ((m || over) && (!u || !inSplit(x, z) || over)) lay(x, z, mainN(x, z), MC, x === 0 || (x === E && !inSplit(x, z)) || z === zf || (flip && z === 0));
    if (u && !over && !(m && mainTop(x, z) >= upTop(x, z))) lay(x, z, upN(x, z), UC, x === A || x === E || z === lu || z === hu);
  }
  seal((x, z) => isMain(x, z) ? mainN(x, z) : null, -1, E + 1, -1, mainEnd, MC, P.siding);
  seal((x, z) => isUp(x, z) ? upN(x, z) : null, A - 1, E + 1, lu - 1, hu + 1, UC, /dutch|boxed/.test(o.roof) ? P.siding : null);
  if (o.solar) kitOut.solar(mainN, 2, (flip ? A : E) - 2, mainEnd, MC);
  if (o.roof === 'boxed' && flip) { setTag(1); put((A + E) >> 1, UC + 2, hu - 1, 'birch_trapdoor', { facing: 'south', half: 'bottom', open: 'true' }); setTag(0); }
  for (let x = 3; x < E; x += 6) {
    if (mainN(x, lc) >= 4 && !get(x, MC + 1, lc)) put(x, MC + 1, lc, 'lantern', { hanging: 'false' });
    const z = (lu + hu) >> 1; if (x > A && upN(x, z) >= 4 && !get(x, UC + 1, z)) put(x, UC + 1, z, 'lantern', { hanging: 'false' });
  }
  for (let x = 0; x <= E; x++) for (let z = Math.min(0, lu); z <= Math.max(zf, hu); z++) { const y = inSplit(x, z) ? UC : MC, b = get(x, y, z); if (b && b.n === inner) put(x, y, z, inner); }
  setTag(0);

  // ---- garage wing beside the kitchen
  const wing = o.wing && (moved ? garageWing(kitOut, o, { E, EW, z0: zf - 13, z1: zf - 1, cap: 3, D, dz }) : suiteWing(kitOut, o, { E, EW, z0: dz - 8, z1: zf - 1, cap: 3, D, dz }));
  if (wing) { door(E, F, dz, 'oak', 'east'); put(E + 1, G + 1, dz, wood + '_stairs', { facing: 'west', half: 'bottom', shape: 'straight' }); }

  // ---- lighting, duct shaft and furniture
  for (const r of list) { const y = r.y === N ? LC - 1 : r.y === F ? MC - 1 : UC - 1, z = (r.z0 + r.z1) >> 1; for (let x = Math.min(r.x1, r.x0 + 3); x <= r.x1; x += 7) if (!get(x, y, z) && isFull(get(x, y + 1, z)?.n)) lamp(x, y, z); }
  for (let x = A + 3; x < E; x += 7) lamp(x, UC - 1, Z(5));
  dress(inSplit, MC, UC);
  kitOut.furnace(fx, N, fz, LC);
  setTag(4); fa(s0, U + 1, 1, s0 + 1, UC - 1, 3, DUCT); setTag(0);
  if (o.furnish) {
    const dec = decorator(kitOut, o, rngFrom(o.seed + '/rooms'));
    for (const r of list) {
      if (r.kind === 'bedroom' && r.x1 - r.x0 >= 5 && r.z1 - r.z0 >= 6 && flip) r.keep.push(dec.closet(B, r.x1 - 2, r.x1, Z(8), 1, 'oak_planks', 4));
      dec.room(r);
    }
    if (wing) wing.furnish(dec);
    if (sun) sun.furnish(dec);
    dec.runner(B, A + 2, Math.min(Z(5), Z(6)), E - 2, Math.min(Z(5), Z(6)));
    if (!get(dx, F, mi1)) put(dx, F, mi1, P.rug + '_carpet');
  }

  // ---- ducts: a run between the half-levels, and a shaft to a second run over the main floor
  {
    const { carve, enclose, supply } = kitOut, gap = U - 1, v = (r, kind) => [r.name, r.x0, r.x1, r.z0, r.z1, kind];
    carve(fx, LC, fz); carve(fx, gap, fz);
    const ok = (x, y, z) => { const b = get(x, y + 1, z); return !!b && (isFull(b.n) || b.n === 'iron_trapdoor'); };
    supply([...list.filter(r => r.y === B).map(r => { const q = v(r, 'floor'); if (c) flip ? q[4] = Math.min(q[4], Z(SD - 1)) : q[3] = Math.max(q[3], Z(SD - 1)); return q; }), ...list.filter(r => r.y === N).map(r => v(r, 'ceil'))], gap, Z(7), fx, ok);
    for (let x = Math.min(fx, s0 + 1); x <= Math.max(fx, s0 + 1); x++) carve(x, gap, Z(7));
    for (let a = 2; a < 7; a++) carve(s0 + 1, gap, Z(a));
    enclose(gap, false, A + 1, E - 1, lz + 1, hz - 1);
    for (let y = U; y <= MC + 1; y++) carve(s0 + 1, y, Z(2));
    setTag(2);
    for (const a of [1, 0, -1]) carve(s0 + 1, MC + 1, Z(a));
    supply(list.filter(r => r.y === F).map(r => v(r, 'ceil')), MC + 1, Z(-2), s0 + 1, (x, y, z) => [-1, 0, 1].every(d => mainN(x + d, z) >= 5));
    enclose(MC + 1, true, 0, 0, 0, 0, 3);
    setTag(0);
  }

  // ---- planting
  for (let x = 0; x < dx - 1; x++) plant(x, full ? zp + 1 : zf + 1, x % 3 === 1 ? R.pick(flowers) : leafy, x % 3 === 1 ? undefined : leaf);
  if (!flip) for (let x = dx + 2; x <= E; x++) plant(x, full ? zp + 1 : zf + 1, x % 3 ? leafy : R.pick(flowers), x % 3 ? leaf : undefined);
  for (let z = 1; z < hu - 1; z += 2) plant(E + 1, z, leafy, leaf);
  tree(R.int(-2, Math.max(-1, dx - 7)), D + R.int(6, 7), R.int(5, 6));
  if (!flip && E - p > 6 && R.chance(.6)) tree(R.int(p + 1, E - 2), D + R.int(6, 7), R.int(4, 5));
  const yx0 = flip ? 11 : 3, yx1 = Math.min(E - 1, yx0 + 12);
  backYard(yx0, yx1, -MB + 2, -4, () => tree(R.int(yx0 + 1, yx1 - 2), -5, R.int(5, 6)));
  if (MB > 9 && R.chance(.6)) tree(E - 1, -MB + 3, R.int(5, 6));
  fenceYard(E);
  for (let i = 0; i < 9; i++) plant(R.int(-MX, dx - 3), D + R.int(2, MF - 1), R.pick(flowers));
  put(dx - 3, G + 1, walkEnd, wood + '_fence'); put(dx - 3, G + 2, walkEnd, 'barrel', { facing: 'south' });
  frontGarden(zf + 1, D);
  joinUp();

  // ---- what the plan sheets show
  const box = (x0, x1, z0, z1, more) => ({ x0: Math.min(X(x0), X(x1)), x1: Math.max(X(x0), X(x1)), z0: z0 + MB, z1: z1 + MB, ...more });
  const named = ys => list.filter(r => ys.includes(r.y)).map(r => box(r.x0, r.x1, r.z0, r.z1, { name: r.name }));
  const plans = [
    { name: 'Main and upper floors', view: box(-2, EW + 2, sun ? -8 : -5, D + 2), house: box(0, EW, Math.min(0, lu), Math.max(zf, hu)), zones: [box(-2, E + 2, sun ? -8 : -5, D + 2, { y: M + 1 }), box(A, E, flip ? S + 1 : lu, flip ? hu : S - 1, { y: U + 1 }), ...(flip ? [] : [box(-2, E + 2, -5, S - 1, { y: U + 1 })]), ...(wing ? [box(...wing.zone, { y: wing.y })] : [])],
      garage: moved && !wing.name.startsWith('Car') ? wing.bays.map(([a, b]) => ({ ...box(a, b, 0, 0), z: zf - 1 + MB })) : undefined, rooms: [...named([F, B]), ...(wing ? wing.boxes.map(([name, ...b]) => box(...b, { name })) : []), ...(sun ? [box(sun.x0, sun.x1, sun.z0, sun.z1, { name: sun.name })] : [])] },
    { name: 'Lower floor', view: box(A - 1, E + 2, flip ? S - 1 : -2, flip ? D + 4 : S + 1), house: box(A, E, lz, hz), zones: [box(A, E + (flip ? 2 : 0), lz - 2, flip ? D + 4 : S, { y: L + 1 })], garage: flip ? bays.map(([a, b]) => ({ ...box(a, b, 0, 0), z: D - 2 + MB })) : undefined, rooms: named([N]) }];
  const gx = x => o.garage === 'left' ? sx - 1 - x - MX : x - MX;
  const H = { plans, sx, sy, sz, cells, roofTag, at, o, M, G, U, L, LC, MC, UC, ends: [X(0), X(EW)], front: MB + (flip ? D : zf + 1), cutX: X(s0 + 3), split: (x, z) => inSplit(gx(x), z - MB), box: [Math.min(X(-1), X(EW + 1)), Math.max(X(-1), X(EW + 1)), MB - (sun ? 7 : 1), MB + Math.max(D, hu + 1) + 1], ducts: kitOut.ducts.map(([x, y, z]) => [X(x), y, z + MB]), vents: kitOut.vents.map(([name, x, y, z]) => [name, X(x), y, z + MB]), rooms: rooms.map(([name, x, y, z]) => ({ name, x: X(x), y, z: z + MB })), door: [X(dx), M + 1, zf + MB], splitX: [Math.min(X(A), X(E)), Math.max(X(A), X(E))], foot: [X(dx), G + 1, sz], facts: { w: EW + 1, d: Math.max(zf, hu) + 1 - Math.min(0, lu), name: flip ? 'front-split' : 'back-split' },
    area: areas([['Main floor', (E + 1) * md], ['Upper floor', (E - A + 1) * (SU + 1)], ['Lower floor', (E - A + 1) * (SD + 1)], ...(sun ? [[sun.name, sun.area]] : []), ...(wing ? wing.areas : [])], moved ? wing.area : (E - A + 1) * (SD - 6)) };
  H.reach = reachable(H);
  H.score = 100 - (H.rooms.length - H.reach.length) * 50 + (o.chimney ? 3 : 0) + (full ? 4 : 0) + (c ? 2 : 0);
  return H;
}

// Join a house to its mirror image at one end wall. H.ends holds the two end walls; which = 0 or 1 picks the shared one.
// Everything past that wall is cropped, and its windows are filled in. Doing it twice makes a row of four.
function twin(H, which) {
  const p = H.ends[which], far = H.ends[1 - which], s = Math.sign(far - p), n = s < 0 ? p + 1 : H.sx - p, sx = 2 * n - 1, mid = n - 1, { sy, sz } = H, P = materials(H.o);
  const cells = new Array(sx * sy * sz).fill(null), roofTag = new Uint8Array(cells.length), at = (x, y, z) => (y * sz + z) * sx + x;
  const from = x => p + s * Math.abs(x - mid), a = x => mid + (x - p), b = x => mid - (x - p), homes = H.homes || 1;
  const flip = c => { if (!c?.p) return c; const q = { ...c.p }; if (q.facing) q.facing = FLIP[q.facing]; if (q.hinge) q.hinge = FLIP[q.hinge]; if (q.east !== undefined) [q.east, q.west] = [q.west, q.east]; return { n: c.n, p: q }; };
  const doors = H.doors || [H.door], other = { birch: 'spruce', dark_oak: 'mangrove', spruce: 'warped', mangrove: 'dark_oak', warped: 'bamboo', bamboo: 'warped', cherry: 'warped' }[P.door];
  const front = (x, y, z) => doors.some(d => d[0] === x && d[2] === z && (d[1] === y || d[1] + 1 === y));
  for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++) {
    const o = from(x), i = at(x, y, z), k = H.at(o, y, z), mirrored = (x - mid) * s < 0; let c = H.cells[k];
    if (x === mid && c?.n === 'glass_pane') c = cells[at(x, y - 1, z)];
    if (mirrored) { c = flip(c); if (c && homes === 1 && front(o, y, z)) c = { ...c, n: other + '_door' }; }      // neighbors rarely agree on a door color
    cells[i] = c; roofTag[i] = H.roofTag[k];
  }
  const name = (t, add) => { const m = /^Home (\d+) (.*)$/.exec(t); return m ? `Home ${+m[1] + add} ${m[2]}` : `Home ${1 + add} ${t[0].toLowerCase() + t.slice(1)}`; };
  const both = f => [...f(a, 0), ...f(b, homes)], keepBox = q => { const x0 = s < 0 ? q.x0 : Math.max(q.x0, p), x1 = s < 0 ? Math.min(q.x1, p) : q.x1; return x0 <= x1 ? [{ ...q, x0, x1 }] : []; };
  const move = f => q => ({ ...q, x0: Math.min(f(q.x0), f(q.x1)), x1: Math.max(f(q.x0), f(q.x1)) }), boxes = l => { const k = l.flatMap(keepBox); return [...k.map(move(a)), ...k.map(q => ({ ...move(b)(q), copy: true }))]; };
  const hull = q => { const [u, v] = boxes([q]); return { ...u, x0: Math.min(u.x0, v.x0), x1: Math.max(u.x1, v.x1) }; };
  const up = H.split || ((x) => x >= H.splitX[0] && x <= H.splitX[1]), [box] = [hull({ x0: H.box[0], x1: H.box[1] })], m = 2;
  const J = { ...H, sx, cells, roofTag, at, homes: homes * 2, ends: [a(far), b(far)],
    plans: H.plans.map(q => ({ ...q, view: hull(q.view), house: hull(q.house), zones: boxes(q.zones), rooms: boxes(q.rooms), garage: q.garage && boxes(q.garage) })),
    box: [box.x0, box.x1, H.box[2], H.box[3]], split: (x, z) => up(from(x), z), cutX: H.cutX === undefined ? undefined : a(H.cutX),
    ducts: both(f => H.ducts.map(([x, y, z]) => [f(x), y, z])), vents: both((f, add) => H.vents.map(([t, x, ...r]) => [name(t, add), f(x), ...r])), rooms: both((f, add) => H.rooms.map(r => ({ ...r, name: name(r.name, add), x: f(r.x) }))),
    doors: both(f => doors.map(([x, ...r]) => [f(x), ...r])), foot: [a(H.foot[0]), H.foot[1], H.foot[2]],
    facts: { ...H.facts, w: H.facts.w * 2 - 1 }, area: { floors: H.area.floors.map(([t, v]) => [t, v * m]), garage: H.area.garage * m, total: H.area.total * m, living: H.area.living * m } };
  J.door = J.doors[0];
  J.reach = [...new Set(J.doors.flatMap(d => reachable({ ...J, door: d })))];
  return J;
}

// ---- duplexes and rows made of whole houses, each with its own end wall. Unlike twin(), the homes may differ in type, color and setback.
const UNITS = { surprise: 'Surprise me', one: 'Single home', multi: 'Any duplex or row', beds: 'Duplex, joined at the bedroom end', living: 'Duplex, joined at the living room end', same: 'Duplex, both facing the same way', colors: 'Duplex, each home its own colors', stagger: 'Duplex, one home set back', mixed: 'Duplex, two different house types', mixedback: 'Duplex, different types, one set back', three: 'Row of three', threecolors: 'Row of three, each its own colors', four: 'Row of four, each its own colors', steps: 'Row of four, stepping back', street: 'Row of four different house types' };
const SOLO = { sidepair: 'side', entrypair: 'entry', backpair: 'back', frontpair: 'front', siderow: 'side', entryrow: 'entry', tripair: 'trigable', trirow: 'tri' };      // attached types as single homes
const SLIM = ['side', 'entry', 'back', 'front', 'sidesun', 'entrysun', 'frontsun', 'five', 'tri', 'trigable'];                                     // narrow enough for a row
// Homes from left to right. 0: living room on the left, 1: mirrored. back: how far each stands behind the first.
const LAYOUT = {
  beds: { flip: [[0, 1]] }, living: { flip: [[1, 0]] }, same: { flip: [[0, 0], [1, 1]] }, colors: { flip: [[0, 1], [1, 0], [0, 0]], paint: true }, stagger: { flip: [[0, 0], [1, 1], [0, 1], [1, 0]], back: [[0, 4], [4, 0], [0, 3]], paint: true },
  mixed: { flip: [[0, 1], [1, 0], [0, 0]], types: true }, mixedback: { flip: [[0, 1], [1, 0], [1, 1]], types: true, back: [[0, 4], [4, 0]], paint: true },
  three: { flip: [[0, 1, 0], [1, 0, 1], [0, 0, 0]] }, threecolors: { flip: [[0, 1, 0], [1, 0, 1], [0, 0, 0]], paint: true }, four: { flip: [[0, 1, 0, 1], [1, 0, 1, 0], [0, 0, 0, 0]], paint: true },
  steps: { flip: [[0, 0, 0, 0], [0, 1, 0, 1]], back: [[0, 3, 6, 9], [9, 6, 3, 0]], paint: true }, street: { flip: [[0, 1, 0, 1], [1, 0, 1, 0]], types: true, paint: true },
};
function joinHomes(list, same) {
  const row = Math.max(...list.map(u => u.H.front + u.back)), front = Math.max(...list.map(u => u.H.sz - u.H.front + u.back)), sz = row + front, sy = list[0].H.sy, G = 3;
  let sx = 0;
  for (const [i, u] of list.entries()) {              // the slice of each lot that is kept, and where it goes
    const { H, m } = u, ex = H.ends.map(x => m ? H.sx - 1 - x : x);
    u.a = i ? Math.min(...ex) : 0; u.b = i < list.length - 1 ? Math.max(...ex) : H.sx - 1; u.off = sx; sx += u.b - u.a + 1;
    u.oz = row - u.back - H.front; u.x = x => (m ? H.sx - 1 - x : x) - u.a + u.off; u.un = x => { const q = x - u.off + u.a; return m ? H.sx - 1 - q : q; };
  }
  const at = (x, y, z) => (y * sz + z) * sx + x, cells = new Array(sx * sy * sz).fill(null), roofTag = new Uint8Array(cells.length);
  const flip = c => { if (!c?.p) return c; const q = { ...c.p }; if (q.facing) q.facing = FLIP[q.facing]; if (q.hinge) q.hinge = FLIP[q.hinge]; if (q.east !== undefined) [q.east, q.west] = [q.west, q.east]; return { n: c.n, p: q }; };
  for (const [i, u] of list.entries()) {
    const { H, m, oz } = u, x0 = u.off, x1 = u.off + u.b - u.a;
    for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = x0; x <= x1; x++) {
      const q = Math.min(H.sz - 1, Math.max(0, z - oz)), pad = q !== z - oz; if (pad && y > G) continue;      // drives and walks run on to the shared street
      const k = H.at(u.un(x), y, q), party = (x === x0 && i) || (x === x1 && i < list.length - 1); let c = H.cells[k];
      if (party && c?.n === 'glass_pane') c = cells[at(x, y - 1, z)]; else if (m) c = flip(c);
      cells[at(x, y, z)] = c; roofTag[at(x, y, z)] = H.roofTag[k];
    }
    // the crop can cut a tree in half: drop leaves outside the house that no longer hang on a trunk
    const inYard = z => z < H.box[2] + oz || z > H.box[3] + oz, leafAt = (x, y, z) => x >= x0 && x <= x1 && z >= 0 && z < sz && /_leaves$/.test(cells[at(x, y, z)]?.n || ''), kept = new Set(), todo = [];
    for (let y = G + 1; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = x0; x <= x1; x++) if (/_log$/.test(cells[at(x, y, z)]?.n || '') && inYard(z)) todo.push([x, y, z]);
    while (todo.length) { const [x, y, z] = todo.pop(); for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + a, Y = y + b, Z = z + c; if (Y > G && Y < sy && leafAt(X, Y, Z) && !kept.has(at(X, Y, Z))) { kept.add(at(X, Y, Z)); todo.push([X, Y, Z]); } } }
    for (let y = G + 2; y < sy; y++) for (let z = 0; z < sz; z++) if (inYard(z)) for (let x = x0; x <= x1; x++) if (leafAt(x, y, z) && !kept.has(at(x, y, z))) cells[at(x, y, z)] = null;
  }
  for (const u of list.slice(1)) for (let z = 0; z < Math.min(...list.map(v => v.oz + v.H.box[2])); z++) {           // fence between the back yards
    const i = at(u.off, G + 1, z); if (!cells[i] && cells[at(u.off, G, z)]?.n === 'grass_block') cells[i] = { n: materials(u.H.o).wood + '_fence', p: { north: 'true', south: 'true', east: 'false', west: 'false' } };
  }
  const clip = (u, q) => { const p = [u.x(q.x0), u.x(q.x1)], x0 = Math.max(Math.min(...p), u.off), x1 = Math.min(Math.max(...p), u.off + u.b - u.a); return x0 <= x1 ? [{ ...q, x0, x1, z0: q.z0 + u.oz, z1: q.z1 + u.oz, ...(q.z === undefined ? {} : { z: q.z + u.oz }) }] : []; };
  const hull = l => ({ x0: Math.min(...l.map(q => q.x0)), x1: Math.max(...l.map(q => q.x1)), z0: Math.min(...l.map(q => q.z0)), z1: Math.max(...l.map(q => q.z1)) });
  const label = (i, t) => 'Home ' + (i + 1) + ' ' + t[0].toLowerCase() + t.slice(1), each = f => list.flatMap((u, i) => f(u.H, u, i));
  const sheet = (name, l, copies, tag) => ({ name, view: hull(l.flatMap(([u, p]) => clip(u, p.view))), house: hull(l.flatMap(([u, p]) => clip(u, p.house))), zones: l.flatMap(([u, p]) => p.zones.flatMap(q => clip(u, q))), rooms: l.flatMap(([u, p], i) => p.rooms.flatMap(q => clip(u, q)).map(q => copies && i ? { ...q, copy: true } : tag ? { ...q, home: tag } : q)), garage: l.some(([, p]) => p.garage) ? l.flatMap(([u, p]) => (p.garage || []).flatMap(q => clip(u, q))) : undefined });
  const first = list[0], A = first.H, home = x => list.find(u => x <= u.off + u.b - u.a) || list[list.length - 1], up = (H, x, z) => H.split ? H.split(x, z) : x >= H.splitX[0] && x <= H.splitX[1];
  const box = list.map(u => { const q = clip(u, { x0: u.H.box[0], x1: u.H.box[1], z0: u.H.box[2], z1: u.H.box[3] })[0]; return [q.x0, q.x1, q.z0, q.z1]; }), sum = f => list.reduce((t, u) => t + f(u.H.area), 0);
  const J = { ...A, sx, sy, sz, cells, roofTag, at, homes: same ? list.length : undefined, mixed: !same, homeAt: x => home(x).H, split: (x, z) => { const u = home(x); return up(u.H, u.un(x), z - u.oz); }, splitX: undefined,
    T: list.map(u => u.H.T).find(Boolean), front: row,
    plans: same ? A.plans.map((p, k) => sheet(p.name, list.map(u => [u, u.H.plans[k]]), true)) : each((H, u, i) => H.plans.map(p => sheet('Home ' + (i + 1) + ', ' + p.name[0].toLowerCase() + p.name.slice(1), [[u, p]], false, i + 1))),
    box: [Math.min(...box.map(b => b[0])), Math.max(...box.map(b => b[1])), Math.min(...box.map(b => b[2])), Math.max(...box.map(b => b[3]))],
    cutX: A.cutX === undefined ? undefined : first.x(A.cutX), cutZ: A.cutZ === undefined ? undefined : A.cutZ + first.oz, foot: [first.x(A.foot[0]), A.foot[1], sz],
    ducts: each((H, u) => H.ducts.map(([x, y, z]) => [u.x(x), y, z + u.oz])), vents: each((H, u, i) => H.vents.map(([t, x, y, z]) => [label(i, t), u.x(x), y, z + u.oz])),
    rooms: each((H, u, i) => H.rooms.map(r => ({ name: label(i, r.name), x: u.x(r.x), y: r.y, z: r.z + u.oz }))), doors: list.map(u => [u.x(u.H.door[0]), u.H.door[1], u.H.door[2] + u.oz]),
    area: { floors: same ? A.area.floors.map(([t], k) => [t, list.reduce((n, u) => n + u.H.area.floors[k][1], 0)]) : each((H, u, i) => H.area.floors.map(([t, v]) => [label(i, t), v])), garage: sum(a => a.garage), total: sum(a => a.total), living: sum(a => a.living) } };
  J.facts = { w: J.box[1] - J.box[0] - 1, d: Math.max(...list.map(u => u.H.facts.d + u.back)) - Math.min(...list.map(u => u.back)), name: ['', '', 'duplex', 'row of three', 'row of four'][list.length] + ', ' + [...new Set(list.map(u => u.H.facts.name))].join(', ').replace(/, ([^,]*)$/, ' and $1') };
  J.door = J.doors[0];
  J.reach = [...new Set(J.doors.flatMap(d => reachable({ ...J, door: d })))];
  return J;
}

// Floor area in square blocks, measured to the outside of the walls. The garage is kept apart, the way listings do it.
const areas = (floors, garage) => { const total = floors.reduce((t, f) => t + f[1], 0); return { floors, garage, total, living: total - garage }; };
// Minecraft's own scale is one meter to a block. Houses are built oversized to be comfortable to walk in, so at that
// scale they come out huge; two feet to a block gives what the same house would be in real life.
const SCALES = { meter: { label: '1 block = 1 meter (Minecraft)', short: '1 block = 1 meter', side: 1 }, real: { label: '1 block = 2 feet (real-life size)', short: '1 block = 2 feet', side: .6096 } };
let scale = 'meter';
const setScale = v => { if (SCALES[v]) scale = v; };
const scaleNote = () => SCALES[scale].short;
const sqm = n => Math.round(n * SCALES[scale].side ** 2);
const sqft = n => Math.round(n * SCALES[scale].side ** 2 * 10.76391);
const bothUnits = n => `${sqft(n).toLocaleString('en-US')} sq ft (${sqm(n).toLocaleString('en-US')} m²)`;

// Walk the house from the front porch; returns the rooms a player can get to.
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

// Higher is better: every room reachable, balanced wings, few blank walls, windows over garage doors.
function score(H, { pw, dx, fw, bays }) {
  const { W1, W2, D, k, c, chimney, porch, bays: nb, beds, roof } = H.o;
  let s = 100 - (H.rooms.length - H.reach.length) * 50;
  s -= Math.abs(W1 / W2 - 1.15) * 12;
  s -= Math.max(0, pw[0] - 2) * 2 + Math.max(0, dx - 2 - pw[1]) * 2;
  if (nb === 2 && fw.length === 2) s -= fw.reduce((t, w, i) => t + Math.abs((w[0] + w[1]) - (bays[i][0] + bays[i][1])) / 2, 0) * 2;
  s += (k >= 2 ? 4 : 0) + (c ? 3 : 0) + (chimney ? 3 : 0) + (porch === 'full' ? 2 : 0);
  if (roof === 'front' && W2 > D) s -= 6;
  return s;
}

// Fill in every material the player left open, keeping combinations that go together.
function mixMaterials(f, R) {
  const set = (k, list) => { if (f[k] === 'any') f[k] = R.pick(list); };
  const all = k => Object.keys(DETAILS[k].opts).slice(0, f.rules === 'classic' ? CLASSIC[k] : undefined);
  set('siding', all('siding'));
  const warm = /red|brown|natural|yellow|golden|terracotta|espresso/.test(f.siding), pale = /white|cream|tan|pale|blush/.test(f.siding);
  set('base', all('base').filter(b => !(warm && /^(red|brown)_(brick|sandstone)/.test(b)) && !(f.siding === 'white' && b === 'white_brick')));
  set('roofc', all('roofc').filter(c => !(/^(red|clay)$/.test(c) && !pale) && !(c === 'green' && f.siding === 'teal') && !(c === 'tan' && pale) && !(/brown/.test(c) && /brown|natural/.test(f.siding))));
  if (f.rules !== 'classic') set('shut', pale ? ['black', 'brown', 'green', 'red', 'none', 'pink'] : ['white', 'black', 'none', 'brown', 'yellow']);
  set('trim', pale ? ['brown', 'black', 'gray', 'white', 'tan'].filter(t => t !== f.siding) : ['white', 'white', 'tan', 'black']);
  set('shut', pale ? ['black', 'brown', 'green', 'red', 'none'] : ['white', 'black', 'none', 'brown']);
  for (const k of ['door', 'gdoor', 'drive', 'floor']) set(k, all(k));
  set('cab', all('cab').filter(c => !(c === 'wood' && f.floor === 'medium') && !(c === 'dark' && f.floor === 'dark')));
}

// One home, or the homes of a duplex or row joined up.
function makeHouse(opts) {
  const U = rngFrom(opts.seed + '/homes'), all = Object.keys(LAYOUT); let units = opts.units || 'any';
  const roll = U.next(), any = U.pick(all);
  if (units === 'surprise') units = SOLO[opts.type] ? 'any' : roll < .6 ? 'one' : any;
  if (units === 'multi') units = any;
  if (units === 'any') return makeHome(opts);
  const wide = opts.rules === 'full' ? Object.keys(TYPES).filter(k => !SOLO[k]) : Object.keys(TYPES).slice(0, FIRST_TYPES), plan = LAYOUT[units];
  const flip = plan && U.pick(plan.flip), many = flip?.length > 2, pool = many ? SLIM.filter(k => wide.includes(k)) : wide;
  const type = opts.type && opts.type !== 'any' ? SOLO[opts.type] || opts.type : U.pick(units === 'one' ? wide : pool);
  if (!plan) return makeHome({ ...opts, type });
  const size = opts.size === 'any' ? U.pick(many ? ['small', 'small', 'medium'] : ['small', 'medium', 'medium', 'large']) : opts.size, back = plan.back ? U.pick(plan.back) : flip.map(() => 0);
  const types = [type]; while (types.length < flip.length) { const left = pool.filter(k => !types.includes(k)); types.push(plan.types ? U.pick(left) : type); }
  // neighbors share brick, roof and trim; front doors always differ, and siding does in the colorful layouts
  const mix = (k, list) => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = U.int(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const doors = mix('door', ['white', 'black', 'red', 'green', 'yellow', 'pink', 'brown']), coats = mix('siding', ['white', 'cream', 'light_gray', 'slate', 'light_blue', 'green', 'red', 'golden', 'blush', 'teal', 'yellow', 'tan']), shuts = mix('shut', ['white', 'black', 'none', 'brown']);
  const open = k => !opts[k] || opts[k] === 'any', made = types.map((t, i) => {
    const l = i > 0, r = i < types.length - 1, east = flip[i] ? l : r, west = flip[i] ? r : l;
    const paint = { ...(open('door') ? { door: doors[i] } : {}), ...(plan.paint && open('siding') ? { siding: coats[i] } : {}), ...(plan.paint && open('shut') ? { shut: shuts[i] } : {}) };
    return makeHome({ ...opts, type: t, size, garage: 'right', join: east && west ? 'both' : east ? 'east' : 'west', paint });
  });
  const join = f => joinHomes(made.map((h, i) => ({ H: f(h), m: flip[i], back: back[i] })), !plan.types), done = join(h => h);
  done.plain = opts.furnish ? join(h => h.plain) : done;
  return done;
}

// Draw up several plans for a seed and keep the best one. join: which ends stand against a neighbor; paint: colors that replace the ones drawn.
function makeHome(opts) {
  const R = rngFrom(opts.seed);
  let best = null;
  const auto = (v, list) => v === 'any' ? R.pick(list) : v;
  const everything = opts.rules === 'full', more = everything || opts.rules === 'expanded', N = rngFrom(opts.seed + '/more'), extra = (k, list) => opts[k] && opts[k] !== 'any' ? opts[k] : more ? N.pick(list) : list[0];
  const palettes = everything ? Object.keys(PALETTES).filter(k => k !== 'photo') : more ? EXPANDED_PALETTES : RANDOM_PALETTES;
  const fixed = { rules: everything ? 'full' : more ? 'expanded' : 'classic', roof: auto(opts.roof, more ? ['side', 'side', 'front', 'hip', 'hip', 'cross', 'cross', 'dutch', 'saltbox', 'gambrel', 'mansard', 'shed', 'flat', 'butterfly', ...(everything ? ['boxed', 'boxed'] : [])] : ['side', 'side', 'front', 'hip']), garage: auto(opts.garage, ['left', 'right']), furnish: opts.furnish, open: opts.open, size: auto(opts.size, Object.keys(SIZES)), mainwin: auto(opts.mainwin || 'any', ['picture', 'picture', 'two']) };
  for (const k of ['siding', 'base', 'roofc', 'trim', 'shut', 'door', 'gdoor', 'drive', 'floor', 'cab']) fixed[k] = opts[k] || 'any';
  const mixed = opts.palette === 'mix' || (opts.palette === 'any' && R.chance(.75));
  fixed.palette = mixed || opts.palette === 'any' ? R.pick(palettes) : opts.palette;
  if (mixed) mixMaterials(fixed, R);
  fixed.leaf = R.pick(more ? ['oak', 'oak', 'birch', 'spruce', 'cherry', 'dark_oak'] : ['oak', 'oak', 'birch', 'spruce']);
  fixed.rug = R.pick(['red', 'gray', 'light_blue', 'orange', 'brown', 'lime', 'white', 'cyan', 'yellow']);
  fixed.yard = auto(opts.yard || 'any', more ? Object.keys(DETAILS.yard.opts) : ['pool', 'garden', 'firepit', 'lawn']);
  fixed.clad = extra('clad', ['plain', 'batten', 'gable', 'panel']); fixed.land = extra('land', Object.keys(DETAILS.land.opts)); fixed.gwing = extra('gwing', ['garage', 'garage', 'garage', 'carport']);
  const type = opts.type === 'any' ? more ? N.pick(Object.keys(TYPES).slice(0, everything ? undefined : FIRST_TYPES)) : (rngFrom(opts.seed + '/type').chance(.5) ? 'entry' : 'side') : opts.type || 'side';
  fixed.type = type;
  const form = FORMS[type] || { base: type }, base = form.base, deep = base === 'back' || base === 'front', entry = base === 'entry' || base === 'raised';
  fixed.wing = form.suite ? 'suite' : form.bonus ? 'garage' : /^(back|quad|raised)$/.test(base) ? fixed.gwing : '';
  if (form.row && opts.size === 'any' && /large|huge/.test(fixed.size)) fixed.size = 'medium';       // four homes add up
  Object.assign(fixed, { gap: form.gap, sun: form.sun, bonus: form.bonus, five: form.five, party: opts.join || form.pair, tri: form.tri });
  // Parts only the Everything set picks by itself. They have their own dice, so adding to them leaves the rest of a seed alone.
  const V = rngFrom(opts.seed + '/parts'), part = (k, q) => { const c = V.chance(q); return opts[k] === 'yes' || (opts[k] !== 'no' && everything && c); };
  Object.assign(fixed, { bay: part('bay', .4), arch: part('arch', .25), solar: part('solar', .2) });
  const half = V.chance(.35), wains = opts.front === 'wainscot' || (everything && (!opts.front || opts.front === 'any') && half);
  if (form.tri) {
    fixed.garage = FLIP[fixed.garage];          // the menu means the garage, and these have it at the other end
    if (opts.roof === 'any') fixed.roof = V.pick(['hip', 'hip', 'boxed', 'boxed', 'side', 'dutch', 'cross', 'gambrel', 'saltbox']);
  }
  if (opts.join) { fixed.garage = 'right'; Object.assign(fixed, opts.paint); }
  const build = deep ? buildDepthSplit : entry ? buildSplitEntry : buildSideSplit;
  const S = SIZES[fixed.size];
  for (let i = 0; i < 12; i++) {
    const W1 = R.int(...S.main);
    const W2 = R.int(...S.split);
    const o = { ...fixed, seed: opts.seed + '#' + i, W1, W2, bays: +auto(opts.bays, W2 >= 17 ? [1, 2, 2, 3] : [1, 2, 2]), windows: +auto(opts.windows || 'any', [2, 3, 4]), beds: R.int(2, 4), ww: R.int(2, 3), boxes: R.chance(.35), fence: R.chance(.4), back: R.int(9, 13), fore: R.int(11, 14), D: R.int(...S.depth), k: R.int(2, 3), c: R.int(0, 1), porch: R.chance(.6) ? 'full' : 'stoop', chimney: R.chance(.7), brickFront: R.chance(.35), pic: Math.min(W1 - 7, R.int(5, 9)) };
    if (fixed.trim !== 'any' && fixed.trim === fixed.siding) o.trim = 'brown';
    const want = (k, key, map) => { if (opts[k] && opts[k] !== 'any') o[key] = map(opts[k]); };
    want('porch', 'porch', v => v); want('chimney', 'chimney', v => v === 'yes'); want('over', 'c', v => +(v === 'yes')); want('front', 'brickFront', v => v === 'masonry'); if (wains) Object.assign(o, { wains, brickFront: false });
    if (form.tri === 'court') o.fore += 5;
    const jitter = R.next() * 18;
    if (deep) {
      const Z = DEPTH_SIZES[o.size], Q = rngFrom(o.seed + '/depth'), flip = base === 'front', a = Q.int(...Z.a), p = flip ? a + 9 : Q.int(...Z.p), kw = Q.int(...Z.kw);
      Object.assign(o, { flip, A: flip ? a : 0, s0: p - 6, p, E: p + kw + 1, md: Q.int(...Z.md), SD: Q.int(...(flip ? Z.front : Z.back)), back: Q.int(9, 13), bays: +(opts.bays === 'any' ? Q.pick([1, 2, 2]) : opts.bays) });
    }
    if (entry) {
      const Z = ENTRY_SIZES[o.size], Q = rngFrom(o.seed + '/entry');
      Object.assign(o, { WL: Q.int(...Z.left), WR: Q.int(...Z.right), D: Q.int(...Z.depth), back: Q.int(12, 15), fore: Q.int(12, 14), roof: opts.roof === 'any' ? more ? fixed.roof : Q.pick(['side', 'side', 'side', 'front', 'hip']) : opts.roof, c: opts.over === 'no' ? 0 : opts.over === 'yes' || Q.chance(.8) ? 1 : 0, bays: +(opts.bays === 'any' ? Q.pick([1, 1, 2]) : opts.bays) });
    }
    if (form.five) Object.assign(o, { W1: Math.max(o.W1, 14), W2: Math.max(o.W2, 16), D: Math.max(o.D, 18), porch: 'stoop' });     // space for the extra flight; a full porch would leave its roof three floors up
    if (form.suite && deep) o.md = Math.max(o.md, 13);
    if (form.pair === 'west' || form.row || (/west|both/.test(opts.join) && !form.tri)) o.chimney = false;      // the wall it stands on is shared
    const h = build({ ...o, furnish: false });
    h.rank = h.score + jitter;
    if (!best || h.rank > best.rank) best = h;
  }
  const finish = h => {
    if (form.name) h.facts.name = fixed.wing === 'carport' ? form.name.replace('garage', 'carport') : form.name;
    if (form.pair) h = twin(h, form.pair === 'east' ? 1 : 0);
    return form.row ? twin(h, 1) : h;
  };
  const done = finish(opts.furnish ? build({ ...best.o, furnish: true }) : best);
  done.plain = opts.furnish ? finish(best) : done;            // the same house without furniture, which the plan sheets read walls from
  return done;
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
    Metadata: ['compound', { Name: ['string', title], Author: ['string', 'Split-level generator'], Description: ['string', ''], RegionCount: ['int', 1], TotalBlocks: ['int', ids.filter(Boolean).length], TotalVolume: ['int', ids.length], TimeCreated: ['long', now], TimeModified: ['long', now], EnclosingSize: vec(H.sx, H.sy, H.sz) }],
    Regions: ['compound', { house: ['compound', {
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
if (typeof module !== 'undefined') module.exports = { UNITS, LAYOUT, SOLO, RULES, isFull, setScale, sqm, sqft, bothUnits, TYPES, reachable, rngFrom, DETAILS, PALETTES, SIZES, ROOFS, makeHouse, stateName, toSchem, toLitematic, zip };
