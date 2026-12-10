import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work/fix-shots");
await mkdir(OUT, { recursive: true });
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
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
const npcRequests = new Set();
const npcChecks = [];
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
page.on("pageerror", (error) => errors.push(String(error)));
page.on("response", (response) => {
  if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  const match = response.url().match(/\/assets\/npcs\/([^/?]+\.png)$/);
  if (match && response.status() === 200) npcRequests.add(match[1]);
});
let delayBackground = true;
await page.route("**/assets/environments/courtyard.webp", async (route) => {
  if (delayBackground) await new Promise((resolve) => setTimeout(resolve, 2000));
  await route.continue();
});
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => window.__GAME_READY__ === true);
await page.evaluate(() => window.__gameDebug.startLevel("marina", 1));
await page.waitForTimeout(80);
await page.locator("#game-canvas").screenshot({ path: join(OUT, "loading.png") });
delayBackground = false;
await page.waitForTimeout(2200);

const npcShots = [
  ["m1-npc", "marina", 0, 190, 370, "brother.png"],
  ["m2-npc", "marina", 1, 220, 175, "musician.png"],
  ["z1-npc", "zhenya", 0, 160, 440, "neighbor.png"],
  ["z2-npc", "zhenya", 1, 260, 180, "seller.png"],
  ["z3-npc", "zhenya", 2, 150, 220, "technician.png"],
  ["a4-npc", "alisa", 3, 320, 200, "guard.png"],
  ["n1-npc", "anya", 0, 340, 440, "amp.png"],
  ["n4-npc", "anya", 3, 330, 150, "driver.png"],
];
for (const [name, character, chapter, x, y, expectedSprite] of npcShots) {
  await page.evaluate(([c, n, px, py]) => {
    window.__gameDebug.startLevel(c, n);
    window.__gameDebug.presentation();
    window.__gameDebug.teleport(px, py);
  }, [character, chapter, x, y]);
  await page.waitForTimeout(850);
  await page.locator("#game-canvas").screenshot({ path: join(OUT, `${name}.png`) });
  if (!npcRequests.has(expectedSprite)) throw new Error(`${name}: спрайт ${expectedSprite} не загружен`);
  await page.keyboard.press("KeyE");
  await page.waitForTimeout(120);
  const mode = await page.evaluate(() => window.__gameDebug.state());
  if (mode !== "dialogue") throw new Error(`${name}: диалог не открылся, режим ${mode}`);
  if (name === "m1-npc" || name === "z1-npc") {
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${name}-dialogue.png`) });
  }
  await page.keyboard.press("KeyE");
  npcChecks.push({ name, sprite: expectedSprite, dialogue: true });
}

for (const [name, character, chapter, x, y] of [
  ["m1-exit", "marina", 0, 680, 680],
  ["m2-exit", "marina", 1, 780, 250],
  ["n1-exit", "anya", 0, 550, 680],
]) {
  await page.evaluate(([c, n, px, py]) => {
    window.__gameDebug.startLevel(c, n);
    window.__gameDebug.presentation();
    window.__gameDebug.teleport(px, py);
  }, [character, chapter, x, y]);
  await page.waitForTimeout(500);
  await page.locator("#game-canvas").screenshot({ path: join(OUT, `${name}.png`) });
}
await writeFile(join(OUT, "results.json"), JSON.stringify({ errors, npcChecks }, null, 2));
await browser.close();
server.close();
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`FIX VERIFY OK: loading, exits and ${npcChecks.length} independent NPC dialogues rendered without browser errors`);
