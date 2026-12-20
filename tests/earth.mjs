import { standalone } from "./standalone.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage({ hasTouch: true });
p.setDefaultTimeout(5000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const url = "http://127.0.0.1:5173/";
await p.goto(url);
await p.click('nav a[href="#earth"]');
await p.waitForSelector("#basinScene svg");
const snap = async (name, widths) => {
  for (const width of widths) {
    await p.setViewportSize({ width, height: 900 });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({
      path: "/tmp/" + name + width + ".png",
      fullPage: true,
    });
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      errors.push([name, width]);
  }
};
await snap("basin", [1440, 390, 320, 768, 1024, 1280, 1920]);
await p.click("#atFault");
await p.waitForSelector("#profileDownload");
assert.match(await p.innerText("#compareResult"), /1.4745/);
await p.click("#compareResult summary");
assert.match(await p.innerText("#compareResult table"), /120.66/);
await p.click("#compareResult summary");
await snap("traverse", [1440, 390, 320, 768, 1920]);
await p.click("#compareDC");
await p.click("#resetEarth");
assert.match(await p.innerText("#gravityAt"), /-0.1958/);
for (const stage of [0, 1, 2, 3]) await p.click('[data-stage="' + stage + '"]');
const slider = (k) => p.locator('[data-param="' + k + '"]');
const metric = () => p.innerText(".soundings table >> nth=0");
const start = await metric();
await p.click("#pin");
for (let i = 0; i < 6; i++) await slider("cement").press("ArrowRight");
await p.click("#mixWater");
assert.equal(await slider("brine").inputValue(), "63");
assert.match(await p.innerText("#mixStatus"), /0.028/);
await snap("mixBasin", [1440, 390]);
await p.setViewportSize({ width: 1920, height: 900 });
await p.click("#undoPin");
await slider("brine").press("End");
await p.reload();
await p.waitForSelector("#undoPin");
assert.match(await p.innerText("#log"), /Изменения относительно/);
assert.equal(await slider("brine").inputValue(), "100");
assert.notEqual(await metric(), start);
assert.match(await p.innerText("#gravityAt"), /-0.1958/);
await slider("offset").press("Home");
assert.doesNotMatch(await p.innerText("#gravityAt"), /-0.1958/);
await p.tap(".basinMap", { position: { x: 600, y: 100 } });
await snap("pairedBasin", [1440, 390]);
await p.click("#undoPin");
await p.click("#unpin");
assert.equal(await metric(), start);
await p.click("#openVES");
await p.waitForSelector(".siteNote");
assert.equal(Number(await p.inputValue('[data-field="1"]')), 93.33139093535132);
await p.click(".siteNote a");
await slider("cement").press("End");
await p.reload();
await p.waitForSelector("#log");
assert.equal(await slider("cement").inputValue(), "16");
await p.click("#pin");
const [project] = await Promise.all([
  p.waitForEvent("download"),
  p.click("#saveBasin"),
]);
for (const sel of ["#surveyCSV", "#curveCSV"])
  await Promise.all([p.waitForEvent("download"), p.click(sel)]);
await p.click("#resetEarth");
await p.setInputFiles("#basinFile", {
  name: "a.json",
  mimeType: "application/json",
  buffer: Buffer.from("{}"),
});
await p.waitForFunction(() =>
  document.querySelector("#basinStatus").textContent.includes("Нужен"),
);
assert.equal(await slider("cement").inputValue(), "7");
await p.setInputFiles("#basinFile", {
  name: "a.json",
  mimeType: "application/json",
  buffer: await (
    await import("node:fs/promises")
  ).readFile(await project.path()),
});
await p.waitForSelector("#unpin");
assert.equal(await slider("cement").inputValue(), "16");
await p.click("#lang");
await snap("basinEN", [320, 900]);
await p.goto(standalone + "#earth");
await p.waitForSelector("#basinScene");
await p.context().setOffline(true);
await slider("reaction").press("End");
assert.notEqual(await metric(), start);
await p.click("#atFault");
await p.waitForSelector("#profileDownload");
await browser.close();
assert.deepEqual(errors, []);
console.log("Basin passed");
