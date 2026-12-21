import { standalone } from "./standalone.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { base } from "../basin.ts";
import { readFileSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ hasTouch: true });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://127.0.0.1:5173/#earth");
  await p.click('main a[href="#volume"]');
  await p.waitForSelector("#block");
  for (const width of [320, 390, 768, 1920, 1440]) {
    await p.setViewportSize({ width, height: 970 });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({
      path: "/tmp/volume" + width + ".png",
      fullPage: true,
    });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      String(width),
    );
  }
  const value = (id) => p.inputValue("#num-" + id);
  const edit = async (id, v) => {
    await p.fill("#num-" + id, String(v));
    await p.keyboard.press("Tab");
  };
  await edit("station", 495);
  assert.match(await p.innerText("#vWell"), /140/);
  await p.click("#vUndo");
  assert.equal(await value("station"), "275");
  await p.click("#vRedo");
  assert.equal(await value("station"), "495");
  await p.selectOption("#shape", "cylinder");
  assert.ok(await p.isHidden("#row-north"));
  await p.click("#vReset");
  await p.locator("#map0").scrollIntoViewIfNeeded();
  const r = await p.locator("#map0").boundingBox();
  await p.mouse.move(r.x + r.width * 0.5, r.y + r.height * 0.22);
  await p.mouse.down();
  await p.mouse.move(r.x + r.width * 0.6, r.y + r.height * 0.28, { steps: 5 });
  await p.mouse.up();
  assert.equal(await value("station"), "480");
  await p.click("#vUndo");
  assert.equal(await value("station"), "275");
  await p.click("#quietPair");
  assert.match(await p.innerText("#extreme0"), /Нулевой/);
  await p.click('[data-vtab="3"]');
  await edit("gradient", 0);
  assert.match(await p.innerText("#hydrograph"), /нет потока/);
  await p.click("#vReset");
  await p.click('[data-vtab="0"]');
  await p.click("#equivalent");
  assert.match(await p.innerText("#vWell"), /150/);
  await p.check("#grad");
  assert.match(await p.innerText("#reading1"), / E/);
  async function download(id) {
    const wait = p.waitForEvent("download");
    await p.click("#" + id);
    return readFileSync(await (await wait).path());
  }
  await p.fill("#vp-frequency", "65");
  await p.keyboard.press("Tab");
  assert.equal(
    (await download("traceCsv")).toString().split("\n").length,
    1202,
  );
  assert.equal((await download("waterCsv")).toString().split("\n").length, 163);
  const save = await download("vSave");
  assert.equal(JSON.parse(save).acoustic.frequency, 65);
  assert.equal(JSON.parse(save).reference.volume.radius, 50);
  assert.equal((await download("vCsv")).toString().split("\n").length, 3322);
  assert.equal((await download("vProfile")).toString().split("\n").length, 82);
  assert.ok((await download("vPng")).length > 4000);
  const load = async (buffer) => {
    await p.setInputFiles("#vFile", {
      name: "data.json",
      mimeType: "application/json",
      buffer,
    });
    await p.waitForFunction(
      () => document.querySelector("#vStatus").textContent !== "",
    );
    return p.innerText("#vStatus");
  };
  await load(
    Buffer.from(
      JSON.stringify({
        format: "geolab-basin/1",
        model: { ...base, station: 600 },
      }),
    ),
  );
  assert.equal(await value("station"), "600");
  await p.evaluate(() => (document.querySelector("#vStatus").textContent = ""));
  assert.match(await load(Buffer.from("{}")), /Ошибка/);
  assert.equal(await value("station"), "600");
  await p.evaluate(() => (document.querySelector("#vStatus").textContent = ""));
  await load(save);
  assert.equal(await value("radius"), "75");
  await p.reload();
  await p.waitForSelector("#vClear:visible");
  assert.match(await p.innerText("#comparison"), /6\.064/);
  assert.equal(await value("radius"), "75");
  await p.click("#lang");
  assert.match(await p.innerText("h1"), /3D basin/);
  await p.goto(standalone + "#volume");
  await p.waitForSelector("#block");
  await p.context().setOffline(true);
  await edit("radius", 25);
  assert.equal(await value("radius"), "25");
  assert.deepEqual(errors, []);
  console.log(
    "Volume, comparison, gestures, export, legacy, standalone passed",
  );
} finally {
  await browser.close();
}
