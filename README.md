# Campus Rush

**An offline 3D campus life game set at EarthOline.** Start on Ginkgo Avenue at 08:15 on Monday. You have fifteen minutes before your first class. Take the direct route to Zhiyuan Hall, stop to meet a classmate, or ride to another district and see what happens.

![Ginkgo Avenue at the start of the game](preview.png)

## Play

1. Download the [project ZIP](https://github.com/yydazhuang/campus-rush/archive/refs/heads/main.zip) and extract it.
2. Open [index.html](index.html) in Chrome or Edge with WebGL 2 enabled. The standalone file includes the game engine, offline map data, scripts, and both language packs.
3. Open [guide.html](guide.html) from the same folder to find a classmate, pick a floor, or jump into a specific room.

The game starts in English. Use the **EN** button in the top bar, or **Esc → Language**, to switch between English and Simplified Chinese. The game saves before reloading. Both languages share a single save and keep the same student IDs, decisions and relationships. Opening the game in a different browser profile or moving it to a new path can give you a different local save.

## A few things to try

- **Find a seat in class.** Walk through the front door of Zhiyuan Hall. Use **L** to choose a room, **R** to follow a route and **E** to sit down. You can take the stairs, call a lift or take over from the guide at any time.
- **Let a classmate make the first move.** Keep the game running outside the menus. On a new save, a student will usually say hello after about eight in-game minutes. Use **I** to accept, decline or reply later. Declining a request costs no affinity. Accepting one puts it on your schedule.
- **Get a group together.** Travel to Longgang Spiral Hall in the atlas, then use **Q** to invite up to three friends or available students. Go to lunch, pick a club activity, change the leader or split up. On a date, the other members give the couple some space.
- **Follow a story.** **K** opens branching student stories. **J** opens local errands. Some outcomes depend on how you helped another student earlier.
- **Explore the social map.** Open **U → Bonds**. Choose two students to see their history. You can help settle a dispute or give them time to work it out. Classmates make friends, date, argue, reconcile and break up even when you are elsewhere.

| A party of four in Longgang | Lunch in the student center |
| --- | --- |
| ![Three classmates and the player at the Spiral Spud Tower](screenshots/longgang.png) | ![Four adjacent seats over spiral fries](screenshots/group-lunch.png) |
| **Shared classes** | **The social map** |
| ![Classmates taking a quiz](screenshots/classroom.png) | ![Friendship links and recent events](screenshots/social-map.png) |

## Controls

| Key | Action |
| --- | --- |
| W A S D · drag | Move and look around |
| Shift · Space | Sprint, jump, brake on a scooter, or shoot on the court |
| E · F · G | Interact, ride or recall a scooter, leave a building |
| Tab · B · T | Open the phone, bag, or task list |
| U · I | Student directory, social feed and relationships, or the latest invitation |
| Q · Z | Manage companions or respond to a chance encounter |
| J · K · P | Errands, student stories, and passport stamps |
| M · V · N | Map, district atlas, and local district |
| L · R · X | Floor plan, route guidance, and indoor camera |
| Y · C | Aerial view and landmark orbit |
| H · Esc | Controls and pause menu |

Touch controls are available on smaller screens. Menus pause the campus clock. Use **Return to dorm** in the pause menu if you get stuck.

## The simulation

There are 3,416 fictional adult students. The main campus has 24 residents and each of the 53 districts has 64. Every student has a bed, timetable, routines and social ties. Nearby students move through the current scene. Unloaded areas use the campus clock to resolve where each student should be. Buildings and districts load as needed. Social outings use the active world itself.

The 53 districts have 6,397 enterable buildings, 20,161 floors and 316,548 game rooms. The main campus adds 11 buildings with 40 floors and 569 rooms. These are game counts. Plans, names, dialogue, timetables and character histories are fictional or adapted for play. The maps are unsuitable for real-world wayfinding.

![Browsing a floor in the offline guide](screenshots/floor-plan.png)

## Build and test

The prebuilt files work without Node. To edit the project, use Node.js 24 and npm. The browser checks use a local installation of Chrome and an isolated test profile.

```sh
npm ci
npm run build
npm test
```

| Command | Coverage |
| --- | --- |
| `npm run game` | Rebuild the single-file game |
| `npm run guide` | Rebuild the searchable companion |
| `npm run circle` | Incoming messages, relationship progression, parties and group layouts |
| `npm run daily` | Stairs, lifts, encounters, classrooms, meals, dorms and reloading |
| `npm run social` | Schedules, invitations and relationship consistency |
| `npm run interiors` | Floor geometry, paths, transit and group seating |
| `npm run branches` | Story outcomes and mini-games |
| `npm run errands` | Errand logic and rewards |

The simulation uses stable source-language identifiers for compatibility. [The display adapter](src/localize-dom.js) handles interface text, generated signs and floor plans. [The English resources](src/en) contain dialogue, campus names, UI labels and romanized names. Player-authored posts and comments keep their original wording. Run `node tools/romanize.mjs` after changing the cast, and `node tools/enrollment.mjs` after changing room or furniture layouts. Then rebuild both files.

## Data and credits

- The game renders with [Three.js](https://threejs.org/). Its MIT license is included in the game file.
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [OpenFreeMap](https://openfreemap.org/) and [OpenMapTiles](https://openmaptiles.org/). The derived map database is included under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [data notes](data/README.md) for scope and sources.
- The standalone game does not need a server, analytics, a sign-in or an external translation service. Opening reference links from the guide requires a network connection.
