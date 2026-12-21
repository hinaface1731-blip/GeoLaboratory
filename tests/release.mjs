import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({
  viewport: { width: 640, height: 480 },
  deviceScaleFactor: 2,
});
p.setDefaultTimeout(15000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const url = process.env.GEOLAB_RELEASE_URL ?? "http://127.0.0.1:8765/";
await p.goto(url + "#learn");
await p.waitForSelector("#findUnit");
console.log(
  "Local navigation ms",
  Math.round(
    await p.evaluate(
      () => performance.getEntriesByType("navigation")[0].loadEventEnd,
    ),
  ),
);
await p.context().setOffline(true);
for (const lang of ["ru", "en"]) {
  if (lang === "en") await p.click("#lang");
  for (const [route, sel] of Object.entries({
    home: "#depth",
    learn: "#findUnit",
    "study-maxwell": "#sweep",
    "chapter-7": "#notes",
    "exam-33": "#markExam",
    library: ".readingList",
    earth: "#atFault",
    volume: "#acousticLine",
    "mission-ore": "#acquire",
    ert: "#readings svg",
    lab: ".syllabus",
  })) {
    const start = Date.now();
    await p.goto(url + "#" + route);
    await p.waitForSelector(sel);
    await p.evaluate(() => document.fonts.ready);
    if (route === "ert") console.log("First ERT ms", lang, Date.now() - start);
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      errors.push([lang, route]);
  }
  await p.fill("input", "Wenner");
  assert.deepEqual(
    await p
      .locator(".row:visible")
      .evaluateAll((rows) => rows.map((r) => r.hash).sort()),
    ["#ert", "#lab1", "#lab2", "#ves"],
  );
}
await b.close();
assert.deepEqual(errors, []);
console.log("640 CSS px, 2x device scale passed");
