import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ hasTouch: true, reducedMotion: "reduce" });
  p.setDefaultTimeout(18000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto(standalone + "#basic-erosion");
  await p.context().setOffline(true);
  await p.click('main a[href="#history"]');
  await p.waitForSelector("#histPlot svg");
  for (const lang of ["ru", "en"]) {
    if (lang === "en") await p.click("#lang");
    for (const width of [1440, 390, 320, 768, 1024, 1920]) {
      await p.setViewportSize({ width, height: 980 });
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({
        path: "/tmp/history-" + lang + width + ".png",
        fullPage: true,
      });
      if (width === 390 || width === 1440) {
        await p.click("#histZoom");
        assert.ok(
          await p
            .locator("#histPlot")
            .evaluate(
              (el) => el.scrollWidth > el.clientWidth && el.scrollLeft > 0,
            ),
        );
        await p
          .locator(".histView")
          .screenshot({ path: "/tmp/large-" + lang + width + ".png" });
        await p.click("#histZoom");
        await p.click('[data-order="fault"]');
        await p
          .locator(".histPair")
          .screenshot({ path: "/tmp/pair-" + lang + width + ".png" });
        await p.click('[data-order="fold"]');
        await p.click("#histEnd");
        await p.evaluate(() => scrollTo(0, 0));
      }
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        errors.push([width, lang]);
    }
  }
  assert.match(await p.innerText("#histStats"), /Eroded/);
  const budget = await p.innerText("#histBudget");
  await p.click('[data-well="500"]');
  assert.match(await p.innerText("#histLocal"), /0\.0 %/);
  await p.click('[data-well="275"]');
  assert.match(await p.innerText("#histLocal"), /41\.0 %/);
  assert.equal(await p.innerText("#histBudget"), budget);
  await p.tap('[data-event="1"]');
  assert.match(await p.innerText("#histStats"), /40.3 m/);
  await p.locator("#hist-station").press("End");
  await p.click('[data-order="fault"]');
  assert.match(await p.innerText("#histName"), /Faulting/);
  const compare = await p.innerText("#histCompare");
  assert.doesNotMatch(compare, /· 0\.0 m/);
  await p.click("#histEnd");
  const first = await p.innerText("#histStats");
  await p.click('[data-order="fold"]');
  await p.click("#histEnd");
  assert.equal(await p.innerText("#histStats"), first);
  await p.click("#histPlay");
  await p.waitForFunction(
    () => +document.getElementById("histTime").value < 500,
  );
  await p.click("#histPlay");
  assert.equal(await p.getAttribute("#histPlay", "aria-pressed"), "false");
  await p.locator("#histTime").press("End");
  await p.locator("#histPlot svg").tap();
  assert.equal(await p.inputValue("#hist-station"), "385");
  await p.locator("#hist-offset").press("End");
  await p.click("#histUndo");
  assert.equal(await p.inputValue("#hist-station"), "275");
  await p.locator("#hist-station").press("ArrowRight");
  for (const [i, j] of [
    [0, 0],
    [0, 1],
    [1, 0],
    [2, 1],
  ])
    await p
      .locator("#histQuestions section")
      .nth(i)
      .locator("button")
      .nth(j)
      .click();
  assert.match(await p.innerText("#histScore"), /3 \/ 3/);
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    p.click("#histCSV"),
  ]);
  assert.equal(
    readFileSync(await download.path(), "utf8")
      .trim()
      .split("\n").length,
    967,
  );
  await p.click('main a[href="#earth"]');
  assert.equal(await p.inputValue('[data-param="station"]'), "280");
  await p.locator('[data-param="station"]').press("End");
  await p.click('main a[href="#history"]');
  assert.equal(await p.inputValue("#hist-station"), "800");
  assert.match(await p.innerText("#histScore"), /3 \/ 3/);
  assert.deepEqual(errors, []);
  console.log(
    "History offline, event playback, shared well, CSV, touch, practice, RU/EN at six widths passed",
  );
} finally {
  await browser.close();
}
