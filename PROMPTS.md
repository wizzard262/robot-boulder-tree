# Robot Boulder Tree (browser): prompts

Each of Steve's prompts about the browser version, in short, and what was done.

## 1. Port the Roblox game to JavaScript in the browser (2026-12-06)

- Steve: can we port our Roblox Sentinel-style game to JavaScript in the browser?
- Steve picked: a new GitHub repo `robot-boulder-tree` on GitHub Pages (built and tested locally first, not pushed until he says), and a straight port of Roblox v3 (mouse and keyboard, one player; touch and VR later)
- Built: the same eight levels (checked number for number against the Roblox code run in Lune), absorbing by holding the button and sweeping, the right-click make menu, moving into robots, the Guardian and lesser sentries with their cones, draining, hatching, generous cover and turning, the target and fireworks, pause, level picker with saved progress, the Roblox game's own sounds
- Assumptions: hiding the tab pauses (in place of Roblox's Esc menu); a start card with a Play button (browsers need a click before sound); browser version numbering starts again at v1

## 2. Home page pictures: Roblox and browser side by side (2026-12-06)

- Steve: cut the Robot Boulder Tree panel on harriercarrier.com in half with a comic-book zigzag down the middle, Roblox on one side and this browser game on the other; two different pictures, each looking a bit different; do the same for Railhead and Beachhead
- Built: `tools/make-banner.js` makes the two half pictures (Roblox store art with a one-line title and "A GAME ON ROBLOX"; a staged daytime view from behind the Guardian with "PLAY IN YOUR BROWSER"); the website's split panels are in the HarrierCarrierWebsite repo

## 3. The phone version's beaming sound here too (2026-12-13)

- Steve: also put that sound (the phone version's new Star Trek-style transporter sound) in the computer game
- Built (v2): `sounds/beam.wav` and `tools/make-beam.py` copied from the phone version: high chiming tones that sparkle on and off over a soft hiss, swelling, holding and fading (2.2 s)
- Assumptions: only the sound changes; the phone version's button changes stay phone only

## 4. The phone version's new features here too (2026-12-15)

- Steve: copy all the phone version's new features (its v7) back to the computer version. They were:
  - Steve: a trumpet fanfare at the end of a level. After hearing five fanfares he picked a short one, then wanted something that fits the game's sounds better; from retro power-ups he picked "Dash"
  - Steve: absorb by putting the cursor on a thing, not only on the ground, as long as we can see the ground
  - Steve: the Guardian needn't see the ground to absorb rocks or robots he can see. He takes everything he sees down to one tree, spreading the energy randomly over empty squares; a robot on a rock he can't see goes, the rock stays
  - Steve: show energy as rows of small trees instead of a number (50 or more must fit)
  - Steve: as the Guardian or a Sentry drains our last 10 energy, the sound must get higher, for urgency
  - Steve: with the cursor on a robot on a high pile of boulders, we must be able to teleport in
  - Steve: the same sun in the sky as in Swooping Simulator
- Built (v3): all of the above
- Assumptions: this version has no tutorial, so the tip about hiding behind trees is on the start card; the phone's button changes don't apply here
- Assumptions: "robots it can see" includes the player's own robot; a seen robot on an unseen rock ends as a tree on that rock ("down to one tree"); the buzz climbs an octave and a half; the sun sits low so it's in view, on the side the light comes from; the fireworks are quieter so the tune stands out

## 5. Sentries are now called Guards (2026-12-15)

- Steve: rename sentry to guard everywhere in the code and the game
- Built (v4): every word on screen, in the code, tests and notes (the older entries above keep the old word). The Guardian keeps his name
- Assumptions: only the phone and computer versions; the Roblox game still says sentry

## 6. The same as the phone version (2026-12-30)

- Steve: bring the computer version of Robot Boulder Tree up to the same as mobile
- Built (v18, was v4): the phone version's game copied across whole: 50 levels with a tutorial and shaped landscapes, 15 energy to start, every watcher to be absorbed, ledges, forgiving aim, building on tall piles, three sets of colours, a look round each level before it starts, Change level on pause
- Assumptions: the name stays Robot Boulder Tree; the version number now matches the phone's; touch controls came too (only on a touch screen); the best level already saved is kept, though its landscape is a new one

## 7. A count of watchers, and a clean restart (2027-01-02)

- Steve: a counter at the top, like the trees: a little icon for each watcher on the level, and each one absorbed gets a red cross through it
- Steve: if you are being watched, pause and choose the same level again, it restarts with the watcher still seeing you
- Changed (v19, the same as the phone version): the row of watcher icons; starting a level now clears the warning and the buzz. The new player was unseen, but the screen was never told
- Assumptions: the crosses fill from the left, whichever watcher went; on a small phone the icons go on a row under the trees
