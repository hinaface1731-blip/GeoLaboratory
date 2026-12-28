import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const url =
  process.env.MT_BASE || (await import("./standalone.mjs")).standalone;
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.setDefaultTimeout(20000);
  await p.goto(url + "#mt-inversion");
  if (!process.env.MT_BASE) await p.context().setOffline(true);
  await p.waitForSelector("#mt-predict");
  const shot = async (name) => {
    if (process.env.MT_SHOTS)
      await p
        .locator(".mt-lab")
        .screenshot({ path: process.env.MT_SHOTS + "/mt-" + name + ".png" });
  };
  await shot("predict");
  await p.click('[data-guess="many"]');
  const fit = async () => {
    await p.waitForSelector("#mt-models table", { state: "visible" });
    return p.textContent("#mt-status");
  };
  assert.match(await fit(), /70 \/ 2501/);
  await shot("narrow");
  await p.selectOption("#mt-band", "full");
  assert.match(await fit(), /6 \/ 2501/);
  await shot("wide");
  await p.check('[data-line="2"]');
  await p.locator("#mt-point").press("ArrowLeft");
  await p.click('[data-check="0"]');
  assert.match(await p.textContent("#mt-feedback"), /Сопротивление/);
  await p.click('[data-check="1"]');
  assert.match(await p.textContent("#mt-feedback"), /Верно/);
  for (const ext of ["csv", "svg", "png", "json"]) {
    const next = p.waitForEvent("download");
    await p.click("#mt-" + ext);
    const data = readFileSync(await (await next).path());
    assert.ok(data.length > 100);
    if (ext === "json") {
      const report = JSON.parse(data);
      assert.equal(report.count, 6);
      assert.equal(report.fits.length, 5);
    }
    if (ext === "png") assert.equal(data[0], 137);
  }
  await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (const lang of ["ru", "en"]) {
    if (lang === "en") {
      await p.click("#lang");
      assert.match(await fit(), /6 \/ 2501/);
    }
    for (const [width, height] of [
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
    ]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          ),
      );
      if (width === 390 && lang === "en") await shot("mobile");
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      assert.equal(overflow, 0, lang + " " + width + "px overflow " + overflow);
      if ([1440, 390].includes(width)) {
        const violations = await p.evaluate(async () =>
          (
            await window.axe.run(document.querySelector(".mt-lab"), {
              runOnly: {
                type: "tag",
                values: [
                  "wcag2a",
                  "wcag2aa",
                  "wcag21a",
                  "wcag21aa",
                  "wcag22aa",
                ],
              },
            })
          ).violations.map((v) => [
            v.id,
            v.nodes[0].target,
            v.nodes[0].failureSummary,
          ]),
        );
        assert.deepEqual(violations, []);
      }
    }
  }
  await p.selectOption("#mt-source", "basin");
  await p.selectOption("#mt-data", "phase");
  await fit();
  await p.locator("#mt-controls summary").last().click();
  await p.selectOption("#mt-lambda", "30");
  await fit();
  await p.click("#mt-reset");
  await p.waitForSelector("#mt-predict");
  assert.deepEqual(errors, []);
  console.log(
    "MT · RU/EN · 22 layouts · 4 scoped axe checks · inversion, restore and exports",
  );
} finally {
  await browser.close();
}
