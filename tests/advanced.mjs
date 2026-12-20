import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage();
p.setDefaultTimeout(20000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
async function shot(name, widths) {
  for (const width of widths) {
    await p.setViewportSize({ width, height: 920 });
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
}
await p.goto("http://127.0.0.1:5173/#lab");
await p.click('a[href="#ert"]');
for (const s of ["ert", "tem", "seismic"]) {
  await p.click('.cases a[href="#' + s + '"]');
  await p.waitForSelector("#readings svg");
  const range = p.locator('[data-var="0"]');
  const v = await range.inputValue();
  await range.press("ArrowRight");
  await p.waitForSelector("#readings svg");
  await p.reload();
  await p.waitForSelector("#readings svg");
  assert.notEqual(await range.inputValue(), v);
  await p.click("#resetF");
  await p.waitForSelector("#readings svg");
  if (s === "ert") {
    await p.click("#invert");
    await p.click("#cancelFit");
    await p.waitForSelector("#readings svg");
  }
  await p.click("#invert");
  await p.waitForSelector('[data-fit="0"]');
  assert.equal(await p.locator("[data-fit]").count(), 3);
  await p.click('[data-fit="1"]');
  assert.equal(await p.getAttribute('[data-fit="1"]', "aria-pressed"), "true");
  await p.click('[data-fit="0"]');
  await shot(s, [1440, 390, 320, 768, 1920]);
  await p.click(".advanced summary");
  await Promise.all([p.waitForEvent("download"), p.click("#csvF")]);
  console.log(s, await p.innerText("#forwardState"));
}
await p.click("#lang");
await p.waitForSelector("#readings svg");
await shot("rayEN", [320, 900]);
await p.goto(standalone + "#tem");
await p.waitForSelector("#readings svg");
await p.context().setOffline(true);
await p.click('.cases a[href="#ert"]');
await p.waitForSelector("#readings svg");
await p.click("#invert");
await p.waitForSelector("[data-fit]");
await b.close();
assert.deepEqual(errors, []);
console.log("Forward labs passed");
