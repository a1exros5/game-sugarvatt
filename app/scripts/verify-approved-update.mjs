import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work/approved-update");
const EXPORT = join(ROOT, "../integration-work/layout-review/sugarvatt-approved-layouts-final.json");
await mkdir(OUT, { recursive: true });
const expected = JSON.parse(await readFile(EXPORT, "utf8"));
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".json": "application/json" };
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
      const transform = this.getTransform();
      window.__heroDraws.push({ file: src.split("/").pop(), mirrored: transform.a < 0 });
      if (window.__heroDraws.length > 400) window.__heroDraws.splice(0, 100);
    }
    return original.call(this, image, ...args);
  };
});

const characters = { m: "marina", z: "zhenya", a: "alisa", n: "anya" };
const points = (values) => values.map(({ x, y }) => ({ x, y }));
const equal = (actual, wanted) => JSON.stringify(actual) === JSON.stringify(wanted);
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const results = { layouts: [], directions: [], errors };

try {
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__GAME_READY__ === true);

  for (const wanted of expected.levels) {
    const character = characters[wanted.id[0]];
    const chapter = Number(wanted.id.slice(1)) - 1;
    const snap = await page.evaluate(([id, level]) => {
      window.__gameDebug.startLevel(id, level);
      return window.__gameDebug.snapshot();
    }, [character, chapter]);
    assert(equal(points([snap.player]), [wanted.spawn]), `${wanted.id}: spawn differs`);
    assert(equal(snap.obstacles.slice(4, -1), wanted.obstacles), `${wanted.id}: obstacles differ`);
    assert(equal(points([snap.npc]), [wanted.npc]), `${wanted.id}: NPC differs`);
    assert(equal(snap.exit, wanted.exit), `${wanted.id}: exit differs`);
    assert(equal(points(snap.items.filter((item) => !item.note)), wanted.items), `${wanted.id}: items differ`);
    assert(equal(points(snap.items.filter((item) => item.note)), wanted.notes), `${wanted.id}: notes differ`);
    assert(equal(points(snap.tasks), wanted.tasks), `${wanted.id}: tasks differ`);
    assert(equal(snap.enemies.map((enemy) => ({ x: enemy.homeX, y: enemy.homeY })), wanted.enemies), `${wanted.id}: enemies differ`);
    assert(equal(points(snap.pads), wanted.pads), `${wanted.id}: pads differ`);
    if (wanted.boss) assert(equal(points([snap.boss]), [wanted.boss]), `${wanted.id}: boss differs`);
    results.layouts.push({ id: wanted.id, exact: true });
  }

  for (const character of Object.values(characters)) {
    await page.evaluate((id) => { window.__gameDebug.startLevel(id, 0); window.__gameDebug.presentation(); }, character);
    await page.waitForTimeout(100);
    for (const [side, key] of [["left", "KeyA"], ["right", "KeyD"]]) {
      await page.evaluate(() => { window.__heroDraws.length = 0; });
      await page.keyboard.down(key);
      await page.waitForTimeout(170);
      const draw = await page.evaluate((id) => window.__heroDraws.filter((entry) => entry.file.startsWith(`${id}-walk-`)).at(-1), character);
      await page.locator("#game-canvas").screenshot({ path: join(OUT, `${character}-${side}.png`) });
      await page.keyboard.up(key);
      assert(draw, `${character} ${side}: no walking sprite was drawn`);
      const expectedMirror = character === "marina" ? side === "left" : side === "right";
      assert(draw.mirrored === expectedMirror, `${character} ${side}: mirrored=${draw.mirrored}, expected=${expectedMirror}`);
      results.directions.push({ character, side, file: draw.file, mirrored: draw.mirrored, correct: true });
      await page.waitForTimeout(40);
    }
  }
  if (errors.length) throw new Error(errors.join(" | "));
  await writeFile(join(OUT, "results.json"), JSON.stringify(results, null, 2));
  console.log(`APPROVED UPDATE OK: ${results.layouts.length} exact layouts; left/right mirroring correct for all four heroes`);
} catch (error) {
  await writeFile(join(OUT, "results.json"), JSON.stringify({ ...results, failure: String(error) }, null, 2));
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
