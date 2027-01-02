# Robot Boulder Tree (browser)

- Steve's game, ported from the Roblox version (`C:\DEV\SentinelRoblox`, live on Roblox as Robot_Boulder_Tree) to plain JavaScript in the browser, 2026-12-06
- Our own game in the style of the C64 classic *The Sentinel*: climb a tiled landscape by absorbing energy without being seen by the watchers. Own name, look and levels; mechanics only
- **Since v18 (2026-12-30) this is the same game as the phone version** (repo `robot-boulder-tree-mobile`, called Climb Unseen there), with the same version number. How every rule, level and control works, and why: that repo's `CLAUDE.md`
  - Only two things differ: the name (title and heading in `index.html`) and where the best level is saved (`SAVE_KEY` in `js/game.js`, and its test)
  - To bring over a later phone change: copy `index.html`, `css`, `js`, `sounds`, the tests (not `store.test.js`), `tests/fixtures` and the tools listed below, then put those two things back
  - Change the phone version first, then copy; don't change the game only here
- After every prompt about the game, add a short summary of it to [PROMPTS.md](PROMPTS.md) (spelling fixed), with any assumptions made
- After each change, save numbered screenshots in `screenshots/` with `node tools/shot.js <number>` (visible browser; borrows Playwright from `..\harrier-carrier-playwright-tests`; plays a few moves, prints page errors; the window stays open, add `--close` to shut it)
- The moving-into-a-robot sound (`sounds/beam.wav`, v2) is a sparkling sci-fi shimmer made by `python tools/make-beam.py` (numpy; the same file as the phone version); the other sounds are still the Roblox game's
- The harriercarrier.com pictures: `node tools/make-banner.js` saves them in `screenshots/banner/` as PNG
  - Home page: one half each for the Roblox and browser games (1272x900), side by side with a comic zigzag between them; the website keeps webp copies (1272 and 764 wide) in `assets/robot_boulder_tree_*_half*.webp`
  - Portfolio: a wide Roblox banner (2400x900); webp copies (2400 and 1440 wide) in `assets/robot_boulder_tree_banner*.webp`
  - The Roblox pictures are this game's level 1 drawn the way Roblox shows it (first person on a rock tower, painted cloudy sky, brighter light, haze); the browser half is a view from behind the Guardian
  - ⚠️ Since v18 level 1 is the tutorial, a different landscape, so a remake would not match the old pictures until the tool is changed
  - After a remake, bump `?v=` on those image links in the website's `index.html` and `portfolio.html`
- The version (`Version.NUMBER` in `js/rules.js`, shown bottom right, and `?v=` on every script link in `index.html`) is the phone version's number since v18 (it jumped from 4)

## Tests

- `node tests/<name>.test.js` for `rules`, `landscape`, `levels`, `players`, `touch`, `overview`, `aim` and `game`: the same as the phone version's, what each checks is in its `CLAUDE.md`
- Tools, also the same: `tools/shot.js` (mouse), `tools/phone-shot.js` (touch), `check-levels.js`, `play-levels.js`, `step-check.js`, `find-level.js`
- Add words to run only matching tests: `node tests/game.test.js "absorb"`

## Layout

Plain JavaScript, classic scripts loaded in order (no modules, no `fetch`), so it runs straight from the file; three.js r128 is a local copy (`js/three.min.js`).

| File | What |
|---|---|
| `js/landscape.js` | Height map, tile shapes, top tile, flat tiles: a line-for-line port of `Landscape.luau` (grids count from 1 like Luau, so the numbers match) |
| `js/rules.js` | Energy, Scenery, Guardian, Levels, Pause, Progress, Version: ports of the shared Luau modules |
| `js/shapes.js` | Polyhedra (rock, cones, tubes, tapered boxes) |
| `js/geometry.js` | World positions (same studs as Roblox: 8-stud squares, 4-stud steps, corner at 24,0,24) and **our own sight lines** (Roblox used its physics raycasts) |
| `js/game.js` | Everything that happens, no drawing: stacks, absorbing, making, moving, watchers as a state machine on a game clock, levels, pause, saving. Events to the screen through `game.on` |
| `js/models.js` | three.js drawing: landscape, things, hatching overlay, target, fireworks |
| `js/aim.js` | Whether the player moved their aim, or the thing under it just changed shape |
| `js/sun-image.js` | The sun's picture |
| `js/sound.js` | The WAV sounds in `sounds/`: the Roblox game's own, plus the beam and win sounds made here |
| `js/touch.js` | The touch controls' sums (they switch on only for a touch screen) |
| `js/overview.js` | The camera going round a level before it starts |
| `js/main.js` | The screen (port of `PlayerView.client.luau`): camera, reticle, menus, level picker, pause, input |

## Rules changed on v3 (2026-12-15, the same in the phone and computer versions; Roblox still has the old ones)

- Absorbing: point at a thing itself, or at its square's ground. Either way some of that ground must be in sight (`playerSeesGroundOf` tries 49 spots; the robot's, rock's or tree's own shape can hide some, never all from above). A still aim keeps absorbing the same square while the things on it change shape (`js/aim.js`); move the aim to sweep on
- Moving into a robot: with the pointer on the robot it always works, however high its pile; from its square or rocks, any part of it in sight will do (`playerSeesRobot`)
- The watchers needn't see the ground: any part of a rock or robot (the player's too) will do (`watcherSeesThing`: foot, middle or head). Whole-square cover still applies
  - What he sees goes down to **one tree**, a point every 2 seconds, each point planted as a tree on a random empty square (`Guardian.wantsStack`)
  - He takes only what he sees of a stack: a robot on a rock he can't see goes down to a tree on that rock, and the rock stays
  - So hatching (ground he sees) doesn't show every danger: a robot's head can stick up into his view from a clear square
- Energy shows as little trees at the top, 30 to a row, no number
- The level's watchers show as a row of little icons under or beside the energy (v19), one each; an absorbed one gets a red cross, from the left. `game.js` sends `"watchers" {left, total}` at the start of a level and as each one goes (`tellWatchers`); `showWatchers` in `main.js` draws them
- Starting any level, the same one too, always clears the "A WATCHER SEES YOU!" warning and its buzz first (`startLevel`, v19)
- Sounds: `sounds/win.wav` ("Dash", picked by Steve) is a power-up tune made by `python tools/make-win.py`, played with the fireworks; the buzz climbs an octave and a half over the last 10 energy (`Guardian.buzzPitch`). The sound tools share `tools/soundkit.py`
- The sun is Swooping Simulator's Sun King picture (`js/sun-image.js`, a copy), low in the sky on the side the light comes from

## How it differs from the Roblox version

- One player (no server); `game.js` does what the server scripts did
- Sight lines: the landscape is two triangles a square; for the player each thing is a few round shapes just inside its drawn outline; for the watchers each tree, rock and robot is a box filling its whole square, as tall as the thing (same rule as Roblox's blocker boxes)
- Hatching is per sloped triangle (Roblox did it per wedge, two per triangle)
- Saved progress is in the browser (`localStorage` key `robotBoulderTree.bestLevel`) instead of Roblox's DataStore
- Hiding the browser tab pauses (Roblox paused on its Esc menu); coming back carries on if hiding paused it
- A start card with the controls and a Play button, because browsers won't play sound before a click
- The start square can differ from Roblox's on some levels, as the sight stand-ins are close to but not exactly Roblox's meshes

## Next

- Steve plays it and says what to change
- Ideas carried over from Roblox: proper 2-player, polish; VR (WebXR) was the original browser idea
