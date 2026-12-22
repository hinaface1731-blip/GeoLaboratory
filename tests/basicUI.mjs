import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { basics } from "../foundations.ts";
import { topics } from "../curriculum.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.setDefaultTimeout(16000);
  await p.goto(standalone + "#learn");
  await p.context().setOffline(true);
  assert.equal(await p.locator(".basicList a").count(), basics.length);
  await p.click("#jumpToProblems");
  assert.equal(await p.evaluate(() => document.activeElement.id), "findUnit");
  for (const width of [1440, 390, 320]) {
    await p.setViewportSize({ width, height: 930 });
    await p
      .locator(".startMap")
      .screenshot({ path: "/tmp/newmap" + width + ".png" });
    assert.ok(
      await p.evaluate(() =>
        [...document.querySelectorAll(".basicList span")].every(
          (e) => e.clientHeight < 30,
        ),
      ),
    );
  }
  await p.click(".basicList a");
  const check = async () =>
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      p.url(),
    );
  for (const lang of ["ru", "en"]) {
    if (lang === "en") await p.click("#lang");
    for (const u of basics) {
      await p.selectOption("#basicJump", u.id);
      await p.waitForFunction(
        (title) => document.querySelector("main h1")?.textContent === title,
        u.title.split("|")[lang === "en" ? 1 : 0],
      );
      for (const width of [1440, 320]) {
        await p.setViewportSize({ width, height: 930 });
        await check();
        if (lang === "ru" && width === 1440)
          await p
            .locator("#basicScene")
            .screenshot({ path: "/tmp/scene-" + u.id + ".png" });
      }
      if (u.id === "plates" || u.id === "fourier") {
        for (const width of [320, 390, 768, 1440, 1920]) {
          await p.setViewportSize({ width, height: 960 });
          await check();
          await p
            .locator(".basicLab")
            .screenshot({ path: "/tmp/basic-" + lang + u.id + width + ".png" });
        }
      }
      const before = await p.inputValue("#basicRange");
      await p.click("#basicPlay");
      await p.waitForFunction(
        (v) => document.querySelector("#basicRange").value !== v,
        before,
      );
      await p.click("#basicPlay");
      await p.click("#basicReset");
      assert.equal(await p.inputValue("#basicRange"), before);
      const yes = u.yes.split("|")[lang === "en" ? 1 : 0] ?? u.yes;
      const options = await p.locator("[data-choice]").allTextContents();
      const i = options.indexOf(yes);
      assert.equal(i, u.side, u.id + " " + lang + " " + options.join(" / "));
      assert.doesNotMatch(
        await p.locator("main").textContent(),
        /undefined|NaN/,
      );
      await p.click('[data-choice="' + (1 - i) + '"]');
      assert.match(await p.innerText("#basicFeedback"), /ещё раз|Try again/);
      await p.click('[data-choice="' + i + '"]');
      assert.match(await p.innerText("#basicFeedback"), /Верно|Correct/);
    }
    assert.match(await p.innerText("#basicScore"), /24 \/ 24/);
    console.log("Foundations", lang, "24 scenes, tasks, controls passed");
  }
  const dl = p.waitForEvent("download");
  await p.click("#basicExport");
  const csv = readFileSync(await (await dl).path(), "utf8").split("\r\n");
  assert.equal(csv.length, basics.length + 1);
  assert.ok(csv.slice(1).every((r) => r.endsWith(",4,1")));
  await p.goto(standalone + "#learn");
  assert.equal(
    await p.locator(".basicList span").filter({ hasText: "✓" }).count(),
    basics.length,
  );
  await p.context().setOffline(false);
  await p.reload();
  await p.context().setOffline(true);
  assert.equal(
    await p.locator(".basicList span").filter({ hasText: "✓" }).count(),
    basics.length,
  );
  for (const u of topics) {
    await p.goto(standalone + "#study-" + u.id);
    await p.waitForFunction(
      (title) => document.querySelector("main h1")?.textContent === title,
      u.title.split("|")[1],
    );
    await p.click("#studyPlay");
    await p.click("#studyReset");
    assert.equal(await p.getAttribute("#studyPlay", "aria-pressed"), "false");
  }
  assert.deepEqual(errors, []);
  console.log("Offline report and 48 parameter sweeps passed");
} finally {
  await b.close();
}
