# split-gen - a Split-level house generator

A Minecraft house generator that designs furnished, mid-century split-level houses in your browser. Every house comes from a seed, so you can recreate it, share it as a link, print its plans, or paste it into a Java Edition world.

It uses hand-written building rules plus seeded randomness. There is no AI involved in generating a house, and no server, account, or build step.

![The generator showing a back-split house](docs/generator.png)

## Features

- **Six house types:** see the table below
- **Eleven roofs:** side gable, front gable, hip, cross gable, Dutch gable, saltbox, gambrel, mansard, shed, flat, and butterfly
- **Two design sets:** Expanded uses everything here, and Original keeps to the first version's choices
- **Seeds:** any text works as a seed, and random ones never run out in practice
- **Settings:** size, roof, garage, siding, brick or stone, trim, windows, porch, chimney, siding pattern, front garden, back yard, and more
- **Real floor plans:** kitchens, bedrooms, bathrooms, closets, laundry rooms, and garages, all furnished
- **Ductwork:** hollow white concrete ducts run from a furnace in the garage to an iron trapdoor vent in every room
- **3D preview:** floor-by-floor views, a movable cutaway, a layer slider, and a first-person walkthrough
- **House plans:** seven printable sheets with floor plans, elevations, a section, and a block list, saved as a PDF or PNGs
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
- The **Design set** menu lists Original first, so links made before it existed open as Original and still give the same house. Keep new random choices behind the Expanded set.
- Changing the building rules can change what an existing seed produces. The page shows a notice when a link was made with a different version of the rules.

## Good to know

- Java Edition only. There is no Bedrock export.
- Houses are built larger than life so they are comfortable to walk through. The floor area panel has a "1 block = 2 feet" scale that estimates their real-life size.
- **Match a real listing** reads house photos with Claude, so it only works when the page runs as a Claude artifact. It is switched off everywhere else, and every setting it fills in can be set by hand.

## Credits

3D rendering uses [three.js](https://threejs.org), under the MIT License.

This is an unofficial fan project. It is not affiliated with or endorsed by Mojang or Microsoft, and it contains no Minecraft game files or textures.
