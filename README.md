# Meetinghouse generator

A Minecraft generator for furnished Latter-day Saint meetinghouses and stake centers, in your browser. The layouts are inspired by the [standard plans](https://aec.churchofjesuschrist.org/standard_plans/) the Church publishes. Every building comes from a seed, so you can recreate it, share it as a link, print its plans, or paste it into a Java Edition world.

It uses hand-written building rules plus seeded randomness. There is no AI involved in generating a building, and no server, account, or build step. It is based on [split-gen](https://github.com/colebolebole/split-genv2), a split-level house generator, and keeps its viewer, plan sheets, and export.

![A brick meetinghouse with a front steeple tower and parking on both sides](docs/meetinghouse.jpg)

## Features

- **Ten plans:** two Calvert, two Creston, three Granger, the Vineyard 300, the Heritage 24, and The Huber, modeled on a real building in Ohio
- **Real layouts:** chapel, rostrum, cultural center and platform down the middle, halls on both sides, offices and classrooms along the outside
- **Real-life size:** two feet to a block. Each standard plan lands within 13% of the published floor area
- **Steeples:** on a masonry tower at the front or on the roof, in three heights
- **Ten sets of materials:** red, brown, tan and white brick, gray and dark stone, siding over stone, and desert stucco, or choose every part yourself
- **Cultural center:** set up for basketball, conference seating, or a banquet
- **Site:** parking, cars, walks, planting, trees, a sign, a storage shed, and a pavilion
- **3D preview:** floor plan view, a movable cutaway, a layer slider, and a first-person walkthrough
- **Plans:** six printable sheets with a color-coded floor plan, elevations, a section, a site plan, and a block list, saved as a PDF or PNGs
- **Share links:** one link holds the seed and every setting
- **Export:** `.schem` for WorldEdit and `.litematic` for Litematica

## The plans

![One example of each of the nine standard plans](docs/plans.jpg)

| Plan | Published area | What sets it apart |
|---|---|---|
| Calvert 60, Calvert 100 | 3,198 and 3,786 sq ft | One long gabled building with an entry porch on the side and a small steeple on the roof |
| Creston 150, Creston 200 | 7,276 and 8,817 sq ft | Wide front gable, chapel that opens into a multipurpose room, baptismal font |
| Granger 250 | 16,370 sq ft | Front steeple tower, cultural center with a platform, Relief Society and Primary rooms across the back |
| Granger 250 Stake Center | 17,282 sq ft | Adds stake offices, a high council room, and a font |
| Granger 300 | 18,336 sq ft | A wider, longer Granger with a font |
| Vineyard 300 Stake Center | 20,580 sq ft | A second row of rooms behind the platform, and entries at the ends of the rear hall |
| Heritage 24 Stake Center | 23,630 sq ft | The largest, with a rear wing that is wider than the rest |

### The Huber

![A long brick meetinghouse with a hipped roof, small end gables and a white steeple on the ridge](docs/huber.jpg)

This one follows the meetinghouse at 307 Huber Village Blvd in Westerville, Ohio, instead of a standard plan. The footprint, roof, steeple, entries, parking and corner lot follow public photos and aerial imagery, and it is sized to the 13,193 sq ft in public records. No floor plan of it is public, so **the rooms are a guess**: a typical layout arranged to fit the real entries and size.

Its "Surprise me" settings stay close to the real building. Pick materials, a steeple, or parking yourself to change it.

![The floor plan sheet of a Vineyard 300 style stake center](docs/floor-plan.jpg)

![The inside of a chapel, facing the rostrum](docs/chapel.jpg)

The published drawings were used for reference only. These are loose Minecraft versions, not copies: lengths vary with the seed, rooms are simplified, and nothing here is suitable for construction.

## Run it

Download or clone the repository and open `index.html` in a modern browser. Nothing needs installing.

The page loads the Jost font from Google Fonts and falls back to a system font when offline. Everything else is included.

### Host it on GitHub Pages

1. Push these files to the root of your repository.
2. Go to **Settings → Pages**.
3. Choose **Deploy from a branch**, then pick your main branch and the `/ (root)` folder.

Share links use whatever address the page is open at, so they work on your own site without any changes.

## Put a building in Minecraft

Click **Download for Minecraft Java** and unzip the file. Use a world on version 1.20 or newer.

### WorldEdit

1. Put `meetinghouse.schem` in `config/worldedit/schematics`, or `plugins/WorldEdit/schematics` on a server.
2. Stand on flat ground, centered on the street side of the lot, facing north.
3. Run:

   ```
   //schem load meetinghouse
   //paste
   ```

Use `//undo` if it lands in the wrong place.

> **Try it in a test world first.** Lots run up to about 130 by 160 blocks. Pasting clears the whole lot, including trees and buildings, and replaces the ground 4 blocks down.

### Litematica

1. Put `meetinghouse.litematic` in the `schematics` folder of your game directory.
2. Load it from the Litematica menu.
3. Sink the placement 3 blocks below your ground layer. The lawn is layer 4 of the build.

## Controls

| Action | Control |
|---|---|
| Turn the building | Drag, or the arrow keys |
| Zoom | Scroll, pinch, or `+` and `-` |
| Move the view | Shift-drag or right-drag |
| Walk (in **Walk inside**) | `W` `A` `S` `D` |
| Look around (in **Walk inside**) | Drag, or `Q` and `E` to turn |

## How it works

1. The seed fills in every setting left on "Surprise me".
2. The plan is laid out as rooms and doors, in its own coordinates running from the rostrum to the back.
3. Walls, windows, entries, and one combined roof are worked out from those rooms.
4. Rooms are furnished, keeping the space in front of every door clear, and the site is laid out around the building.

| File | What it does |
|---|---|
| `index.html` | The page, its controls, the camera, and share links |
| `church.js` | The plans, materials, building rules, furniture, and site |
| `core.js` | Seeded randomness, scale, the walkability check, and file export |
| `render.js` | Block shapes and textures, all drawn in code |
| `plans.js` | Printable plan sheets and the PDF writer |
| `three.min.js` | three.js 0.150.1 |

### Changing the code

- Share links store each setting as its position in a menu. Add new choices to the **end** of a menu, and new settings to the end of `CODED` in `index.html`, or old links will open different buildings.
- Changing the building rules can change what an existing seed produces. The page shows a notice when a link was made with a different version of the rules.
- To add a plan, add a row to `PLANS` in `church.js`. The letters are explained above it.

## Good to know

- Java Edition only. There is no Bedrock export.
- Links and seeds from the split-level generator do not work here.
- **Match a real meetinghouse** reads photos with Claude, so it only works when the page runs as a Claude artifact. It is switched off everywhere else, and every setting it fills in can be set by hand.

## Credits

3D rendering uses [three.js](https://threejs.org), under the MIT License.

This is an unofficial fan project. It is not affiliated with or endorsed by The Church of Jesus Christ of Latter-day Saints, Mojang, or Microsoft. It contains no Church drawings, logos, or images, and no Minecraft game files or textures.
