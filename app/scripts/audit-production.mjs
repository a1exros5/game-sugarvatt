import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work");
const SHOTS = join(OUT, "level-shots");
await mkdir(SHOTS, { recursive: true });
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
const port = server.address().port;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
page.on("pageerror", (error) => errors.push(String(error)));
page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__GAME_READY__ === true);

const levels = [
  ["marina", 0], ["marina", 1], ["marina", 2], ["marina", 3],
  ["zhenya", 0], ["zhenya", 1], ["zhenya", 2], ["zhenya", 3],
  ["alisa", 0], ["alisa", 1], ["alisa", 2], ["alisa", 3],
  ["anya", 0], ["anya", 1], ["anya", 2], ["anya", 3],
];
const results = [];
const collides = (x, y, radius, rect) => {
  const nx = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  return (x - nx) ** 2 + (y - ny) ** 2 < radius ** 2;
};

for (const [character, chapter] of levels) {
  await page.evaluate(([c, n]) => { window.__gameDebug.startLevel(c, n); window.__gameDebug.presentation(); }, [character, chapter]);
  await page.waitForTimeout(350);
  const snap = await page.evaluate(() => window.__gameDebug.snapshot());
  const radius = chapter === 0 ? 12 : 10;
  const violations = [];
  const entities = [
    ["spawn", snap.player.x, snap.player.y, radius],
    ...snap.items.map((p, i) => [`item:${i}`, p.x, p.y, 4]),
    ...snap.tasks.map((p, i) => [`task:${i}`, p.x, p.y, 4]),
    ...snap.enemies.map((p, i) => [`enemy:${i}`, p.x, p.y, 8]),
    ...snap.pads.map((p, i) => [`pad:${i}`, p.x, p.y, 4]),
    ...(snap.boss ? [["boss", snap.boss.x, snap.boss.y, 22]] : []),
  ];
  for (const [name, x, y, r] of entities) {
    const rect = snap.obstacles.find((o) => o.kind !== "npc" && collides(x, y, r, o));
    if (rect) violations.push(`${name} inside ${rect.kind}@${rect.x},${rect.y},${rect.w},${rect.h}`);
  }
  if (collides(snap.npc.x, snap.npc.y, 9, snap.obstacles.find((o) => o.kind !== "npc") ?? { x: 0, y: 0, w: 0, h: 0 })) violations.push("npc inside furniture");
  await page.locator("#game-canvas").screenshot({ path: join(SHOTS, `${snap.level}.png`) });

  let collisionTest = null;
  outer: for (const rect of snap.obstacles) {
    if (rect.kind === "npc" || rect.kind === "wall" || rect.w > 500 || rect.h > 300) continue;
    const candidates = [
      { x: rect.x - radius - 5, y: rect.y + rect.h / 2, key: "KeyD", axis: "x", limit: rect.x - radius, dir: 1 },
      { x: rect.x + rect.w + radius + 5, y: rect.y + rect.h / 2, key: "KeyA", axis: "x", limit: rect.x + rect.w + radius, dir: -1 },
      { x: rect.x + rect.w / 2, y: rect.y - radius - 5, key: "KeyS", axis: "y", limit: rect.y - radius, dir: 1 },
      { x: rect.x + rect.w / 2, y: rect.y + rect.h + radius + 5, key: "KeyW", axis: "y", limit: rect.y + rect.h + radius, dir: -1 },
    ];
    for (const c of candidates) {
      if (c.x < 28 || c.y < 28 || c.x > snap.world.width - 28 || c.y > snap.world.height - 28) continue;
      if (snap.obstacles.some((o) => collides(c.x, c.y, radius, o))) continue;
      await page.evaluate(({ x, y }) => window.__gameDebug.teleport(x, y), c);
      await page.keyboard.down(c.key);
      await page.waitForTimeout(360);
      await page.keyboard.up(c.key);
      const after = await page.evaluate(() => window.__gameDebug.snapshot().player);
      const moved = Math.abs(after[c.axis] - c[c.axis]);
      const clear = c.dir > 0 ? after[c.axis] <= c.limit + 1 : after[c.axis] >= c.limit - 1;
      collisionTest = { obstacle: rect.kind, key: c.key, moved: Number(moved.toFixed(2)), clear };
      if (!clear || moved < 1) violations.push(`collision failed ${rect.kind}: ${JSON.stringify(collisionTest)}`);
      break outer;
    }
  }
  if (!collisionTest) violations.push("no accessible collision test found");

  const item = snap.items.find((p) => !p.note && !p.collected);
  if (item) {
    await page.evaluate((p) => window.__gameDebug.teleport(p.x, p.y), item);
    await page.keyboard.press("KeyE");
    await page.waitForTimeout(100);
    const collected = await page.evaluate(() => window.__gameDebug.snapshot().collected);
    if (collected !== 1) violations.push(`item interaction failed: ${collected}`);
  }
  if (snap.taskType === "interact" || snap.taskType === "sequence" || snap.taskType === "ability") {
    const task = snap.tasks[0];
    await page.evaluate((p) => window.__gameDebug.teleport(p.x, p.y), task);
    await page.keyboard.press(snap.taskType === "ability" ? "Space" : "KeyE");
    await page.waitForTimeout(100);
    const active = await page.evaluate(() => window.__gameDebug.snapshot().tasks[0].active);
    if (!active) violations.push("task interaction failed");
  }
  results.push({ level: snap.level, violations, collisionTest });
  console.log(`${snap.level}: ${violations.length ? violations.join(" | ") : "OK"}`);
}

const bossResults = [];
for (const [character, chapter] of levels.filter(([, chapter]) => chapter === 2)) {
  await page.evaluate(([c, n]) => { window.__gameDebug.startLevel(c, n); window.__gameDebug.presentation(); }, [character, chapter]);
  for (const pad of await page.evaluate(() => window.__gameDebug.snapshot().pads)) {
    await page.evaluate((p) => window.__gameDebug.teleport(p.x, p.y), pad);
    await page.keyboard.press("Space");
    await page.waitForTimeout(950);
  }
  let state = await page.evaluate(() => window.__gameDebug.snapshot());
  const padsActive = state.pads.every((p) => p.active);
  await page.evaluate((p) => window.__gameDebug.teleport(p.x, p.y), state.boss);
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  state = await page.evaluate(() => window.__gameDebug.snapshot());
  const ok = padsActive && state.boss.hp === 2;
  bossResults.push({ level: state.level, padsActive, hp: state.boss.hp, ok });
  console.log(`${state.level} boss: ${ok ? "OK" : "FAIL"}`);
  if (!ok) errors.push(`${state.level} boss sequence failed`);
}

await writeFile(join(OUT, "audit-results.json"), JSON.stringify({ results, bossResults, errors }, null, 2));
await browser.close();
server.close();
const failed = results.filter((r) => r.violations.length).length + bossResults.filter((r) => !r.ok).length;
if (failed || errors.length) {
  console.error(`AUDIT FAIL: ${failed} level checks, ${errors.length} browser errors`);
  process.exit(1);
}
console.log("AUDIT OK: 16 layouts, collisions, items, tasks and 4 bosses passed");
