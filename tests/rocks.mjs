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
  p.setDefaultTimeout(7500);
  await p.goto(standalone + "#atlas-rocks");
  await p.context().setOffline(true);
  const pick = (i) => p.click('[data-example="' + i + '"]');
  const result = () => p.locator("#rockResult").innerText();
  for (const lang of ["ru", "en"]) {
    if (lang === "en") await p.click("#lang");
    await pick(2);
    for (const width of [1440, 390, 768, 1920, 320]) {
      await p.setViewportSize({ width, height: 950 });
      await p.evaluate(() => document.fonts.ready);
      await p
        .locator(".rocks")
        .screenshot({ path: "/tmp/rocks" + lang + width + ".png" });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        lang + width,
      );
      assert.equal(await p.locator(".rockName").count(), 2);
    }
    await p.selectOption("#rockField", "15");
    assert.match(await result(), /фоидолит|foidolite/);
    await pick(1);
    assert.equal(await p.locator(".rockName").count(), 4);
    await pick(3);
    assert.match(await result(), /габбро|gabbro/);
    await p.fill("#rock-an", "35");
    assert.match(
      await p.locator("#rockResult strong").textContent(),
      /Na0.65Ca0.35Al1.35Si2.65O8/,
    );
    assert.match(await result(), /диорит|diorite/);
    await p.fill("#rock-m", "5");
    assert.match(await result(), /анортозит|anorthosite/);
    await pick(4);
    assert.match(await result(), /монцосиенит|monzosyenite/);
    await p.fill("#rock-q", "1");
    assert.ok(await p.isDisabled("#rockCSV"));
    assert.equal(await p.locator("#rockPlot svg").count(), 0);
    await pick(2);
    const dl = p.waitForEvent("download");
    await p.click("#rockCSV");
    const rows = readFileSync(await (await dl).path(), "utf8").split("\r\n");
    assert.equal(rows.length, 3);
    assert.match(rows[1], /^25,18,37,0,20,20,,120,100,/);
  }
  await p.context().setOffline(false);
  await p.reload();
  assert.equal(await p.inputValue("#rock-u"), "20");
  assert.deepEqual(errors, []);
  console.log(
    "QAPF offline RU EN 10 layouts, CSV, persistence, exclusions, field 10 passed",
  );
} finally {
  await browser.close();
}
