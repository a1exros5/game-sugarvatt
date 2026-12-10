import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work/hero-polish");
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
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = [];
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
page.on("pageerror", (error) => errors.push(String(error)));
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__GAME_READY__ === true);
  await page.evaluate(() => { window.__gameDebug.startLevel("marina", 0); window.__gameDebug.presentation(); window.__gameDebug.charge(); });
  await page.waitForTimeout(800);
  await page.locator("#game-canvas").screenshot({ path: join(OUT, "energy.png") });
  await page.keyboard.press("Space");
  await page.waitForTimeout(600);
  const state = await page.evaluate(() => window.__gameDebug.snapshot());
  if (state.energy !== 0) throw new Error(`Усиленный приём не расходует вдохновение: ${state.energy}`);
  const frames = [["windup", 0], ["strike", 95], ["impact", 210], ["recovery", 355]];
  for (const [name, delay] of frames) {
    await page.evaluate(() => { window.__gameDebug.startLevel("marina", 0); window.__gameDebug.presentation(); });
    await page.waitForTimeout(100);
    await page.keyboard.press("Space");
    await page.waitForTimeout(delay);
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${name}.png`) });
  }
  if (errors.length) throw new Error(errors.join(" | "));
  await writeFile(join(OUT, "results.json"), JSON.stringify({ ok: true, energyAfterSuper: state.energy, errors }, null, 2));
  console.log("HERO POLISH OK: oval energy glow and four Marina attack phases rendered");
} finally {
  await browser.close();
  server.close();
}
