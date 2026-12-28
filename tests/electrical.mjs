import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto(standalone + "#lab");
  await p.context().setOffline(true);
  const widths = [
    [320, 568],
    [375, 812],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
  ];
  const inspect = async (key) => {
    for (const [width, height] of widths) {
      await p.setViewportSize({ width, height });
      await p.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
      });
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
        key + " " + width,
      );
      if (process.env.ELECTRIC_SHOTS && [390, 1440].includes(width))
        await p.screenshot({
          path: process.env.ELECTRIC_SHOTS + "/" + key + "-" + width + ".png",
        });
    }
  };
  for (const lang of ["ru", "en"]) {
    await p.goto(standalone + "#lab");
    if (lang === "en") await p.click("#lang");
    await p.click('main a[href="#ves-layers"]');
    await p.waitForSelector("#vlPlot svg");
    await p.selectOption("#vlExample", "equiv");
    await p.selectOption("#vlArray", "S");
    const count = () => p.locator("#vlRows input").count();
    const before = await count();
    await p.click("#vlAdd");
    assert.ok((await count()) > before);
    await p.click("#vlRemove");
    assert.equal(await count(), before);
    await p.selectOption("#vlExample", "thin");
    await p.locator("#vlRead").press("End");
    await Promise.all([p.waitForEvent("download"), p.click("#vlCSV")]);
    await p.evaluate(() => window.scrollTo(0, 0));
    await inspect("ves-" + lang);
    await p.goto(standalone + "#lab");
    await p.click('main a[href="#ert-qc"]');
    await p.click("#qcGuessR");
    assert.match(await p.innerText("#qcCount"), /0\s*\/\s*22/);
    await p.check("#qcSpike");
    assert.match(await p.innerText("#qcCount"), /1\s*\/\s*22/);
    for (const a of ["schlumberger", "dipole", "wenner"])
      await p.selectOption("#qcArray", a);
    await p.check("#qcNoise");
    await p.locator("button[data-qc]").nth(4).click();
    await p.evaluate(() => window.scrollTo(0, 0));
    await inspect("ert-" + lang);
    await p.click("#qcReset");
  }
  assert.deepEqual(errors, []);
  console.log(
    "Offline VES layering, ERT reciprocity and 44 bilingual viewport checks passed",
  );
} finally {
  await b.close();
}
