import { standalone } from "./standalone.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage();
const errors = [];
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await p.goto("http://127.0.0.1:5173/");
await p.waitForSelector(".cover");
await p.click(".cover .primary");
await p.waitForSelector("#depth");
assert.match(await p.innerText("#response"), /28.32/);
await p.locator("#depth").press("ArrowRight");
await p.click("#transfer");
await p.waitForSelector("#output");
assert.equal(await p.locator("aside output").nth(1).innerText(), "105");
for (const width of [1440, 390, 768, 1280, 1920]) {
  await p.setViewportSize({ width, height: width === 390 ? 844 : 1080 });
  await p.goto("http://127.0.0.1:5173/#lab4");
  await p.waitForSelector("#layers");
  if ((await p.locator("aside input").count()) === 4) await p.click("#layers");
  assert.equal(await p.locator(".graph").count(), 2);
  assert.match(await p.innerText("#output h3"), /23.57/);
  await p.screenshot({ path: "/tmp/g" + width + "mt.png", fullPage: true });
  for (const route of [
    "",
    "home",
    "learn",
    "lab",
    "about",
    "learn0",
    "learn1",
    "learn2",
    "learn3",
    "learn4",
    "demo5",
  ]) {
    await p.goto("http://127.0.0.1:5173/#" + route);
    await p.waitForTimeout(90);
    if (/[0-5]$/.test(route)) await p.waitForSelector(".graph");
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.decode()));
    });
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      errors.push([width, route]);
    await p.screenshot({
      path: "/tmp/g" + width + route + ".png",
      fullPage: true,
    });
  }
}
await p.goto("http://127.0.0.1:5173/#learn0");
await p.waitForSelector("input");
await p.locator("input").first().press("ArrowRight");
await p.reload();
await p.waitForSelector("output");
assert.equal(await p.locator("output").first().innerText(), "25");
await p.click("#reset");
assert.match(await p.innerText("#output"), /96/);
for (const k of "110121") {
  await p.click('[data-answer="' + k + '"]');
  assert.match(await p.innerText("[role=status]"), /Верно/);
  if (await p.locator("#band").count()) {
    await p.click("#band");
    await p.click("#truth");
    assert.match(await p.innerText("#output"), /Истина/);
    await Promise.all([p.waitForEvent("download"), p.click("#csv")]);
  }
  await p.click(".primary");
  await p.waitForTimeout(100);
}
assert.match(await p.innerText(".progress"), /6 из 6/);
await p.click("#lang");
await p.click('nav a[href="#lab"]');
for (const query of ["Wenner", "Веннер"]) {
  await p.fill("input", query);
  assert.deepEqual(
    await p
      .locator(".row:visible")
      .evaluateAll((rows) => rows.map((r) => r.hash).sort()),
    ["#ert", "#lab1", "#lab2", "#ves"],
  );
  await p.click("#lang");
}
await p.goto(standalone + "#demo5");
await p.context().setOffline(true);
await p.waitForSelector("#band", { timeout: 5000 });
await p.click("#band");
assert.match(await p.innerText("#output h3"), /· 2$/);
await browser.close();
assert.deepEqual(errors, []);
console.log("PASS");
