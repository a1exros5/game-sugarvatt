import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work");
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
const port = server.address().port;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
page.on("pageerror", (error) => errors.push(String(error)));
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__GAME_READY__ === true);

const levels = [
  ["marina", 0], ["marina", 1], ["marina", 2], ["marina", 3],
  ["zhenya", 0], ["zhenya", 1], ["zhenya", 2], ["zhenya", 3],
  ["alisa", 0], ["alisa", 1], ["alisa", 2], ["alisa", 3],
  ["anya", 0], ["anya", 1], ["anya", 2], ["anya", 3],
];
const collides = (x, y, radius, rect) => {
  const nx = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  return (x - nx) ** 2 + (y - ny) ** 2 < radius ** 2;
};
const distanceToRect = (x, y, rect) => Math.hypot(x - Math.max(rect.x, Math.min(x, rect.x + rect.w)), y - Math.max(rect.y, Math.min(y, rect.y + rect.h)));
const results = [];

for (const [character, chapter] of levels) {
  await page.evaluate(([c, n]) => window.__gameDebug.startLevel(c, n), [character, chapter]);
  const snap = await page.evaluate(() => window.__gameDebug.snapshot());
  const radius = chapter === 0 ? 12 : 10;
  const step = 4;
  const columns = Math.ceil(snap.world.width / step) + 1;
  const rows = Math.ceil(snap.world.height / step) + 1;
  const free = new Uint8Array(columns * rows);
  const visited = new Uint8Array(columns * rows);
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < columns; gx++) {
      const x = gx * step, y = gy * step;
      free[gy * columns + gx] = snap.obstacles.every((rect) => !collides(x, y, radius, rect)) ? 1 : 0;
    }
  }
  const approximateX = Math.round(snap.player.x / step), approximateY = Math.round(snap.player.y / step);
  let startX = approximateX, startY = approximateY, startDistance = Infinity;
  for (let gy = Math.max(0, approximateY - 3); gy <= Math.min(rows - 1, approximateY + 3); gy++) {
    for (let gx = Math.max(0, approximateX - 3); gx <= Math.min(columns - 1, approximateX + 3); gx++) {
      const distance = Math.hypot(gx * step - snap.player.x, gy * step - snap.player.y);
      if (free[gy * columns + gx] && distance < startDistance) { startX = gx; startY = gy; startDistance = distance; }
    }
  }
  const queue = new Int32Array(columns * rows);
  let head = 0, tail = 0;
  const start = startY * columns + startX;
  if (free[start]) { queue[tail++] = start; visited[start] = 1; }
  const points = [];
  while (head < tail) {
    const index = queue[head++];
    const gx = index % columns, gy = (index / columns) | 0;
    const x = gx * step, y = gy * step;
    points.push({ x, y });
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = gx + dx, ny = gy + dy;
      if (nx < 0 || ny < 0 || nx >= columns || ny >= rows) continue;
      const next = ny * columns + nx;
      if (!free[next] || visited[next]) continue;
      visited[next] = 1;
      queue[tail++] = next;
    }
  }
  const checks = [
    ...snap.items.map((point, index) => ({ name: `item:${index}`, point, range: 32, kind: "point" })),
    { name: "npc", point: snap.npc, range: 45, kind: "point" },
    ...snap.tasks.map((point, index) => ({ name: `task:${index}`, point, range: snap.taskType === "ability" ? 60 : 40, kind: "point" })),
    ...snap.pads.map((point, index) => ({ name: `pad:${index}`, point, range: 60, kind: "point" })),
    { name: "exit", point: snap.exit, range: 26, kind: "rect" },
  ];
  const unreachable = [];
  const tight = [];
  const nearest = {};
  for (const check of checks) {
    let best = null, bestDistance = Infinity, approachCells = 0;
    for (const point of points) {
      const distance = check.kind === "rect" ? distanceToRect(point.x, point.y, check.point) : Math.hypot(point.x - check.point.x, point.y - check.point.y);
      if (distance < Math.min(30, check.range)) approachCells++;
      if (distance < bestDistance) { bestDistance = distance; best = point; }
    }
    nearest[check.name] = { ...best, distance: Number(bestDistance.toFixed(1)), approachCells };
    if (check.name.startsWith("item:") && approachCells < 20) tight.push(`${check.name} (${approachCells} свободных клеток)`);
    if (bestDistance >= check.range) unreachable.push(`${check.name} (ближайшая точка ${best?.x},${best?.y}; ${bestDistance.toFixed(1)} >= ${check.range})`);
  }
  if (!visited[start]) unreachable.push("spawn заблокирован");
  // Doors may intentionally overlap a wall or a vehicle in the artwork. What
  // matters is that part of the interaction rectangle is actually standable.
  const exitStandable = points.some((point) =>
    point.x >= snap.exit.x && point.x <= snap.exit.x + snap.exit.w &&
    point.y >= snap.exit.y && point.y <= snap.exit.y + snap.exit.h);
  if (!exitStandable) unreachable.push("exit не содержит свободной точки для взаимодействия");
  results.push({ level: snap.level, reachableCells: points.length, unreachable, tight, nearest });
  console.log(`${snap.level}: ${unreachable.length ? unreachable.join(" | ") : "OK"}${tight.length ? ` | ТЕСНО: ${tight.join(", ")}` : ""}`);
}
await writeFile(join(OUT, "reachability-results.json"), JSON.stringify({ results, errors }, null, 2));
await browser.close();
server.close();
const failed = results.filter((result) => result.unreachable.length).length;
if (failed || errors.length) {
  console.error(`REACHABILITY FAIL: ${failed} levels, ${errors.length} browser errors`);
  process.exit(1);
}
console.log("REACHABILITY OK: every item, task, NPC, pad and exit can be reached on foot");
