# Meetinghouse generator

A Minecraft generator for furnished Latter-day Saint meetinghouses and stake centers, in your browser. The layouts are inspired by the [standard plans](https://aec.churchofjesuschrist.org/standard_plans/) the Church publishes. Every building comes from a seed, so you can recreate it, share it as a link, print its plans, or paste it into a Java Edition world.

> **Original designs by The Church of Jesus Christ of Latter-day Saints.** This is an unofficial fan project, not made or endorsed by the Church. The older plans also rest on the work of architects, historians, and photographers. See [Credits](#credits).

It uses hand-written building rules plus seeded randomness. There is no AI involved in generating a building, and no server, account, or build step. It is based on [split-gen](https://github.com/colebolebole/split-genv2), a split-level house generator, and keeps its viewer, plan sheets, and export.

![A brick meetinghouse with a front steeple tower and parking on both sides](docs/meetinghouse.jpg)

## Features

- **Twenty plans:** two Calvert, two Creston, three Granger, the Vineyard 300, the Heritage 24, nine older plans from 1924 to 1979, and two modeled on real buildings in Ohio: The Huber and the Akron Stake Center
- **Real layouts:** chapel, rostrum, cultural center and platform down the middle, halls on both sides, offices and classrooms along the outside
- **Real-life size:** two feet to a block. Each standard plan lands within 13% of the published floor area
- **Steeples:** on a masonry tower at the front, on the roof, or detached on the lawn, in three heights
- **Ten sets of materials:** red, brown, tan and white brick, gray and dark stone, siding over stone, and desert stucco, or choose every part yourself
- **Cultural center:** set up for basketball, conference seating, or a banquet
- **Site:** parking, cars, walks, planting, trees, a sign, a storage shed, and a pavilion
- **Working ducts:** hollow white concrete ducts run through the attic from a furnace in the mechanical room to iron trapdoor vents in every main room
- **3D preview:** floor plan and duct views, a movable cutaway, a layer slider, and a first-person walkthrough
- **Plans:** seven printable sheets with a color-coded floor plan, a duct plan, elevations, a section, a site plan, and a block list, saved as a PDF or PNGs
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

This one follows the meetinghouse at 307 Huber Village Blvd in Westerville, Ohio, instead of a standard plan. The footprint, roof, steeple, entries, parking and corner lot follow public photos and aerial imagery, and it is sized to the 13,193 sq ft in public records. Photos of the inside come from visitors on Google Maps and from the author, so these follow the real building too:

- **Chapel:** a white wall with a tall lit recess behind the rostrum, a lit panel in the ceiling, oak pews, and vents high on the side walls
- **Halls:** tan lower walls, white above, dark trim at the ceiling, gray carpet, dark doors, flat light panels, pictures, and a notice board
- **Foyers:** open to the halls at angled corners, with a raised light well, an oak beam, purple armchairs, and a burgundy rug

No floor plan of it is public, so **where the rooms are is a guess**: a typical layout arranged to fit the real entries and size.

Its "Surprise me" settings stay close to the real building. Pick materials, a steeple, or parking yourself to change it.

### The Akron Stake Center

This one follows the stake center at 106 East Howe Road in Tallmadge, Ohio. It is laid out at 28,728 sq ft, within half a percent of the real building's 28,616. The outside follows a photo on the Church's website, street photos, and aerial imagery:

- **Entries:** four gabled ones, two on each long side, about a quarter and three quarters of the way along
- **Roof:** long, hipped and shallow, with a small white gable near each end, dormers, and a white steeple between the first two entries
- **Site:** parking in front and behind, joined by a drive that loops round the west end, and a brick screen by the street entry

The inside follows **the building's own floor plan**, dated February 1995, so the rooms, their names and numbers, and the exits are where they were then:

- **Middle:** the stand, chapel, cultural hall and stage in one long block with its corners cut off, and a hallway that runs all the way around it
- **North side:** nursery, baptismal font, showers and restrooms between the two street entries
- **West end:** stake and bishops' offices, the high council room, and the Young Women room
- **East end:** the Primary and Relief Society rooms in the corners, with classrooms between them

That plan has no measurements, so room sizes are scaled from it to fit the real building. Doors, furniture, finishes, and the use of a few unlabeled rooms are guesses. "Surprise me" does not pick this plan.

![The floor plan sheet of a Vineyard 300 style stake center](docs/floor-plan.jpg)

![The inside of a chapel, facing the rostrum](docs/chapel.jpg)

### Older plans

| Plan | What sets it apart |
|---|---|
| Colonel's Twins (1924) | A chapel and a recreation hall in matching gabled wings, with a recessed entry, offices and classrooms between them. Arched entries become framed doors here, and there is no steeple |
| Fairmont Stake Center (1962) | Shaped like a turtle from above: a chapel that widens toward the back, a cultural center that bulges in the middle, four wings for feet, and a tapered room at the rear. The roof is flat, as on the early ones, and the slanted walls are built in steps. The real one was built 177 times |
| Inland (1962) | Front wings only, a ribbed front, and a crosswise cultural center. The real one was built 10 times |
| Dalton (1963) | A gabled chapel and cultural center standing above long, nearly flat wings, with a ribbed front and a brick tower beside it. The real one was built 136 times, counting its predecessor, the Freeman |
| Carter (1965) | Shaped like an airplane from above: the chapel is the nose, with wings at the front and rear that have their own halls. Glass-fronted foyers on both sides of the chapel, a lobby behind it, and a cultural center that lies crosswise. The real one was built 298 times, counting its smaller version, the Liberty |
| Stephens Stake Center (1965) | A larger building shaped like the Carter, with stake offices and a font added here, and a pale stone panel on the front. The real one was built 187 times |
| Baker A-frame (1965) | A steep A-frame chapel, open to the roof inside, with the cultural center behind it and one long classroom wing. The Baker, Alta and Linden A-frames were built 230 times between them |
| Brower (1977) | The first to put everything under one wide gabled roof. A front of brick panels in a pale frame, no front windows, and a three-pole steeple |
| Cody (1979) | A long hipped roof with small end gables, rooms in front of the rostrum, entries on the long sides, and a three-pole steeple |

Most of these follow drawings by Richard W. Jackson, a Church architect, and photos of finished buildings. The Colonel's Twins follows photos of the Nibley Park Ward in Salt Lake City and written descriptions, so its inside is a guess, and its basement rooms are left out. **The sizes are estimates** made from the drawings and photos, and the room names mostly follow the newer plans. "Surprise me" does not pick them, so older seeds keep their buildings.

### Detached steeples

In the late 1970s and 1980s, more and more standard-plan meetinghouses had their steeples standing apart from the building. Pick one under **Steeple**, with any plan:

- **Three poles:** slim poles of stepped heights in a cluster, a common low-cost steeple of the 1980s
- **Spire on legs:** a slender spire held up on four open legs with cross ties, after one in Narragansett, Rhode Island
- **Brick tower:** a square masonry pier with a pale top and a needle, as on the 1960s plans

All of them stand on a low base that matches the walls, and the lot grows a little to fit them. "Surprise me" picks one only for the older plans above, so older seeds keep their steeples.

### Ducts and vents

![The duct plan of a Vineyard 300 style stake center](docs/ducts.jpg)

Every plan has a duct system you can walk up to and trace, as in split-gen. A furnace in the mechanical room feeds a hollow white concrete duct in the attic. The main run follows the halls and branches to each room, and every vent is an iron trapdoor that opens straight into the duct. Classrooms, offices and halls have theirs in the ceiling. The chapel, cultural center and platform have high ceilings, so theirs are grilles high on the side walls. Every plan but the Calverts and Crestons also has rows of vents in the chapel and cultural center ceilings, between the lights: three together down the middle and one toward each side. In The Huber's chapel the lit panel fills the middle, so most rows there have only the side ones. The Baker's A-frame chapel is all slope, so it keeps to wall vents. Risers in the attic feed the ducts above them. Storage and mechanical rooms have none.

Use the **Ducts** view to see the channels with their lids off, or the **Ducts and vents** sheet for a plan.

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
2. Stand on flat ground, at the middle of the front edge of the lot, facing north.
3. Run:

   ```
   //schem load meetinghouse
   //paste
   ```

Use `//undo` if it lands in the wrong place.

> **Try it in a test world first.** Most lots run up to about 140 by 160 blocks, and the Akron Stake Center's is 154 by 130. Pasting clears the whole lot, including trees and buildings, and replaces the ground 4 blocks down.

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
4. Ducts are routed from the furnace to every room by the cheapest path, which keeps them over the halls.
5. Rooms are furnished, keeping the space in front of every door clear, and the site is laid out around the building.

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

### The Church of Jesus Christ of Latter-day Saints

The architecture here is the Church's work. This project exists because the Church designs these buildings with such care and shares its standard plans publicly.

Full credit for the original designs goes to **[The Church of Jesus Christ of Latter-day Saints](https://www.churchofjesuschrist.org)**, its **Meetinghouse Facilities Department**, and its **[Architecture, Engineering, and Construction (AEC) Division](https://aec.churchofjesuschrist.org)**, along with the architects, engineers, and builders who worked on them.

| What this project drew on | Source |
|---|---|
| Granger 250 Meetinghouse and Stake Center, Granger 300, Vineyard 300, and Heritage 24: floor plans and renderings | [Meetinghouse Standard Plans](https://aec.churchofjesuschrist.org/standard_plans/) |
| Calvert 60 and 100, Creston 150 and 200, building areas, room programs, sample site plan, and exterior styles | [Design Planning Brochure, US Standard Plans](https://aec.churchofjesuschrist.org/standard_plans/Design_Planning_Brochure.pdf) (updated June 17, 2026) |
| The Akron Stake Center: exterior photo and address | [Meetinghouse page](https://local.churchofjesuschrist.org/en/us/oh/tallmadge/106-east-howe-road) |
| The Huber: exterior photo and address | [Meetinghouse Locator](https://maps.churchofjesuschrist.org/wards/184292) |

### Historians, architects, and photographers

The older plans and the detached steeples would not be here without the people who drew, photographed, and wrote about these buildings.

| Who | What this project drew on |
|---|---|
| **Richard W. Jackson**, a Church architect for many years | His floor plans and sketches of the Dalton, Carter, Stephens, Baker, Inland, Fairmont, Brower, and Cody, from [*Places of Worship: 150 Years of Latter-day Saint Architecture*](https://rsc.byu.edu/book/places-worship) (Religious Studies Center, Brigham Young University, 2003), as shown on LDS Meetinghouse Architecture |
| **Nate Bergin**, [LDS Meetinghouse Architecture](https://ldsmeetinghousearchitecture.com) | Photos, dates, building counts, and descriptions, in [LDS Standard Plans: 1958-78](https://ldsmeetinghousearchitecture.com/2022/10/06/lds-standard-plans-1958-80/), [Return to Traditionalism: 1977-Present](https://ldsmeetinghousearchitecture.com/2022/10/10/return-to-traditionalism-1978-present/), and [The LDS A-Frame Chapel](https://ldsmeetinghousearchitecture.com/2022/09/30/the-lds-a-frame-chapel/) |
| **Martha Sonntag Bradley** | The history and photos behind the detached steeples, in ["The Mormon Steeple: A Symbol of What?"](https://sunstone.org/wp-content/uploads/sbi/articles/089-39-48.pdf), *Sunstone*, September 1992 |
| **Joseph Don Carlos Young**, Church architect | The original Colonel's Twins design, as described in the [*Encyclopedia of Mormonism*](https://eom.byu.edu/index.php/Meetinghouse) |
| **Historic LDS Architecture** | Photos of the [Nibley Park Ward](http://ldspioneerarchitecture.blogspot.com/2016/11/nibley-park-ward.html), including one from the Church History Library, used for the Colonel's Twins |

### Rights

The plan names, original designs, drawings, renderings, and photos belong to the Church, the authors and photographers named above, and their publishers. None of those files are included in this repository, and being credited here does not mean anyone has endorsed this project. The MIT license in this repository covers this project's code only, and gives no rights to the designs, names, writing, or photos of the Church or anyone else credited here.

The Minecraft versions are simplified interpretations, and any mistakes in them are this project's, not the Church's or the authors'. For real plans, use the Church's AEC site.

These buildings are places of worship. To visit one, find a congregation with the [Meetinghouse Locator](https://maps.churchofjesuschrist.org).

### Other credits

- [split-gen](https://github.com/colebolebole/split-genv2), the split-level house generator this is built from
- [three.js](https://threejs.org) for 3D rendering, under the MIT License
- [Franklin County Auditor](https://property.franklincountyauditor.com/) in Ohio, for The Huber's floor area
- The [Jost](https://fonts.google.com/specimen/Jost) typeface, from Google Fonts under the SIL Open Font License
- Google Maps aerial imagery and visitor photos, used as references for The Huber and the Akron Stake Center. None of those photos are included here
- Esri World Imagery, for the Akron Stake Center's roof, entries, and parking
- The Akron Stake Center's posted floor plan, from a photo the author shared. It is not included here

### Unofficial

This is an unofficial fan project. It is not made by, affiliated with, or endorsed by The Church of Jesus Christ of Latter-day Saints, Mojang, or Microsoft. It contains no Church drawings, logos, or images, and no Minecraft game files or textures.
