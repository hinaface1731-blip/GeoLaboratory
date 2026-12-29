import { chromium } from "playwright";
import assert from "node:assert/strict";
import { standalone } from "./standalone.mjs";
import { levels } from "../src/academy/path.ts";
import { fit } from "../src/academy/model.ts";
import { mkdirSync } from "node:fs";
import { introduction, preparation } from "../src/academy/trails.ts";
import { topics } from "../curriculum.ts";
import { basics } from "../foundations.ts";
const shots = process.env.ACADEMY_SHOTS;
if (shots) mkdirSync(shots, { recursive: true });
assert.deepEqual(
  [0, 1, 2].map((i) => fit(i).model[3]),
  [18, 19, 22],
);
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const lang of ["ru", "en"]) {
    const groups = levels((a, b) => (lang === "ru" ? a : b)),
      all = groups.flatMap((g) => g[2]);
    assert.equal(groups.length, 8);
    assert.equal(new Set(all.map((l) => l.id)).size, 41);
    for (const route of [
      ...topics.map((v) => "study-" + v.id),
      ...basics.map((v) => "basic-" + v.id),
      ...Array.from({ length: 6 }, (_, i) => "learn" + i),
    ]) {
      assert.ok(
        all.some((l) => l.id === introduction(route)),
        route,
      );
    }
    for (const l of all) {
      assert.ok(l.source[0].startsWith("https://"), l.id);
      for (const q of [l.predict, l.check])
        assert.ok(q.choices[q.correct] && q.hint && q.question, l.id);
      const stages = l.stops.map((_, i) => l.scene(i));
      if (l.id === "report") {
        assert.equal(
          stages[0],
          stages[1],
          "Equal masses must give identical gravity",
        );
        assert.notEqual(stages[0], stages[2]);
      } else assert.equal(new Set(stages).size, l.stops.length, l.id);
      assert.doesNotMatch(
        stages.join("") + l.stops.map((_, i) => l.observe(i)).join(""),
        /NaN|undefined|Infinity/,
        l.id,
      );
    }
    const p = await b.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.setDefaultTimeout(18000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.goto(standalone);
    await p.context().setOffline(true);
    if (lang === "en") await p.click("#lang");
    const shot = async (name) => {
      if (!shots || lang !== "ru") return;
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => img.decode()));
      });
      await p.screenshot({ path: shots + "/" + name + ".png" });
    };
    assert.equal(await p.getAttribute(".geoGo", "href"), "#lesson-river");
    await shot("welcome");
    await p.click('[data-pin="1"]');
    assert.equal(
      await p.getAttribute("#acCaption a", "href"),
      "#lesson-deformation",
    );
    await p.locator("#riverTime").press("End");
    assert.match(await p.innerText("#riverStage"), /135/);
    await p.click('nav [href="#learn"]');
    assert.equal(await p.locator(".acLevels a").count(), 8);
    await shot("map");
    await p.click(".acEntry");
    await p.click('[data-predict="1"]');
    await p.locator("#experience").press("End");
    await p.click('[data-check="0"]');
    assert.ok((await p.innerText("#acHint")).length);
    await shot("experiment");
    await p.click("#lang");
    assert.equal(await p.inputValue("#experience"), "3");
    await p.click("#lang");
    await p.click('[data-check="1"]');
    await p.click("#acNext");
    await p.waitForSelector("[data-predict]");
    assert.ok(p.url().endsWith("#lesson-traces"));
    await p.goto(standalone + "#");
    assert.equal(await p.getAttribute(".geoGo", "href"), "#lesson-traces");
    await p.setViewportSize({ width: 390, height: 844 });
    await shot("mobile");
    await p.setViewportSize({ width: 320, height: 780 });
    const result = await p.evaluate(
      async (groups) => {
        const assert = (cond, msg) => {
          if (!cond) throw new Error(location.hash + " " + msg);
        };
        const find = (q) => {
          const el = document.querySelector(q);
          assert(el, q);
          return el;
        };
        async function visit(route) {
          if (location.hash === route) return;
          const ready = new Promise((r) =>
            window.addEventListener("hashchange", r, { once: true }),
          );
          location.hash = route;
          await ready;
        }
        const check = () =>
          assert(
            document.documentElement.scrollWidth <= innerWidth,
            "overflow " + document.documentElement.scrollWidth,
          );
        for (const [j, g] of groups.entries()) {
          await visit("#level-" + (j + 1));
          check();
          for (const l of g) {
            await visit("#lesson-" + l.id);
            find("#restartLesson").click();
            assert(find("#acControls").hidden, "prediction required");
            check();
            find("[data-predict]").click();
            const s = find("#experience");
            for (let i = 1; i < l.n; i++) {
              s.value = i;
              s.dispatchEvent(new Event("input", { bubbles: true }));
              assert(find("#observe").textContent.length, "observation");
              check();
            }
            await Promise.all(
              [...document.querySelectorAll("main img")].map((img) =>
                img.decode(),
              ),
            );
            find('[data-check="' + ((l.answer + 1) % l.count) + '"]').click();
            assert(find("#acHint").textContent.length, "feedback");
            find('[data-check="' + l.answer + '"]').click();
            assert(find("#acNext").hash.startsWith("#"), "next");
            check();
          }
          await visit("#checkpoint-" + (j + 1));
          for (const l of g) {
            find('[data-answer="' + l.answer + '"]').click();
            check();
          }
          assert(
            find(".acTest h2").textContent.includes(
              g.length + " / " + g.length,
            ),
            "quiz score",
          );
        }
        await visit("#home");
        check();
        return find(".acProgress progress").value;
      },
      groups.map((g) =>
        g[2].map((l) => ({
          id: l.id,
          answer: l.check.correct,
          count: l.check.choices.length,
          n: l.stops.length,
        })),
      ),
    );
    assert.equal(result, 41);
    await p.goto(standalone + "#lab");
    await p.click("#labGuided");
    const labs = await p
      .locator(".labCatalog .row")
      .evaluateAll((rows) => rows.map((a) => a.hash));
    assert.equal(new Set(labs).size, 26);
    assert.deepEqual(
      await p
        .locator('.labReading[href^="#lesson-"]')
        .evaluateAll((links) => links.map((a) => a.hash)),
      labs.map((hash) => "#lesson-" + preparation[hash.slice(1)]),
    );
    assert.ok(
      labs.every((hash) =>
        all.some((l) => l.id === preparation[hash.slice(1)]),
      ),
    );
    for (const url of labs) {
      await p.goto(standalone + url);
      await p.waitForSelector("#guideNext");
      assert.ok(await p.isVisible("#guideSteps"), url);
      await p.click("#guideNext");
      assert.match(await p.innerText("#guideSteps p"), /2 \/ 3/);
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
        url,
      );
    }
    await p.goto(standalone + "#lab");
    await p.click("#labFree");
    await p.fill("#labFind", "Wenner");
    assert.deepEqual(
      await p
        .locator(".row:visible")
        .evaluateAll((rows) => rows.map((r) => r.hash).sort()),
      ["#ert", "#lab1", "#lab2", "#ves"],
    );
    await p.goto(standalone + "#atlas-objects");
    await p.click('[data-pin="2"]');
    await p.click("#acCaption a");
    await p.waitForSelector("#repeatLesson");
    await p.click("#repeatLesson");
    assert.ok(await p.isVisible('[data-predict="0"]'));
    assert.deepEqual(errors, []);
    console.log(
      lang,
      "41 experiments, 8 checkpoints, 26 guided labs, offline and 320 px passed",
    );
    await p.close();
  }
} finally {
  await b.close();
}
