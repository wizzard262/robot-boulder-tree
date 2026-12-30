# Robot Boulder Tree

Climb. Absorb. Don't get seen.

A browser game in the style of the 1980s classic *The Sentinel*, ported from our Roblox game of the same name. You are a robot standing still on a hilly, tiled landscape. Absorb trees, boulders and robots for energy, build robots higher up and beam into them, until you have absorbed every watcher and taken the highest square. Stay out of the watchers' hatched views.

- Play: open `index.html` (it runs straight from the file), or https://wizzard262.github.io/robot-boulder-tree/
- 50 levels from easy to hard; level 1 is a tutorial with its one watcher asleep. The same game as the phone version (`robot-boulder-tree-mobile`), and it works on a touch screen too
- Hold the left button on a thing, or its square, to absorb it (you must see its ground); right click to make a tree, boulder or robot, or to move into a robot; screen edges or arrow keys to turn; P to pause
- Tests: `node tests/rules.test.js`, `node tests/landscape.test.js`, `node tests/game.test.js`, `node tests/aim.test.js`, `node tests/levels.test.js`, `node tests/players.test.js`, `node tests/overview.test.js`, `node tests/touch.test.js`
