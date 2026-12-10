import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work/latest-shots");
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
await new Promise((done) => server.listen(0, "127.0.0.1", done));

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
const errors = [];
const enemyFrames = new Set();
const results = { bounds: [], heroes: [], enemies: [], recovery: null };
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
page.on("pageerror", (error) => errors.push(String(error)));
page.on("response", (response) => {
  if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  const match = response.url().match(/\/assets\/enemies\/([^/?]+-walk-[ab]\.png)$/);
  if (match && response.status() === 200) enemyFrames.add(match[1]);
});
const snapshot = () => page.evaluate(() => window.__gameDebug.snapshot());
const collides = (x, y, radius, rect) => {
  const nx = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  return (x - nx) ** 2 + (y - ny) ** 2 < radius ** 2;
};
function freePoint(snap, desiredX, desiredY, radius) {
  let best = null;
  let distance = Infinity;
  for (let y = 24 + radius; y <= snap.world.height - 24 - radius; y += 8) {
    for (let x = 24 + radius; x <= snap.world.width - 24 - radius; x += 8) {
      if (snap.obstacles.some((rect) => collides(x, y, radius, rect))) continue;
      const next = Math.hypot(x - desiredX, y - desiredY);
      if (next < distance) { best = { x, y }; distance = next; }
    }
  }
  if (!best) throw new Error(`Нет свободной точки около ${desiredX},${desiredY}`);
  return best;
}
async function hold(code, milliseconds) {
  await page.keyboard.down(code);
  await page.waitForTimeout(milliseconds);
  await page.keyboard.up(code);
  await page.waitForTimeout(40);
}

try {
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__GAME_READY__ === true);

  for (let chapter = 0; chapter < 4; chapter++) {
    await page.evaluate((n) => { window.__gameDebug.startLevel("zhenya", n); window.__gameDebug.presentation(); }, chapter);
    await page.waitForTimeout(120);
    const snap = await snapshot();
    const radius = chapter === 0 ? 12 : 10;
    const edge = 24 + radius;
    const sides = [
      { name: "left", key: "KeyA", x: edge + 2, y: snap.world.height / 2, axis: "x", expected: edge },
      { name: "right", key: "KeyD", x: snap.world.width - edge - 2, y: snap.world.height / 2, axis: "x", expected: snap.world.width - edge },
      { name: "top", key: "KeyW", x: snap.world.width / 2, y: edge + 2, axis: "y", expected: edge },
      { name: "bottom", key: "KeyS", x: snap.world.width / 2, y: snap.world.height - edge - 2, axis: "y", expected: snap.world.height - edge },
    ];
    for (const side of sides) {
      const point = freePoint(snap, side.x, side.y, radius);
      await page.evaluate((p) => window.__gameDebug.teleport(p.x, p.y), point);
      await hold(side.key, 700);
      const player = (await snapshot()).player;
      const inside = Number.isFinite(player.x) && Number.isFinite(player.y) &&
        player.x >= edge - 0.01 && player.x <= snap.world.width - edge + 0.01 &&
        player.y >= edge - 0.01 && player.y <= snap.world.height - edge + 0.01;
      if (!inside) throw new Error(`z${chapter + 1} ${side.name}: игрок вне карты ${player.x},${player.y}`);
      results.bounds.push({ level: `z${chapter + 1}`, side: side.name, x: Number(player.x.toFixed(2)), y: Number(player.y.toFixed(2)), inside });
    }
  }

  await page.evaluate(() => window.__gameDebug.startLevel("zhenya", 1));
  const knockbackLevel = await snapshot();
  const knockbackStart = freePoint(knockbackLevel, knockbackLevel.world.width - 36, knockbackLevel.world.height / 2, 10);
  await page.evaluate((p) => { window.__gameDebug.teleport(p.x, p.y); window.__gameDebug.damage(); }, knockbackStart);
  const knockedBack = (await snapshot()).player;
  if (knockedBack.hearts !== 2 || knockedBack.x > knockbackLevel.world.width - 34 || !Number.isFinite(knockedBack.x)) {
    throw new Error(`Отбрасывание выбросило Женю за карту: ${JSON.stringify(knockedBack)}`);
  }
  results.knockback = { before: knockbackStart, after: knockedBack };

  await page.evaluate(() => { window.__gameDebug.startLevel("zhenya", 0); window.__gameDebug.presentation(); });
  const room = await snapshot();
  const tv = room.obstacles.find((rect) => rect.kind === "tv");
  const tvStart = { x: tv.x - 15, y: tv.y + tv.h / 2 };
  if (room.obstacles.some((rect) => collides(tvStart.x, tvStart.y, 12, rect))) throw new Error("Точка проверки комода занята");
  await page.evaluate((p) => window.__gameDebug.teleport(p.x, p.y), tvStart);
  await hold("KeyD", 500);
  const atTv = (await snapshot()).player;
  if (Math.abs(atTv.y - tvStart.y) > 0.01 || atTv.x > tv.x - 12 + 0.01) {
    throw new Error(`z1: смещение у комода ${tvStart.x},${tvStart.y} → ${atTv.x},${atTv.y}`);
  }
  results.tvCollision = { before: tvStart, after: atTv };
  await page.locator("#game-canvas").screenshot({ path: join(OUT, "zhenya-tv-collision.png") });

  for (const character of ["zhenya", "alisa", "anya"]) {
    await page.evaluate((id) => { window.__gameDebug.startLevel(id, 1); window.__gameDebug.presentation(); }, character);
    const snap = await snapshot();
    const point = freePoint(snap, snap.world.width / 2, snap.world.height * 0.72, 10);
    await page.evaluate((p) => window.__gameDebug.teleport(p.x, p.y), point);
    await page.keyboard.down("KeyD");
    await page.waitForTimeout(120);
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${character}-walk-a.png`) });
    await page.waitForTimeout(360);
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${character}-walk-b.png`) });
    await page.keyboard.up("KeyD");
    results.heroes.push({ character, screenshots: 2 });
  }

  for (const [character, chapter] of [["marina", 1], ["zhenya", 2], ["alisa", 1], ["anya", 1]]) {
    await page.evaluate(([id, level]) => { window.__gameDebug.startLevel(id, level); window.__gameDebug.presentation(); }, [character, chapter]);
    const initial = await snapshot();
    const chaserIndex = initial.enemies.findIndex((enemy) => enemy.kind === "chaser");
    if (chaserIndex < 0) throw new Error(`${character}: на уровне нет преследователя`);
    const chaser = initial.enemies[chaserIndex];
    const approach = freePoint(initial, chaser.x + 100, chaser.y, 10);
    await page.evaluate((p) => window.__gameDebug.teleport(p.x, p.y), approach);
    const before = (await snapshot()).enemies;
    await page.waitForTimeout(180);
    if (character === "marina" || character === "zhenya") await page.locator("#game-canvas").screenshot({ path: join(OUT, `${character}-enemy-a.png`) });
    await page.waitForTimeout(650);
    if (character === "marina" || character === "zhenya") await page.locator("#game-canvas").screenshot({ path: join(OUT, `${character}-enemy-b.png`) });
    const after = (await snapshot()).enemies;
    const travel = Math.hypot(after[chaserIndex].x - before[chaserIndex].x, after[chaserIndex].y - before[chaserIndex].y);
    if (!(travel > 8)) throw new Error(`${character}: преследователь не двигается к игроку (${travel})`);
    results.enemies.push({ character, travel: Number(travel.toFixed(2)) });
  }
  if (enemyFrames.size !== 32) throw new Error(`Предзагружено ${enemyFrames.size}/32 кадров монстров`);
  results.enemyFrames = enemyFrames.size;

  const recoveryContext = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await recoveryContext.addInitScript(() => {
    const ids = ["m1", "m2", "m3", "m4", "z1", "z2", "z3", "z4", "a1", "a2", "a3", "a4", "n1", "n2", "n3", "n4"];
    const notes = ids.flatMap((id) => [0, 1, 2].map((index) => `${id}:note:${index}`)).filter((key) => key !== "m1:note:0");
    notes.push("obsolete:note:0");
    localStorage.setItem("game.cotton-candy.save", JSON.stringify({ version: 1, completed: ids, notes, bestConcert: 0, selected: "anya" }));
  });
  const recoveryPage = await recoveryContext.newPage();
  recoveryPage.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  recoveryPage.on("pageerror", (error) => errors.push(String(error)));
  recoveryPage.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await recoveryPage.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
  await recoveryPage.waitForFunction(() => window.__GAME_READY__ === true);
  await recoveryPage.evaluate(() => { window.__gameDebug.startLevel("anya", 3); window.__gameDebug.presentation(); });
  let recovery = await recoveryPage.evaluate(() => window.__gameDebug.snapshot());
  if (recovery.save.notes !== 47) throw new Error(`Фильтрация сохранения: ${recovery.save.notes}/47`);
  const spare = recovery.items.find((item) => item.key === "m1:note:0" && !item.collected);
  if (!spare) throw new Error("Запасная нота не появилась в n4");
  await recoveryPage.keyboard.down("KeyD");
  await recoveryPage.waitForTimeout(380);
  await recoveryPage.keyboard.up("KeyD");
  await recoveryPage.keyboard.press("KeyE");
  await recoveryPage.waitForTimeout(150);
  recovery = await recoveryPage.evaluate(() => window.__gameDebug.snapshot());
  if (recovery.save.notes !== 48 || !recovery.items.find((item) => item.key === "m1:note:0")?.collected) {
    throw new Error(`Запасная нота не восстановила 48/48: ${recovery.save.notes}`);
  }
  await recoveryPage.locator("#game-canvas").screenshot({ path: join(OUT, "recovery-48.png") });
  await recoveryPage.evaluate(() => window.__gameDebug.startLevel("anya", 3));
  const regenerated = await recoveryPage.evaluate(() => window.__gameDebug.snapshot());
  if (regenerated.save.notes !== 48 || regenerated.items.length !== 6) throw new Error("Повторная загрузка создала лишнюю ноту");
  results.recovery = { before: 47, after: recovery.save.notes, itemsAfterRestart: regenerated.items.length };
  await recoveryContext.close();

  if (errors.length) throw new Error(errors.join(" | "));
  await writeFile(join(OUT, "results.json"), JSON.stringify({ results, errors }, null, 2));
  console.log(JSON.stringify(results, null, 2));
  console.log("LATEST VERIFY OK: boundaries, stable TV collision, walk frames, moving enemies and 48/48 recovery");
} catch (error) {
  await page.locator("#game-canvas").screenshot({ path: join(OUT, "failure.png") }).catch(() => {});
  await writeFile(join(OUT, "results.json"), JSON.stringify({ results, errors, failure: String(error) }, null, 2));
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
