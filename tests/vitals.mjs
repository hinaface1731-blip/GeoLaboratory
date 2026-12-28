// Pass any number of local single-file builds to compare in the same browser.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const paths = process.argv.slice(2);
if (!paths.length) paths.push("GeoLab.html");
const files = paths.map((path) => readFileSync(path));
const server = createServer((req, res) => {
  const file = files[Number(req.url.slice(1))];
  if (!file) {
    res.writeHead(404).end();
    return;
  }
  res
    .writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": file.length,
      "Cache-Control": "no-store",
    })
    .end(file);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
server.unref();
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const samples = [];
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < files.length; i++) {
        const p = await browser.newPage({
          viewport: { width, height },
          reducedMotion: "reduce",
        });
        await p.addInitScript(() => {
          window.metrics = { lcp: null, cls: 0 };
          new PerformanceObserver((list) => {
            window.metrics.lcp = list.getEntries().at(-1).startTime;
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              if (!entry.hadRecentInput) window.metrics.cls += entry.value;
          }).observe({ type: "layout-shift", buffered: true });
        });
        await p.goto("http://127.0.0.1:" + server.address().port + "/" + i);
        await p.waitForSelector("main > *");
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(1000);
        samples.push({
          file: paths[i],
          width,
          height,
          round,
          bytes: files[i].length,
          ...(await p.evaluate(() => window.metrics)),
        });
        await p.close();
      }
    }
  }
  console.log(JSON.stringify({ browser: browser.version(), samples }, null, 2));
} finally {
  await browser.close();
  server.close();
}
