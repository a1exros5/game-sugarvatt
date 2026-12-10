import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work/walkthrough");
await mkdir(OUT, { recursive: true });
const requested = process.argv.find((arg) => arg.startsWith("--only="))?.slice(7).split(",");
const allLevels = [
  ["marina", 0, "m1"], ["marina", 1, "m2"], ["marina", 2, "m3"], ["marina", 3, "m4"],
  ["zhenya", 0, "z1"], ["zhenya", 1, "z2"], ["zhenya", 2, "z3"], ["zhenya", 3, "z4"],
  ["alisa", 0, "a1"], ["alisa", 1, "a2"], ["alisa", 2, "a3"], ["alisa", 3, "a4"],
  ["anya", 0, "n1"], ["anya", 1, "n2"], ["anya", 2, "n3"], ["anya", 3, "n4"],
];
const levels = allLevels.filter(([, , id]) => !requested || requested.includes(id));
if (!levels.length) throw new Error("Не выбран ни один уровень");
const firstLevelIndex = allLevels.findIndex(([, , id]) => id === levels[0][2]);
const seededLevels = allLevels.slice(0, firstLevelIndex);
const resultFile = requested ? `results-${levels[0][2]}-${levels[levels.length - 1][2]}.json` : "results.json";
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
if (seededLevels.length) {
  const seededIds = seededLevels.map(([, , id]) => id);
  await page.addInitScript((ids) => {
    const notes = ids.flatMap((id) => [0, 1, 2].map((index) => `${id}:note:${index}`));
    localStorage.setItem("game.cotton-candy.save", JSON.stringify({ version: 1, completed: ids, notes, bestConcert: 0, selected: "marina" }));
  }, seededIds);
  console.log(`Начальное сохранение серии: ${seededIds.length * 3}/48 нот`);
}
const errors = [];
const results = [];
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
page.on("pageerror", (error) => errors.push(String(error)));
page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
const snapshot = () => page.evaluate(() => window.__gameDebug.snapshot());
const collides = (x, y, radius, rect) => {
  const nx = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  return (x - nx) ** 2 + (y - ny) ** 2 < radius ** 2;
};
const pointDistance = (x, y, point) => Math.hypot(point.x - x, point.y - y);
const rectDistance = (x, y, rect) => Math.hypot(x - Math.max(rect.x, Math.min(x, rect.x + rect.w)), y - Math.max(rect.y, Math.min(y, rect.y + rect.h)));

async function moveAxis(axis, target) {
  const before = await snapshot();
  const start = before.player[axis];
  const delta = target - start;
  if (Math.abs(delta) < 1.2) return;
  const code = axis === "x" ? (delta > 0 ? "KeyD" : "KeyA") : (delta > 0 ? "KeyS" : "KeyW");
  await page.keyboard.down(code);
  const deadline = Date.now() + Math.abs(delta) / 90 * 1000 + 1800;
  let lastPosition = start;
  let lastProgress = Date.now();
  let current = start;
  try {
    while (Date.now() < deadline) {
      await page.waitForTimeout(16);
      const snap = await snapshot();
      if (snap.mode !== "playing") throw new Error(`Режим ${snap.mode} во время движения ${code}`);
      current = snap.player[axis];
      if (Math.abs(current - lastPosition) > 0.15) { lastPosition = current; lastProgress = Date.now(); }
      if (Math.abs(current - target) <= 1.8 || (delta > 0 ? current > target : current < target)) break;
      if (Date.now() - lastProgress > 500) throw new Error(`Застревание ${code}: ${axis}=${current.toFixed(1)}, цель ${target}`);
    }
  } finally { await page.keyboard.up(code); }
  if (Math.abs(current - target) > 4.5) throw new Error(`Не достигнута координата ${axis}=${target}: фактически ${current.toFixed(1)}`);
}

async function walkTo(target, range, kind = "point") {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    const snap = await snapshot();
    const radius = /^(m1|z1|a1|n1)$/.test(snap.level) ? 14 : 12;
    const step = 8;
    const columns = Math.floor(snap.world.width / step) + 1;
    const rows = Math.floor(snap.world.height / step) + 1;
    const size = columns * rows;
    const free = new Uint8Array(size);
    const parent = new Int32Array(size).fill(-2);
    const queue = new Int32Array(size);
    const distance = kind === "rect" ? rectDistance : pointDistance;
    for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < columns; gx++) {
      const x = gx * step, y = gy * step;
      free[gy * columns + gx] = snap.obstacles.every((rect) => !collides(x, y, radius, rect)) ? 1 : 0;
    }
    const sx = Math.round(snap.player.x / step), sy = Math.round(snap.player.y / step);
    let start = -1, startDistance = Infinity;
    for (let gy = Math.max(0, sy - 2); gy <= Math.min(rows - 1, sy + 2); gy++) for (let gx = Math.max(0, sx - 2); gx <= Math.min(columns - 1, sx + 2); gx++) {
      const index = gy * columns + gx;
      const d = Math.hypot(gx * step - snap.player.x, gy * step - snap.player.y);
      if (free[index] && d < startDistance) { start = index; startDistance = d; }
    }
    if (start < 0) throw new Error(`Старт заблокирован около ${snap.player.x},${snap.player.y}`);
    let head = 0, tail = 0, goal = -1;
    queue[tail++] = start; parent[start] = -1;
    while (head < tail) {
      const index = queue[head++];
      const gx = index % columns, gy = (index / columns) | 0;
      if (distance(gx * step, gy * step, target) < range) { goal = index; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = gx + dx, ny = gy + dy;
        if (nx < 0 || ny < 0 || nx >= columns || ny >= rows) continue;
        const next = ny * columns + nx;
        if (!free[next] || parent[next] !== -2) continue;
        parent[next] = index; queue[tail++] = next;
      }
    }
    if (goal < 0) throw new Error(`Нет пешего маршрута к ${JSON.stringify(target)} в радиусе ${range}`);
    const path = [];
    for (let index = goal; index >= 0; index = parent[index]) path.push({ x: (index % columns) * step, y: ((index / columns) | 0) * step });
    path.reverse();
    const segments = [];
    for (let i = 1; i < path.length; i++) {
      const dx = Math.sign(path[i].x - path[i - 1].x), dy = Math.sign(path[i].y - path[i - 1].y);
      const last = segments[segments.length - 1];
      if (last && last.dx === dx && last.dy === dy) last.point = path[i];
      else segments.push({ dx, dy, point: path[i] });
    }
    if (path[0].x !== Math.round(snap.player.x) || path[0].y !== Math.round(snap.player.y)) segments.unshift({ point: path[0], initial: true });
    try {
      for (const segment of segments) {
        await moveAxis("x", segment.point.x);
        await moveAxis("y", segment.point.y);
      }
    } catch (error) { lastError = error; continue; }
    const after = await snapshot();
    // Keyboard stops have a two-pixel frame tolerance; the action itself is verified separately.
    if (distance(after.player.x, after.player.y, target) < range + 2.5) return after.player;
  }
  throw lastError ?? new Error(`Маршрут не привёл в зону взаимодействия ${JSON.stringify(target)}`);
}

async function face(target) {
  const snap = await snapshot();
  const dx = target.x - snap.player.x, dy = target.y - snap.player.y;
  const code = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "KeyD" : "KeyA") : (dy > 0 ? "KeyS" : "KeyW");
  await page.keyboard.down(code); await page.waitForTimeout(35); await page.keyboard.up(code);
  await page.waitForTimeout(40);
}

async function activateTask(task, type) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const snap = await snapshot();
    if (snap.tasks[task.index].active) return;
    if (type === "ability") {
      await walkTo(task, 30);
      await face(task);
      await page.keyboard.press("Space");
    } else {
      await walkTo(task, 24);
      await page.keyboard.press("KeyE");
    }
    await page.waitForTimeout(type === "ability" ? 950 : 180);
    const after = await snapshot();
    if (after.mode === "dialogue") { await page.keyboard.press("KeyE"); await page.waitForTimeout(100); }
    if ((await snapshot()).tasks[task.index].active) return;
  }
  throw new Error(`Задание не активировано: ${task.name}`);
}

async function activatePad(index) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const snap = await snapshot();
    if (snap.pads[index].active) return;
    const pad = snap.pads[index];
    await walkTo(pad, 42);
    await face(pad);
    await page.keyboard.press("Space");
    await page.waitForTimeout(950);
    if ((await snapshot()).pads[index].active) return;
  }
  throw new Error(`Площадка ${index} не активирована`);
}

async function defeatBossOnFoot(id) {
  for (let attempt = 0; attempt < 12; attempt++) {
    let snap = await snapshot();
    if (!snap.boss?.active) return;
    const hp = snap.boss.hp;
    for (let index = 0; index < snap.pads.length; index++) {
      if (!(await snapshot()).pads[index].active) await activatePad(index);
    }
    for (let approach = 0; approach < 4; approach++) {
      snap = await snapshot();
      if (!snap.boss?.active) return;
      await walkTo(snap.boss, 60);
      snap = await snapshot();
      if (pointDistance(snap.player.x, snap.player.y, snap.boss) < 80) break;
    }
    snap = await snapshot();
    await face(snap.boss);
    await page.keyboard.press("Space");
    await page.waitForTimeout(950);
    snap = await snapshot();
    if (!snap.boss.active || snap.boss.hp < hp) { console.log(`${id}: удар по боссу, HP ${Math.max(0, snap.boss.hp)}`); continue; }
  }
  throw new Error(`${id}: босс не побеждён в реальном бою`);
}

try {
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__GAME_READY__ === true);
  for (const [character, chapter, id] of levels) {
    const started = Date.now();
    console.log(`\n${id}: старт без телепортов`);
    await page.evaluate(([c, n]) => { window.__gameDebug.startLevel(c, n); window.__gameDebug.presentation(); }, [character, chapter]);
    await page.waitForTimeout(150);
    let snap = await snapshot();
    const checks = [];
    if (id === "z1") {
      await walkTo({ x: 850, y: 390 }, 8);
      await page.evaluate(() => window.__gameDebug.charge());
      await page.waitForTimeout(120);
      const behind = await snapshot();
      if (Math.hypot(behind.player.x - 850, behind.player.y - 390) > 10 || behind.energy !== 100) {
        throw new Error(`z1: не достигнуто пространство за телевизором: ${behind.player.x},${behind.player.y}`);
      }
      await page.locator("#game-canvas").screenshot({ path: join(OUT, "z1-behind-tv-full-energy.png") });
      checks.push("behind-tv-full-energy");
      console.log("z1: пройдено пространство за телевизором при 100% вдохновения");
    }
    for (const item of snap.items.filter((entry) => !entry.collected)) {
      await walkTo(item, 24);
      await page.keyboard.press("KeyE"); await page.waitForTimeout(180);
      const after = await snapshot();
      if (!after.items.find((entry) => entry.key === item.key)?.collected) throw new Error(`${id}: предмет не собран ${item.key} на ${after.player.x},${after.player.y}`);
      checks.push(item.key); console.log(`${id}: ${item.key}`);
    }
    snap = await snapshot();
    if (snap.collected !== snap.required) throw new Error(`${id}: обязательные предметы ${snap.collected}/${snap.required}`);
    for (const task of snap.tasks) { await activateTask(task, snap.taskType); checks.push(`task:${task.index}`); console.log(`${id}: ${task.name}`); }
    if (snap.taskType === "return") {
      await walkTo(snap.npc, 38);
      await page.keyboard.press("KeyE"); await page.waitForTimeout(200);
      if (!(await snapshot()).returned) throw new Error(`${id}: предметы не переданы NPC`);
      checks.push("return"); console.log(`${id}: возврат к NPC`);
    }
    if (snap.boss?.active) {
      await defeatBossOnFoot(id);
      checks.push("boss"); console.log(`${id}: босс побеждён`);
      snap = await snapshot();
    }
    await walkTo(snap.exit, 22, "rect");
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${id}-exit.png`) });
    await page.keyboard.press("KeyE"); await page.waitForTimeout(250);
    snap = await snapshot();
    if (snap.mode !== "levelComplete") throw new Error(`${id}: выход не завершил уровень, режим ${snap.mode}`);
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${id}-complete.png`) });
    results.push({ level: id, ok: true, checks, seconds: Number(((Date.now() - started) / 1000).toFixed(1)) });
    console.log(`${id}: ПРОЙДЕН, ${results[results.length - 1].seconds} c`);
  }
  const finalNotes = (await snapshot()).save.notes;
  if ((!requested || levels[levels.length - 1][2] === "n4") && finalNotes !== 48) throw new Error(`После полного прохождения собрано ${finalNotes}/48 нот`);
  if (errors.length) throw new Error(`Ошибки браузера: ${errors.join(" | ")}`);
  await writeFile(join(OUT, resultFile), JSON.stringify({ results, errors, finalNotes, seededNotes: seededLevels.length * 3 }, null, 2));
  console.log(`\nWALKTHROUGH OK: ${results.length} уровней пройдены клавишами без телепортов; ноты ${finalNotes}/48`);
} catch (error) {
  const snap = await snapshot().catch(() => null);
  await page.locator("#game-canvas").screenshot({ path: join(OUT, "failure.png") }).catch(() => {});
  await writeFile(join(OUT, resultFile), JSON.stringify({ results, errors, failure: String(error), snapshot: snap, seededNotes: seededLevels.length * 3 }, null, 2));
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
