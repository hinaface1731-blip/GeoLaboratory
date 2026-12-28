import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const url =
  process.env.ORE_URL || (await import("./standalone.mjs")).standalone;
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ reducedMotion: "reduce", hasTouch: true });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const sizes = [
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
  const shot = async (name) => {
    await p.evaluate(() => document.fonts.ready);
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await p.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        name + " / " + width,
      );
      if (process.env.ORE_SHOTS && [320, 390, 1440].includes(width))
        await p.screenshot({
          path: process.env.ORE_SHOTS + "/ore-" + name + "-" + width + ".png",
          fullPage: true,
        });
    }
    await p.setViewportSize({ width: 1440, height: 900 });
    if (process.env.ORE_AXE) {
      const issues = await p.evaluate(async () =>
        (
          await window.axe.run(document.querySelector(".ore"), {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          })
        ).violations.map((v) => [
          v.id,
          v.nodes[0].target,
          v.nodes[0].failureSummary,
        ]),
      );
      if (issues.length) errors.push([name, ...issues]);
    }
  };
  const save = async () => {
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.click("#oreJSON"),
    ]);
    return JSON.parse(await readFile(await file.path(), "utf8"));
  };
  await p.goto(url + "#expedition");
  await p.waitForSelector("#oreModel");
  if (process.env.ORE_AXE)
    await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const input = "</textarea><button id='oreFake'>unsafe</button>";
  for (const lang of ["ru", "en"]) {
    const first = lang === "ru";
    if (!first) {
      await p.click("#lang");
      await p.click(".oreTools summary");
      await p.click("#oreReset button");
    }
    await p.selectOption("#oreModel", "2");
    assert.ok(await p.isDisabled("#oreAcquire"));
    for (const point of ["01", "03", "05"]) await p.tap("#orePt" + point);
    if (first) {
      await p.reload();
      await p.waitForSelector("#orePt01");
      assert.equal(await p.getAttribute("#orePt01", "aria-pressed"), "true");
      if (process.env.ORE_AXE)
        await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      if (!process.env.ORE_URL) await p.context().setOffline(true);
    }
    await shot("plan-" + lang);
    await p.click("#oreAcquire");
    await p.waitForSelector("#oreQC");
    assert.equal(await p.locator(".oreTable:visible tbody tr").count(), 3);
    assert.ok(await p.isDisabled("#oreInvert"));
    if (first) {
      await p.click("#oreBack");
      await p.tap("#orePt15");
      await p.tap("#orePt01");
      await p.click("#oreAcquire");
    }
    await shot("qc-" + lang);
    await p.selectOption("#oreQC", first ? "consistent" : "none");
    await p.click("#oreInvert");
    await p.selectOption("#oreModel", "5");
    await p.selectOption("#oreWell", "5");
    await p.selectOption(
      "#oreUncertainty",
      first ? "resolved" : "magnetization",
    );
    assert.ok(await p.isDisabled("#oreDrill"));
    await shot("infer-" + lang);
    await p.fill(
      "#oreReason",
      first
        ? "Максимум Δg при x = 600 м. Малое ΔBz указывает на слабую намагниченность."
        : "Gravity cannot distinguish the two magnetizations.",
    );
    await p.click(first ? "#oreDrill" : "#oreHold");
    await p.fill("#oreConclusion", input);
    await p.click("#lang");
    await p.click("#lang");
    assert.equal(await p.inputValue("#oreConclusion"), input);
    assert.equal(await p.locator("#oreFake").count(), 0);
    await p.fill(
      "#oreConclusion",
      first
        ? "Пересечение 60–130 м. Для оценки содержания металла нужен химический анализ."
        : "Measure the magnetic field over the inferred centre.",
    );
    await shot("report-" + lang);
    const report = await save();
    assert.equal(report.expedition.run.prior, 2);
    assert.equal(report.expedition.run.model, 5);
    assert.equal(report.spent, first ? 15 : 6);
    assert.equal(report.score.well, 15);
    assert.equal(report.truth, 5);
    if (first) {
      assert.equal(report.total, 100);
      assert.equal(report.well.intersection.top, 60);
      assert.equal(report.well.intersection.bottom, 130);
    } else assert.equal(report.well, null);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Ore survey, QC, inversion, drilling, deferral and report passed in RU/EN at 11 sizes",
  );
} finally {
  await b.close();
}
