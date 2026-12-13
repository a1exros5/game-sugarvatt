import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "../integration-work/instrument-switch");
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
  for (const hero of ["marina", "zhenya", "alisa", "anya"]) {
    await page.evaluate((id) => { window.__gameDebug.startLevel(id, 0); window.__gameDebug.presentation(); }, hero);
    await page.waitForTimeout(300);
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${hero}-idle.png`) });
    await page.keyboard.down("KeyD");
    await page.waitForTimeout(170);
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${hero}-right.png`) });
    await page.keyboard.up("KeyD");
    await page.keyboard.down("KeyA");
    await page.waitForTimeout(170);
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${hero}-left.png`) });
    await page.keyboard.up("KeyA");
    await page.waitForTimeout(500);
    await page.keyboard.press("Space");
    await page.waitForTimeout(105);
    await page.locator("#game-canvas").screenshot({ path: join(OUT, `${hero}-attack.png`) });
  }
  if (errors.length) throw new Error(errors.join(" | "));
  await writeFile(join(OUT, "results.json"), JSON.stringify({ ok: true, heroes: 4, captures: 16, errors }, null, 2));
  console.log("INSTRUMENT SWITCH OK: idle/right/left/attack rendered for all four heroes");
} finally {
  await browser.close();
  server.close();
}
