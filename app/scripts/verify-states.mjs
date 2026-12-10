import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work/state-shots");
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
const checks = {};
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
page.on("pageerror", (error) => errors.push(String(error)));
page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__GAME_READY__ === true);
await page.screenshot({ path: join(OUT, "title.png") });

await page.keyboard.press("KeyE");
await page.waitForTimeout(150);
checks.characterSelect = await page.evaluate(() => window.__gameDebug.state() === "select");
await page.screenshot({ path: join(OUT, "select.png") });

await page.evaluate(() => { window.__gameDebug.startLevel("marina", 0); window.__gameDebug.presentation(); });
await page.waitForTimeout(300);
const firstItem = await page.evaluate(() => window.__gameDebug.snapshot().items.find((item) => !item.note));
await page.evaluate((item) => window.__gameDebug.teleport(item.x, item.y), firstItem);
await page.waitForTimeout(100);
const box = await page.locator("#game-canvas").boundingBox();
await page.mouse.click(box.x + box.width / 2, box.y + box.height * (252 / 270));
await page.waitForTimeout(120);
checks.contextButtonCollect = await page.evaluate(() => window.__gameDebug.snapshot().collected === 1);
await page.screenshot({ path: join(OUT, "gameplay.png") });

await page.evaluate(() => { window.__gameDebug.startLevel("marina", 1); window.__gameDebug.presentation(); });
const beforeEnemies = await page.evaluate(() => window.__gameDebug.snapshot().enemies);
await page.evaluate(() => window.__gameDebug.teleport(560, 320));
checks.enemyProjectiles = false;
for (let i = 0; i < 32; i++) {
  await page.waitForTimeout(100);
  if (await page.evaluate(() => window.__gameStats().projectiles > 0)) checks.enemyProjectiles = true;
}
const afterEnemies = await page.evaluate(() => window.__gameDebug.snapshot().enemies);
checks.enemiesMove = afterEnemies.some((enemy, index) => Math.hypot(enemy.x - beforeEnemies[index].x, enemy.y - beforeEnemies[index].y) > 4);

for (const character of ["marina", "zhenya", "alisa", "anya"]) {
  await page.evaluate((id) => { window.__gameDebug.startLevel(id, 2); window.__gameDebug.presentation(); }, character);
  const boss = await page.evaluate(() => window.__gameDebug.snapshot().boss);
  await page.evaluate((boss) => window.__gameDebug.teleport(boss.x - 105, boss.y + 65), boss);
  await page.waitForTimeout(900);
  await page.locator("#game-canvas").screenshot({ path: join(OUT, `boss-${character}.png`) });
}

await page.evaluate(() => { window.__gameDebug.startLevel("anya", 2); window.__gameDebug.presentation(); });
const bossStart = await page.evaluate(() => window.__gameDebug.snapshot().boss);
await page.evaluate((boss) => window.__gameDebug.teleport(boss.x - 120, boss.y), bossStart);
let bossTravel = 0;
for (let i = 0; i < 24; i++) {
  await page.waitForTimeout(200);
  const boss = await page.evaluate(() => window.__gameDebug.snapshot().boss);
  bossTravel = Math.max(bossTravel, Math.hypot(boss.x - bossStart.x, boss.y - bossStart.y));
}
checks.bossChargeMoves = bossTravel > 20;

await page.evaluate(() => window.__gameDebug.gameover());
await page.waitForTimeout(100);
checks.gameover = await page.evaluate(() => window.__gameDebug.state() === "gameover");
await page.screenshot({ path: join(OUT, "gameover.png") });
await page.keyboard.press("KeyE");
await page.waitForTimeout(100);
checks.restart = await page.evaluate(() => window.__gameDebug.state() === "playing");

await page.evaluate(() => window.__gameDebug.startConcert());
await page.waitForTimeout(150);
checks.concert = await page.evaluate(() => window.__gameDebug.state() === "concert");
await page.evaluate(() => window.__gameDebug.finishConcert());
await page.waitForTimeout(150);
checks.finale = await page.evaluate(() => window.__gameDebug.state() === "finale");
await page.screenshot({ path: join(OUT, "finale.png") });

await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => { window.__gameDebug.startLevel("marina", 0); window.__gameDebug.presentation(); });
await page.waitForTimeout(400);
checks.mobileCanvasFits = await page.locator("#game-canvas").evaluate((canvas) => {
  const rect = canvas.getBoundingClientRect();
  return rect.width <= window.innerWidth && rect.height <= window.innerHeight && rect.width > 200;
});
await page.screenshot({ path: join(OUT, "mobile.png") });

const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([name]) => name);
await writeFile(join(OUT, "results.json"), JSON.stringify({ checks, bossTravel, errors }, null, 2));
await browser.close();
server.close();
console.log(JSON.stringify({ checks, bossTravel: Number(bossTravel.toFixed(2)), errors }, null, 2));
if (failed.length || errors.length) {
  console.error(`STATE VERIFY FAIL: ${failed.join(", ")}; errors=${errors.length}`);
  process.exit(1);
}
console.log("STATE VERIFY OK");
