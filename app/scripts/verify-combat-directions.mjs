import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work/combat-layer-fix");
await mkdir(OUT, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp" };
const server = createServer(async (req, res) => {
  try {
    const raw = req.url === "/" ? "/index.html" : req.url.split("?")[0];
    const file = resolve(DIST, "." + decodeURIComponent(raw));
    if (file !== DIST && !file.startsWith(DIST + sep)) { res.writeHead(403).end(); return; }
    const data = await readFile(file);
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
page.on("pageerror", (error) => errors.push(String(error)));
page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
await page.addInitScript(() => {
  window.__heroDraws = [];
  const original = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
    const src = image?.currentSrc || image?.src || "";
    if (src.includes("/assets/heroes/")) {
      window.__heroDraws.push({ file: src.split("/").pop(), mirrored: this.getTransform().a < 0 });
      if (window.__heroDraws.length > 300) window.__heroDraws.splice(0, 100);
    }
    return original.call(this, image, ...args);
  };
});
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const results = { attacks: [], errors };
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__GAME_READY__ === true);
  for (const character of ["marina", "zhenya", "alisa", "anya"]) {
    for (const [direction, key] of [["left", "KeyA"], ["right", "KeyD"], ["up", "KeyW"], ["down", "KeyS"]]) {
      await page.evaluate((id) => { window.__gameDebug.startLevel(id, 1); window.__gameDebug.presentation(); window.__heroDraws.length = 0; }, character);
      await page.waitForTimeout(100);
      await page.keyboard.down(key);
      await page.waitForTimeout(90);
      await page.keyboard.press("Space");
      await page.waitForTimeout(160);
      const draw = await page.evaluate((id) => window.__heroDraws.filter((entry) => entry.file.startsWith(`${id}-`)).at(-1), character);
      await page.locator("#game-canvas").screenshot({ path: join(OUT, `${character}-${direction}.png`) });
      await page.keyboard.up(key);
      assert(draw, `${character} ${direction}: no hero draw`);
      const vertical = direction === "up" || direction === "down";
      const expectedFile = !vertical || character === "marina" ? `${character}-ability.png` :
        direction === "down" ? `${character}-walk-down-ready.png` : draw.file;
      assert(draw.file === expectedFile, `${character} ${direction}: ${draw.file}, expected ${expectedFile}`);
      if (vertical && character !== "marina") assert(draw.file.includes(`walk-${direction}`), `${character} ${direction}: not a vertical pose`);
      const expectedMirror = vertical ? false : character === "anya" ? direction === "right" : direction === "left";
      assert(draw.mirrored === expectedMirror, `${character} ${direction}: mirrored=${draw.mirrored}, expected=${expectedMirror}`);
      results.attacks.push({ character, direction, file: draw.file, mirrored: draw.mirrored, correct: true });
    }
  }
  for (const [name, x, y] of [["behind-tv", 810, 420], ["front-of-cabinet", 825, 570]]) {
    await page.evaluate(({ x, y }) => { window.__gameDebug.startLevel("zhenya", 0); window.__gameDebug.presentation(); window.__gameDebug.teleport(x, y); }, { x, y });
    await page.waitForTimeout(700);
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `zhenya-${name}.png`) });
  }
  if (errors.length) throw new Error(errors.join(" | "));
  await writeFile(join(OUT, "results.json"), JSON.stringify(results, null, 2));
  console.log(`COMBAT/LAYERS OK: ${results.attacks.length} directional attacks; TV and cabinet screenshots captured`);
} catch (error) {
  await writeFile(join(OUT, "results.json"), JSON.stringify({ ...results, failure: String(error) }, null, 2));
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
