# split-gen - a Split-level house generator

A Minecraft house generator that designs furnished, mid-century split-level houses in your browser. Every house comes from a seed, so you can recreate it, share it as a link, print its plans, or paste it into a Java Edition world.

It uses hand-written building rules plus seeded randomness. There is no AI involved in generating a house, and no server, account, or build step.

![The generator showing a back-split house](docs/generator.png)

## Features

- **31 house types:** six basic shapes, plus versions with extra wings, sunrooms, five levels, attached neighbors, or a garage beside the living room
- **Duplexes and rows:** any house type can be a duplex or a row of three or four, see below
- **Twelve roofs:** side gable, front gable, hip, cross gable, Dutch gable, saltbox, gambrel, mansard, shed, flat, butterfly, and boxed gable (a street gable on a strip of hip)
- **Three design sets:** Everything draws from all 31 types, Expanded from the first six, and Original keeps to the first version's choices
- **Seeds:** any text works as a seed, and random ones never run out in practice
- **Exterior parts:** bay windows, arched windows and garage doors, half-height brick, and solar panels made of daylight detectors
- **Settings:** size, roof, garage, siding, brick or stone, trim, windows, porch, chimney, siding pattern, front garden, back yard, and more
- **Real floor plans:** kitchens, bedrooms, bathrooms, closets, laundry rooms, and garages, all furnished
- **Ductwork:** hollow white concrete ducts run from a furnace in the garage to an iron trapdoor vent in every main room; in-law suites and rooms over the garage have their own heater
- **3D preview:** floor-by-floor views, a movable cutaway, a layer slider, and a first-person walkthrough
- **House plans:** seven printable sheets (eight for a five-level split) with floor plans, elevations, a section, and a block list, saved as a PDF or PNGs
- **Floor area:** square feet and square meters for the house, each floor, and each room
- **Share links:** one link holds the seed and every setting
- **Export:** `.schem` for WorldEdit and `.litematic` for Litematica

![A plan of the main and upper floors](docs/floor-plan.jpg)

### House types

![One example of each of the six house types](docs/house-types.jpg)

| Type | Shape |
|---|---|
| Side-split | One story beside a two-story half, with the garage under the bedrooms |
| Split-entry | Two full floors with the front door on a landing between them (raised ranch or bi-level) |
| Back-split | Looks one story from the street, with two half-levels stepping up and down behind it |
| Front-split | Garage and bedrooms face the street, with the main floor running behind them |
| Side-split with garage wing | The garage moves to its own wing, and a rec room takes its place |
| Split-entry with garage wing | The same change for a split-entry |

The garage wing can also be a carport. Back-splits always have one.

![The newer house types](docs/more-types.jpg)

| Newer types | Shape |
|---|---|
| Breezeway (side-split, split-entry, back-split) | The garage stands apart, joined by a covered walk |
| In-law suite (side-split, split-entry, front-split) | A one-story apartment on the end, with its own front door, sitting room, bedroom, and bath |
| Side-split with room over garage | The bedroom floor carries on over the garage wing |
| Sunroom (side-split, split-entry, front-split) | A glass room in place of the back deck |
| Five-level split | Another half flight up to a loft, bedroom, and bath over the main floor, with or without a garage wing. Always has a small front step |
| Pair (all four shapes) | Two mirrored homes sharing an end wall |
| Row of four (side-split, split-entry) | Four attached homes |
| Garage by living room (side-split) | The garage is level with the lawn at the living room end, under one long roof. It can sit flush, have its own street gable, or reach far forward with a workshop behind it, and comes with a sunroom, an in-law suite, as a pair, or as a row |

![Side-splits with the garage by the living room](docs/end-garages.jpg)

### Duplexes and rows

![Duplexes and rows](docs/duplexes.jpg)

The **Homes** menu joins any house type to its neighbors. Every home has its own front door, stairs, garage, and rooms, and its own end wall.

| Homes | Layout |
|---|---|
| Joined at the bedroom end, or at the living room end | Two mirrored homes |
| Both facing the same way | Two homes repeated instead of mirrored |
| Each home its own colors | Different siding, shutters, and front doors |
| One home set back | The second home stands 3 or 4 blocks behind the first |
| Two different house types | For example a split-entry beside a five-level split, level or set back |
| Rows of three or four | Matching, colorful, stepping back, or all different house types |

"As the house type says" keeps a type as it is listed, and links from before this menu open that way.

## Run it

Download or clone the repository and open `index.html` in a modern browser. Nothing needs installing.

The page loads the Jost font from Google Fonts and falls back to a system font when offline. Everything else is included.

### Host it on GitHub Pages

1. Push these files to the root of your repository.
2. Go to **Settings → Pages**.
3. Choose **Deploy from a branch**, then pick your main branch and the `/ (root)` folder.

Share links use whatever address the page is open at, so they work on your own site without any changes.

## Put a house in Minecraft

Click **Download for Minecraft Java** and unzip the file. Use a world on version 1.20 or newer.

### WorldEdit

1. Put `split-level.schem` in `config/worldedit/schematics`, or `plugins/WorldEdit/schematics` on a server.
2. Stand on flat ground at the street, lined up with where the front door should go, facing north.
3. Run:

   ```
   //schem load split-level
   //paste
   ```

Use `//undo` if it lands in the wrong place.

> **Try it in a test world first.** Pasting clears the whole lot, including trees and buildings, and replaces the ground 4 blocks down.

### Litematica

1. Put `split-level.litematic` in the `schematics` folder of your game directory.
2. Load it from the Litematica menu.
3. Sink the placement 3 blocks below your ground layer. The lawn is layer 4 of the build.

## Controls

| Action | Control |
|---|---|
| Turn the house | Drag, or the arrow keys |
| Zoom | Scroll, pinch, or `+` and `-` |
| Move the view | Shift-drag or right-drag |
| Walk (in **Walk inside**) | `W` `A` `S` `D` |
| Look around (in **Walk inside**) | Drag, or `Q` and `E` to turn |

## How it works

1. The seed and settings produce 12 candidate houses with different proportions and details.
2. Each one is scored on things like balance, window placement, and whether every room can be reached on foot.
3. The best candidate is furnished. Each piece is only placed if it leaves doors, windows, and walkways clear.
4. Ducts are routed to every room, and the block grid is sent to the preview, the plans, or the export.

| File | What it does |
|---|---|
| `index.html` | The page, its controls, the camera, and share links |
| `house.js` | House plans, materials, ducts, scoring, and file export |
| `rooms.js` | Furniture and room layouts |
| `render.js` | Block shapes and textures, all drawn in code |
| `plans.js` | Printable plan sheets and the PDF writer |
| `three.min.js` | three.js 0.150.1 |

### Changing the code

- Share links store each setting as its position in a menu. Add new choices to the **end** of a menu, and new settings to the end of `CODED` in `index.html`, or old links will open different houses.
- The **Design set** menu lists Original first, so links made before it existed open as Original and still give the same house. The Everything set was added the same way, so Expanded links still draw from the first six types. Keep new random choices behind a new set.
- Changing the building rules can change what an existing seed produces. The page shows a notice when a link was made with a different version of the rules.

## Good to know

- Java Edition only. There is no Bedrock export.
- Houses are built larger than life so they are comfortable to walk through. The floor area panel has a "1 block = 2 feet" scale that estimates their real-life size.
- **Match a real listing** reads house photos with Claude, so it only works when the page runs as a Claude artifact. It is switched off everywhere else, and every setting it fills in can be set by hand.

## Credits

3D rendering uses [three.js](https://threejs.org), under the MIT License.

This is an unofficial fan project. It is not affiliated with or endorsed by Mojang or Microsoft, and it contains no Minecraft game files or textures.
