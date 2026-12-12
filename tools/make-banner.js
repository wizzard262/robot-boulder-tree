// Makes the harriercarrier.com pictures for Robot Boulder Tree:
//   - one half-panel picture each for the browser game and the Roblox game, side by side on the home page
//     with a comic zigzag between them
//   - a wide Roblox banner for the portfolio page
//   node tools/make-banner.js
// Browser half: a staged view of this game from over the Guardian's shoulder (no screen text), with the title laid over it.
// Roblox half and banner: a staged view of the same landscape the way the Roblox game shows it: the player's own eyes
//   (up on a rock tower), Roblox's cloudy blue sky and haze and the crosshair, with the title
//   laid over it. Both games draw the same landscape from the same numbers, so this is what Roblox players see.
// Halves are saved 1272x900 and the banner 2400x900, as PNG in screenshots/banner/; the website's webp copies are made from them.
// The window stays open at the end so you can look (close it to finish), unless --close is given.
// It borrows Playwright from ..\harrier-carrier-playwright-tests
const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(__dirname, "..", "..", "harrier-carrier-playwright-tests", "node_modules", "playwright"));

// The size of one half-panel picture (53% of a 2400-wide panel, the panel's 900 height)
const WIDTH = 1272;
const HEIGHT = 900;

// The size of the portfolio's wide banner
const BANNER_WIDTH = 2400;

const OUT = path.join(__dirname, "..", "screenshots", "banner");

// The Roblox view: the player's square, how many rocks they stand on, how far the Guardian is turned away from them
// (degrees, so his hatching shows beside them), how far above and to the right of the Guardian's feet they look (studs),
// the camera's field of view (degrees, top to bottom; Roblox's own is 70), where the crosshair sits (share of the screen),
// and whether the Levels and Pause buttons show (not in the home page half: the Roblox badge sits over that corner)
const ROBLOX_VIEW = { x: 25, z: 9, rocks: 3, guardianTurn: 60, lookAbove: 6, lookRight: 0, fov: 70, crosshair: [0.42, 0.62], buttons: false };

// The wide banner's view: closer in, with the Guardian left of the middle so the title has room on the right;
// no buttons either, as they would be too small to read
const ROBLOX_WIDE_VIEW = Object.assign({}, ROBLOX_VIEW, { lookAbove: 2, lookRight: 34, fov: 44, crosshair: [0.36, 0.7] });

// A file path as a file:// address
function fileUrl(file) {
  return "file:///" + file.replace(/\\/g, "/");
}

// The title card laid over a picture: side = "left" or "right" (which side the text sits on), tag = the small label,
// look = { filter, shade, accent, lineColour, top, edge (gap from the side), position (which part of the picture shows),
//         oneLine (the title on one line), titleSize, lineSize, width (the picture's width) }
function titlePage(background, side, tag, look) {
  const width = look.width || WIDTH;
  const align = side === "left" ? "left" : "right";
  const margin = look.edge || "70px";
  const edge = side === "left" ? "left: " + margin + ";" : "right: " + margin + ";";
  return `<!DOCTYPE html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Russo+One&family=Rajdhani:wght@700&display=swap" rel="stylesheet">
<style>
  html, body { margin: 0; width: ${width}px; height: ${HEIGHT}px; overflow: hidden; }
  .bg { position: absolute; inset: 0; background: url("${background}") ${look.position || "center"} / cover; filter: ${look.filter}; }
  .shade { position: absolute; inset: 0; background: ${look.shade}; }
  .text { position: absolute; top: ${look.top}; ${edge} text-align: ${align}; }
  h1 { margin: 0; font: 400 ${look.titleSize || "118px"}/0.98 "Russo One", sans-serif; color: #fff; text-shadow: 0 6px 0 rgba(0,0,0,0.35), 0 0 30px rgba(0,0,0,0.5); }
  h1 .gold { color: ${look.accent}; }
  .line { margin-top: 26px; font: 700 ${look.lineSize || "40px"} "Rajdhani", sans-serif; letter-spacing: 3px; color: ${look.lineColour}; text-shadow: 0 3px 6px rgba(0,0,0,0.7); }
  .tag { display: inline-block; margin-top: 20px; padding: 8px 18px; font: 700 34px "Rajdhani", sans-serif; letter-spacing: 2px; color: #141428; background: ${look.accent}; border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.4); }
</style></head><body>
<div class="bg"></div><div class="shade"></div>
<div class="text">
  <h1>Robot${look.oneLine ? " " : "<br>"}<span class="gold">Boulder</span> Tree</h1>
  <div class="line">CLIMB. ABSORB. DON'T GET SEEN.</div>
  <div class="tag">${tag}</div>
</div>
</body></html>`;
}

// Saves a page as a picture of the given size
async function savePicture(browser, html, name, width) {
  const page = await browser.newPage({ viewport: { width: width, height: HEIGHT } });
  const htmlFile = path.join(OUT, name + ".html");
  fs.writeFileSync(htmlFile, html);
  await page.goto(fileUrl(htmlFile));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, name + ".png") });
  await page.close();
  fs.unlinkSync(htmlFile);
}

// Opens the game at a size, past its start card, with every bit of screen text hidden except what's listed in keep
async function openGame(browser, width, keep, errors) {
  const game = await browser.newPage({ viewport: { width: width, height: HEIGHT } });
  game.on("pageerror", e => errors.push(e.message));
  await game.goto(fileUrl(path.join(__dirname, "..", "index.html")));
  await game.waitForTimeout(1500);
  await game.click("#play");
  // Everything but the 3D view, and anything we were asked to keep, is hidden
  const kept = ["#view"].concat(keep).map(id => ":not(" + id + ")").join("");
  await game.addStyleTag({ content: "body > *" + kept + " { display: none !important; }" });
  return game;
}

// Shoots the browser game's view: from over the Guardian's shoulder, looking out where he looks
async function shootBrowserView(browser, file, errors) {
  const game = await openGame(browser, WIDTH, [], errors);
  await game.evaluate(() => {
    const g = Play.game;
    g.startLevel(1);
    g.setPaused(true);
    const w = g.watchers[0];
    const guardian = w.thing;
    const gf = guardian.foot;

    // Turn him to look out over the middle of the landscape
    guardian.facing = Math.atan2(-(g.middle.x - gf.x), -(g.middle.z - gf.z));
    const ahead = { x: -Math.sin(guardian.facing), z: -Math.cos(guardian.facing) };
    const side = { x: -ahead.z, z: ahead.x };

    // A few boulders and robots out in front of him, where he looks
    const inView = g.flatTiles.filter(t => {
      if (g.isTakenOrTarget(t.x, t.z)) return false;
      const d = { x: (t.x - guardian.x), z: (t.z - guardian.z) };
      const along = d.x * ahead.x + d.z * ahead.z;
      return along > 3 && along < 14 && Math.abs(d.x * side.x + d.z * side.z) < along * 0.8;
    });
    inView.slice(0, 5).forEach(function (t, i) {
      g.addThing("rock", t.x, t.z);
      if (i % 2 === 0) g.addThing("rock", t.x, t.z);
      if (i === 1 || i === 4) g.addThing("robot", t.x, t.z, guardian.facing + Math.PI);
    });

    // Stand behind his shoulder and above him, looking out the way he looks
    const eye = { x: gf.x - ahead.x * 16 + side.x * 7, y: gf.y + 13, z: gf.z - ahead.z * 16 + side.z * 7 };
    g.player.eye = eye;
    g.look(w);
    Play.lookAt({ x: gf.x + ahead.x * 60 - side.x * 6, y: gf.y - 20, z: gf.z + ahead.z * 60 - side.z * 6 });
  });
  await game.waitForTimeout(1500);
  await game.screenshot({ path: file });
  await game.close();
}

// Paints Roblox's look onto the game's page: its cloudy blue sky behind the 3D view, brighter sun and a haze in the distance
function robloxLook() {
  // The sky: deep blue overhead, pale at the horizon
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1000;
  const draw = canvas.getContext("2d");
  const sky = draw.createLinearGradient(0, 0, 0, 1000);
  sky.addColorStop(0, "#2f6fd0");
  sky.addColorStop(0.5, "#6aa6ea");
  sky.addColorStop(0.75, "#b8d8f6");
  sky.addColorStop(1, "#dcecfb");
  draw.fillStyle = sky;
  draw.fillRect(0, 0, 1600, 1000);

  // Random numbers that come out the same every time, so the clouds don't move between runs
  let seed = 7;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  // One puffy cloud: soft white blobs, wider than tall, thinning out towards its ends
  function cloud(middleX, middleY, size) {
    for (let i = 0; i < 26; i++) {
      const offsetX = (random() - 0.5) * 2.6 * size;
      const offsetY = (random() - 0.5) * 0.5 * size - Math.abs(offsetX) * 0.12;
      const radius = size * (0.25 + random() * 0.35) * (1 - Math.abs(offsetX) / (2.2 * size));
      const x = middleX + offsetX;
      const y = middleY + offsetY;
      const blob = draw.createRadialGradient(x, y - radius * 0.2, radius * 0.1, x, y, radius);
      blob.addColorStop(0, "rgba(255,255,255,0.95)");
      blob.addColorStop(0.7, "rgba(250,252,255,0.75)");
      blob.addColorStop(1, "rgba(235,242,252,0)");
      draw.fillStyle = blob;
      draw.beginPath();
      draw.arc(x, y, radius, 0, Math.PI * 2);
      draw.fill();
    }
  }

  // Big clouds high up, smaller ones lower down towards the horizon
  const clouds = [[180, 170, 90], [520, 110, 70], [900, 200, 110], [1300, 130, 80], [1500, 300, 60], [300, 380, 55], [760, 420, 50], [1150, 470, 45], [60, 520, 40], [1420, 540, 38]];
  clouds.forEach(c => cloud(c[0], c[1], c[2]));
  document.body.style.background = "url(" + canvas.toDataURL() + ") center top / cover";

  // Brighter light, as Roblox lights its worlds
  Play.scene.traverse(light => {
    if (light.isDirectionalLight) light.intensity = 0.78;
    if (light.isHemisphereLight) light.intensity = 0.62;
  });

  // A pale haze far off, like Roblox's atmosphere
  Play.scene.fog = new THREE.Fog(0xcfe3f7, 260, 900);
}

// Shoots the Roblox game's view at a width: the player's own eyes up on a rock tower, looking at the Guardian on his hill
async function shootRobloxView(browser, width, view, file, errors) {
  // The crosshair (and, if asked, the Levels and Pause buttons) stay, as in the Roblox game
  const keep = view.buttons ? ["#reticle", "#levels-button", "#pause-button"] : ["#reticle"];
  const game = await openGame(browser, width, keep, errors);
  await game.evaluate(robloxLook);
  await game.evaluate(view => {
    const g = Play.game;
    g.startLevel(1);
    g.setPaused(true);
    const w = g.watchers[0];
    const guardian = w.thing;

    // The player stands on a rock tower on their square, looking at the Guardian
    for (let i = 0; i < view.rocks; i++) g.addThing("rock", view.x, view.z);
    const body = g.addThing("robot", view.x, view.z);
    g.enterBody(body, guardian.foot);

    // A tower they built earlier: the first free flat square a little way towards the Guardian gets two rocks and a robot,
    // the third gets one rock
    const towards = g.flatTiles.filter(t => {
      if (g.isTakenOrTarget(t.x, t.z)) return false;
      const distance = Math.hypot(t.x - view.x, t.z - view.z);
      const along = (t.x - view.x) * (guardian.x - view.x) + (t.z - view.z) * (guardian.z - view.z);
      return distance >= 1.5 && distance < 4.5 && along > 0;
    });
    if (towards[0]) {
      g.addThing("rock", towards[0].x, towards[0].z);
      g.addThing("rock", towards[0].x, towards[0].z);
      g.addThing("robot", towards[0].x, towards[0].z, 0);
    }
    if (towards[2]) g.addThing("rock", towards[2].x, towards[2].z);

    // Turn the Guardian a little away from the player, so his hatching shows beside them, and let him look
    const toPlayer = Math.atan2(-(body.foot.x - guardian.foot.x), -(body.foot.z - guardian.foot.z));
    guardian.facing = toPlayer + view.guardianTurn * Math.PI / 180;
    g.look(w);

    // Look at the Guardian, a little above his feet and to his right (right as the player sees it)
    const eye = g.player.eye;
    const toGuardian = { x: guardian.foot.x - eye.x, z: guardian.foot.z - eye.z };
    const flat = Math.hypot(toGuardian.x, toGuardian.z);
    const right = { x: -toGuardian.z / flat, z: toGuardian.x / flat };
    Play.lookAt({ x: guardian.foot.x + right.x * view.lookRight, y: guardian.foot.y + view.lookAbove, z: guardian.foot.z + right.z * view.lookRight });

    // The camera's field of view
    Play.camera.fov = view.fov;
    Play.camera.updateProjectionMatrix();

    // The pause button says Pause, as it does while playing
    document.getElementById("pause-button").textContent = "Pause";

    // The crosshair shows (the game hides it while paused), on the hill below the Guardian
    const reticle = document.getElementById("reticle");
    reticle.style.setProperty("display", "block", "important");
    reticle.style.left = (window.innerWidth * view.crosshair[0]) + "px";
    reticle.style.top = (window.innerHeight * view.crosshair[1]) + "px";
  }, view);
  await game.waitForTimeout(1500);
  await game.screenshot({ path: file });
  await game.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const closeAtEnd = process.argv.includes("--close");
  const browser = await chromium.launch({ headless: false, slowMo: 20 });
  const errors = [];

  // --- The views, with no title yet
  const browserShot = path.join(OUT, "browser-view.png");
  await shootBrowserView(browser, browserShot, errors);
  const robloxShot = path.join(OUT, "roblox-view.png");
  await shootRobloxView(browser, WIDTH, ROBLOX_VIEW, robloxShot, errors);
  const robloxWideShot = path.join(OUT, "roblox-view-wide.png");
  await shootRobloxView(browser, BANNER_WIDTH, ROBLOX_WIDE_VIEW, robloxWideShot, errors);

  // --- Title cards over each view
  const browserLook = { filter: "saturate(1.15) contrast(1.05)", shade: "linear-gradient(270deg, rgba(10,20,60,0.55), rgba(10,20,60,0) 60%)", accent: "#e2d65c", lineColour: "#ffffff", top: "90px" };
  await savePicture(browser, titlePage(fileUrl(browserShot), "right", "PLAY IN YOUR BROWSER", browserLook), "browser-half", WIDTH);
  const robloxLookHalf = { filter: "none", shade: "linear-gradient(270deg, rgba(5,20,60,0.5), rgba(5,20,60,0) 62%)", accent: "#ffcf3a", lineColour: "#ffffff", top: "34px", edge: "170px", oneLine: true, titleSize: "84px", lineSize: "34px" };
  await savePicture(browser, titlePage(fileUrl(robloxShot), "right", "A GAME ON ROBLOX", robloxLookHalf), "roblox-half", WIDTH);
  const robloxLookWide = { filter: "none", shade: "linear-gradient(270deg, rgba(5,20,60,0.5), rgba(5,20,60,0) 50%)", accent: "#ffcf3a", lineColour: "#ffffff", top: "110px", edge: "120px", titleSize: "150px", lineSize: "48px", width: BANNER_WIDTH };
  await savePicture(browser, titlePage(fileUrl(robloxWideShot), "right", "A GAME ON ROBLOX", robloxLookWide), "roblox-banner", BANNER_WIDTH);

  console.log("Saved in " + OUT);
  console.log(errors.join("\n") || "no errors");
  if (closeAtEnd) {
    await browser.close();
    return;
  }
  console.log("Window left open: close it to finish");
  await new Promise(resolve => browser.on("disconnected", resolve));
})();
