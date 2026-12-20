import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage();
p.setDefaultTimeout(10000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const url = "http://127.0.0.1:5173/";
await p.goto(url + "#learn");
await p.click(".chapterLink");
for (let i = 1; i <= 8; i++) {
  await p.goto(url + "#chapter-" + i);
  await p.waitForSelector("#notes");
  await p.fill("#notes", "<svg onload=fail()> notes " + i);
  await p.reload();
  await p.waitForSelector("#notes");
  assert.equal(await p.inputValue("#notes"), "<svg onload=fail()> notes " + i);
  assert.equal(await p.locator('.related a[href^="#study-"]').count(), 6);
  await p.fill(
    "#notes",
    i === 3
      ? "При 13 % цемента сравню плотность и сопротивление при разном составе воды."
      : i === 7
        ? "При совпадении сопротивлений блока и фона проверю, различаются ли невязки."
        : "notes " + i,
  );
  for (const width of [320, 390, 768, 1440, 1920]) {
    await p.setViewportSize({ width, height: 970 });
    await p.evaluate(() => document.fonts.ready);
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      errors.push([i, width]);
    if (i === 3 || i === 7)
      await p.screenshot({
        path: "/tmp/chapter" + i + "-" + width + ".png",
        fullPage: true,
      });
  }
}
const [download] = await Promise.all([
  p.waitForEvent("download"),
  p.click("#writeNotes"),
]);
const contents = await readFile(await download.path(), "utf8");
for (let i = 1; i <= 8; i++)
  if (i !== 3 && i !== 7) assert.ok(contents.includes("notes " + i));
await p.click("#lang");
assert.equal(await p.inputValue("#notes"), "notes 8");
await p.click(".fieldTask a");
await p.waitForSelector("#acquire");
await p.goto(url + "#demo0");
await p.waitForSelector("#fullDemo");
await p.click("#fullDemo");
await p.waitForFunction(() => !!document.fullscreenElement);
await p.click("#fullDemo");
await p.waitForFunction(() => !document.fullscreenElement);
await p.click('[data-answer="1"]');
assert.equal(await p.evaluate(() => localStorage.completed ?? ""), "");
await b.close();
assert.deepEqual(errors, []);
console.log("Reading cases, notes, demo isolation and fullscreen passed");
