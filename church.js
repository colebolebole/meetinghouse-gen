// Meetinghouse generator. Pure logic, no drawing: makeChurch(options) -> block grid.
// Every plan is laid out in its own coordinates: u runs from the rostrum end (0) to the far end, v runs across.
// place() turns those into world x and z, so the same code serves plans that face the street with their steeple
// (Creston, Granger, Vineyard, Heritage) and plans that lie along it (Calvert, The Huber). One block is two feet.

// ---- the plans. The first nine are after the Church's published US standard plans; sources for all of them are in the README's credits
// R: depth of the outer rooms, H: hall width, C: width of the chapel and cultural center, ro: rostrum, ch: chapel, gy: cultural
// center, st: platform or service rooms behind it, mid: a second row of rooms behind the platform, back: rear band,
// fore: a band of rooms in front of the rostrum, est: modeled on one real building, with its area from public records
// proj: how far the chapel stands forward of the side wings, wing: how far the rear band sticks out, real: the published area
const PLANS = {
  calvert60: { label: 'Calvert 60 Meetinghouse', family: 'calvert', R: 5, H: 3, ro: 3, ch: 7, real: 3198 },
  calvert100: { label: 'Calvert 100 Meetinghouse', family: 'calvert', R: 5, H: 3, ro: 3, ch: 13, real: 3786 },
  creston150: { label: 'Creston 150 Meetinghouse', family: 'creston', R: 7, H: 3, C: 17, ro: 5, ch: 11, gy: 12, st: 7, proj: 1, font: true, real: 7276 },
  creston200: { label: 'Creston 200 Meetinghouse', family: 'creston', R: 7, H: 3, C: 17, ro: 5, ch: 14, gy: 16, st: 7, proj: 4, font: true, real: 8817 },
  granger250: { label: 'Granger 250 Meetinghouse', family: 'granger', R: 7, H: 3, C: 21, ro: 10, ch: 18, gy: 26, st: 12, back: 11, proj: 9, real: 16370 },
  granger250sc: { label: 'Granger 250 Stake Center', family: 'granger', R: 7, H: 3, C: 21, ro: 10, ch: 18, gy: 26, st: 14, back: 13, proj: 9, stake: true, font: true, real: 17282 },
  granger300: { label: 'Granger 300 Meetinghouse', family: 'granger', R: 7, H: 3, C: 23, ro: 10, ch: 20, gy: 28, st: 14, back: 12, proj: 9, font: true, real: 18336 },
  vineyard300: { label: 'Vineyard 300 Stake Center', family: 'vineyard', R: 7, H: 3, C: 25, ro: 10, ch: 20, gy: 24, st: 13, mid: 12, back: 11, proj: 9, stake: true, font: true, through: true, real: 20580 },
  heritage24: { label: 'Heritage 24 Stake Center', family: 'heritage', R: 7, H: 4, C: 27, ro: 11, ch: 21, gy: 32, st: 14, back: 14, proj: 10, wing: 4, stake: true, font: true, through: true, real: 23630 },
  // After the meetinghouse at 307 Huber Village Blvd, Westerville, Ohio. The outside follows photos and aerial imagery; no
  // floor plan of it is public, so the rooms are a guess that fits its entries, windows and size.
  huber: { label: 'The Huber', family: 'huber', R: 7, H: 3, C: 15, ro: 6, ch: 17, gy: 20, st: 11, back: 10, proj: 0, fore: 7, est: true, corner: true, real: 13193 },
  // Older standard plans, after Richard W. Jackson's drawings and photos of finished buildings. Sizes are estimated from the drawings.
  // year: when the plan came out ("Surprise me" leaves these out, so older seeds keep their buildings), low: nearly flat wings around
  // a taller gabled middle, front: a front without windows, spire and tail: the usual steeple and rear roof
  dalton: { label: 'Dalton (1963)', family: 'dalton', R: 8, H: 3, C: 17, ro: 7, ch: 15, gy: 26, st: 9, back: 11, proj: 8, year: 1963, low: true, front: 'ribs', spire: 'pier', tail: 'hip' },
  brower: { label: 'Brower (1977)', family: 'brower', R: 7, H: 3, C: 19, ro: 8, ch: 16, gy: 28, st: 11, back: 10, proj: 6, year: 1977, front: 'panel', spire: 'poles', tail: 'gable' },
  cody: { label: 'Cody (1979)', family: 'cody', R: 8, H: 3, C: 21, ro: 8, ch: 16, gy: 32, st: 11, back: 10, proj: 0, fore: 8, year: 1979, spire: 'poles', tail: 'dutch' },
  // CC: width of the chapel, narrower than the cultural center, which lies crosswise; lob: lobby between them; fw, rw: how far the
  // front and rear wings reach past the middle; row: depth of the rooms along the front wings
  carter: { label: 'Carter (1965)', family: 'carter', R: 8, H: 3, C: 33, CC: 19, ro: 9, ch: 18, lob: 6, gy: 22, st: 8, back: 9, row: 7, fw: 13, rw: 7, year: 1965, front: 'ribs', spire: 'pier', tail: 'hip' },
  stephens: { label: 'Stephens Stake Center (1965)', family: 'carter', R: 9, H: 3, C: 37, CC: 21, ro: 11, ch: 21, lob: 6, gy: 26, st: 10, back: 9, row: 7, fw: 15, rw: 12, stake: true, font: true, year: 1965, front: 'stone', spire: 'pier', tail: 'hip' },
  // an A-frame chapel with one long classroom wing
  baker: { label: 'Baker A-frame (1965)', family: 'baker', C: 29, CC: 19, ro: 8, ch: 20, gy: 21, st: 8, year: 1965, front: 'slabs', spire: 'roof', tail: 'hip' },
  inland: { label: 'Inland (1962)', family: 'carter', R: 8, H: 3, C: 33, CC: 19, ro: 9, ch: 19, lob: 5, gy: 21, st: 8, back: 10, row: 7, fw: 11, rw: 0, year: 1962, front: 'ribs', spire: 'pier', tail: 'hip' },
  // shaped like a turtle from above. Its walls slant, so here they step: half widths of the chapel and the cultural center change along u
  fairmont: { label: 'Fairmont Stake Center (1962)', family: 'fairmont', ro: 10, ch: 20, lob: 5, gy: 24, st: 8, row: 7, year: 1962, front: 'ribs', spire: 'pier', tail: 'hip' },
  // After the stake center at 106 East Howe Road, Tallmadge, Ohio. The rooms follow the building's own floor plan of February 1995, and
  // the outside, drive and parking follow a photo and aerial imagery. fore: hipped at both ends, soft: a shallower roof, hip: how far in
  // the small end gables stand, loop: parking in front and behind with a drive round one end
  akron: { label: 'Akron Stake Center', family: 'akron', fore: true, soft: .65, hip: 18, loop: true, extra: true, est: true, spire: 'roof', steepleAt: 41, tail: 'dutch', real: 28616 },
  // the "Colonel's Twins" of the 1920s: a chapel and a recreation hall side by side, with an entry, offices and classrooms between them
  twins: { label: "Colonel's Twins (1924)", family: 'twins', CC: 19, K: 6, ro: 8, ch: 24, st: 8, off: 10, year: 1924, photos: true, spire: 'none', tail: 'gable' },
};

// ---- looks. Each preset is a set of the detail choices below, read off the published renderings where there is one.
const LOOKS = {
  granger: { label: 'Red brick, white trim', base: 'red_brick', clad: 'masonry', siding: 'white', roofc: 'black', trim: 'white', door: 'white', land: 'shrubs' },
  heritage: { label: 'Brown brick, tan trim', base: 'brown_brick', clad: 'masonry', siding: 'cream', roofc: 'dark_brown', trim: 'tan', door: 'brown', land: 'shrubs' },
  vineyard: { label: 'Gray stone, white trim', base: 'gray_stone', clad: 'masonry', siding: 'light_gray', roofc: 'charcoal', trim: 'white', door: 'white', land: 'flowers' },
  buff: { label: 'Tan brick, dark roof', base: 'tan_brick', clad: 'masonry', siding: 'cream', roofc: 'charcoal', trim: 'white', door: 'brown', land: 'shrubs' },
  calvert: { label: 'White siding over stone', base: 'gray_stone', clad: 'siding', siding: 'white', roofc: 'dark_brown', trim: 'white', door: 'brown', land: 'flowers' },
  desert: { label: 'Desert stucco', base: 'brown_brick', clad: 'siding', siding: 'blush', roofc: 'tan', trim: 'white', door: 'white', land: 'desert' },
  creston: { label: 'Cream siding, brown brick', base: 'brown_brick', clad: 'siding', siding: 'cream', roofc: 'black', trim: 'white', door: 'white', land: 'shrubs' },
  slate: { label: 'Dark stone, light siding', base: 'dark_stone', clad: 'siding', siding: 'light_gray', roofc: 'charcoal', trim: 'white', door: 'black', land: 'shrubs' },
  colonial: { label: 'White painted brick', base: 'white_brick', clad: 'masonry', siding: 'white', roofc: 'gray', trim: 'white', door: 'brown', land: 'flowers' },
  huber: { label: 'Red brick, charcoal roof', base: 'red_brick', clad: 'masonry', siding: 'white', roofc: 'charcoal', trim: 'white', door: 'white', land: 'lawn' },
};
const SUITS = { akron: ['huber'], fairmont: ['buff', 'granger', 'vineyard'], twins: ['heritage', 'granger', 'colonial'], baker: ['granger', 'buff', 'heritage'], carter: ['granger', 'heritage', 'buff'], dalton: ['granger', 'heritage', 'buff'], brower: ['granger', 'buff', 'heritage'], cody: ['huber', 'granger', 'heritage'], huber: ['huber'], calvert: ['calvert', 'calvert', 'desert', 'creston', 'slate', 'granger'], creston: ['creston', 'creston', 'slate', 'granger', 'heritage', 'desert', 'calvert'], granger: ['granger', 'granger', 'buff', 'vineyard', 'heritage', 'colonial'], vineyard: ['vineyard', 'vineyard', 'granger', 'buff', 'heritage'], heritage: ['heritage', 'heritage', 'granger', 'buff', 'vineyard'] };

// New choices go at the END of a list, so shared links keep pointing at the same choice.
const DETAILS = {
  base: { label: 'Brick or stone', opts: { red_brick: 'Red brick', brown_brick: 'Brown brick', tan_brick: 'Tan brick', gray_stone: 'Gray stone', dark_stone: 'Dark stone', white_brick: 'White painted brick', red_sandstone: 'Red sandstone' } },
  clad: { label: 'Outside walls', opts: { masonry: 'All brick or stone', siding: 'Siding above it' } },
  siding: { label: 'Siding color', opts: { white: 'White', cream: 'Cream', light_gray: 'Light gray', blush: 'Desert pink', slate: 'Slate blue', wood: 'Light wood' }, set: { white: 'white_concrete', cream: 'smooth_sandstone', light_gray: 'light_gray_concrete', blush: 'white_terracotta', slate: 'cyan_terracotta', wood: 'birch_planks' } },
  roofc: { label: 'Roof color', opts: { black: 'Black', charcoal: 'Charcoal', gray: 'Gray', brown: 'Brown', dark_brown: 'Dark brown', tan: 'Tan', red: 'Red', slate: 'Slate' },
    set: { black: ['polished_blackstone_brick', 'polished_blackstone_bricks'], charcoal: ['deepslate_tile', 'deepslate_tiles'], gray: ['andesite', 'andesite'], brown: ['spruce', 'spruce_planks'], dark_brown: ['dark_oak', 'dark_oak_planks'], tan: ['smooth_sandstone', 'smooth_sandstone'], red: ['brick', 'bricks'], slate: ['cobbled_deepslate', 'cobbled_deepslate'] } },
  trim: { label: 'Trim', opts: { white: 'White', tan: 'Tan', gray: 'Gray', brown: 'Brown' }, set: { white: ['smooth_quartz', 'smooth_quartz'], tan: ['smooth_sandstone', 'smooth_sandstone'], gray: ['polished_andesite', 'polished_andesite'], brown: ['dark_oak_planks', 'dark_oak'] } },
  door: { label: 'Doors', opts: { white: 'White', brown: 'Brown', black: 'Dark', green: 'Green' }, set: { white: 'birch', brown: 'spruce', black: 'dark_oak', green: 'warped' } },
  carpet: { label: 'Carpet', opts: { blue: 'Blue', red: 'Burgundy', gray: 'Gray', brown: 'Brown', green: 'Green' } },
  pew: { label: 'Pews and paneling', opts: { oak: 'Oak', birch: 'Birch', spruce: 'Spruce', dark_oak: 'Dark oak', cherry: 'Cherry' } },
  pave: { label: 'Parking lot', opts: { asphalt: 'Asphalt', concrete: 'Concrete', gravel: 'Gravel' }, set: { asphalt: 'gray_concrete', concrete: 'smooth_stone', gravel: 'gravel' } },
  land: { label: 'Landscaping', opts: { shrubs: 'Shrub beds', flowers: 'Flower beds', desert: 'Desert gravel and cactus', lawn: 'Plain lawn' } },
  trees: { label: 'Trees', opts: { oak: 'Oak', birch: 'Birch', spruce: 'Spruce', cherry: 'Flowering cherry', none: 'None' } },
  cars: { label: 'Cars', opts: { few: 'A few', sunday: 'Sunday morning', none: 'None' } },
  pavilion: { label: 'Pavilion', opts: { yes: 'Yes', no: 'No' } },
  shed: { label: 'Storage shed', opts: { yes: 'Yes', no: 'No' } },
};
const BASES = { red_brick: [['bricks'], 'polished_granite'], brown_brick: [['mud_bricks'], 'packed_mud'], tan_brick: [['cut_sandstone', 'cut_sandstone', 'smooth_sandstone'], 'mud_bricks'], gray_stone: [['stone_bricks', 'stone_bricks', 'cobblestone', 'andesite'], 'deepslate_bricks'], dark_stone: [['deepslate_bricks', 'deepslate_bricks', 'cracked_deepslate_bricks'], 'polished_deepslate'], white_brick: [['quartz_bricks'], 'andesite'], red_sandstone: [['cut_red_sandstone', 'smooth_red_sandstone'], 'smooth_red_sandstone'] };
const STEEPLES = { tower: 'Tower at the front', roof: 'On the roof', none: 'None', poles: 'Three poles, detached', legs: 'Spire on legs, detached', pier: 'Brick tower, detached' };
const APART = /poles|legs|pier/;            // these stand on the lawn, as many did in the 1970s and 80s
const HEIGHTS = { short: 'Short', standard: 'Standard', tall: 'Tall' };
const REARS = { hip: 'Hipped', gable: 'Gabled', dutch: 'Hipped with a small gable' };
const SETUPS = { ball: 'Basketball', seats: 'Conference seating', banquet: 'Banquet tables', open: 'Empty floor' };
const LOTS = { none: 'No parking', one: 'One side', sides: 'Both sides', full: 'Sides and rear' };

// Room kinds, grouped and tinted the way the published floor plans are.
const GROUPS = {
  assembly: { label: 'Chapel', tint: '#e4cda6', kinds: ['chapel', 'rostrum'] },
  teaching: { label: 'Classrooms and cultural center', tint: '#d3cbb8', kinds: ['gym', 'stage', 'class', 'big', 'nursery'] },
  office: { label: 'Offices', tint: '#ecc3b8', kinds: ['office', 'clerk', 'council'] },
  service: { label: 'Support spaces', tint: '#aecbe0', kinds: ['sacrament', 'library', 'serving', 'restroom', 'family', 'mothers', 'font', 'storage', 'mech'] },
  ways: { label: 'Foyers and halls', tint: '#f4ecd2', kinds: ['foyer', 'hall'] },
};
const groupOf = kind => Object.keys(GROUPS).find(g => GROUPS[g].kinds.includes(kind));

// ---- layout: rooms and doors only
// Fill a run of cells with rooms, one wall between each. Spare length becomes extra classrooms, then wider flexible rooms.
function pack(a, b, items, extra) {
  const list = items.map(i => ({ ...i })), slack = () => b - a + 1 - list.reduce((t, i) => t + i.w, 0) - (list.length - 1);
  if (extra) for (let at = list.findIndex(i => i.fill) + 1; slack() >= extra.w + 1;) list.splice(at++, 0, { ...extra });
  for (let guard = 0; slack() < 0 && guard < 60; guard++) {            // too long: narrow the flexible rooms, then drop one
    const i = list.filter(q => q.flex && q.w > (q.min || 4)).sort((p, q) => q.w - p.w)[0];
    if (i) i.w--; else { const k = list.findIndex(q => q.drop); if (k < 0) break; list.splice(k, 1); }
  }
  for (let i = 0, f = list.filter(q => q.flex); f.length && slack() > 0; i++) f[i % f.length].w++;
  if (slack() > 0) list[list.length - 1].w += slack();
  let x = a; return list.map(i => { const r = { ...i, a: x, b: x + i.w - 1 }; x += i.w + 1; return r; });
}

function layout(p, Q) {
  const rooms = [], doors = [], entries = [], add = (name, kind, u0, u1, v0, v1, more) => { const r = { name, kind, u0, u1, v0, v1, ...more }; rooms.push(r); return r; };
  // door in the wall at (u, v); wide: a pair of doors, along: which way the wall runs
  const door = (u, v, along, more) => doors.push({ u, v, along, ...more });
  const cls = { name: 'Classroom', kind: 'class', w: 5, flex: true, min: 5 };

  if (p.family === 'calvert') {
    const W = 2 * p.R + p.H + 4, m = p.ro + p.ch, a = p.R + 1, d = a + p.H + 1, big = p.ch > 10, s = m + 2;
    const near = [{ ...cls, fill: big }, ...(big ? [{ ...cls }] : []), { name: 'Mechanical room', kind: 'mech', w: 3 }, { name: 'Foyer', kind: 'foyer', w: 6 }, { name: 'Relief Society room', kind: 'big', w: 7, flex: true }, { name: "Clerk's office and resource center", kind: 'clerk', w: 4 }, { name: "Bishop's office", kind: 'office', w: 6 }];
    const far = [{ ...cls }, { name: 'Serving area', kind: 'serving', w: 5 }, { name: 'Restroom', kind: 'family', w: 3 }, { name: 'Restroom', kind: 'family', w: 3 }, ...(big ? [{ name: 'Restroom', kind: 'family', w: 3 }] : []), { name: 'Primary room', kind: 'big', w: 8, flex: true }];
    const T = near.reduce((t, i) => t + i.w + 1, -1), end = s + T - 1 + Q.int(0, 1), L = end + 2;
    add('Rostrum', 'rostrum', 1, p.ro, 1, W - 2); add('Chapel', 'chapel', p.ro + 1, m, 1, W - 2);
    add('Hallway', 'hall', s, end, a + 1, d - 1);
    door(m + 1, a + 2, 'v', { wide: true }); door(L - 1, a + 2, 'v', { out: true }); door(p.ro + 2, 0, 'u', { out: true });
    for (const [side, items] of [[1, near], [-1, far]]) for (const r of pack(s, end, items, cls)) {
      const [v0, v1] = side > 0 ? [d + 1, W - 2] : [1, a - 1], wall = side > 0 ? d : a;
      if (r.kind === 'foyer') { add('Foyer', 'foyer', r.a, r.b, d, W - 2, { side }); entries.push({ side, u: r.a + 2, half: 4, deep: 3, porch: true, main: true }); }
      else { add(r.name, r.kind, r.a, r.b, v0, v1, { side }); door(r.a + 1, wall, 'u'); }
    }
    return { L, W, s0: 0, b: 0, c: W - 1, rooms, doors, entries, foot: [[0, L - 1, 0, W - 1]] };
  }

  if (p.family === 'carter') {                         // like an airplane from above: the chapel is the nose, with wings at the front and the rear
    const { R, H, C, CC, ro, ch, lob, gy, st, back, row, fw, rw } = p, a = R + 1, b = a + H + 1, c = b + C + 1, d = c + H + 1, W = d + R + 2, cv = (W - 1) / 2, cb = cv - (CC + 1) / 2, cc = cv + (CC + 1) / 2;
    const P = ro + ch + 1, G0 = P + lob + 1, s0 = G0 - 2 * row - H - 3, h0 = s0 + row + 2, S0 = G0 + gy + 1, S1 = S0 + st - 1, X0 = S1 + 2, X1 = X0 + H - 1, B0 = X1 + 2, B1 = B0 + back - 1, L = B1 + 2, side = (v0, v1, q) => q < 0 ? [v0, v1] : [W - 1 - v1, W - 1 - v0];
    const big = (name, w) => ({ name, kind: 'big', w, flex: true }), rest = who => ({ name: who + "'s restroom", kind: 'restroom', w: 6 }), office = { name: "Bishop's office", kind: 'office', w: 6 }, clerk = { name: "Clerk's office", kind: 'clerk', w: 4 }, keep = [];
    add('Rostrum', 'rostrum', 1, ro, cb + 1, cc - 1); add('Chapel', 'chapel', ro + 1, P - 1, cb + 1, cc - 1); add('Lobby', 'hall', P + 1, G0 - 1, cb, cc);
    add('Cultural center', 'gym', G0 + 1, S0 - 1, b + 1, c - 1); add('Platform', 'stage', S0, S1, b + 9, c - 9);
    add('Storage', 'storage', S0 + 1, S1, b + 1, b + 7); door(S1 - 1, b, 'u'); if (p.font) Object.assign(rooms[rooms.length - 1], { name: 'Baptismal font', kind: 'font' }); add('Resource center', 'library', S0 + 1, S1, c - 7, c - 1); door(S1 - 1, c, 'u');
    for (const q of [-1, 1]) {
      const name = q < 0 ? 'Left' : 'Right', wall = q < 0 ? a : d, V = v => q < 0 ? v : W - 1 - v, put = (kindName, kind, u0, u1, v0, v1) => add(kindName, kind, u0, u1, ...side(v0, v1, q), { side: q });
      put(name + ' foyer', 'foyer', s0 + 1, G0 - 1, a + 1, cb - 1); put(name + ' hallway', 'hall', G0, X0 - 1, a + 1, b - 1); put(name + ' wing hallway', 'hall', h0, h0 + H - 1, 1 - fw, a);
      keep.push([G0 - 2, G0 + 1, ...side(a + 1, b - 1, q)], [h0, h0 + H - 1, ...side(a - 1, a + 2, q)]);
      door(s0, Math.min(V(cb - 6), V(cb - 5)), 'v', { out: true, wide: true, main: q > 0, run: s0 + 9 }); door(P - 3, V(cb), 'u', { wide: true }); door(h0 + 1, V(-fw), 'u', { out: true });
      for (const u of [G0 + 3, S0 - 4]) door(u, V(b), 'u', { wide: true });
      const front = q < 0 ? [{ ...cls }, clerk, office] : [office, clerk, { ...cls }], behind = q < 0 ? [{ ...cls }, { name: "Mothers' room", kind: 'mothers', w: 4 }, { name: 'Sacrament preparation', kind: 'sacrament', w: 6 }] : [rest('Women'), rest('Men'), { ...cls }];
      for (const [items, u0, w] of [[front, s0 + 1, h0 - 1], [behind, h0 + H + 1, h0 + H]]) for (const i of pack(...side(1 - fw, a - 1, q), items)) { add(i.name, i.kind, u0, u0 + row - 1, i.a, i.b, { side: q }); door(w, i.a + (i.kind === 'restroom' ? 2 : 1), 'v'); }
      for (const i of pack(G0 + 1, S1, q < 0 ? [big('Primary room', 11), { name: 'Nursery', kind: 'nursery', w: 8, flex: true }, { ...cls }] : [{ name: 'Serving area', kind: 'serving', w: 7 }, { name: 'Mechanical room', kind: 'mech', w: 4 }, big('Youth room', 11)])) { put(i.name, i.kind, i.a, i.b, 1, a - 1); door(i.a + 1, wall, 'u'); }
      if (rw) { put('Classroom', 'class', S0, S1, 1 - rw, -1); door(X0 - 1, V(-2), 'v'); } door(X0 + 1, V(-rw), 'u', { out: true });
    }
    add('Rear hallway', 'hall', X0, X1, 1 - rw, W - 2 + rw);
    const far = p.stake ? [{ name: 'High council room', kind: 'council', w: 10 }, { name: "Stake president's office", kind: 'office', w: 7 }, { name: "Stake clerk's office", kind: 'clerk', w: 5 }] : [{ ...cls }, { ...cls }, { ...cls }];
    for (const i of pack(1 - rw, W - 2 + rw, [big('Elders quorum room', 11), { ...cls }, { ...cls }, big('Relief Society room', 15), { ...cls }, ...(p.stake ? [{ ...cls }] : []), ...far.slice(p.stake ? 0 : 1)])) { add(i.name, i.kind, B0, B1, i.a, i.b, { front: 'b' }); door(B0 - 1, i.a + 1, 'v'); }
    const main = [s0, L - 1, 0, W - 1], front = [s0, G0, -fw, W - 1 + fw], rear = [S0 - 1, L - 1, -rw, W - 1 + rw];
    return { L, W, s0, b, c, cb, P, wing: fw, rooms, doors, entries, keep, folds: [[P, cb + 1, cc - 1], [G0, cb + 1, cc - 1]], glass: [-1, 1].map(q => [s0, ...side(a + 1, cb - 1, q)]),
      foot: [[0, G0, cb, cc], main, front, rear], low: [main, front, rear], high: [[0, G0, cb, cc, 10, .75], [G0, X0 - 1, b, c, 9, .5]] };
  }

  if (p.family === 'akron') {                          // u runs from west to east, v from south to north, where Howe Road is
    const L = 114, W = 63, all = [
      // the middle: the stand and the stage have their outer corners cut off
      ['Rostrum', 'rostrum', 17, 25, 15, 45, (u, v) => u - 17 + Math.min(v - 15, 45 - v) > 4], ['Chapel', 'chapel', 26, 42, 15, 45], ['Cultural hall', 'gym', 44, 84, 15, 45], ['Stage', 'stage', 85, 96, 15, 45, (u, v) => 96 - u + Math.min(v - 15, 45 - v) > 4],
      // west end, from the north
      ["Stake president's office", 'office', 1, 7, 48, 61], ['High council room', 'council', 9, 16, 42, 61, (u, v) => u <= 10 + (v - 42) * .6], ["Stake clerk's office", 'clerk', 1, 4, 42, 46],
      ['Storage', 'storage', 1, 6, 34, 36], ['Room 18', 'clerk', 8, 10, 34, 36], ["First bishop's office", 'office', 1, 10, 26, 32, (u, v) => u < 7 || v < 29], ['Room B-4', 'clerk', 8, 10, 30, 32], ["Clerk's office", 'clerk', 1, 6, 21, 24], ["Second bishop's office", 'office', 1, 10, 14, 19, (u, v) => u < 7 || v < 17],
      ['Young Women, room 1', 'big', 1, 16, 1, 12, (u, v) => v < 9 || u <= 22 - v],
      // south side, from the west
      ['Storage', 'storage', 18, 22, 1, 8], ['Room 2', 'class', 24, 27, 1, 5], ['Room 3', 'class', 34, 36, 1, 5], ['Room 4', 'class', 38, 41, 1, 8], ['Room 5', 'class', 43, 46, 1, 8], ['Room 6', 'class', 48, 50, 1, 8], ['Materials center', 'library', 52, 60, 1, 8],
      ['Fire panel', 'storage', 62, 67, 6, 8], ['Storage', 'storage', 62, 67, 1, 4], ['Room 7', 'class', 69, 72, 1, 4], ['Room 8', 'class', 74, 78, 1, 8], ['Serving area', 'serving', 85, 94, 1, 8], ['Relief Society room', 'big', 96, 112, 1, 15, (u, v) => v < 9 || u >= Math.max(99, 89 + v)],
      // east end, from the south
      ['Room 9', 'class', 103, 112, 17, 19], ['Room 10', 'class', 103, 112, 21, 24], ['Room 11', 'class', 103, 112, 30, 34], ['Room 12', 'class', 103, 112, 36, 39], ['Primary, room 13', 'big', 96, 112, 41, 61, (u, v) => v > 51 || u >= Math.max(99, Math.min(103, 149 - v))],
      // north side, from the east
      ['Custodian', 'mech', 85, 94, 52, 61], ["Men's restroom", 'restroom', 61, 78, 57, 61], ["Women's restroom", 'restroom', 61, 78, 52, 55], ["Men's shower", 'family', 57, 59, 57, 61], ["Women's shower", 'family', 57, 59, 52, 55], ['Baptismal font', 'font', 52, 55, 52, 61], ['Baptismal room', 'class', 48, 50, 52, 61],
      ['Room 14, nursery', 'nursery', 43, 46, 52, 61], ['Room 15, nursery', 'nursery', 38, 41, 52, 61], ['Room 16', 'class', 34, 36, 55, 61], ['Room 17', 'class', 23, 27, 56, 61], ['Storage', 'storage', 18, 21, 56, 61], ["Mothers' lounge", 'mothers', 18, 22, 52, 54]];
    const used = new Set(), k = (u, v) => u * 100 + v; for (const [name, kind, u0, u1, v0, v1, inside] of all) { add(name, kind, u0, u1, v0, v1, inside && { in: inside }); for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) if (!inside || inside(u, v)) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) used.add(k(u + i, v + j)); }
    // the hallway is whatever is left between the rooms and their walls: one loop round the middle, with an entry at each door
    const zones = [['Northwest entry', 'foyer', 23, 37, 51, 61, 1], ['Northeast entry', 'foyer', 80, 83, 51, 61, 1], ['Southwest entry', 'foyer', 23, 37, 1, 9, -1], ['Southeast entry', 'foyer', 80, 83, 1, 9, -1], ['West exit', 'hall', 1, 11, 38, 46], ['East exit', 'hall', 102, 112, 26, 28], ['North hallway', 'hall', 16, 97, 47, 50], ['South hallway', 'hall', 16, 97, 9, 13], ['Nook', 'hall', 69, 72, 6, 8], ['West hallway', 'hall', 8, 40, 9, 50], ['East hallway', 'hall', 70, 112, 9, 50]];
    const taken = new Set(), todo = [[14, 30]]; taken.add(k(14, 30)); for (const [u, v] of todo) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = u + i, b = v + j; if (a > 0 && a < L - 1 && b > 0 && b < W - 1 && !used.has(k(a, b)) && !taken.has(k(a, b))) { taken.add(k(a, b)); todo.push([a, b]); } }
    const mine = new Map(); for (const [u, v] of todo) mine.set(k(u, v), zones.findIndex(([, , u0, u1, v0, v1]) => u >= u0 && u <= u1 && v >= v0 && v <= v1));
    zones.forEach(([name, kind, , , , , side], z) => { const c = todo.filter(([u, v]) => mine.get(k(u, v)) === z), us = c.map(q => q[0]), vs = c.map(q => q[1]); if (c.length) add(name === 'Nook' ? 'Hall to room 7' : name, kind, Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs), { side, in: (u, v) => mine.get(k(u, v)) === z }); });
    for (const [u, v] of [[6, 47], [10, 41], [3, 37], [9, 37], [16, 9], [20, 9], [26, 6], [35, 6], [39, 9], [44, 9], [49, 9], [55, 9], [64, 9], [70, 5], [76, 9], [88, 9], [96, 9], [96, 51], [88, 51], [49, 51], [44, 51], [39, 51], [35, 54], [26, 55], [20, 51], [28, 14], [28, 46]]) door(u, v, 'u');
    for (const [u, v] of [[5, 44], [11, 27], [11, 31], [7, 22], [11, 15], [68, 3], [102, 37], [102, 32], [102, 22], [102, 18], [79, 54], [79, 59], [60, 53], [60, 59], [56, 53], [56, 60], [51, 60], [22, 58]]) door(u, v, 'v');
    for (const v of [14, 46]) for (const u of [40, 46, 80]) door(u, v, 'u', { wide: true });
    for (const [u, v] of [[0, 39], [0, 6], [L - 1, 27], [L - 1, 5], [L - 1, 45]]) door(u, v, 'v', { out: true });
    for (const side of [1, -1]) for (const u of [30, 81]) entries.push({ side, u, half: 8, deep: 2, broad: true, main: side > 0 && u === 30 });
    return { L, W, s0: 0, b: 14, c: 46, cv: 30, P: 43, rooms, doors, entries, foot: [[0, L - 1, 0, W - 1]] };
  }

  if (p.family === 'fairmont') {
    const { ro, ch, lob, gy, st, row } = p, P = ro + ch + 1, G0 = P + lob + 1, s0 = G0 - 2 * row - 6, h0 = s0 + row + 2, S0 = G0 + gy + 1, S1 = S0 + st - 1, X0 = S1 + 8, B0 = X0 + 4, L = B0 + 13, W = 65, cv = 32, keep = [];
    // distances from the axis: the chapel widens toward the back, the cultural center bulges in the middle, the rear room narrows
    const nave = u => u <= ro ? 8 : 8 + Math.min(5, Math.floor((u - ro) * 5 / (P - 7 - ro))), gym = u => 14 + Math.max(0, Math.min(4, Math.floor(Math.min(u - G0 - 1, S0 - 1 - u) / 2.5))), rear = u => 12 - Math.floor((u - B0) / 3);
    const tapered = (name, kind, u0, u1, half, more) => { let w = 0; for (let u = u0; u <= u1; u++) w = Math.max(w, half(u)); return add(name, kind, u0, u1, cv - w, cv + w, { half, in: (u, v) => Math.abs(v - cv) <= half(u), ...more }); };
    const cls5 = () => ({ ...cls }), room = (name, kind, w, flex) => ({ name, kind, w, ...(flex ? { flex: true } : {}) });
    add('Rostrum', 'rostrum', 1, ro, cv - 8, cv + 8); tapered('Chapel', 'chapel', ro + 1, P - 1, nave); add('Lobby', 'hall', P + 1, G0 - 1, cv - 14, cv + 14);
    tapered('Cultural center', 'gym', G0 + 1, S0 - 1, gym); add('Platform', 'stage', S0, S1, cv - 9, cv + 9); add('Rear hallway', 'hall', X0, X0 + 2, cv - 40, cv + 40);
    tapered('Relief Society room', 'big', B0, B0 + 11, rear, { front: 'b' }); door(B0 - 1, cv, 'v', { wide: true });
    for (const i of pack(cv - 14, cv + 14, [room("Women's restroom", 'restroom', 8), room('Family history center', 'library', 11, true), room("Men's restroom", 'restroom', 8)])) { add(i.name, i.kind, S1 + 2, X0 - 2, i.a, i.b, { front: 'f' }); door(X0 - 1, i.a + 3, 'v'); }
    for (const q of [-1, 1]) {
      const name = q < 0 ? 'Left' : 'Right', V = d => cv + q * d, span = (d0, d1) => q < 0 ? [cv - d1, cv - d0] : [cv + d0, cv + d1], put = (n, kind, u0, u1, d0, d1, more) => add(n, kind, u0, u1, ...span(d0, d1), { side: q, ...more }), off = v => q * (v - cv);
      put(name + ' foyer', 'foyer', s0 + 1, G0 - 1, 12, 18, { in: (u, v) => off(v) <= 18 && off(v) >= (u < P ? nave(u) + 2 : 15) });
      put(name + ' wing hallway', 'hall', h0, h0 + 2, 19, 43); door(h0 + 1, V(44), 'u', { out: true }); door(X0 + 1, V(41), 'u', { out: true });
      door(s0, Math.min(V(15), V(16)), 'v', { out: true, wide: true, main: q > 0, run: s0 + 9 }); door(P - 3, V(14), 'u', { wide: true }); door(G0 + 2, V(15), 'u', { wide: true }); door(S0 - 3, V(15), 'u', { wide: true });
      put(q < 0 ? 'Storage' : 'Resource center', q < 0 ? 'storage' : 'library', S0 + 1, S1, 11, 14); door(S1 - 1, V(15), 'u');
      const front = q < 0 ? [cls5(), cls5(), room("Clerk's office", 'clerk', 4), room("Bishop's office", 'office', 6)] : [room("Bishop's office", 'office', 6), room("Clerk's office", 'clerk', 4), cls5(), cls5()];
      const behind = q < 0 ? [cls5(), cls5(), room("Mothers' room", 'mothers', 4), room('Sacrament preparation', 'sacrament', 6)] : [cls5(), cls5(), cls5(), cls5()];
      for (const [items, u0, w] of [[front, s0 + 1, h0 - 1], [behind, h0 + 4, h0 + 3]]) for (const i of pack(...span(20, 43), items)) { add(i.name, i.kind, u0, u0 + row - 1, i.a, i.b, { side: q }); door(w, i.a + 1, 'v'); }
      // the rooms along the cultural center each sit as far out as its wall does there, and the hall takes up the difference
      const strip = pack(G0 + 1, X0 - 2, q < 0 ? [room('Primary room', 'big', 11, true), room('Nursery', 'nursery', 8, true), cls5(), cls5()] : [room('Serving area', 'serving', 7), room('Mechanical room', 'mech', 4), room('Youth room', 'big', 11, true), cls5()]);
      for (const i of strip) { i.g = 14; for (let u = i.a; u <= i.b; u++) if (u < S0) i.g = Math.max(i.g, gym(u)); put(i.name, i.kind, i.a, i.b, i.g + 6, i.g + 13); door(i.a + 1, V(i.g + 5), 'u'); }
      const edge = u => { let g = 99; for (const i of strip) if (u >= i.a - 1 && u <= i.b + 1) g = Math.min(g, i.g); return (g === 99 ? 14 : g) + 4; };
      put(name + ' hallway', 'hall', G0, X0 - 1, 16, 22, { in: (u, v) => off(v) <= edge(u) && off(v) >= (u > G0 && u < S0 ? gym(u) : 14) + 2 });
      keep.push([G0 - 2, G0 + 1, ...span(15, 18)], [h0, h0 + 2, ...span(17, 20)], [X0 - 2, X0, ...span(15, 18)]);
      const g = strip[strip.length - 1].g + 15; put('Classroom', 'class', X0 - 9, X0 - 2, g, 40); door(X0 - 1, V(38), 'v');
      for (const i of pack(...span(18, 40), q < 0 ? [room('High council room', 'council', 10, true), room("Stake president's office", 'office', 7), room("Stake clerk's office", 'clerk', 4)] : [room('Elders quorum room', 'big', 11, true), cls5(), cls5()])) { add(i.name, i.kind, B0, B0 + 8, i.a, i.b, { front: 'b' }); door(B0 - 1, i.a + 1, 'v'); }
    }
    // the outline is every room cell and the walls around it, kept as one strip per row
    const all = new Map(); for (const r of rooms) for (let u = r.u0; u <= r.u1; u++) for (let v = r.v0; v <= r.v1; v++) if (!r.in || r.in(u, v)) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (!all.has(u + i)) all.set(u + i, new Set()); all.get(u + i).add(v + j); }
    const foot = []; for (const [u, set] of all) for (const v of set) foot.push([u, u, v, v]);
    const box = (u0, u1, half, n) => (u, v) => { const d = Math.abs(v - cv); return u > u1 || u < u0 || d > half(u) + 2 ? null : n; };
    return { L, W, s0, b: 0, c: W - 1, cv, P, wing: 12, rooms, doors, entries, keep, peak: 7, nook: 9, folds: [[P, cv - 12, cv + 12], [G0, cv - 12, cv + 12]], glass: [[s0, cv - 18, cv - nave(s0) - 2], [s0, cv + nave(s0) + 2, cv + 18]],
      foot, low: [], high: [], spread: [(u, v) => u === -2 ? (Math.abs(v - cv) < 9 ? 15 : null) : box(-1, G0 + 1, k => k < 1 ? 8 : k < P ? nave(k) : 13, 15)(u, v), box(G0 - 1, S1 + 2, k => k > G0 && k < S0 ? gym(k) : 14, 13)] };
  }

  if (p.family === 'twins') {                          // here u runs from the back of the lot to the street, so the rostrum and stage are at the far end
    const { CC, K, ro, ch, st, off } = p, e = CC + 1, k0 = e + 1, h = k0 + K + 1, k1 = h + 2 + K + 1, g = k1 + 1, W = g + CC + 2, L = off + ro + ch + 2, Q = L - 7, m0 = e / 2, m1 = g + e / 2, mid = h + 1;
    add('Rostrum', 'rostrum', off + 1, off + ro, 1, CC); add('Chapel', 'chapel', off + ro + 1, L - 2, 1, CC); add('Platform', 'stage', off + 1, off + st, g + 1, W - 2); add('Recreation hall', 'gym', off + st + 1, L - 2, g + 1, W - 2);
    add('Foyer', 'foyer', Q - 6, Q - 1, k0, k1, { side: -1 }); add('Hallway', 'hall', 9, Q - 7, h, h + 2);
    door(Q, mid, 'v', { out: true, main: true, run: 16 }); for (const m of [m0, m1]) door(L - 1, m, 'v', { out: true }); door(Q - 4, e, 'u', { wide: true }); door(Q - 4, g, 'u', { wide: true });
    add('Primary room', 'big', 1, 7, k0, h, { front: 'f' }); add('Relief Society room', 'big', 1, 7, h + 2, k1, { front: 'f' }); door(8, h, 'v'); door(8, h + 2, 'v'); door(4, k0 - 1, 'u', { out: true }); door(4, k1 + 1, 'u', { out: true });
    const near = [{ name: 'Classroom', kind: 'class', w: 5, flex: true }, { name: 'Sacrament preparation', kind: 'sacrament', w: 4 }, { name: "Clerk's office", kind: 'clerk', w: 4 }, { name: "Bishop's office", kind: 'office', w: 5 }], far = [{ name: 'Kitchen', kind: 'serving', w: 5, flex: true }, { name: 'Mechanical room', kind: 'mech', w: 3 }, { name: "Women's restroom", kind: 'restroom', w: 5 }, { name: "Men's restroom", kind: 'restroom', w: 5 }];
    for (const [items, v0, wall] of [[near, k0, h - 1], [far, h + 4, h + 3]]) for (const i of pack(9, Q - 8, items)) { add(i.name, i.kind, i.a, i.b, v0, v0 + K - 1); door(i.a + 1, wall, 'u'); }
    return { L, W, s0: 0, b: 0, c: W - 1, cv: m0, rooms, doors, entries, flip: true, cap: 9, peak: 11, keep: [[Q - 8, Q - 5, h, h + 2]], folds: [], wings: [[0, e, m0], [g, W - 1, m1]], porch: [Q, mid],
      foot: [[off, L - 1, 0, e], [off, L - 1, g, W - 1], [0, Q, e, g]], low: [], high: [[off, L - 1, 0, e, 11, 1], [off, L - 1, g, W - 1, 11, 1], [0, Q, e, g, 13, 0]] };
  }

  if (p.family === 'baker') {                          // an A-frame chapel, the cultural center crosswise behind it, and a hall leading off to one side
    const { C, CC, ro, ch, gy, st } = p, c = C + 1, cv = c / 2, cb = cv - (CC + 1) / 2, cc = cv + (CC + 1) / 2, e = c + 4, x = e + 10, h = e + 34, W = h + 13;      // e: wall past the hall, x: outside of the rooms behind, h: start of the end block
    const P = ro + ch + 1, s0 = P - 17, h0 = s0 + 8, S0 = P + gy + 1, S1 = S0 + st - 1, L = S1 + 2, t0 = s0 - 4, t1 = s0 + 34;
    add('Rostrum', 'rostrum', 1, ro, cb + 1, cc - 1); add('Chapel', 'chapel', ro + 1, P - 1, cb + 1, cc - 1); add('Cultural center', 'gym', P + 1, S0 - 1, 1, c - 1);
    add('Platform', 'stage', S0, S1, 8, c - 8); add('Storage', 'storage', S0 + 1, S1, 1, 6); door(S0, 3, 'v'); add('Serving area', 'serving', S0 + 1, S1, c - 6, c - 1); door(S1 - 1, c, 'u');
    add('Foyer', 'foyer', s0 + 1, P - 1, cc + 1, e - 1, { side: 1 }); add('Main hallway', 'hall', P, S1, c + 1, e - 1); add('Classroom hallway', 'hall', h0, h0 + 2, e, h); add('End hallway', 'hall', t0 + 1, t1 - 1, h + 1, h + 3);
    door(s0, cc + 3, 'v', { out: true, wide: true, main: true, run: s0 + 9 }); door(P - 3, cc, 'u', { wide: true }); door(P + 3, c, 'u', { wide: true }); door(S0 - 4, c, 'u', { wide: true }); door(L - 1, c + 2, 'v', { out: true }); door(t0, h + 2, 'v', { out: true, run: t0 + 9 }); door(t1, h + 2, 'v', { out: true });
    const flex = (name, kind, w) => ({ name, kind, w, flex: true }), rows = [[s0 + 1, h0 - 1, [{ name: "Bishop's office", kind: 'office', w: 6 }, { name: "Clerk's office", kind: 'clerk', w: 4 }, { ...cls }, { ...cls }, { ...cls }, { ...cls }]], [h0 + 4, h0 + 3, [{ name: 'Sacrament preparation', kind: 'sacrament', w: 6 }, { name: "Mothers' room", kind: 'mothers', w: 4 }, { ...cls }, { ...cls }, { ...cls }, { ...cls }]]];
    for (const [u0, w, items] of rows) for (const i of pack(e + 1, h - 1, items)) { add(i.name, i.kind, u0, u0 + 5, i.a, i.b); door(w, i.a + 1, 'v'); }
    for (const i of pack(P + 2, S1, [flex('Relief Society room', 'big', 10), { name: 'Mechanical room', kind: 'mech', w: 4 }, { name: "Women's restroom", kind: 'restroom', w: 5 }, { name: "Men's restroom", kind: 'restroom', w: 5 }])) { add(i.name, i.kind, i.a, i.b, e + 1, x - 1, { side: 1 }); door(i.a + 1, e, 'u'); }
    for (const i of pack(t0 + 1, t1 - 1, [flex('Primary room', 'big', 12), flex('Nursery', 'nursery', 8), flex('Elders quorum room', 'big', 10)])) { add(i.name, i.kind, i.a, i.b, h + 5, W - 2, { side: 1 }); door(i.a + 1, h + 4, 'u'); }
    const body = [P, L - 1, 0, x], arm = [s0, P + 1, cc, W - 1], block = [t0, t1, h, W - 1];
    return { L, W, s0, b: 0, c, cb, cv, P, rooms, doors, entries, peak: 16, nave: 20, nook: c + 6, keep: [[P - 2, P + 1, c + 1, e - 1], [h0, h0 + 2, e - 2, e + 1], [h0, h0 + 2, h - 1, h + 3]], folds: [[P, cb + 1, cc - 1]], glass: [[s0, cc + 1, e - 1]],
      foot: [[0, P, cb, cc], body, arm, block], low: [body, arm, block, [s0, L - 1, cc, x]], high: [[0, P, cb, cc, 2, 2.5], [P, L - 1, 0, c, 9, .5]] };
  }

  const { R, H, C, ro, ch, gy, st, proj: s0 } = p, a = R + 1, b = a + H + 1, c = b + C + 1, d = c + H + 1, W = d + R + 2, k0 = b + 1, k1 = c - 1, cv = (W - 1) / 2;
  // E0: the wall behind the rostrum
  const E0 = p.fore ? p.fore + 1 : 0, P = E0 + ro + ch + 1, S0 = P + gy + 1, S1 = S0 + st - 1, M0 = S1 + 2, M1 = p.mid ? M0 + p.mid - 1 : S1, X0 = M1 + 2, X1 = X0 + H - 1, B0 = X1 + 2, L = p.back ? B0 + p.back + 1 : X1 + 2, wing = p.wing || 0;
  const creston = p.family === 'creston', prep = ro + 4;

  // ---- down the middle
  add('Rostrum', 'rostrum', E0 + 1, E0 + ro, k0, k1); add('Chapel', 'chapel', E0 + ro + 1, P - 1, k0, k1);
  add(creston ? 'Multipurpose room' : 'Cultural center', 'gym', P + 1, S0 - 1, k0, k1);
  for (const [v, q] of [[b, 1], [c, -1]]) { door(P - 3, v, 'u', { wide: true }); door(P + 3, v, 'u', { wide: true }); if (!creston) door(S0 - 4, v, 'u', { wide: true }); }
  if (creston) {
    const parts = pack(k0, k1, [{ name: 'Resource center', kind: 'library', w: 5, flex: true }, { name: 'Family restroom', kind: 'family', w: 3 }, { name: 'Baptismal font', kind: 'font', w: 7 }]);
    for (const r of parts) { add(r.name, r.kind, S0 + 1, S1, r.a, r.b); r.kind === 'library' ? door(S1 - 1, b, 'u') : r.kind === 'font' ? door(S1 - 1, c, 'u') : door(S1 + 1, r.a + 1, 'v'); }
  } else {
    const w = 5, strip = pack(S0 + 1, S1, [p.font ? { name: 'Baptismal font', kind: 'font', w: 7 } : { name: 'Storage', kind: 'storage', w: 5, flex: true }, { name: 'Resource center', kind: 'library', w: 5 }]);
    for (const r of strip) { add(r.name, r.kind, r.a, r.b, k0, k0 + w - 1); door(r.b - 1, b, 'u'); }
    add('Platform', 'stage', S0, S1, k0 + w + 1, k1);
  }
  if (p.mid) for (const r of pack(k0, k1, [{ name: "Women's restroom", kind: 'restroom', w: 5 }, { name: "Men's restroom", kind: 'restroom', w: 5 }, { name: 'Primary room', kind: 'big', w: 11, flex: true }])) { add(r.name, r.kind, M0, M1, r.a, r.b, { front: 'f' }); door(M1 + 1, r.kind === 'big' ? r.b - 1 : r.a + 2, 'v'); }

  // ---- halls: one down each side, one across behind the platform
  const end = p.through ? X0 - 2 : X1, hall0 = p.fore ? E0 + 1 : Math.max(s0 + 1, prep + 2);
  if (p.fore) {                                       // a room at each corner and a large one between, reached from the ends of the halls
    add('Family history center', 'library', 1, E0 - 1, 1, a + 1); add('Primary room', 'big', 1, E0 - 1, a + 3, d - 3, { front: 'f' }); add('Youth room', 'big', 1, E0 - 1, d - 1, W - 2, { front: 'f' });
    door(E0, a + 1, 'v'); door(E0, a + 3, 'v'); door(E0, d - 1, 'v'); door(E0 + ro + 2, b, 'u'); door(E0 + ro + 2, c, 'u');
  } else {
  add('Sacrament preparation', 'sacrament', s0 + 1, prep, a + 1, b - 1); door(ro + 2, b, 'u'); door(prep + 1, a + 2, 'v');
  add("Mothers' room", 'mothers', s0 + 1, prep, c + 1, d - 1); door(prep + 1, c + 2, 'v');
  }
  add('Left hallway', 'hall', hall0, X0 - 1, a + 1, b - 1); add('Right hallway', 'hall', hall0, X0 - 1, c + 1, d - 1);
  add('Rear hallway', 'hall', X0, X1, p.through ? 1 : a + 1, p.through ? W - 2 : d - 1);
  if (p.through) for (const side of [-1, 1]) entries.push({ side, u: X0 + (H >> 1) - 1, half: 3, deep: 2 });

  // ---- outer rooms. The first few match on both sides so the foyers face each other.
  const office = { name: "Bishop's office", kind: 'office', w: creston ? 5 : 6 }, clerk = { name: "Clerk's office", kind: 'clerk', w: 4 }, foyer = { name: 'Foyer', kind: 'foyer', w: creston ? 6 : 8, fill: true };
  const left = creston ? [{ name: 'Classroom', kind: 'class', w: 5 }, { name: 'Technology closet', kind: 'mech', w: 4 }, foyer, { name: 'Primary room', kind: 'big', w: 8, flex: true, min: 7 }, { name: 'Relief Society room', kind: 'big', w: 9, flex: true, min: 7 }]
    : [office, clerk, foyer, { name: 'Interview room', kind: 'office', w: 4 }, { name: 'Serving area', kind: 'serving', w: 7 }, { name: 'Nursery', kind: 'nursery', w: 8, flex: true, min: 6 }];
  const right = creston ? [office, clerk, foyer, { name: 'Serving area', kind: 'serving', w: 6 }, { name: 'Mechanical room', kind: 'mech', w: 3, drop: true }, { name: "Women's restroom", kind: 'restroom', w: 5 }, { name: "Men's restroom", kind: 'restroom', w: 5 }]
    : [office, clerk, foyer, { name: 'Interview room', kind: 'office', w: 4 }, { name: 'Mechanical room', kind: 'mech', w: 4 }];
  if (p.fore) {                                       // sized so the foyers land on the entries, 40% of the way along
    left.splice(2, 0, { name: 'Sacrament preparation', kind: 'sacrament', w: 8 }); right.splice(2, 0, { name: 'Interview room', kind: 'office', w: 4 }, { name: "Mothers' room", kind: 'mothers', w: 3 });
  }
  for (const [side, items] of [[-1, left], [1, right]]) for (const r of pack(p.fore ? E0 + 1 : s0 + 1, end, items, cls)) {
    const [v0, v1] = side > 0 ? [d + 1, W - 2] : [1, a - 1], wall = side > 0 ? d : a;
    if (r.kind === 'foyer') { add(side > 0 ? 'Right foyer' : 'Left foyer', 'foyer', r.a, r.b, side > 0 ? d : v0, side > 0 ? v1 : a, { side }); entries.push({ side, u: r.a + (r.w >> 1) - 1, main: side > 0, ...(p.fore ? { half: 9, deep: 2, broad: true } : { half: 4, deep: 3 }) }); continue; }
    add(r.name, r.kind, r.a, r.b, v0, v1, { side });
    door(Math.max(r.b < hall0 ? r.b : r.a + 1, hall0 <= r.b ? hall0 : 0), wall, 'u', p.fore && r.kind === 'mech' ? { wide: true, closet: true } : undefined);
    if (r.b < hall0) doors.pop(), door(r.b + 1, v1 - 2, 'v');                // reached through its neighbor when the hall starts later
    if (r.kind === 'serving') door(r.a + 1, side > 0 ? W - 1 : 0, 'u', { out: true });
  }

  // ---- the band across the back
  if (p.back) {
    const lady = { name: "Women's restroom", kind: 'restroom', w: 5 }, men = { name: "Men's restroom", kind: 'restroom', w: 5 }, way = { name: 'Rear entry', kind: 'hall', w: 3 }, suite = { name: 'Stake offices', kind: 'suite', w: 13 };
    const rs = { name: 'Relief Society room', kind: 'big', w: 12, flex: true }, eq = { name: 'Elders quorum room', kind: 'big', w: 10, flex: true }, pr = { name: 'Primary room', kind: 'big', w: 12, flex: true };
    if (p.fore) pr.name = 'Elders quorum room';
    const items = p.mid ? [rs, eq, way, suite] : wing ? [rs, lady, men, way, suite, pr] : p.stake ? [rs, lady, men, way, suite] : [rs, lady, men, way, pr];
    const lo = p.through ? 1 : a + 1, hi = p.through ? W - 2 : d - 1, wall = X1 + 1, B1 = L - 2;
    for (const r of pack(1 - wing, W - 2 + wing, items)) {
      if (r.kind === 'suite') {
        const m = B0 + Math.ceil((B1 - B0) / 2);
        add('High council room', 'council', B0, m - 1, r.a, r.b); door(wall, Math.max(lo, Math.min(hi, r.a + 2)), 'v');
        const n = r.a + 5; add("Stake clerk's office", 'clerk', m + 1, B1, r.a, n - 1); add("Stake president's office", 'office', m + 1, B1, n + 1, r.b);
        door(m + 2, r.a - 1, 'u'); door(m + 2, n, 'u'); continue;
      }
      add(r.name, r.kind, r.kind === 'hall' ? B0 - 1 : B0, B1, r.a, r.b, { front: 'b' });
      if (r.kind === 'hall') { door(L - 1, r.a + 1, 'v', { out: true, wide: true }); continue; }
      door(wall, r.kind === 'big' ? (r.a < cv ? Math.min(hi, r.b - 1) : Math.max(lo, r.a + 1)) : r.a + 2, 'v');
    }
  } else door(L - 1, (a + b) >> 1, 'v', { out: true }), door(L - 1, (c + d) >> 1, 'v', { out: true });
  return { L, W, s0, b, c, P, S0, S1, X0, X1, rooms, doors, entries, wing, bandAt: X1 + 1, foot: [[0, L - 1, b, c], [s0, L - 1, 0, W - 1], ...(wing ? [[X1 + 1, L - 1, -wing, W - 1 + wing]] : [])] };
}

// ---- choices left open are drawn from the seed
function decide(opts) {
  const R = rngFrom(opts.seed), pick = (k, list) => { const v = R.pick(list); return opts[k] && opts[k] !== 'any' ? opts[k] : v; };
  const o = { seed: opts.seed, furnish: opts.furnish !== false, type: pick('type', Object.keys(PLANS).filter(k => !PLANS[k].year && !PLANS[k].extra)) }, plan = PLANS[o.type], small = /calvert|creston|huber/.test(plan.family), corner = !!plan.corner, one = plan.extra;
  const mixed = R.chance(.2), look = R.pick(SUITS[plan.family]), blend = R.pick(Object.keys(LOOKS));
  const L = LOOKS[LOOKS[opts.look] ? opts.look : look];
  o.look = LOOKS[opts.look] ? opts.look : look;
  o.steeple = pick('steeple', plan.spire ? [plan.spire] : small ? ['roof'] : ['tower', 'tower', 'tower', 'roof']);
  o.height = pick('height', ['short', 'standard', 'standard', 'standard', 'tall']);
  o.rear = pick('rear', plan.tail ? [plan.tail] : corner ? ['dutch'] : small ? ['gable', 'gable', 'hip'] : ['hip', 'hip', 'gable']);
  o.mirror = pick('mirror', corner || one ? ['no'] : ['no', 'yes']) === 'yes';
  o.setup = pick('setup', ['ball', 'ball', 'seats', 'banquet']);
  o.lot = pick('lot', corner || one ? ['full'] : small ? ['one', 'one', 'sides'] : ['one', 'sides', 'sides', 'full']);
  const any = k => R.pick(Object.keys(DETAILS[k].opts)), wild = opts.look === 'mix' || (!LOOKS[opts.look] && mixed);
  for (const k of ['base', 'clad', 'siding', 'roofc', 'trim', 'door', 'land']) { const v = any(k), q = wild ? (k === 'land' || k === 'clad' ? LOOKS[blend][k] : v) : L[k]; o[k] = opts[k] && opts[k] !== 'any' ? opts[k] : one && k === 'land' ? 'shrubs' : q; }
  o.carpet = pick('carpet', corner ? ['gray'] : Object.keys(DETAILS.carpet.opts)); o.pew = pick('pew', corner ? ['oak'] : ['oak', 'oak', 'birch', 'spruce', 'dark_oak']);
  o.pave = pick('pave', corner ? ['asphalt'] : ['asphalt', 'asphalt', 'asphalt', 'concrete']); o.trees = pick('trees', corner ? ['oak'] : o.land === 'desert' ? ['none', 'oak'] : ['oak', 'birch', 'spruce', 'cherry']);
  o.cars = pick('cars', ['few', 'few', 'sunday', 'none']);
  o.pavilion = pick('pavilion', corner ? ['no'] : ['yes', 'no', 'no', 'no']) === 'yes'; o.shed = pick('shed', corner ? ['yes'] : ['yes', 'yes', 'no']) === 'yes';
  o.plan = { ...plan }; for (const [k, n] of corner || one ? [] : plan.family === 'calvert' ? [['ch', 1]] : [['ch', 1], ['gy', 2]]) o.plan[k] += R.int(0, n);
  o.flip = o.mirror ? 1 : 0;
  return o;
}
function materials(o) {
  const D = DETAILS, [roof, roofFull] = D.roofc.set[o.roofc], [trim, trimSlab] = D.trim.set[o.trim], [base, band] = BASES[o.base];
  return { base, band, siding: D.siding.set[o.siding], roof, roofFull, trim, trimSlab, door: D.door.set[o.door], carpet: o.carpet + '_wool', pew: o.pew, wood: o.pew + '_planks', drive: D.pave.set[o.pave], leaf: o.trees === 'none' ? 'oak' : o.trees };
}

const G = 3, F = 4, EAVE = F + 5;      // lawn layer, first layer of air indoors, lowest roof layer
function raise(o, furnish) {
  const A = layout(o.plan, rngFrom(o.seed + '/layout')), { L, W, b, c, s0 } = A, wing = A.wing || 0, fam = o.plan.family, calvert = fam === 'calvert', corner = !!o.plan.corner, soft = o.plan.soft, loop = o.plan.loop && o.lot !== 'none', fore = !!o.plan.fore, squat = !!(o.plan.low || A.high), along = calvert || fore, cv = A.cv ?? (W - 1) / 2, P = materials(o);
  const Q = rngFrom(o.seed + '/build'), base = () => Q.pick(P.base);

  // ---- the lot, in world cells
  const LOT = 21, tower = o.steeple === 'tower' && !A.flip, apart = APART.test(o.steeple), rear = (corner ? { none: 9, one: 21, sides: 21, full: 48 }[o.lot] : 9 + (o.lot === 'full' ? 13 : 0)) + (o.pavilion ? 14 : 0);
  const mw = loop ? 14 : corner ? { none: 9, one: 21, sides: 21, full: 28 }[o.lot] : along ? 9 : o.lot === 'none' ? 9 : LOT, me = loop ? 26 : corner ? 13 : along ? (apart ? 17 : 9) : o.lot === 'sides' || o.lot === 'full' ? LOT : 9, mf = loop ? 34 : corner ? 17 : along ? (o.lot === 'none' ? 10 : o.lot === 'one' ? 22 : 29) : apart ? 19 : 12, mb = loop ? 33 + (o.pavilion ? 14 : 0) : rear;
  const wide = along ? L : W + 2 * wing, deep = along ? W : L, sx = mw + wide + me, sz = mb + deep + mf;
  const ridge = EAVE + (soft ? 11 : A.high ? A.peak || 9 : (Math.floor(cv) + 1) >> 1), tall = { short: .7, standard: 1, tall: 1.35 }[o.height], sy = ridge + (tower ? 36 : 24) + (o.height === 'tall' ? 7 : 0);
  const cells = new Array(sx * sy * sz).fill(null), roofTag = new Uint8Array(cells.length), at = (x, y, z) => (y * sz + z) * sx + x;
  const MX = x => o.mirror ? sx - 1 - x : x;
  const spot = (u, v) => along ? [MX(mw + L - 1 - u), mb + v] : [MX(mw + wing + v), A.flip ? mb + u : mb + L - 1 - u];
  const DIR = along ? { f: 'east', b: 'west', r: 'south', l: 'north' } : A.flip ? { f: 'north', b: 'south', r: 'east', l: 'west' } : { f: 'south', b: 'north', r: 'east', l: 'west' }, BACK = { f: 'b', b: 'f', l: 'r', r: 'l' }, STEP = { f: [-1, 0], b: [1, 0], l: [0, -1], r: [0, 1] };
  const face = q => { const w = DIR[q] || q; return o.mirror ? FLIP[w] : w; };
  // Which side a door hangs on. In a pair the hinges go on the outside, so the handles meet in the middle.
  const LEFT = { north: [-1, 0], south: [1, 0], east: [0, -1], west: [0, 1] };
  const hang = (facing, u, v, mate) => { if (!mate) return 'left'; const [x, z] = spot(u, v), [a, b2] = spot(...mate), [i, j] = LEFT[face(facing)]; return a - x === i && b2 - z === j ? 'right' : 'left'; };
  let tag = 0;
  const inside = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < sx && y < sy && z < sz;
  const putW = (x, y, z, n, p) => { if (!inside(x, y, z)) return; const i = at(x, y, z); cells[i] = n === 'air' ? null : { n, p }; roofTag[i] = tag; };
  const getW = (x, y, z) => inside(x, y, z) ? cells[at(x, y, z)] : null;
  const put = (u, y, v, n, p) => { const [x, z] = spot(u, v); putW(x, y, z, n, p && p.facing ? { ...p, facing: face(p.facing) } : p && { ...p }); };
  const get = (u, y, v) => { const [x, z] = spot(u, v); return getW(x, y, z); };
  const fill = (u0, y0, v0, u1, y1, v1, n, p) => { for (let y = y0; y <= y1; y++) for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) put(u, y, v, typeof n === 'function' ? n(u, y, v) : n, p); };
  const fillW = (x0, y0, z0, x1, y1, z1, n, p) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) putW(x, y, z, n, p); };
  fillW(0, 0, 0, sx - 1, G - 1, sz - 1, 'dirt'); fillW(0, G, 0, sx - 1, G, sz - 1, 'grass_block');

  // ---- footprint and which room each cell belongs to
  const key = (u, v) => (u + 20) * 200 + v + 20, foot = new Set(), room = new Map();
  for (const [u0, u1, v0, v1] of A.foot) for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) foot.add(key(u, v));
  for (const r of A.rooms) for (let u = r.u0; u <= r.u1; u++) for (let v = r.v0; v <= r.v1; v++) if (!r.in || r.in(u, v)) room.set(key(u, v), r);
  const isIn = (u, v) => foot.has(key(u, v)), near = (u, v, f) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if ((i || j) && f(u + i, v + j)) return true; return false; };

  // ---- the roof, as a height in half blocks above the eaves. Regions overlap and the highest wins.
  const bay = along ? 0 : fam === 'creston' ? 4 : 7, inBay = v => !along && Math.abs(v - cv) <= bay, regions = [];
  if (A.high) {                                        // gables over the chapel and cultural center, standing over wings that are nearly flat
    if (A.spread) {                                    // wings of any outline: the roof rises with the distance from the edge
      const far = new Map(); let ring = []; for (const k of foot) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = k + i * 200 + j; if (!foot.has(q) && !far.has(q)) { far.set(q, 1); ring.push(q); } }
      for (let d = 2; ring.length; d++) { const next = []; for (const k of ring) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = k + i * 200 + j; if (foot.has(q) && !far.has(q)) { far.set(q, d); next.push(q); } } ring = next; }
      regions.push((u, v) => { const d = far.get(key(u, v)); return d ? Math.min(5, 2 + (d >> 1)) : null; }); for (const f of A.spread) regions.push(f);
    }
    for (const [u0, u1, v0, v1] of A.low) regions.push((u, v) => { const n = Math.min(u - u0 + 2, u1 - u + 2, v - v0 + 2, v1 - v + 2); return n < 1 ? null : Math.min(5, 2 + (n >> 1)); });
    A.high.forEach(([u0, u1, v0, v1, n0, k], i) => regions.push((u, v) => { const n = Math.min(v - v0 + 2, v1 - v + 2); return n < 1 || u > u1 + 1 || u < u0 - (i === 0 && !A.flip && Math.abs(v - cv) <= bay + 1 ? 2 : 1) ? null : n0 + Math.floor(n * k); }));
  } else regions.push((u, v) => {
    if (v < -1 || v > W || u > L) return null;
    if (o.plan.low) {                                       // a shallow gable down the middle, standing over wings that are nearly flat
      const mid = v >= b - 1 && v <= c + 1 && u <= A.S1 + 2; if (u < (mid ? (Math.abs(v - cv) <= bay + 1 ? -2 : -1) : s0 - 1)) return null;
      return mid ? 10 + Math.floor(Math.min(v - b + 2, c + 2 - v) * .75) : Math.min(5, 2 + (Math.min(v + 1, W - v, L - u, u - s0 + 2) >> 1));
    }
    const core = v >= b - 1 && v <= c + 1; if (u < (core ? (Math.abs(v - cv) <= bay + 1 && !along ? -2 : -1) : s0 - 1)) return null;
    const n = Math.min(v + 1, W - v), end = far => o.rear === 'hip' || (o.rear === 'dutch' && far < (o.plan.hip || 9)) ? Math.min(n, far) : n, ease = n => soft && n > 4 ? 4 + Math.floor((n - 4) * soft) : n;      // dutch: a skirt of hip roof with the gable standing on it
    return fore ? ease(end(Math.min(u + 1, L - u))) : end(L - u);
  });
  if (wing && !A.high) regions.push((u, v) => u < A.bandAt - 1 || u > L || v < -wing - 1 || v > W + wing ? null : Math.min(v + wing + 1, W + wing - v, u - A.bandAt + 1, L - u));
  if (loop) for (const m of [27, 88]) regions.push((u, v) => { const d = Math.min(v + 1, W - v); return d < 10 || Math.abs(u - m) > 2 ? null : 14 - Math.abs(u - m); });      // small dormers
  for (const e of A.entries) regions.push((u, v) => {
    const k = e.side < 0 ? -v : v - W + 1, m = e.u + .5, h = e.half + 1.5; if (k > e.deep + 1 || k < -cv || Math.abs(u - m) > h - .5) return null;
    return (e.broad ? 0 : e.half > 3 ? 2 : 1) + Math.floor(h - .5 - Math.abs(u - m)) - (calvert ? 1 : 0);
  });
  const roofN = (u, v) => { let n = null; for (const f of regions) { const q = f(u, v); if (q !== null && (n === null || q > n)) n = q; } return n; };
  const roofY = (u, v) => { const n = roofN(u, v); return n === null ? 0 : EAVE + (n >> 1); };

  // ---- walls
  const siding = o.clad === 'siding', brickFront = u => fam === 'creston' && u < 0;
  const skin = (u, y, v) => y === G ? 'smooth_stone' : siding && !brickFront(u) ? (y < F + 2 ? base() : y === F + 2 ? P.trim : P.siding) : y === F ? P.band : base();
  const roomTop = (u, v) => { const r = room.get(key(u, v)); if (!r) return 0; const cap = roofY(u, v) - 1; return /chapel|rostrum/.test(r.kind) ? Math.min(F + (A.cap || A.nave || (squat || soft ? 10 : 12)), cap - (A.nave ? 2 : 1)) : /gym|stage/.test(r.kind) ? Math.min(F + 9, cap) : F + 4; };
  for (const [u0, u1, v0, v1] of A.foot) for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) {
    fill(u, 0, v, u, G - 1, v, 'stone');
    const r = room.get(key(u, v)), outer = near(u, v, (i, j) => !isIn(i, j));
    if (r) {
      const top = roomTop(u, v), tile = /restroom|family|serving|font|sacrament/.test(r.kind) ? 'smooth_quartz' : /storage|mech/.test(r.kind) ? 'smooth_stone' : r.kind === 'gym' ? 'birch_planks' : corner && /hall|foyer/.test(r.kind) ? 'gray_wool' : r.kind === 'foyer' ? 'polished_andesite' : r.kind === 'class' || r.kind === 'big' || r.kind === 'hall' || r.kind === 'nursery' ? 'light_gray_wool' : P.carpet;
      put(u, G, v, tile); setTag(1); put(u, top, v, 'smooth_quartz'); if (A.nave && /chapel|rostrum/.test(r.kind)) for (let y = top + 1; y < roofY(u, v); y++) put(u, y, v, y === top + 1 ? 'smooth_quartz' : P.roofFull); setTag(0);      // solid up to a steep roof, so its steps leave no gaps
    } else if (outer) for (let y = G; y < roofY(u, v); y++) put(u, y, v, skin(u, y, v));
    else {
      let top = F + 4; near(u, v, (i, j) => { top = Math.max(top, roomTop(i, j)); }); top = Math.min(top, roofY(u, v) - 1);
      const dado = corner && near(u, v, (i, j) => /hall|foyer/.test(room.get(key(i, j))?.kind));                    // The Huber's halls are tan below, white above, with dark trim at the ceiling
      for (let y = G; y <= top; y++) put(u, y, v, dado && y === F ? 'oak_planks' : dado && y === F + 3 ? 'dark_oak_planks' : 'white_concrete');
    }
  }
  function setTag(t) { tag = t; }
  // the front steps forward around the middle, with tall blind windows like the published fronts
  const slit = (u, v, y0, y1) => { for (let y = y0; y <= y1; y++) { put(u, y, v, 'glass_pane'); } put(u, y0 - 1, v, P.trim); put(u, y1 + 1, v, P.trim); };
  if (!along && !A.flip) {
    for (let v = Math.ceil(cv - bay); v <= cv + bay; v++) for (let y = 0; y < roofY(-1, v); y++) put(-1, y, v, y < G ? 'stone' : skin(-1, y, v));
    if (o.plan.front) for (let v = cv - bay; v <= cv + bay; v++) {      // older plans: tall ribs, or brick panels in a pale frame, and no glass
      const d = Math.abs(v - cv), top = roofY(-1, v) - 1; for (let y = F + 1; y < top; y++) if (o.plan.front === 'ribs' ? d < 5 && d % 2 === 0 : o.plan.front === 'stone' ? d < 6 : o.plan.front === 'slabs' ? d > 1 && d < 5 : d === 1 || d === bay || (d && y > F + 4 + ((bay - d) >> 1))) put(-1, y, v, P.trim);
    } else for (const q of [-1, 1]) {
      const v = cv + q * (bay > 5 ? 5 : 2); slit(-1, v, F + 2, roofY(-1, v) - 4); for (let y = F + 1; y < roofY(-1, v) - 2; y++) put(0, y, v, 'white_concrete');
      const w = cv + q * (bay + 2); if (w > b && w < c) slit(0, w, F + 2, Math.min(F + 7, roofY(0, w) - 3));
    }
    if (!tower && !o.plan.front) { slit(-1, cv, F + 2, roofY(-1, cv) - 4); for (let y = F + 1; y < roofY(-1, cv) - 2; y++) put(0, y, cv, 'white_concrete'); }
  }

  if (A.wings) {                                       // the 1920s fronts: a framed door between tall windows, a round one in the gable, and pale corner blocks
    const u = L - 1, frame = (u, m) => { for (let y = F; y < F + 4; y++) for (const i of [-1, 0, 1]) put(u, y, m + i, P.trim); put(u, F + 2, m, 'glass_pane'); };
    for (const [v0, v1, m] of A.wings) {
      frame(u, m); for (const q of [-1, 1]) for (const i of [5, 6]) { put(u, F, m + q * i, P.trim); put(u, F + 5, m + q * i, P.trim); for (let y = F + 1; y < F + 5; y++) put(u, y, m + q * i, 'glass_pane'); }
      const y = roofY(u, m) - 4; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(u, y + i, m + j, P.trim); put(u, y, m, 'glass_pane'); put(u - 1, y, m, 'white_concrete');
      for (const v of [v0, v1]) for (let y = F; y < roofY(u, v); y++) if ((y - F) % 3 < 2) { put(u, y, v, P.trim); if ((y - F) % 3 === 0) put(u, y, v === v0 ? v + 1 : v - 1, P.trim); }
    }
    const [q, m] = A.porch; frame(q, m); for (const i of [-4, 4]) { for (let y = F + 1; y < F + 3; y++) put(q, y, m + i, 'glass_pane'); put(q, F + 3, m + i, P.trim); } for (const i of [-2, 2]) for (let y = F; y < roofY(q, m) - 1; y++) put(q, y, m + i, P.trim);
    for (let i = -2; i <= 2; i++) put(q, F + 4, m + i, P.trim);
  }
  for (const [u, v0, v1] of A.glass || []) for (let v = v0; v <= v1; v++) for (let y = F; y < F + 4; y++) put(u, y, v, y === F + 3 || (v - v0) % 3 === 0 ? P.trim : 'glass_pane');      // glass-fronted foyers

  // ---- entries: a gabled brick porch, or posts on the Calvert plans
  const outV = (side, k) => side < 0 ? -k : W - 1 + k, walks = [];
  for (const e of A.entries) {
    const u0 = e.u - e.half + 1, u1 = e.u + e.half, open = e.half > 3 ? 2 : 1, wv = outV(e.side, 0);
    if (e.broad) {                                     // a wide open gable on brick piers, over a tall white panel with glass in it
      for (let u = e.u - 4; u <= e.u + 5; u++) for (let k = 1; k <= e.deep; k++) { const v = outV(e.side, k); fill(u, 0, v, u, G - 1, v, 'stone'); put(u, G, v, 'smooth_stone'); if (k === e.deep && (u < e.u - 2 || u > e.u + 3)) for (let y = F; y < roofY(u, v); y++) put(u, y, v, base()); }
      for (let u = e.u - 2; u <= e.u + 3; u++) for (let y = F; y < roofY(u, wv) - 1; y++) put(u, y, wv, P.trim);
      for (const u of [e.u - 2, e.u - 1, e.u + 2, e.u + 3]) for (let y = F + 1; y < F + 3; y++) put(u, y, wv, 'glass_pane');
      for (const u of [e.u, e.u + 1]) put(u, F + 2, wv, 'glass_pane');
      A.doors.push({ u: e.u, v: wv, along: 'u', wide: true, out: true, entry: e }); const lv = outV(e.side, 1); put(e.u, roofY(e.u, lv) - 1, lv, 'lantern', { hanging: 'true' });
      // screened yards for the air conditioners: small ones beside the street entry, a long one behind
      const yard = (p0, p1, deep) => { for (let u = p0; u <= p1; u++) for (let k = 1; k <= deep; k++) { const v = outV(e.side, k), rim = u === p0 || u === p1 || k === deep; put(u, G, v, 'smooth_stone'); if (rim) fill(u, F, v, u, F + 1, v, P.trim); else if (k === 2 && (u - p0) % 3 === 2) put(u, F, v, 'iron_block'); } };
      if (loop && e.main) for (let u = e.u - 14; u <= e.u - 7; u++) for (let k = 1; k <= 3; k++) if (k === 3 || u === e.u - 14 || u === e.u - 7) { const v = outV(e.side, k); fill(u, G, v, u, F + 1, v, base); put(u, F + 2, v, P.trimSlab + '_slab', { type: 'bottom' }); }      // the brick screen by the street entry
      if (!corner) continue; if (e.side > 0) { yard(e.u - 11, e.u - 7, 3); yard(e.u + 8, e.u + 12, 3); } else yard(e.u + 23, e.u + 36, 4);
      continue;
    }
    for (let k = 1; k <= e.deep; k++) for (let u = u0; u <= u1; u++) {
      const v = outV(e.side, k); fill(u, 0, v, u, G - 1, v, 'stone'); put(u, G, v, 'smooth_stone');
      const pier = u - u0 < open - 0 || u1 - u < open, front = k === e.deep, top = roofY(u, v);
      if (e.porch) { if (front && (u === u0 || u === u1 || u === u0 + 2 || u === u1 - 2)) for (let y = F; y < F + 4; y++) put(u, y, v, P.trim); if (front) for (let y = F + 4; y < top; y++) put(u, y, v, y === F + 4 ? P.trim : siding ? P.siding : base()); }
      else {
        if ((pier && front) || u === u0 || u === u1) for (let y = F; y < top; y++) put(u, y, v, siding && y > F + 4 ? P.siding : y === F ? P.band : base());
        else if (front) for (let y = F + 4; y < top; y++) put(u, y, v, y === F + 4 ? P.trim : siding ? P.siding : base());
      }
      if (!front && !get(u, F + 4, v)) { setTag(1); put(u, F + 4, v, P.trim); setTag(0); }
    }
    for (const u of [e.u, e.u + 1]) { put(u, F + 2, wv, 'glass_pane'); put(u, F + 3, wv, P.trim); }
    if (e.half > 3) for (const u of [e.u - 1, e.u + 2]) { put(u, F, wv, P.trim); for (let y = F + 1; y < F + 3; y++) put(u, y, wv, 'glass_pane'); put(u, F + 3, wv, P.trim); }
    A.doors.push({ u: e.u, v: wv, along: 'u', wide: true, out: true, entry: e });
    put(e.u, F + 3, outV(e.side, 1), 'lantern', { hanging: 'true' });
  }

  // ---- windows, wherever a room has an outside wall
  const glaze = (u, v, y0, y1) => { put(u, y0 - 1, v, P.trim); put(u, y1 + 1, v, P.trim); for (let y = y0; y <= y1; y++) put(u, y, v, 'glass_pane'); };
  const doorAt = (u, v) => A.doors.some(q => Math.abs(q.u - u) + Math.abs(q.v - v) <= (q.wide ? 2 : 1) && (q.along === 'u' ? q.v === v : q.u === u));
  const porchAt = (u, v) => A.entries.some(e => u >= e.u - Math.min(e.half, 5) && u <= e.u + Math.min(e.half, 5) + 1 && (v <= 0 || v >= W - 1));
  for (const r of A.rooms) {
    if (/gym|stage|restroom|storage|mech|foyer|hall|font|library/.test(r.kind) && !(A.flip && r.kind === 'gym')) continue;
    const tallOne = /chapel|rostrum|gym/.test(r.kind);
    for (const s of ['f', 'b', 'l', 'r']) {
      const uu = s === 'f' ? r.u0 - 1 : r.u1 + 1, vv = s === 'l' ? r.v0 - 1 : r.v1 + 1, side = s === 'l' || s === 'r', [q0, q1] = side ? [r.u0, r.u1] : [r.v0, r.v1], n = q1 - q0 + 1;
      const cell = q => side ? [q, r.half ? cv + (s === 'l' ? -1 : 1) * (r.half(q) + 1) : vv] : [uu, q], beyond = q => { const [u, v] = cell(q); return [u + STEP[s][0], v + STEP[s][1]]; };
      if (tallOne && !side) { if (calvert && s === 'f') for (const v of [4, W - 5]) for (const i of [0, 1]) glaze(0, v < cv ? v + i : v - i, F + 1, F + 3); continue; }
      const size = r.kind === 'family' ? 1 : tallOne ? (along ? 2 : 3) : 2, count = Math.max(1, Math.floor((n - 1) / (tallOne ? 6 : 5)));
      for (let i = 0; i < count; i++) {
        const mid = q0 + Math.round(n * (i + .5) / count - size / 2), qs = Array.from({ length: size }, (_, k) => mid + k);
        if (qs.some(q => { const [u, v] = cell(q), [i2, j2] = beyond(q); return (r.in && room.get(key(u - STEP[s][0], v - STEP[s][1])) !== r) || isIn(i2, j2) || doorAt(u, v) || (porchAt(u, v) && side) || q < q0 || q > q1; })) continue;
        const y1 = tallOne && !along ? F + 7 : F + (r.kind === 'family' ? 2 : tallOne ? 3 : 2), y0 = r.kind === 'family' ? F + 2 : tallOne && !along ? F + 2 : F + 1;
        for (const q of qs) glaze(...cell(q), y0, y1);
      }
    }
  }

  // ---- doors
  const keep = new Set(), start = []; for (const [u0, u1, v0, v1] of A.keep || []) for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) keep.add(key(u, v));
  for (const q of A.doors) {
    const list = q.wide ? [0, 1] : [0], dir = q.along === 'u' ? 'r' : 'b', [du, dv] = q.along === 'u' ? [1, 0] : [0, 1], [nu, nv] = STEP[dir];
    for (const i of list) {
      const u = q.u + du * i, v = q.v + dv * i, w = q.out ? P.door : q.closet ? 'birch' : corner ? 'dark_oak' : P.pew, hinge = hang(dir, u, v, q.wide && [q.u + du * (1 - i), q.v + dv * (1 - i)]);
      for (const h of ['lower', 'upper']) put(u, h === 'lower' ? F : F + 1, v, w + '_door', { half: h, facing: dir, hinge, open: 'false' });
      for (const k of [-3, -2, -1, 1, 2, 3]) if (Math.abs(k) < 3 || q.entry) keep.add(key(u + nu * k, v + nv * k));
      put(u, G, v, 'smooth_stone');
    }
    if (q.out) {
      const out = isIn(q.u + nu, q.v + nv) ? -1 : 1, d = q.entry ? q.entry.deep + 1 : 1; walks.push({ q, out: out < 0 ? BACK[dir] : dir });
      if (!q.entry) { setTag(1); for (const i of [-1, ...list, list.length]) put(q.u + du * i + nu * out, F + 2, q.v + dv * i + nv * out, P.trimSlab + '_slab', { type: 'bottom' }); setTag(0); }
      if (q.entry?.main || q.main) start.push(q.u + nu * out * d, q.v + nv * out * d);
    }
  }

  // ---- lay the roof
  setTag(1);
  for (let u = -8; u <= L + 1; u++) for (let v = -wing - 6; v <= W + wing + 6; v++) {
    const n = roofN(u, v); if (n === null) continue;
    const y = EAVE + (n >> 1), odd = n % 2, around = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => roofN(u + i, v + j)), edge = around.includes(null), wall = isIn(u, v) && near(u, v, (i, j) => !isIn(i, j));
    const rake = o.rear === 'dutch' && [-1, 1].some(i => { const q = roofN(u + i, v); return q !== null && n - q > 2; });         // white edge on the small gables
    if (odd && wall && !edge) put(u, y, v, P.roofFull); else put(u, y, v, (edge || rake ? P.trimSlab : P.roof) + '_slab', { type: odd ? 'top' : 'bottom' });
    const low = Math.min(n, ...around.filter(q => q !== null)); if (n - low > 1) for (let i = EAVE + (low >> 1); i < y; i++) if (!get(u, i, v)) put(u, i, v, A.nave && u < A.P ? P.roofFull : squat ? base() : siding ? P.siding : P.trim);
  }
  if (o.rear === 'dutch') for (const u of fore ? [(o.plan.hip || 9) - 1, L - (o.plan.hip || 9)] : [L - 9]) for (const y of [ridge - 4, ridge - 3]) if (get(u, y, cv)) put(u, y, cv, 'spruce_planks');      // louver
  setTag(0);

  // ---- steeple: a square base, a louvered belfry and a plain tapering spire
  const box = (uc, vc, r, y0, y1, n, skipCorner) => { for (let y = y0; y <= y1; y++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (!(skipCorner && Math.abs(i) === r && Math.abs(j) === r)) put(uc + i, y, vc + j, typeof n === 'function' ? n(i, y, j) : n); };
  if (o.steeple !== 'none' && !apart) {
    const r = tower ? 3 : 2, uc = tower ? -1 : o.plan.steepleAt ? o.plan.steepleAt : fore ? A.entries[0].u + 1 : along ? 6 : fam === 'creston' ? 12 : A.flip ? L - 5 : A.nave ? 2 : 6, S = P.trim, top = ridge + (tower ? 3 : fore || A.nave ? 0 : 2), spire = n => Math.max(1, Math.round(n * tall)); setTag(2);
    if (tower) {
      for (let y = 0; y <= top; y++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
        const u = uc + i, v = cv + j; if (u > 0 && y < roofY(u, v)) continue;        // inside the building it only shows above the roof
        if (Math.abs(i) === r || Math.abs(j) === r || y < F) { setTag(y > EAVE && u > 0 ? 2 : 0); put(u, y, v, y < G ? 'stone' : skin(u < 0 ? -1 : u, y, v)); } else put(u, y, v, 'air');
      }
      setTag(0); for (const j of [-1, 0, 1]) for (let y = F + 1; y < top - 1; y++) put(uc - r, y, cv + j, j || (y - F) % 5 === 0 ? S : 'glass_pane');
      for (let y = F + 1; y < top - 1; y++) put(uc - r + 1, y, cv, 'white_concrete');
    } else { box(uc, cv, r, roofY(uc, cv - r) + (A.nave ? 1 : -1), top, fore || A.nave ? S : siding ? P.siding : (i, y, j) => base()); }
    setTag(2);
    let y = top + 1; box(uc, cv, r, y, y + 1, S); y += 2; box(uc, cv, r, y, y, (i, _, j) => Math.max(Math.abs(i), Math.abs(j)) === r ? 'air' : S);
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.max(Math.abs(i), Math.abs(j)) === r) put(uc + i, y, cv + j, P.trimSlab + '_slab', { type: 'bottom' });
    y++; const h = spire(tower ? 5 : 3); box(uc, cv, r - 1, y, y + h - 1, (i, yy, j) => (i === 0 || j === 0) && Math.max(Math.abs(i), Math.abs(j)) === r - 1 && yy < y + h - 1 ? 'black_concrete' : S); y += h;
    box(uc, cv, r, y, y, (i, _, j) => S); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.max(Math.abs(i), Math.abs(j)) === r) put(uc + i, y, cv + j, P.trimSlab + '_slab', { type: 'bottom' }); y++;
    if (tower) { const q = spire(2); box(uc, cv, 2, y, y + q - 1, S, true); y += q; }
    const q1 = spire(tower ? 3 : 2), q2 = spire(tower ? 4 : 3), q3 = spire(tower ? 5 : 3);
    box(uc, cv, 1, y, y + q1 - 1, S); y += q1; box(uc, cv, 1, y, y + q2 - 1, S, true); y += q2; box(uc, cv, 0, y, y + q3 - 1, S); y += q3; put(uc, y, cv, 'lightning_rod', { facing: 'up' });
    setTag(0);
  }

  // ---- what is built in: rostrum, platform, folding wall, font
  const by = k => A.rooms.filter(r => r.kind === k), ros = by('rostrum')[0], chap = by('chapel')[0], gym = by('gym')[0], stage = by('stage')[0];
  const stairs = (u, y, v, up, n) => put(u, y, v, n + '_stairs', { facing: up, half: 'bottom', shape: 'straight' });
  const within = (r, u0, y, v0, u1, v1, n) => { for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) if (!r.in || r.in(u, v)) put(u, y, v, n); };
  within(ros, ros.u0, F, ros.v0, ros.u1 - 1, ros.v1, P.wood); within(ros, ros.u0, G, ros.v0, ros.u1 - 1, ros.v1, 'stone');
  for (const v of [ros.v0, ros.v0 + 1, ros.v1 - 1, ros.v1]) stairs(ros.u1, F, v, 'f', P.pew);
  for (let v = ros.v0; v <= ros.v1; v++) for (let y = F + 1; y < F + 4; y++) if (calvert && get(0, y, v)?.n !== 'glass_pane') put(0, y, v, 'white_concrete');
  if (corner) {                                        // The Huber: a white wall with a tall lit recess, an oak front to the stand, and a lit glass panel overhead
    const m = Math.floor(cv); for (let v = m - 4; v <= m + 4; v++) if (v !== m) for (let y = F + 1; y < roomTop(ros.u0, v); y++) put(ros.u0, y, v, 'smooth_quartz');
    for (let y = F + 5; y <= F + 9; y++) put(ros.u0 - 1, y, m, 'sea_lantern'); for (let y = F + 10; y < roomTop(ros.u0, m); y++) put(ros.u0, y, m, 'smooth_quartz');
    setTag(1); for (let u = chap.u0; u <= chap.u1 - 3; u++) for (let v = m - 2; v <= m + 2; v++) { const rim = Math.abs(v - m) === 2 || u === chap.u0 || u === chap.u1 - 3 || (u - chap.u0) % 4 === 0; put(u, roomTop(u, v), v, rim ? 'oak_planks' : 'sea_lantern'); } setTag(0);
  } else if (!calvert) for (let v = ros.v0; v <= ros.v1; v++) for (let y = F + 1; y <= F + 4; y++) if (!inFrontWindow(v) && (!ros.in || ros.in(ros.u0, v))) put(ros.u0, y, v, P.wood);        // paneling behind the choir
  function inFrontWindow(v) { return !fore && get(0, F + 3, v)?.n === 'glass_pane'; }
  const pipes = v => Math.abs(v - cv) <= 3; if (!calvert && !corner) for (let v = ros.v0; v <= ros.v1; v++) if (pipes(v)) for (let y = F + 1; y <= F + 8 - Math.abs(v - cv); y++) put(ros.u0, y, v, y > F + 3 && (v - Math.floor(cv)) % 2 === 0 ? 'iron_block' : P.wood);
  if (gym) {                                          // the folding wall between chapel and cultural center, with a pair of doors in it
    const shut = o.setup !== 'seats'; for (const [u, g0, g1] of A.folds || [[A.P, gym.v0, gym.v1]]) {
    for (let v = g0; v <= g1; v++) for (let y = F; y <= F + 8; y++) if (y < F + 5) {
      const stacked = v - g0 < 2 || g1 - v < 2; put(u, y, v, shut || stacked ? (v % 2 ? P.wood : 'stripped_birch_log') : 'air', (shut || stacked) && v % 2 === 0 ? { axis: 'y' } : undefined);
    }
    for (let v = g0; v <= g1; v++) put(u, G, v, 'smooth_stone');
    if (shut) { for (const i of [0, 1]) for (const h of ['lower', 'upper']) put(u, h === 'lower' ? F : F + 1, Math.floor(cv) + i, P.pew + '_door', { half: h, facing: 'b', hinge: hang('b', u, Math.floor(cv) + i, [u, Math.floor(cv) + 1 - i]), open: 'false' }); }
    for (const i of [0, 1]) for (const k of [-2, -1, 1, 2]) keep.add(key(u + k, Math.floor(cv) + i));
    }
  }
  if (stage) {
    const at = k => A.flip ? stage.u1 - k : stage.u0 + k;       // k steps back from its front edge, which faces the hall
    within(stage, stage.u0, G, stage.v0, stage.u1, stage.v1, 'stone'); within(stage, stage.u0, F, stage.v0, stage.u1, stage.v1, P.wood);
    fill(at(0), F + 6, stage.v0, at(0), F + 9, stage.v1, 'white_concrete'); fill(at(1), F + 5, stage.v0, at(1), F + 5, stage.v1, 'red_wool');
    for (const v of [stage.v0, stage.v1]) fill(at(1), F + 1, v, at(1), F + 4, v, 'red_wool');
    for (const v of [stage.v0 + 1, stage.v0 + 2, stage.v1 - 2, stage.v1 - 1]) { stairs(at(-1), F, v, A.flip ? 'f' : 'b', P.pew); keep.add(key(at(-1), v)); keep.add(key(at(-2), v)); keep.add(key(at(0), v)); }
  }
  for (const r of by('font')) {
    const u0 = r.u0 + (r.u1 - r.u0 > 5 ? 1 : 0), u1 = u0 + 3, v0 = r.v1 - r.v0 > 5 ? r.v0 + 1 : r.v0, v1 = Math.min(r.v1, v0 + 3);
    fill(u0, 1, v0, u1, G, v1, 'smooth_quartz'); fill(u0 + 1, G - 1, v0 + 1, u1 - 1, G, v1 - 1, 'water'); if (v1 - v0 < 3) fill(u0 + 1, G - 1, v0 + 1, u1, G, v1 - 1, 'water');
    r.pool = [u0, u1, v0, v1]; for (let v = v0; v <= v1; v++) put(u0, F, v, 'glass_pane');
  }

  // The Huber's foyers: angled corners at the hall, and a raised light well in the ceiling with an oak beam across it
  if (corner) for (const r of by('foyer')) {
    const mouth = r.side > 0 ? r.v0 : r.v1, s = r.side; for (const u of [r.u0, r.u1]) for (let y = F; y < F + 4; y++) put(u, y, mouth, y === F ? 'oak_planks' : y === F + 3 ? 'dark_oak_planks' : 'white_concrete');
    const v0 = Math.min(mouth + s * 2, mouth + s * 6), v1 = v0 + 4, well = (u, v) => u > r.u0 && u < r.u1 && v >= v0 && v <= v1 && !((u === r.u0 + 1 || u === r.u1 - 1) && (v === v0 || v === v1)), mid = (v0 + v1) >> 1;
    setTag(1);
    for (let u = r.u0; u <= r.u1; u++) for (let v = v0 - 1; v <= v1 + 1; v++) {
      if (well(u, v)) { put(u, F + 4, v, v === mid ? 'oak_planks' : 'air'); put(u, F + 5, v, 'air'); put(u, F + 6, v, 'air'); put(u, F + 7, v, u > r.u0 + 2 && u < r.u1 - 2 ? 'sea_lantern' : 'smooth_quartz'); }
      else if (near(u, v, well)) { if (get(u, F + 4, v)?.n === 'smooth_quartz') put(u, F + 4, v, 'oak_planks'); for (let y = F + 5; y < F + 8; y++) if (!get(u, y, v)) put(u, y, v, 'white_concrete'); }
    }
    setTag(0);
  }

  // ---- heating and cooling: hollow white concrete ducts in the attic, one layer above the hall ceilings. The run starts over the
  // furnace, follows the middle of the halls, and branches to an iron trapdoor vent in every room. Low rooms are fed through the
  // ceiling; the chapel, cultural center and platform have high ceilings, so theirs are high in the side walls.
  const DY = F + 5, ducts = [], vents = [], AIR = 'white_concrete';
  {
    const K = 200, U0 = 20, id = (u, v) => (u + U0) * K + v + U0, uOf = i => Math.floor(i / K) - U0, vOf = i => i % K - U0, can = new Map(), halls = by('hall');
    const clear = (u, v) => isIn(u, v) && !get(u, DY, v) && !get(u, DY + 1, v) && roofY(u, v) > DY + 1 && isFull(get(u, DY - 1, v)?.n) && !near(u, v, (i, j) => !isIn(i, j) || roofY(i, j) <= DY);
    const middle = (u, v) => halls.some(h => { const wide = h.v1 - h.v0 > h.u1 - h.u0; return wide ? u === (h.u0 + h.u1) >> 1 && v >= h.v0 && v <= h.v1 : v === (h.v0 + h.v1) >> 1 && (h.name !== 'Rear entry' || u >= h.u0); });
    for (const [u0, u1, v0, v1] of A.foot) for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) if (clear(u, v)) can.set(id(u, v), middle(u, v) ? 1 : 3);
    const mech = by('mech').sort((p, q) => (q.name === 'Mechanical room') - (p.name === 'Mechanical room'));
    let heat = null; for (const r of mech) { const spots = []; for (let u = r.u0; u <= r.u1; u++) for (let v = r.v0; v <= r.v1; v++) if (can.has(id(u, v)) && !keep.has(key(u, v))) spots.push([[...A.doors].reduce((m, q) => Math.min(m, Math.abs(q.u - u) + Math.abs(q.v - v)), 99) + (u === r.u0 || u === r.u1 ? 3 : 0), u, v]); spots.sort((p, q) => q[0] - p[0] || p[1] - q[1] || p[2] - q[2]); if (spots[0] && !heat) heat = spots[0].slice(1); }
    if (heat) {
      // cheapest way from the furnace to everywhere at once, so every branch joins the same main run
      const cost = new Map([[id(...heat), 0]]), from = new Map(), rows = [[id(...heat)]];
      for (let c = 0; c < rows.length; c++) for (const i of rows[c] || []) { if (cost.get(i) !== c) continue; for (const d of [K, -K, 1, -1]) { const j = i + d, w = can.get(j); if (w === undefined) continue; const t = c + w; if (t < (cost.get(j) ?? 1e9)) { cost.set(j, t); from.set(j, i); (rows[t] ||= []).push(j); } } }
      const air = new Set(), run = i => { for (; i !== undefined && !air.has(i); i = from.get(i)) air.add(i); };
      const tell = (r, u, y, v) => vents.push([r, u, y, v]), lampSpots = r => { const l = new Set(); for (let u = r.u0 + Math.min(2, (r.u1 - r.u0) >> 1); u <= r.u1; u += 5) for (let v = r.v0 + Math.min(3, (r.v1 - r.v0) >> 1); v <= r.v1; v += 6) l.add(id(u, v)); return l; };
      setTag(5);
      for (const r of A.rooms) {
        if (/storage|mech/.test(r.kind)) continue; const nu = r.u1 - r.u0 + 1, nv = r.v1 - r.v0 + 1;
        if (/chapel|gym|stage/.test(r.kind)) {
          const n = r.kind === 'stage' ? 1 : nu > 15 ? 3 : 2, sides = calvert ? [] : A.high ? [[r.v0 - 1, r.v0 - 2, 0, 'l'], [r.v1 + 1, r.v1 + 2, 0, 'r']] : [[b, b - 1, k => k, 'l'], [c, c + 1, k => k, 'r']];
          if (calvert) { const u = r.u1 + 1, v = Math.floor(cv); if (cost.has(id(u + 1, v)) && isFull(get(u, DY, v)?.n)) { run(id(u + 1, v)); put(u, DY, v, 'iron_trapdoor', { facing: 'b', half: 'bottom', open: 'true' }); tell(r, u, DY, v); } }
          for (const [wall0, attic0, , away] of sides) for (let i = 0; i < n; i++) {
            const at = u => r.half ? [1, 2].map(k => cv + (away === 'l' ? -1 : 1) * (r.half(u) + k)) : [wall0, attic0];
            const aim = r.u0 + nu * (i + .5) / n; let best = null;
            for (let u = r.u0 + 1; u < r.u1; u++) { const [wall, attic] = at(u), inner = 2 * wall - attic; if (!cost.has(id(u, attic)) || !isFull(get(u, DY, wall)?.n) || get(u, DY, inner) || room.get(key(u, inner)) !== r) continue; const s = Math.abs(u - aim); if (s < nu / n / 2 + 1 && (!best || s < best[0])) best = [s, u]; }
            if (best) { const [wall, attic] = at(best[1]); run(id(best[1], attic)); put(best[1], DY, wall, 'iron_trapdoor', { facing: away, half: 'bottom', open: 'true' }); tell(r, best[1], DY, wall); }
          }
          continue;
        }
        if (r.kind === 'rostrum') continue;                // open to the chapel
        const long = Math.max(nu, nv), n = r.kind === 'hall' ? Math.max(1, Math.round(long / 16)) : nu * nv > 95 ? 2 : 1, lamps = lampSpots(r);
        for (let i = 0; i < n; i++) {
          const f = (i + .5) / n, au = nu >= nv ? r.u0 + nu * f - .5 : (r.u0 + r.u1) / 2, av = nu >= nv ? (r.v0 + r.v1) / 2 : r.v0 + nv * f - .5; let best = null;
          for (let u = r.u0; u <= r.u1; u++) for (let v = r.v0; v <= r.v1; v++) { if (room.get(key(u, v)) !== r || !cost.has(id(u, v)) || lamps.has(id(u, v)) || !isFull(get(u, DY - 1, v)?.n)) continue; const s = Math.hypot(u - au, v - av); if (!best || s < best[0]) best = [s, u, v]; }
          if (best) { const [, u, v] = best; run(id(u, v)); put(u, DY - 1, v, 'iron_trapdoor', { facing: 'f', half: 'bottom', open: 'false' }); tell(r, u, DY - 1, v); }
        }
      }
      // The larger plans also have grilles in the chapel and cultural center ceilings: rows between the lights, three together down the
      // middle and one toward each side. The Huber is narrower, and its lit panel takes the place of the middle ones. Their ducts lie on top of those ceilings, fed by a riser from the run over the side halls.
      const STEPS = [[0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]], loft = new Map(), dig = (u, y, v) => loft.set([u, y, v].join(), [u, y, v]);
      if (/granger|vineyard|heritage|huber|brower|cody/.test(fam)) {
        const m = Math.floor(cv), hall = by('gym')[0], nave = by('chapel')[0], off = r => !corner ? 5 : r === nave ? 4 : 2, gy = roomTop(hall.u0, m) + 1, cy = roomTop(nave.u1, m) + 1, open = (u, y, v) => isIn(u, v) && y < roofY(u, v) && !get(u, y, v);
        const span = (a, b2) => Array.from({ length: Math.abs(b2 - a) + 1 }, (_, i) => a + i * Math.sign(b2 - a)), rowsOf = (r, first, step, y) => span(r.u0, r.u1 - 2).filter(u => u - r.u0 >= first && (u - r.u0 - first) % step === 0 && span(r.v0 + off(r), r.v1 - off(r)).every(v => roomTop(u, v) === y - 1 && open(u, y, v)));
        const gymRows = rowsOf(hall, 6, 6, gy), chapelRows = rowsOf(nave, 4, 5, cy); let up = null;
        for (const [attic, edge] of [[b - 1, hall.v0 + off(hall)], [c + 1, hall.v1 - off(hall)]]) for (let u = hall.u0 + 1; u < hall.u1; u++) {      // in line with a row where it can be
          if (!cost.has(id(u, attic)) || !span(DY + 1, gy).every(y => open(u, y, attic)) || !span(attic, edge).every(v => open(u, gy, v))) continue;
          const s = cost.get(id(u, attic)) + (gymRows.includes(u) ? 0 : 60); if (!up || s < up[0]) up = [s, u, attic];
        }
        if (up) {
          const [, u0, attic] = up, step = hall.u0; run(id(u0, attic)); for (const y of span(DY + 1, gy)) dig(u0, y, attic); for (const v of span(attic, m)) dig(u0, gy, v);
          for (const u of span(step, Math.max(u0, ...gymRows))) dig(u, gy, m);
          if (chapelRows.length) { for (const y of span(gy, cy)) dig(step, y, m); for (const u of span(step, chapelRows[0])) dig(u, cy, m); }
          setTag(6);
          for (const [r, rows, y] of [[nave, chapelRows, cy], [hall, gymRows, gy]]) for (const u of rows) {
            for (const v of span(r.v0 + off(r), r.v1 - off(r))) dig(u, y, v);
            for (const v of [r.v0 + off(r), m - 1, m, m + 1, r.v1 - off(r)]) { if (get(u, y - 1, v)?.n !== 'smooth_quartz') continue; put(u, y - 1, v, 'iron_trapdoor', { facing: 'f', half: 'bottom', open: 'false' }); tell(r, u, y - 1, v); }
          }
          setTag(5);
        }
      }
      // The older plans have too little room under their wing roofs for that riser, so each run looks for its own way through the attic,
      // from the vents in the ceiling to the nearest low duct or to a run that is already there.
      if (squat || soft) for (const r of [...by('gym'), ...by('chapel')]) {
        const m = (r.v0 + r.v1) >> 1, y0 = roomTop(r.u0 + 1, m) + 1, [first, step] = r.kind === 'gym' ? [6, 6] : [4, 5], half = Math.min(r.v1 - r.v0 > 30 ? 11 : 6, ((r.v1 - r.v0) >> 1) - 2);
        const open = (u, y, v) => isIn(u, v) && y > DY && y < roofY(u, v) && !get(u, y, v), snug = (u, y, v) => open(u, y, v) && STEPS.every(([i, , j]) => get(u + i, y, v + j) || y < roofY(u + i, v + j)), flat = (u, d) => [-d, d].every(q => roomTop(u, m + q) === y0 - 1 && open(u, y0, m + q));
        const rows = []; let reach = half; for (let u = r.u0 + first; u < r.u1 - 1; u += step) { let d = 0; while (d < half && flat(u, d + 1)) d++; if (d > 3 && flat(u, 0)) { rows.push(u); reach = Math.min(reach, d); } }
        if (!rows.length) continue;
        const own = []; for (let u = rows[0]; u <= rows[rows.length - 1]; u++) own.push([u, y0, m]); for (const u of rows) for (let d = -reach; d <= reach; d++) own.push([u, y0, m + d]);
        const from = new Map(own.map(q => [q.join(), null])), todo = [...own]; let end = null;
        for (let i = 0; i < todo.length && !end; i++) { const [u, y, v] = todo[i]; for (const [a, h, q] of STEPS) { const n = [u + a, y + h, v + q], k = n.join(); if (from.has(k)) continue; if (loft.has(k) || (n[1] === DY && h < 0 && cost.has(id(n[0], n[2])))) { from.set(k, [u, y, v]); end = n; break; } if (snug(...n)) { from.set(k, [u, y, v]); todo.push(n); } } }
        if (!end) continue;
        if (!loft.has(end.join())) run(id(end[0], end[2])); for (let q = from.get(end.join()); q; q = from.get(q.join())) dig(...q); for (const q of own) dig(...q);
        setTag(6); for (const u of rows) for (const v of [m - reach, m - 1, m, m + 1, m + reach]) { if (get(u, y0 - 1, v)?.n !== 'smooth_quartz') continue; put(u, y0 - 1, v, 'iron_trapdoor', { facing: 'f', half: 'bottom', open: 'false' }); tell(r, u, y0 - 1, v); } setTag(5);
      }
      // sides and lid round the empty channel
      for (const i of air) { const u = uOf(i), v = vOf(i); ducts.push([u, DY, v]); for (let a = -1; a <= 1; a++) for (let q = -1; q <= 1; q++) { if (!air.has(id(u + a, v + q)) && !get(u + a, DY, v + q)) put(u + a, DY, v + q, AIR); if (!get(u + a, DY + 1, v + q)) put(u + a, DY + 1, v + q, AIR); } }
      for (const [u, y, v] of loft.values()) put(u, y, v, 'air');
      for (const [u, y, v] of loft.values()) { ducts.push([u, y, v]); for (const [i, h, j] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]]) { const q = [u + i, y + h, v + j]; if (loft.has(q.join()) || (q[1] === DY && air.has(id(q[0], q[2]))) || get(...q)) continue; setTag(h > 0 ? 7 : 6); put(...q, AIR); } }
      setTag(5);
      put(heat[0], F, heat[1], 'blast_furnace', { facing: 'f', lit: 'false' }); for (let y = F + 1; y < DY; y++) put(heat[0], y, heat[1], 'iron_block');
      setTag(0);
    }
  }

  // ---- furniture
  const count = { rostrum: 0, chapel: 0, gym: 0, stage: 0, class: 0, big: 0, other: 0 };
  if (furnish) fit();
  function fit() {
    const Z = rngFrom(o.seed + '/rooms');
    for (const r of A.rooms) {
      const y = /rostrum|stage/.test(r.kind) ? F + 1 : F, inR = (u, v) => u >= r.u0 && u <= r.u1 && v >= r.v0 && v <= r.v1 && (!r.in || r.in(u, v));
      const free = (u, v, yy = y) => inR(u, v) && !keep.has(key(u, v)) && !get(u, yy, v) && !(r.pool && u >= r.pool[0] && u <= r.pool[1] && v >= r.pool[2] && v <= r.pool[3]);
      const add = (u, v, n, p, h = 0) => { if (!(h ? inR(u, v) && !get(u, y + h, v) : free(u, v))) return false; put(u, y + h, v, n, p); return true; };
      const seat = (u, v, back, n = P.pew) => { if (add(u, v, n + '_stairs', { facing: back, half: 'bottom', shape: 'straight' })) { count[r.kind in count ? r.kind : 'other']++; return true; } return false; };
      const table = (u, v, n = P.pew) => add(u, v, n + '_slab', { type: 'top' });
      const lampAt = (u, v, top) => inR(u, v) && put(u, top, v, 'lantern', { hanging: 'true' });
      // a room seen from its front wall: a runs along the wall, d away from it
      const frame = dir => { const side = dir === 'l' || dir === 'r'; return { w: side ? r.u1 - r.u0 + 1 : r.v1 - r.v0 + 1, d: side ? r.v1 - r.v0 + 1 : r.u1 - r.u0 + 1, at: (a, q) => dir === 'f' ? [r.u0 + q, r.v0 + a] : dir === 'b' ? [r.u1 - q, r.v0 + a] : dir === 'l' ? [r.u0 + a, r.v0 + q] : [r.u0 + a, r.v1 - q], back: BACK[dir], dir, L: side ? 'f' : 'l', R: side ? 'b' : 'r' }; };
      const board = (X, n) => { const s = (X.w - n) >> 1; for (let a = s; a < s + n; a++) { const [u, v] = X.at(a, 0), [i, j] = STEP[X.dir]; if (isFull(get(u + i, y + 1, v + j)?.n)) add(u, v, 'warped_trapdoor', { facing: X.back, half: 'bottom', open: 'true' }, 1); } };
      const doorsHere = A.doors.filter(q => near(q.u, q.v, inR)), mu = (r.u0 + r.u1) / 2, mv = (r.v0 + r.v1) / 2;
      const calm = () => { const q = doorsHere[0]; if (r.front) return r.front; if (!q) return 'f'; return q.along === 'u' ? (q.u < mu ? 'b' : 'f') : (q.v < mv ? 'r' : 'l'); };      // a wall without the door in it
      const K = r.kind;

      if (K === 'rostrum') {
        const m = Math.floor(cv), front = r.u1 - 1, first = ros.u0 + (calvert ? 0 : 1), choir = Math.max(1, Math.floor((front - first - 3) / 2));
        for (let i = 0; i < choir; i++) for (let v = r.v0 + 2; v <= r.v1 - 2; v++) if (Math.abs(v - cv) > .6 || i === 0) seat(first + i * 2, v, 'f');
        if (front - first > 5) for (const i of [-4, -3, -2, 2, 3, 4]) seat(front - 2, m + i, 'f');
        put(front, y, m, P.wood); add(front, m, 'lectern', { facing: 'f', has_book: 'false', powered: 'false' }, 1); add(front, m - 1, P.pew + '_slab', { type: 'top' }); add(front, m + 1, P.pew + '_slab', { type: 'top' });
        if (corner) for (let v = r.v0 + 6; v <= r.v1 - 5; v++) add(front, v, P.wood);
        const sv = r.v0 + 1; for (let v = sv + 1; v < sv + 5; v++) { if (table(front, v, 'smooth_quartz')) add(front, v, 'white_carpet', undefined, 1); }
        const ov = r.v1 - 4; add(front, ov, 'dark_oak_planks'); add(front, ov + 1, 'dark_oak_planks'); add(front, ov, 'black_carpet', undefined, 1); add(front, ov + 1, 'black_carpet', undefined, 1);      // organ console
      } else if (K === 'chapel') {
        const w = r.v1 - r.v0 + 1, side = calvert ? 0 : Math.floor((w - 5) * .24);
        for (let u = r.u0 + 2; u <= r.u1 - 2; u += 2) for (let v = r.v0; v <= r.v1; v++) {
          const i = v - r.v0, j = r.v1 - v; if (side ? (i === 0 || j === 0 || i === side + 1 || j === side + 1 || i === side + 2 || j === side + 2) && w > 18 || (w <= 18 && (i === side + 1 || j === side + 1)) : i === 0 || j === 0 || Math.abs(v - cv) < 1) continue;
          seat(u, v, 'b');
        }
        for (let u = r.u0 + 2; u <= r.u1; u += 5) for (const v of calvert ? [cv] : r.half ? [cv - 7, cv, cv + 7] : corner ? [r.v0 + 3, r.v1 - 3] : [r.v0 + 4, Math.floor(cv), r.v1 - 4]) lampAt(u, v, roomTop(u, v) - 1);
      } else if (K === 'gym') {
        // the court runs front to back, or side to side where the room lies crosswise
        const x = !!A.high && r.v1 - r.v0 > r.u1 - r.u0, [u0, u1, v0, v1] = x ? [r.v0 + 1, r.v1 - 1, r.u0 + 1, r.u1 - 1] : [r.u0 + 1, r.u1 - 1, r.v0 + 1, r.v1 - 1], m = x || A.flip ? (v0 + v1) >> 1 : Math.floor(cv), mid = (u0 + u1) >> 1, set = (u, y, v, n, p) => x ? put(v, y, u, n, p) : put(u, y, v, n, p), line = (u, v, n = 'white_concrete') => (x ? inR(v, u) : inR(u, v)) && set(u, G, v, n);
        for (let u = u0; u <= u1; u++) { line(u, v0); line(u, v1); } for (let v = v0; v <= v1; v++) { line(u0, v); line(u1, v); line(mid, v); }
        for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.round(Math.hypot(i, j)) === 3) line(mid + i, m + j);
        for (const [e, s] of [[u0, 1], [u1, -1]]) {
          for (let i = 1; i < 6; i++) for (let j = -2; j <= 2; j++) line(e + s * i, m + j, i === 5 || Math.abs(j) === 2 ? 'white_concrete' : P.carpet.replace('_wool', '_concrete').replace(/^brown.*/, 'red_concrete'));
          for (let j = -1; j <= 1; j++) for (let h = 3; h < 5; h++) set(e, F + h, m + j, 'white_concrete');
          set(e, F + 3, m, 'red_concrete'); set(e + s, F + 3, m, 'iron_trapdoor', { facing: s > 0 ? (x ? 'r' : 'b') : x ? 'l' : 'f', half: 'bottom', open: 'false' }); for (let h = 5; h < 9; h++) if (!(x ? get(m, F + h, e) : get(e, F + h, m))) set(e, F + h, m, 'iron_bars');
        }
        if (o.setup === 'seats') for (let u = r.u0 + 1; u < r.u1 - 1; u += 2) for (let v = r.v0 + 2; v <= r.v1 - 2; v++) { if (Math.abs(v - cv) <= 1 || Math.abs(Math.abs(v - cv) - Math.floor(C2() / 2)) < .6) continue; seat(u, v, 'b', 'birch'); }
        if (o.setup === 'banquet') for (let u = r.u0 + 2; u <= r.u1 - 3; u += 5) for (let v = r.v0 + 2; v <= r.v1 - 3; v += 5) {
          for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (table(u + i, v + j, 'smooth_quartz') && !i && !j) put(u, F + 1, v, 'potted_fern');
          for (const i of [0, 1]) { seat(u + i, v - 1, 'l', 'birch'); seat(u + i, v + 2, 'r', 'birch'); seat(u - 1, v + i, 'f', 'birch'); seat(u + 2, v + i, 'b', 'birch'); }
        }
        for (let u = r.u0 + 3; u <= r.u1; u += 6) for (const v of r.half ? [cv - 10, cv, cv + 10] : [r.v0 + 4, ...(x ? [Math.floor(cv)] : []), r.v1 - 4]) lampAt(u, v, roomTop(u, v) - 1);
      } else if (K === 'stage') {
        const at = k => A.flip ? r.u1 - k : r.u0 + k; for (let k = 4; k < r.u1 - r.u0 - 1; k += 2) for (let v = r.v0 + 2; v < r.v1 - 1; v++) if (v !== Math.floor(mv)) seat(at(k), v, A.flip ? 'f' : 'b', 'birch');
        piano(at(2), r.v1 - 1); for (let u = r.u0 + 3; u <= r.u1; u += 5) lampAt(u, Math.floor(mv), roomTop(u, Math.floor(mv)) - 1);
      } else if (K === 'class' || K === 'big' || K === 'nursery') {
        const X = frame(calm()), big = K === 'big'; board(X, big ? 5 : 3);
        if (K === 'nursery') {
          for (let u = r.u0 + 1; u < r.u1; u++) for (let v = r.v0 + 1; v < r.v1; v++) if ((u + v) % 2 === 0) add(u, v, ['yellow', 'light_blue', 'lime', 'orange'][(u * 3 + v) & 3] + '_carpet');
          for (const a of [1, 2]) { const [u, v] = X.at(a, 0); add(u, v, 'barrel', { facing: 'up' }); } const [u, v] = X.at(X.w - 1, 0); add(u, v, 'bookshelf');
        } else {
          const [tu, tv] = X.at(X.w >> 1, big ? 1 : 0); if (big) add(tu, tv, P.wood) && add(tu, tv, 'lectern', { facing: X.dir, has_book: 'false', powered: 'false' }, 1); else table(tu, tv);
          if (big) { const [pu, pv] = X.at(X.w - 2, 0); piano(pu, pv); }
          for (let q = big ? 3 : 2; q < X.d; q += 2) for (let a = 1; a < X.w - 1; a++) { if (big && Math.abs(a - (X.w - 1) / 2) < 1) continue; const [u, v] = X.at(a, q); seat(u, v, X.back, 'birch'); }
          const [fu, fv] = X.at(0, 0); if (Z.chance(.5)) add(fu, fv, 'composter') && add(fu, fv, 'potted_fern', undefined, 1);
        }
      } else if (K === 'office' || K === 'clerk') {
        const X = frame(calm()), m = X.w >> 1, put2 = (a, q, f) => { const [u, v] = X.at(a, q); return f(u, v); };
        put2(m, 0, (u, v) => seat(u, v, X.dir, 'dark_oak')); for (const a of [m - 1, m, m + 1]) put2(a, 1, (u, v) => table(u, v, K === 'clerk' ? 'smooth_quartz' : P.pew));
        put2(m - 1, 1, (u, v) => get(u, y, v) && add(u, v, K === 'clerk' ? 'gray_stained_glass' : 'potted_fern', undefined, 1));
        for (const a of [m - 1, m + 1]) put2(a, 3, (u, v) => seat(u, v, X.back, 'spruce'));
        put2(0, 0, (u, v) => add(u, v, 'bookshelf') && add(u, v, 'bookshelf', undefined, 1)); put2(X.w - 1, 0, (u, v) => K === 'clerk' ? add(u, v, 'iron_block') && add(u, v, 'iron_block', undefined, 1) : add(u, v, 'bookshelf'));
      } else if (K === 'council') {
        const long = r.v1 - r.v0 >= r.u1 - r.u0, m = Math.floor(long ? mu : mv), [q0, q1] = long ? [r.v0 + 2, r.v1 - 2] : [r.u0 + 2, r.u1 - 2];
        for (let q = q0; q <= q1; q++) { long ? table(m, q) : table(q, m); for (const s of [-1, 1]) long ? seat(m + s, q, s < 0 ? 'f' : 'b', 'dark_oak') : seat(q, m + s, s < 0 ? 'l' : 'r', 'dark_oak'); }
        long ? (seat(m, q0 - 1, 'l', 'dark_oak'), seat(m, q1 + 1, 'r', 'dark_oak')) : (seat(q0 - 1, m, 'f', 'dark_oak'), seat(q1 + 1, m, 'b', 'dark_oak'));
      } else if (K === 'serving' || K === 'sacrament') {
        const X = frame(calm()), row = K === 'serving' ? ['iron_block', 'smooth_quartz', 'smoker', 'smooth_quartz', 'water_cauldron', 'smooth_quartz', 'smooth_quartz'] : ['water_cauldron', 'smooth_quartz', 'barrel'];
        for (let a = 0; a < X.w; a++) { const [u, v] = X.at(a, 0), n = row[a % row.length]; add(u, v, n, n === 'smoker' ? { facing: X.back, lit: 'false' } : n === 'water_cauldron' ? { level: '3' } : n === 'barrel' ? { facing: 'up' } : undefined); if (n === 'iron_block') add(u, v, n, undefined, 1); }
        if (K === 'serving' && X.d > 5) for (let a = 2; a < X.w - 1; a++) { const [u, v] = X.at(a, 3); add(u, v, 'smooth_quartz'); }
      } else if (K === 'restroom') {
        // stalls down one long wall, sinks down the other
        const long = r.u1 - r.u0 >= r.v1 - r.v0, X = frame(long ? 'l' : 'f');
        for (let a = X.w - 1; a >= 2; a--) { const odd = (X.w - 1 - a) % 2, [u, v] = X.at(a, 0), [i, j] = X.at(a, 1); if (!odd) add(u, v, 'smooth_quartz_stairs', { facing: X.dir, half: 'bottom', shape: 'straight' }); else for (const [p1, p2] of [[u, v], [i, j]]) add(p1, p2, 'light_gray_concrete') && add(p1, p2, 'light_gray_concrete', undefined, 1); }
        for (let a = 2; a < X.w - 1; a += 2) { const [u, v] = X.at(a, X.d - 1); add(u, v, 'water_cauldron', { level: '3' }); }
      } else if (K === 'family') {
        const X = frame(calm()), [u, v] = X.at(0, 0), Y = frame(X.dir), [i, j] = Y.at(X.w - 1, 0), end = r.side ? [r.u0 + 1, r.side > 0 ? r.v1 : r.v0] : [u, v];
        if (r.side) { add(end[0], end[1], 'smooth_quartz_stairs', { facing: r.side > 0 ? 'r' : 'l', half: 'bottom', shape: 'straight' }); add(r.u1, r.side > 0 ? r.v0 + 3 : r.v1 - 3, 'water_cauldron', { level: '3' }); }
        else { add(r.u0, r.v0 + 1, 'smooth_quartz_stairs', { facing: 'f', half: 'bottom', shape: 'straight' }); add(r.u0 + 2, r.v1, 'water_cauldron', { level: '3' }); }
      } else if (K === 'mothers') {
        for (let u = r.u0; u < r.u1; u++) seat(u, r.v1, 'r', 'cherry'); add(r.u0, r.v0, 'composter') && add(r.u0, r.v0, 'potted_fern', undefined, 1); add(r.u0 + 1, r.v0 + 1, 'white_carpet');
      } else if (K === 'library') {
        const X = frame(calm()); for (let a = 0; a < X.w; a++) { const [u, v] = X.at(a, 0); add(u, v, 'bookshelf') && add(u, v, 'bookshelf', undefined, 1); }
        for (let q = 2; q < X.d; q++) { const [u, v] = X.at(X.w - 1, q); add(u, v, q % 2 ? 'barrel' : 'bookshelf', q % 2 ? { facing: 'up' } : undefined); }
        const [u, v] = X.at(1, 2); add(u, v, 'smooth_quartz') && add(u, v, 'gray_stained_glass', undefined, 1);
      } else if (K === 'storage' || K === 'mech') {
        const X = frame(calm()); for (let a = 0; a < X.w; a++) { const [u, v] = X.at(a, 0); K === 'mech' ? a % 2 === 0 && add(u, v, 'iron_block') && add(u, v, 'iron_block', undefined, 1) : add(u, v, 'barrel', { facing: 'up' }) && Z.chance(.6) && add(u, v, 'barrel', { facing: 'up' }, 1); }
      } else if (K === 'foyer') {
        const far = r.side > 0 ? r.v1 : r.v0, inn = r.side > 0 ? -1 : 1;
        if (corner) {                                  // purple armchairs along the sides and a half-round rug at the doors
          for (const [u, back] of [[r.u0, 'f'], [r.u1, 'b']]) { for (const k of [2, 4]) seat(u, far + inn * k, back, 'purpur'); add(u, far + inn, 'composter') && add(u, far + inn, 'potted_fern', undefined, 1); }
          const mid = (r.u0 + r.u1) / 2; for (let u = r.u0 + 1; u < r.u1; u++) for (let k = 0; k < 4; k++) if (Math.hypot(u - mid, k) < 3 && !get(u, y, far + inn * k)) put(u, y, far + inn * k, 'red_carpet');
          continue;
        }
        for (const [u, back] of [[r.u0, 'f'], [r.u1, 'b']]) { for (let k = 2; k < 5; k++) seat(u, far + inn * k, back, 'spruce'); add(u, far + inn, 'composter') && add(u, far + inn, 'potted_fern', undefined, 1); }
        for (let u = r.u0 + 2; u <= r.u1 - 2; u++) for (let k = 1; k < 5; k++) if (inR(u, far + inn * k) && !get(u, y, far + inn * k)) put(u, y, far + inn * k, P.carpet.replace('wool', 'carpet'));
      } else if (K === 'hall') {
        const across = r.v1 - r.v0 > r.u1 - r.u0; let last = -9;
        if (corner) {                                  // flat light panels in the ceiling, pictures and a notice board on the chapel side
          const [q0, q1] = across ? [r.v0, r.v1] : [r.u0, r.u1], [w0, w1] = across ? [r.u0, r.u1] : [r.v0, r.v1];
          for (let q = q0 + 1; q <= q1; q += 5) for (let w = w0; w <= w1; w++) { const [u, v] = across ? [w, q] : [q, w]; if (get(u, F + 4, v)?.n === 'smooth_quartz') put(u, F + 4, v, 'sea_lantern'); }
          if (!across) { const v = r.v0 < cv ? r.v1 : r.v0, face2 = r.v0 < cv ? 'l' : 'r'; let n = 0; for (let u = q0 + 3; u < q1 - 1; u += 7) for (const uu of [u, u + 1, u + 2]) if (!keep.has(key(uu, v)) && !get(uu, F + 1, v) && !get(uu, F + 2, v)) { put(uu, F + 2, v, (n++ === 1 ? 'light_blue' : 'brown') + '_wall_banner', { facing: face2 }); break; } }
        }
        for (let q = (across ? r.v0 : r.u0) + 4; q < (across ? r.v1 : r.u1) - 3; q++) {       // a bench or fountain now and then
          const s = across ? r.u0 : r.v0 < cv ? r.v1 : r.v0, [u, v] = across ? [s, q] : [q, s], back = across ? 'f' : s === r.v1 ? 'r' : 'l', [i, j] = STEP[back];
          if (r.name === 'Rear entry' || q - last < 9 || !isFull(get(u + i, F, v + j)?.n) || keep.has(key(u, v)) || get(u, F + 2, v)) continue;
          if (Z.chance(.5)) { seat(u, v, back, 'spruce'); } else add(u, v, 'water_cauldron', { level: '3' }); last = q;
        }
      }
      function C2() { return r.v1 - r.v0 + 1; }
      function piano(u, v) { if (add(u, v, 'dark_oak_planks')) add(u, v, 'black_carpet', undefined, 1); if (add(u, v - 1, 'dark_oak_planks')) add(u, v - 1, 'black_carpet', undefined, 1); }
      if (!/rostrum|chapel|gym|stage/.test(K) && !(corner && K === 'hall')) for (let u = r.u0 + Math.min(2, (r.u1 - r.u0) >> 1); u <= r.u1; u += 5) for (let v = r.v0 + Math.min(3, (r.v1 - r.v0) >> 1); v <= r.v1; v += 6) if (inR(u, v) && !get(u, F + 3, v) && isFull(get(u, F + 4, v)?.n)) lampAt(u, v, F + 3);
    }
  }

  // ---- the site: a walk round the building, parking, a sidewalk along the front, planting
  const bx0 = mw, bx1 = mw + wide - 1, bz0 = mb, bz1 = mb + deep - 1, open = (x, z) => getW(MX(x), G, z)?.n === 'grass_block' && !getW(MX(x), G + 1, z);
  const pave = (x0, x1, z0, z1, n) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (inside(x, G, z) && open(x, z)) putW(MX(x), G, z, n); };
  const E = rngFrom(o.seed + '/site'), stalls = [];
  const lot = (x0, x1, z0, z1, side) => {            // one row of stalls; side is the way the cars point
    pave(x0, x1, z0, z1, P.drive); const up = side === 'n' || side === 's', [q0, q1] = up ? [x0, x1] : [z0, z1];
    for (let q = q0; q <= q1; q += 5) { for (let i = up ? z0 : x0; i <= (up ? z1 : x1); i++) { const [x, z] = up ? [q, i] : [i, q]; if (getW(MX(x), G, z)?.n === P.drive) putW(MX(x), G, z, 'white_concrete'); } if (q + 5 <= q1) stalls.push(up ? [q + 1, z0, up] : [x0, q + 1, up]); }
  };
  const street = sz; pave(0, sx - 1, street - 2, street - 1, 'smooth_stone');
  if (corner) {                                        // a second sidewalk at the rostrum end, lots behind and at the far side
    const x1 = sx;
    pave(x1 - 2, x1 - 1, 0, street - 1, 'smooth_stone');
    if (o.lot !== 'none') {
      const full = o.lot === 'full', drive = full ? bz0 - 39 : bz0 - 19;
      lot(bx0 - 2, bx1 + 1, bz0 - 13, bz0 - 7, 's'); pave(bx0 - 19, bx1 + 1, bz0 - 19, bz0 - 14, P.drive);
      if (full) { lot(bx0 + 3, bx1 - 4, bz0 - 33, bz0 - 27, 's'); lot(bx0 + 3, bx1 - 4, bz0 - 26, bz0 - 20, 'n'); pave(bx0 - 13, bx1 + 1, bz0 - 39, bz0 - 14, P.drive); lot(bx0 - 2, bx1 + 1, bz0 - 46, bz0 - 40, 'n'); lot(bx0 - 26, bx0 - 20, bz0 - 12, bz1 + 2, 'w'); }
      if (o.lot !== 'one') lot(bx0 - 13, bx0 - 7, bz0, bz1 - 2, 'e');
      for (let x = bx0 - 19; x < bx0 - 13; x++) for (let z = drive; z < street; z++) if (getW(MX(x), G, z)?.n !== 'white_concrete') putW(MX(x), G, z, P.drive);
      for (let x = bx1 + 2; x < x1; x++) for (let z = drive; z < drive + 6; z++) putW(MX(x), G, z, P.drive);
    }
    // the round planter on the side lawn
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const q = Math.round(Math.hypot(i, j)), x = bx1 + 6, z = bz0 + 21; if (q > 3 || x + i >= x1 - 2) continue; putW(MX(x + i), G, z + j, q === 3 ? 'smooth_stone' : 'dirt'); putW(MX(x + i), G + 1, z + j, q === 3 ? 'smooth_stone_slab' : 'spruce_leaves', q === 3 ? { type: 'bottom' } : { persistent: 'true' }); }
    { const x = bx1 + 6, z = bz0 + 21; for (let y = 1; y < 13; y++) putW(MX(x), G + y, z, 'iron_bars'); for (let i = 1; i < 5; i++) for (let y = 10; y < 13; y++) putW(MX(x + i), G + y, z, i < 3 && y > 10 ? 'blue_wool' : y === 11 ? 'white_wool' : 'red_wool'); }
    // the front walk runs straight out to the sidewalk
    { const e = A.entries.find(q => q.side > 0); for (let u = e.u - 1; u <= e.u + 2; u++) for (let v = W + e.deep; ; v++) { const [x, z] = spot(u, v); if (z >= street - 1) break; putW(x, G, z, 'smooth_stone'); } }
  } else if (loop) {                                   // two rows of stalls and an aisle in front and behind, joined at one end and by a long drive at the other
    lot(bx0 - 2, bx1 + 1, bz1 + 8, bz1 + 14, 'n'); pave(bx0 - 13, bx1 + 23, bz1 + 15, bz1 + 20, P.drive); lot(bx0 - 2, bx1 + 1, bz1 + 21, bz1 + 27, 's');
    lot(bx0 - 2, bx1 + 1, bz0 - 14, bz0 - 8, 's'); pave(bx0 - 13, bx1 + 23, bz0 - 20, bz0 - 15, P.drive); lot(bx0 - 2, bx1 + 1, bz0 - 27, bz0 - 21, 'n');
    pave(bx0 - 13, bx0 - 8, bz0 - 14, bz1 + 14, P.drive); for (let x = bx1 + 18; x < bx1 + 24; x++) for (let z = bz0 - 20; z < street; z++) putW(MX(x), G, z, P.drive);
  } else if (along) {
    if (o.lot !== 'none') {
      const z0 = bz1 + 7, two = o.lot !== 'one'; lot(bx0 - 2, bx1 + 2, z0, z0 + 6, 'n'); pave(bx0 - 7, bx1 + 7, z0 + 7, z0 + 12, P.drive); if (two) lot(bx0 - 2, bx1 + 2, z0 + 13, z0 + 19, 's');
      for (const x of [bx0 - 7]) for (let i = x; i < x + 5; i++) for (let z = z0 + 7; z < street; z++) putW(MX(i), G, z, P.drive);
    }
  } else for (const s of [-1, 1]) {
    if ((s < 0 ? mw : me) < LOT) continue; const X = k => s < 0 ? bx0 - k : bx1 + k, r = (a, b2) => [Math.min(X(a), X(b2)), Math.max(X(a), X(b2))];
    lot(...r(7, 13), bz0 + (o.lot === 'full' ? 0 : 0), bz1 - 2, s < 0 ? 'e' : 'w'); pave(...r(14, 19), o.lot === 'full' ? bz0 - 19 : bz0 - 2, street - 1, P.drive); for (let k = 14; k < 20; k++) for (let z = bz1; z < street; z++) putW(MX(X(k)), G, z, P.drive);
  }
  if (!along && o.lot === 'full') { lot(bx0 - 2, bx1 + 2, bz0 - 13, bz0 - 7, 's'); pave(bx0 - 19, bx1 + 19, bz0 - 19, bz0 - 14, P.drive); }
  pave(bx0 - 6, bx1 + (corner ? 1 : 6), bz0 - 6, bz0 - 5, 'smooth_stone'); pave(bx0 - 6, bx1 + (corner ? 1 : 6), bz1 + 5, bz1 + 6, 'smooth_stone'); pave(bx0 - 6, bx0 - 5, bz0 - 6, bz1 + 6, 'smooth_stone'); if (!corner) pave(bx1 + 5, bx1 + 6, bz0 - 6, bz1 + 6, 'smooth_stone');
  if (!along) for (const x of [bx0 - 6, bx1 + 5]) pave(x, x + 1, bz1 + 6, street, 'smooth_stone'); else if (corner) pave(bx0 - 6, bx0 - 5, bz1 + 6, street, 'smooth_stone'); else if (o.lot === 'none') pave(bx1 + 5, bx1 + 6, bz1 + 6, street, 'smooth_stone');
  for (const { q, out } of walks) for (let k = 1; k < (q.run || 9); k++) for (const i of q.wide ? [-1, 0, 1, 2] : [0]) { const u = q.u + (q.along === 'u' ? i : 0) + STEP[out][0] * k, v = q.v + (q.along === 'v' ? i : 0) + STEP[out][1] * k, [x, z] = spot(u, v); if (getW(x, G, z)?.n === 'grass_block') putW(x, G, z, 'smooth_stone'); }
  if (furnish) for (const [x, z, up] of stalls) {
    if (o.cars === 'none' || !E.chance(o.cars === 'sunday' ? .88 : .16)) continue;
    const paint = E.pick(['white', 'white', 'black', 'gray', 'light_gray', 'light_gray', 'red', 'blue', 'green']) + '_concrete', C = (i, j, h, n) => up ? putW(MX(x + j), G + h, z + 1 + i, n) : putW(MX(x + 1 + i), G + h, z + j, n);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { C(i, j, 1, (i === 1 || i === 3) && j !== 1 ? 'black_concrete' : paint); if (i > 0 && i < 4) C(i, j, 2, i === 2 && j === 1 ? paint : 'gray_stained_glass'); }
  }
  // extras behind the building
  const plank = P.pew + '_planks';
  if (o.pavilion) {
    const x0 = bx0 + 4, z0 = 3; fillW(MX(x0 + 12) < MX(x0) ? MX(x0 + 12) : MX(x0), G, z0, Math.max(MX(x0), MX(x0 + 12)), G, z0 + 8, 'smooth_stone');
    for (const i of [1, 6, 11]) for (const z of [z0 + 1, z0 + 7]) for (let y = 1; y < 4; y++) putW(MX(x0 + i), G + y, z, y < 2 ? base() : P.trim);
    setTag(1); for (let i = 0; i <= 12; i++) for (let j = 0; j <= 8; j++) { const n = Math.min(j, 8 - j); putW(MX(x0 + i), G + 4 + (n >> 1), z0 + j, P.roof + '_slab', { type: n % 2 ? 'top' : 'bottom' }); } setTag(0);
    if (furnish) for (const i of [3, 8]) for (let k = 0; k < 3; k++) { putW(MX(x0 + i + k), G + 1, z0 + 4, P.pew + '_slab', { type: 'top' }); putW(MX(x0 + i + k), G + 1, z0 + 3, P.pew + '_stairs', { facing: 'north', half: 'bottom', shape: 'straight' }); putW(MX(x0 + i + k), G + 1, z0 + 5, P.pew + '_stairs', { facing: 'south', half: 'bottom', shape: 'straight' }); }
  }
  if (o.shed) {
    const x0 = along ? 2 : bx1 - 6, z0 = 1; let ok = true; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if (!open(x0 + i, z0 + j)) ok = false;
    if (ok && mb >= 9) { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const e = i === 0 || i === 5 || j === 0 || j === 3; putW(MX(x0 + i), G, z0 + j, 'smooth_stone'); for (let y = 1; y < 4; y++) if (e) putW(MX(x0 + i), G + y, z0 + j, y < 2 || !siding ? base() : P.siding); setTag(1); putW(MX(x0 + i), G + 4, z0 + j, P.roof + '_slab', { type: 'bottom' }); setTag(0); }
      for (const h of ['lower', 'upper']) putW(MX(x0 + 2), G + (h === 'lower' ? 1 : 2), z0 + 3, P.door + '_door', { half: h, facing: 'north', hinge: 'left', open: 'false' }); }
  }
  // the sign on the front lawn
  if (!along) { const x = Math.round((bx0 + bx1) / 2) + 11, z = bz1 + 8; for (let i = 0; i < 6; i++) for (let y = 1; y < 4; y++) if (open(x + i, z) || y > 1) putW(MX(x + i), G + y, z, i === 0 || i === 5 ? base() : y === 1 ? base() : P.trim); }
  // a detached steeple on the front lawn, on a low base of the same brick or stone as the walls. The first two follow photos in Martha
  // Sonntag Bradley's 'The Mormon Steeple' (Sunstone, 1992): three poles of stepped heights, and a slim spire held up on open legs.
  // The third is the brick tower that stood beside the chapel on 1960s plans such as the Dalton, with a pale top and a needle.
  let spire = null;
  if (apart) {
    const mid = (bx0 + bx1) / 2, want = corner ? [mid + 14, bz1 + 11] : along ? [bx1 + 12, bz1 - 1] : A.high && !A.flip ? [bx0 + wing + (A.nook ?? A.cb - 13), bz1 - 6] : o.steeple === 'pier' && s0 > 5 ? [bx0 + wing + b - 7, bz1 - 3] : [mid - 12, bz1 + 12], tallest = Math.min(sy - G - 4, Math.round(Math.max(22, (ridge - G) * 1.7) * tall)); let best = null;
    for (let x = 4; x < sx - 4; x++) for (let z = 4; z < sz - 5; z++) {
      const s = Math.hypot(x - want[0], z - want[1]); if (best && s >= best[0]) continue; let ok = true;
      for (let i = -3; ok && i <= 3; i++) for (let j = -3; ok && j <= 3; j++) { ok = open(x + i, z + j); for (let y = G + 2; ok && y < sy; y++) ok = !getW(MX(x + i), y, z + j); }
      if (ok) best = [s, x, z];
    }
    if (best) {
      const [, x, z] = best, set = (i, y, j, n, p) => putW(MX(x + i), G + y, z + j, n, p), ring = (r, y, n, skip) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (!skip || !skip(Math.abs(i), Math.abs(j))) set(i, y, j, n); };
      spire = { x: MX(x), z }; setTag(8); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { set(i, 0, j, 'smooth_stone'); if (o.steeple === 'legs' || Math.abs(i) + Math.abs(j) < 4) set(i, 1, j, base()); }
      if (o.steeple === 'poles') for (const [i, j, k] of [[0, 1, 1], [-1, -1, .84], [1, -1, .7]]) { const h = Math.round(tallest * k); for (let y = 2; y < h; y++) set(i, y, j, P.trim); set(i, h, j, 'lightning_rod', { facing: 'up' }); }
      else if (o.steeple === 'pier') {
        const brick = Math.round(tallest * .5), pale = Math.round(tallest * .74), thin = Math.round(tallest * .92), plus = (i, j) => i && j;
        for (let y = 2; y < thin; y++) y < brick ? ring(1, y, base()) : y < pale ? ring(1, y, P.trim, y === brick ? null : plus) : set(0, y, 0, P.trim);
        for (let y = thin; y < tallest; y++) set(0, y, 0, 'iron_bars'); set(0, tallest, 0, 'lightning_rod', { facing: 'up' });
      } else {
        // the spire comes to a point at both ends and is widest where the legs meet it
        const foot = Math.round(tallest * .46), up = k => foot + Math.round((tallest - foot) * k), wide = up(.16), slim = up(.42), thin = up(.7), plus = (i, j) => i && j, rim = (i, j) => i < 2 && j < 2;
        for (const i of [-2, 2]) for (const j of [-2, 2]) for (let y = 2; y < foot; y++) set(i, y, j, P.trim);
        for (const y of [Math.round(foot / 3) + 1, Math.round(foot * 2 / 3) + 1]) ring(2, y, P.trim, rim);
        set(0, foot - 3, 0, P.trim); ring(1, foot - 2, P.trim, plus); ring(1, foot - 1, P.trim); ring(2, foot, P.trim);
        for (let y = foot + 1; y < tallest; y++) y <= wide ? ring(2, y, P.trim, (i, j) => i + j > 3) : ring(1, y, P.trim, y <= slim ? null : y <= thin ? plus : (i, j) => i || j);
        set(0, tallest, 0, 'lightning_rod', { facing: 'up' });
      }
      setTag(0);
    }
  }
  // beds against the walls, then trees on open lawn
  const leaf = { persistent: 'true' }, leafy = P.leaf + '_leaves', shrub = ['oak_leaves', 'spruce_leaves', 'flowering_azalea_leaves'], bloom = ['poppy', 'dandelion', 'azure_bluet', 'oxeye_daisy', 'allium', 'pink_tulip', 'orange_tulip', 'cornflower'];
  if (o.land !== 'lawn') for (let x = bx0 - 4; x <= bx1 + 4; x++) for (let z = bz0 - 4; z <= bz1 + 4; z++) {
    if (!open(x, z)) continue; let d = 9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (isFull(getW(MX(x + i), G + 1, z + j)?.n) && !/leaves|cactus/.test(getW(MX(x + i), G + 1, z + j).n)) d = Math.min(d, Math.max(Math.abs(i), Math.abs(j)));
    if (d > 2) continue; const wx = MX(x), r = E.next();
    if (o.land === 'desert') { putW(wx, G, z, 'smooth_sandstone'); if (r < .06 && d > 1 && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => getW(wx + i, G + 1, z + j))) { putW(wx, G, z, 'sand'); putW(wx, G + 1, z, 'cactus', { age: '0' }); if (r < .03) putW(wx, G + 2, z, 'cactus', { age: '0' }); } else if (r > .93 && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => getW(wx + i, G + 1, z + j)?.n === 'cactus')) putW(wx, G + 1, z, 'cobblestone_slab', { type: 'bottom' }); continue; }
    putW(wx, G, z, 'podzol'); if (o.land === 'flowers' ? r < .55 : r < .15) putW(wx, G + 1, z, bloom[Math.floor(E.next() * bloom.length)]); else if (r < .62 && d < 3) putW(wx, G + 1, z, E.pick(shrub), leaf);
  }
  const tree = (x, z, h) => {
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (!inside(x + i, G, z + j) || getW(x + i, G + 1, z + j) || getW(x + i, G + h, z + j)) return; if (!/grass|podzol/.test(getW(x, G, z)?.n)) return;
    if (P.leaf === 'spruce') for (let y = 2; y <= h + 2; y++) { const r = y > h ? 0 : (h - y) % 2 ? 1 : Math.min(2, 1 + Math.floor((h - y) / 2)); for (let a = -r; a <= r; a++) for (let q = -r; q <= r; q++) if (Math.abs(a) + Math.abs(q) <= r + (r > 1 ? 1 : 0)) putW(x + a, G + y, z + q, leafy, leaf); }
    else for (let a = -2; a <= 2; a++) for (let q = -2; q <= 2; q++) for (let y = -2; y <= 1; y++) { const r = y < 0 ? 2 : 1; if (Math.abs(a) > r || Math.abs(q) > r || (Math.abs(a) === r && Math.abs(q) === r && (y === 1 || E.chance(.5)))) continue; putW(x + a, G + h + y, z + q, leafy, leaf); }
    for (let y = 1; y <= h; y++) putW(x, G + y, z, P.leaf + '_log', { axis: 'y' }); putW(x, G, z, 'dirt');
  };
  if (o.trees !== 'none') for (let i = 0; i < Math.round(sx * sz / (corner ? 75 : 130)); i++) { const x = E.int(2, sx - 3), z = E.int(2, sz - 3); if (!(!along && Math.abs(x - MX((bx0 + bx1) / 2)) < 7 && z > bz1)) tree(x, z, E.int(4, P.leaf === 'spruce' ? 8 : 6)); }

  // ---- join up panes, bars and fences
  for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++) {
    const q = cells[at(x, y, z)]; if (!q || !/_pane$|^iron_bars$|_fence$/.test(q.n)) continue; q.p = {};
    for (const [d, i, j] of [['east', 1, 0], ['west', -1, 0], ['south', 0, 1], ['north', 0, -1]]) { const t = getW(x + i, y, z + j); q.p[d] = String(!!t && (isFull(t.n) || t.n === q.n)); }
  }

  // ---- what the page and the plan sheets need to know
  const seen = {}, many = {}; for (const r of A.rooms) many[r.name] = (many[r.name] || 0) + 1;
  for (const r of A.rooms) { seen[r.name] = (seen[r.name] || 0) + 1; r.title = many[r.name] > 1 ? `${r.name} ${seen[r.name]}` : r.name; }
  const own = r => { const set = new Set(); for (let u = r.u0; u <= r.u1; u++) for (let v = r.v0; v <= r.v1; v++) if (r.in(u, v)) set.add(spot(u, v).join()); return { set, n: set.size }; };
  const rect = r => { const [x0, z0] = spot(r.u0, r.v0), [x1, z1] = spot(r.u1, r.v1); return { ...(r.in ? own(r) : {}), name: r.title, kind: r.kind, group: groupOf(r.kind), y: /rostrum|stage/.test(r.kind) ? F + 1 : F, x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) }; };
  const boxes = A.rooms.map(rect), stand = r => {            // somewhere to stand: a clear cell nearest a door, or the middle
    const y = /rostrum|stage/.test(r.kind) ? F + 1 : F, mu = (r.u0 + r.u1) / 2, mv = (r.v0 + r.v1) / 2, all = [];
    for (let u = r.u0; u <= r.u1; u++) for (let v = r.v0; v <= r.v1; v++) { if (room.get(key(u, v)) !== r) continue; const t = get(u, y, v), under = get(u, y - 1, v), k = keep.has(key(u, v)); if ((!t || WALKABLE.test(t.n)) && !get(u, y + 1, v) && under && under.n !== 'water' && !/_slab|_stairs/.test(under.n)) all.push([(k ? 0 : 50) + Math.hypot(u - mu, v - mv), u, v]); }
    all.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]); const [, u, v] = all[0] || [0, Math.round(mu), Math.round(mv)]; const [x, z] = spot(u, v), [cx, cz] = spot(mu, mv); return { name: r.title, x, y, z, cx, cz, wide: (r.v1 - r.v0 > r.u1 - r.u0) !== along };
  };
  const rooms = A.rooms.map(stand), [dx, dz] = spot(...start), area = A.foot, floor = foot.size;
  const xs = [bx0 - 1, bx1 + 1].map(MX).sort((p, q) => p - q), box2 = [xs[0] - (along ? 0 : 3), xs[1] + (along ? 0 : 3), bz0 - (corner ? 5 : 1), bz1 + 5];
  const H = { walls: { x0: xs[0] + 1, x1: xs[1] - 1, z0: bz0, z1: bz1 }, cells, roofTag, sx, sy, sz, at, G, F, o, rooms, boxes, box: box2, along, foot: [sx >> 1, G + 1, sz], door: [dx, F, dz], ridge, ...(along ? { cutZ: mb + Math.floor(cv) } : { cutX: spot(0, Math.floor(cv))[0] }) };
  H.front = along ? 1 : 0; H.spire = spire;
  const sum = g => boxes.filter(r => r.group === g).reduce((t, r) => t + (r.n ?? (r.x1 - r.x0 + 1) * (r.z1 - r.z0 + 1)), 0);
  H.area = { total: floor, groups: Object.entries(GROUPS).map(([k, g]) => [g.label, sum(k)]) };
  const has = k => A.rooms.some(r => r.kind === k), num = k => A.rooms.filter(r => r.kind === k).length;
  H.program = { rostrum: count.rostrum, chapel: count.chapel, gym: count.gym, stage: count.stage, teaching: num('class') + num('big') + num('nursery') + num('gym') + num('stage'), offices: A.rooms.filter(r => /bishop's office$/i.test(r.name)).length, clerks: A.rooms.filter(r => r.name === "Clerk's office").length, stake: has('council'), font: has('font'), stalls: stalls.length, real: o.plan.real, est: !!o.plan.est, year: o.plan.year, photos: o.plan.photos };
  const flat = (u, y, v) => { const [x, z] = spot(u, v); return [x, y, z]; };
  H.vents = vents.map(([r, u, y, v]) => [r.title, ...flat(u, y, v)]); H.ducts = ducts.map(q => flat(...q)); H.DY = DY;
  H.facts = { name: o.plan.label, style: o.plan.est ? o.plan.label : o.plan.label + ' style', w: W + 2 * wing, d: L };
  return H;
}

// A quarter turn, so the plan sheet can lie the building down with the rostrum at the left, as the published plans do.
function quarter(H) {
  const T = { south: 'west', west: 'north', north: 'east', east: 'south' }, { sx, sy, sz } = H, cells = new Array(H.cells.length), at = (x, y, z) => (y * sx + z) * sz + x;
  for (let y = 0, i = 0; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++, i++) {
    const b = H.cells[i]; if (!b) { cells[at(sz - 1 - z, y, x)] = null; continue; }
    let p = b.p; if (p && p.facing && T[p.facing]) p = { ...p, facing: T[p.facing] }; if (p && p.east !== undefined) p = { ...p, south: p.east, west: p.south, north: p.west, east: p.north };
    cells[at(sz - 1 - z, y, x)] = { n: b.n, p };
  }
  return { cells, sx: sz, sy, sz: sx, at };
}
const turnRect = (H, r) => ({ ...r, ...(r.set ? { set: new Set([...r.set].map(k => { const [x, z] = k.split(',').map(Number); return (H.sz - 1 - z) + ',' + x; })) } : {}), x0: H.sz - 1 - r.z1, x1: H.sz - 1 - r.z0, z0: r.x0, z1: r.x1 });

function makeChurch(opts) {
  const o = decide(opts), H = raise(o, o.furnish), bare = o.furnish ? raise(o, false) : H;
  // the plan view is only worked out when somebody opens the sheets
  H.sheet = () => {
    const turn = !H.along, A = turn ? quarter(H) : H, B = bare === H ? A : turn ? quarter(bare) : bare, t = r => turn ? turnRect(H, r) : r;
    const house = t(H.walls), rooms = H.boxes.map(t), m = 4;
    const view = { x0: house.x0 - (turn ? 5 : 1), x1: house.x1 + 1, z0: house.z0 - (turn || o.plan.fore ? m : 1), z1: house.z1 + m };
    const turnAt = ([x, y, z]) => turn ? [H.sz - 1 - z, y, x] : [x, y, z];
    return { H: A, plain: B, ducts: H.ducts.map(turnAt), vents: H.vents.map(q => turnAt(q.slice(1))), plan: { name: 'Floor plan', rooms, house, view, zones: [{ ...view, y: F }, ...rooms.filter(r => r.y > F)], front: turn ? 'left' : 'below' } };
  };
  H.reach = reachable(H);
  return H;
}
