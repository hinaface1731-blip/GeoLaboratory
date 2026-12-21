import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.setDefaultTimeout(7500);
  await p.goto(standalone + "#atlas-thin");
  await p.context().setOffline(true);
  const csv = async (sel) => {
    const d = p.waitForEvent("download");
    await p.click(sel);
    return readFileSync(await (await d).path(), "utf8").split("\n");
  };
  for (const lang of ["ru", "en"]) {
    if (lang === "en") await p.click("#lang");
    for (const route of ["thin", "water"]) {
      await p.goto(standalone + "#atlas-" + route);
      await p.waitForSelector(route === "thin" ? "#pcImage" : "#coPlot svg");
      for (const width of [1440, 390, 768, 1920, 320]) {
        await p.setViewportSize({ width, height: 970 });
        await p.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map((img) => img.decode()));
        });
        await p.screenshot({
          path: "/tmp/" + route + lang + width + ".png",
          fullPage: true,
        });
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          lang + " " + width + " " + route,
        );
      }
    }
  }
  await p.goto(standalone + "#atlas-thin");
  for (let i = 0; i < 5; i++) {
    await p.click('[data-slide="' + i + '"]');
    await p.locator("#pcImage").evaluate((img) => img.decode());
    await p.click("#pcPlane");
    const mm = [1, 0.4, 0.4, 0.25, 0.25][i];
    const original = await p.innerText("#pcLength");
    assert.ok(original.includes(mm.toFixed(3)));
    const handle = p.locator("#pcRuler button").last();
    await handle.press("ArrowRight");
    assert.notEqual(await p.innerText("#pcLength"), original);
    await p.click("#pcStart");
    const measurement = (await csv("#pcExport"))[1].split(",");
    assert.ok(Math.abs(+measurement.at(-1) - mm) < 1e-10);
    const size = await p
      .locator("#pcImage")
      .evaluate((img) => [img.naturalWidth / 2, img.naturalHeight]);
    assert.deepEqual(size, measurement.slice(2, 4).map(Number));
    if (i === 2)
      await p.screenshot({ path: "/tmp/measure16.png", fullPage: true });

    assert.ok(await p.isDisabled('[data-mark="target"]'));
    await p.click("#pcCross");
    await p.click("#pcGrid");
    assert.ok(await p.isHidden("#pcMarks"));
    await p.click("#pcGrid");
    await p.click('[data-mark="target"]');
  }
  await p.click('[data-slide="0"]');
  await p.click('[data-mark="uncertain"]');
  await p.click('[data-mark="other"]');
  await p.click("#pcUndo");
  await p.context().setOffline(false);
  await p.reload();
  assert.match(await p.innerText("#pcProgress"), /3 \/ 20/);
  for (let i = 2; i < 20; i++) await p.click('[data-mark="other"]');
  assert.match(await p.innerText("#pcResult"), /5–10%/);
  assert.ok(await p.isDisabled('[data-mark="target"]'));
  const rows = await csv("#pcCsv");
  assert.equal(rows.length, 21);
  assert.match(rows[2], /uncertain$/);
  await p.click("#pcReset");
  assert.ok(await p.isDisabled("#pcCsv"));
  await p.click('a[href="#atlas-water"]');
  await p.locator("#coPlot svg").click({ position: { x: 1, y: 25 } });
  assert.equal(await p.inputValue("#coPressure"), "-400");
  await p.click("#coSoil");
  assert.match(await p.innerText("#coValues"), /1\.825/);
  await p.check("#coIdeal");
  assert.doesNotMatch(await p.innerText("#coValues"), /1\.825/);
  await p.click("#coReset");
  await p.fill("#coPressure", "-150");
  assert.ok(await p.isDisabled("#coApply"));
  await p.click("#coSoil");
  await p.fill("#coSalt", "100");
  assert.equal((await csv("#coCSV")).length, 103);
  await p.click("#coApply");
  await p.waitForSelector("#coReceipt");
  assert.equal(await p.inputValue('[data-param="reaction"]'), "20");
  assert.equal(await p.inputValue('[data-param="brine"]'), "100");
  await p.click("#undoChem");
  assert.equal(await p.inputValue('[data-param="reaction"]'), "10");
  assert.equal(await p.inputValue('[data-param="brine"]'), "25");
  await p.reload();
  assert.equal(await p.inputValue('[data-param="brine"]'), "25");
  assert.deepEqual(errors, []);
  console.log(
    "Petrography, equilibrium, offline CSV and survey transfer passed",
  );
} finally {
  await browser.close();
}
