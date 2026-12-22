import { chromium } from "playwright";
import { topics, exercise } from "../curriculum.ts";
import { standalone } from "./standalone.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage();
p.setDefaultTimeout(6000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const url = "http://127.0.0.1:5173/";
const shot = async (name, widths = [1440, 390, 320, 768, 1920]) => {
  for (const width of widths) {
    await p.setViewportSize({
      width,
      height: width === 3840 ? 2160 : width === 1920 ? 1080 : 980,
    });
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
await p.goto(url + "#home");
await p.click('.homeLinks a[href="#library"]');
await p.waitForSelector(".readingList");
await shot("library");
await p.click('nav a[href="#learn"]');
await p.click('.courseTools a[href="#exam-1"]');
await p.fill("#examSeed", "-1");
assert.equal(await p.isVisible("#examLink"), false);
await p.fill("#examSeed", "42");
await p.click("#examLink");
await p.waitForURL(/exam-42$/);
await shot("exam");
for (const [i, id] of [
  "sampling",
  "dip",
  "archie",
  "moveout",
  "sphere",
  "misfit",
  "fourier",
  "joint",
].entries()) {
  const ex = exercise(
    topics.find((d) => d.id === id),
    42,
  );
  await p.fill("[name=value" + i + "]", String(ex.answer));
  await p.check("[name=case" + i + '][value="0"]');
}
await p.reload();
await p.click("#markExam");
assert.match(await p.innerText("#score"), /16 \/ 16/);
await p.fill("[name=value1]", "<img src=x>");
await p.check('[name=case0][value="1"]');
await p.click("#markExam");
assert.match(await p.innerText("#score"), /14 \/ 16/);
assert.equal(await p.locator(".reason img").count(), 0);
const [file] = await Promise.all([
  p.waitForEvent("download"),
  p.click("#examDownload"),
]);
assert.equal(JSON.parse(await readFile(await file.path(), "utf8")).total, 14);
await p.click("#lang");
await p.click("#markExam");
assert.match(await p.innerText("#score"), /Score · 14/);
await shot("examEN", [320, 1440]);
await p.goto(standalone + "#demo0", {timeout: 30000});
await p.waitForSelector(".graph");
await p.context().setOffline(true);
await shot("conference", [1920, 3840]);
await b.close();
assert.deepEqual(errors, []);
console.log("Exam, library, conference viewport passed");
