import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const snap = async (name) => {
    if (await p.locator("#geoScene canvas:visible").count())
      await p.waitForSelector('#geoScene canvas[data-render="complete"]');
    if (process.env.SHELL_SHOTS)
      await p.screenshot({
        path: process.env.SHELL_SHOTS + "/" + name + ".png",
      });
  };
  const go = async (route, selector) => {
    await p.goto(standalone + "#" + route);
    await p.waitForSelector(selector);
    await p.evaluate(() => document.fonts.ready);
  };
  const download = async (selector) => {
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.click(selector),
    ]);
    const data = await readFile(await file.path());
    assert.ok(data.length > 100);
    return data;
  };
  await go("", "#wellX");
  await p.context().setOffline(true);
  await snap("after-start-1440");
  await p.fill("#wellX", "495");
  await p.locator("#wellX").press("Tab");
  assert.match(await p.innerText("#geoResult"), /200.0–340.0/);
  await p.selectOption("#geoField", "g");
  await p.selectOption("#geoProperty", "density");
  await snap("density");
  const box = await p.locator("#geoGraph svg").boundingBox();
  await p.mouse.move(box.x + (box.width * 354) / 1024, box.y + box.height / 2);
  assert.match(await p.innerText("#traceReading"), /E 300 /);
  assert.equal(await p.inputValue("#wellX"), "495");
  assert.equal(await p.locator("#traceDepth path").count(), 2);
  await p.mouse.down();
  await p.mouse.up();
  assert.equal(await p.inputValue("#wellX"), "300");
  await p.click("#geoReset");
  assert.equal(await p.inputValue("#wellX"), "275");
  await p.locator("#wellRange").press("ArrowRight");
  await go("volume", "#block");
  assert.equal(await p.inputValue("#num-station"), "280");
  for (const val of ["1", "2", "3", "4"]) await p.selectOption("#vPreset", val);
  await p.selectOption("#vExaggeration", "1.5");
  await p.check("#vLight");
  assert.equal(await p.getAttribute("#block", "width"), "900");
  await snap("after-volume-1440");
  await p.click("#vHome");
  assert.equal(await p.getAttribute("#block", "width"), "1800");
  await go("basic-scale", "#basicJump");
  await go("", ".geoGo");
  assert.equal(await p.getAttribute(".geoGo", "href"), "#basic-scale");
  await go("mt-inversion", "#mt-predict");
  await p.click('[data-guess="many"]');
  await p.waitForSelector("#mt-models table");
  await p.context().setOffline(false);
  await p.goto(standalone + "#projects");
  await p.reload();
  await p.waitForSelector("#projectPin");
  await p.context().setOffline(true);
  await p.fill("[name=notes]", "Керн <img src=x> & test");
  await p.click("#projectPin");
  await p.click("#projectRows button");
  await snap("projects");
  await p.check("#projectChart input[type=checkbox]");
  await p.click('[data-zoom="2"]');
  await p.locator("#projectChart input[type=range]").press("End");
  assert.match(
    await p.getAttribute("#projectChart input[type=range]", "aria-valuetext"),
    /800/,
  );
  assert.match(
    await p.locator(".surveyFrame svg").textContent(),
    /минус снимок/,
  );
  assert.match(await p.innerText(".surveyCursor"), /800/);
  for (const ext of ["svg", "png", "csv"]) await download("[data-" + ext + "]");
  const report = JSON.parse(await download("#jsonProject"));
  assert.ok(report.results.mt.fit.rms > 0);
  assert.equal(report.results.line.length, 81);
  const file = await download("#saveProject");
  const open = (buffer) =>
    p.setInputFiles("#projectFile", {
      name: "GeoLab.geolab",
      mimeType: "application/json",
      buffer,
    });
  await p.fill("[name=notes]", "new");
  await open(Buffer.from('{"format":"wrong"}'));
  await p.waitForFunction(() =>
    document.querySelector("#projectStatus").innerText.includes("повреждён"),
  );
  assert.equal(await p.inputValue("[name=notes]"), "new");
  await open(file);
  await p.waitForSelector("#projectStatus button");
  assert.equal(await p.inputValue("[name=notes]"), "Керн <img src=x> & test");
  assert.equal(await p.locator("main img").count(), 0);
  await p.click("#projectStatus button");
  assert.equal(await p.inputValue("[name=notes]"), "new");
  await p.emulateMedia({ media: "print" });
  assert.equal(await p.isVisible(".printText"), true);
  await p.emulateMedia({ media: "screen" });
  const basin = await p.evaluate(() => localStorage["geolab-basin/1"]);
  await p.clock.install();
  await go("conference", "#showNext");
  await p.click("#fullDemo");
  await p.waitForFunction(() => !!document.fullscreenElement);
  await p.click("#fullDemo");
  for (let i = 1; i <= 6; i++) {
    await p.click("#showNext");
    if (i === 3 || i === 4) {
      const values = await p.locator("#showPair b").allTextContents();
      assert.equal(values[0] === values[1], i === 3);
      if (i === 4) await snap("conference");
    }
  }
  assert.match(await p.innerText("#geoResult"), /195.0–345.0/);
  await p.click("#showReset");
  await p.click("#showPlay");
  await p.waitForFunction(
    () => !document.querySelector("#showClock").innerText.startsWith("00:00"),
  );
  await p.click("#showPlay");
  await p.click("#showReset");
  await p.click("#showPlay");
  for (const [index, ms] of [
    40500, 50000, 60000, 60000, 60000, 60000, 31000,
  ].entries()) {
    await p.clock.fastForward(ms);
    assert.match(
      await p.innerText("#showStep"),
      new RegExp("0" + Math.min(7, index + 2) + " / 07"),
    );
  }
  assert.equal(await p.innerText("#showClock"), "06:00 / 06:00");
  assert.equal(await p.innerText("#showPlay"), "Пуск");
  assert.equal(await p.evaluate(() => localStorage["geolab-basin/1"]), basin);
  console.log(
    "Project roundtrip, snapshots, MT, exports, borehole, 3D and isolated demonstration passed",
  );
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
  for (const lang of ["ru", "en"]) {
    if (lang === "en") await p.click("#lang");
    for (const [route, selector] of [
      ["", "#wellX"],
      ["lab", ".studioLink"],
      ["teacher", "#teacherSeed"],
      ["projects", "#projectPin"],
      ["conference", "#showNext"],
      ["volume", "#block"],
    ]) {
      await go(route, selector);
      if (route === "conference")
        for (let i = 0; i < 4; i++) await p.click("#showNext");
      for (const [width, height] of sizes) {
        await p.setViewportSize({ width, height });
        await p.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        assert.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          0,
          lang + " " + route + " " + width,
        );
        if (lang === "ru" && width === 390)
          await snap("after-" + (route || "start") + "-390");
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log("Six screens in RU/EN at eleven sizes passed, offline");
} finally {
  await b.close();
}
