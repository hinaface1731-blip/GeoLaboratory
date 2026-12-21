import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const dir = new URL("../dist/pages/", import.meta.url);
assert.deepEqual(readdirSync(dir).sort(), [
  ".nojekyll",
  "index.html",
  "licenses.txt",
]);
const html = readFileSync(new URL("index.html", dir));
const server = createServer((req, res) => {
  if (req.url != "/GeoLaboratory/") {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html;charset=utf-8" });
  res.end(html);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
server.unref();
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  p.setDefaultTimeout(75000);
  const url = "http://127.0.0.1:" + server.address().port + "/GeoLaboratory/";
  const errors = [];
  p.on("request", (req) => {
    if (req.url().startsWith("http") && req.url() !== url)
      errors.push(req.url());
  });
  p.on("pageerror", (err) => errors.push(err.message));
  p.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await p.goto(url + "#volume");
  await p.click("#dcAdapt");
  await p.fill("#num-station", "400");
  await p.keyboard.press("Tab");
  await p.click("#dcRun");
  await p.waitForSelector("#dcCSV");
  assert.equal(await p.locator("#dcResult tbody tr").count(), 22);
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    p.click("#dcCSV"),
  ]);
  const rows = readFileSync(await file.path(), "utf8")
    .trim()
    .split("\n");
  assert.equal(rows.length, 23);
  assert.ok(Math.abs(Number(rows.at(-1).split(",")[3]) - 224.076) < 0.001);
  for (const width of [1440, 390, 768, 1920]) {
    await p.setViewportSize({ width, height: 960 });
    if (width === 390) {
      await p.selectOption(".dcSmall select", "50");
      assert.equal(await p.locator(".dcBar").count(), 10);
    }
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p
      .locator("#deepDC")
      .screenshot({ path: "/tmp/deep" + width + ".png" });
  }
  await p.uncheck("#dcFine");
  assert.equal(await p.locator("#dcCSV").count(), 0);
  await p.click("#dcRun");
  await p.click("#dcRun");
  assert.equal(await p.innerText("#dcResult"), "");
  await p.fill("#num-bodyRho", "850");
  await p.keyboard.press("Tab");
  await p.click("#dcRun");
  await p.waitForSelector("#dcCSV");
  assert.equal(await p.innerText("#dcResult h2"), "0 %");
  await p.fill("#num-line", "250");
  await p.keyboard.press("Tab");
  assert.ok(await p.isHidden("#dcRun"));
  await p.click("#lang");
  assert.match(await p.innerText("#deepDC"), /infinite cylinder/);
  await p.goto(url + "#learn");
  await p.waitForSelector("#findUnit");
  await p.goto(url + "#home");
  await p.waitForSelector("#depth");
  assert.deepEqual(errors, []);
  console.log(
    "Pages path, inline worker, fine ERT, cancellation, null model, CSV and bilingual navigation passed",
  );
} finally {
  await browser.close();
  server.close();
}
