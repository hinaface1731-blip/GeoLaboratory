import { chromium } from "playwright";
import { topics, exercise } from "../curriculum.ts";
import { standalone } from "./standalone.mjs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage();
p.setDefaultTimeout(5000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const url = "http://127.0.0.1:5173/";
const open = async (route, selector) => {
  await p.goto(url + "#" + route);
  await p.waitForSelector(selector);
};
const size = async (width, name) => {
  await p.setViewportSize({ width, height: 900 });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "/tmp/" + name + width + ".png", fullPage: true, timeout: 30000 });
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
    errors.push([width, name]);
};
await open("learn", "#findUnit");
for (const w of [1440, 390, 320, 768, 1920]) await size(w, "catalog");
await p.fill("#findUnit", "Якобиан");
assert.equal(await p.locator(".unitLink:visible").count(), 1);
await p.fill("#findUnit", "noresult-xyz");
assert.ok(await p.isVisible("#noUnits"));
await p.fill("#findUnit", "");
await p.click(".unitLink");
await p.waitForSelector("#sweep");
await p.click('[data-forecast="1"]');
await p.click("#studyReset");
await p.fill("#numeric", "infinity");
await p.click("#grade button");
assert.match(await p.innerText("#feedback"), /Введите/);
await p.fill("#numeric", "2");
await p.click("#grade button");
assert.match(await p.innerText("#feedback"), /меньше/);
await p.click("#hint");
await Promise.all([p.waitForEvent("download"), p.click("#studyExport")]);
await p.click("#assignment");
await p.waitForURL(/~0$/);
await p.fill("#numeric", "500,0");
await p.click("#grade button");
assert.match(await p.innerText("#feedback"), /Верно/);
await open("learn", "#findUnit");
assert.match(await p.innerText(".studyMeter"), /1 \/ 54/);
await Promise.all([p.waitForEvent("download"), p.click("#transcript")]);
await p.evaluate(() => {
  const k = "geolab-study/1",
    v = JSON.parse(localStorage[k]);
  v.scale.due = 1;
  localStorage[k] = JSON.stringify(v);
});
await p.reload();
await p.click("#review");
assert.equal(await p.locator(".unitLink:visible").count(), 1);
await p.setViewportSize({ width: 320, height: 840 });
for (const d of topics) {
  await p.goto(url + "#study-" + d.id + "~7");
  await p.waitForFunction(
    (title) => document.querySelector("main h1")?.textContent === title,
    d.title.split("|")[0],
  );
  const ex = exercise(d, 7);
  await p.click('[data-forecast="' + (ex.rising ? 0 : 1) + '"]');
  assert.match(await p.innerText("#forecastNote"), /совпал/);
  await p.fill("#numeric", ex.answer.toPrecision(5));
  await p.click("#grade button");
  assert.match(await p.innerText("#feedback"), /Верно/);
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
    errors.push(d.id);
}
await open("study-dip", "#sweep");
for (const w of [1440, 390, 320, 768, 1920]) await size(w, "lesson");
await p.click("#lang");
await size(320, "lessonEN");
await p.goto(standalone + "#study-bayes~3");
await p.waitForSelector("#sweep");
await p.context().setOffline(true);
await p.click('[data-forecast="0"]');
await p.click("#hint");
assert.ok(await p.isVisible("#clue"));
await browser.close();
assert.deepEqual(errors, []);
console.log("Course passed");
