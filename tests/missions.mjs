import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({ hasTouch: true });
p.setDefaultTimeout(4500);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const shot = async (name, widths) => {
  for (const width of widths) {
    await p.setViewportSize({ width, height: 900 });
    await p.evaluate(() => document.fonts.ready);
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      errors.push([name, width]);
    await p.screenshot({
      path: "/tmp/" + name + width + ".png",
      fullPage: true,
    });
  }
};
await p.goto("http://127.0.0.1:5173/#learn");
await p.click('.courseTools a[href="#mission-water"]');
for (const s of ["water", "ore", "void"]) {
  await p.click('.cases a[href="#mission-' + s + '"]');
  await p.waitForSelector("#chooseModel");
  assert.ok(await p.isDisabled("#drill"));
  await p.selectOption("#chooseModel", "1");
  await p.tap("#pt1");
  await p.click("#acquire");
  await p.reload();
  await p.waitForSelector("#stationPick");
  assert.equal(await p.inputValue("#stationPick"), "1");
  await p.selectOption("#chooseMethod", "1");
  await p.click("#acquire");
  await p.click("#acquire");
  await shot("mission" + s, [320, 390, 768, 1440, 1920]);
  await p.selectOption("#chooseModel", "0");
  await p.click("#drill");
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    p.click("#reportSave"),
  ]);
  const report = JSON.parse(await readFile(await file.path(), "utf8"));
  assert.equal(report.scenario, s);
  assert.equal(report.run.prior, 1);
  assert.equal(report.run.model, 0);
  assert.equal(report.rows.length, 3);
  assert.ok(report.spent <= 24);
  await shot("report" + s, [390, 1440]);
  await p.click("#newGame");
  await p.waitForSelector("#acquire");
}
await p.click("#lang");
await shot("missionEN", [320, 768]);
await p.goto(standalone + "#mission-ore");
await p.waitForSelector("#acquire");
await p.context().setOffline(true);
for (let i = 0; i < 9; i++) await p.click("#acquire");
assert.ok(await p.isDisabled("#acquire"));
await p.click("#drill");
await p.waitForSelector("#report");
await b.close();
assert.deepEqual(errors, []);
console.log("Mission UI passed");
