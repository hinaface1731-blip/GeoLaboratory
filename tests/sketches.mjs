import { standalone } from "./standalone.mjs";
import { chromium } from "playwright";
import { topics } from "../curriculum.ts";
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
  p.setDefaultTimeout(5000);
  const ids =
    "plates beds erosion dip fault grains pores archie waves echo moveout radar snell sphere".split(
      " ",
    );
  await p.goto(standalone + "#study-fault");
  await p.waitForSelector("#studyScene svg");
  await p.context().setOffline(true);
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: 960 });
    for (const id of ids) {
      const topic = topics.find((a) => a.id === id);
      await p.goto(standalone + "#study-" + id);
      await p.waitForSelector("#studyScene svg");
      await p.evaluate(() => document.fonts.ready);
      for (const x of [topic.lo, topic.hi]) {
        await p.fill("#sweep", String(x));
        const html = await p.innerHTML("#studyScene");
        assert.doesNotMatch(html, /NaN|undefined|Infinity/);
        assert.equal(await p.innerText("#studyValue"), String(x));
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        if (width === 1440)
          await p
            .locator("#studyScene")
            .screenshot({
              path:
                "/tmp/model-" + id + "-" + (x === topic.lo ? 0 : 1) + ".png",
            });
      }
      if (id === "fault" || id === "dip")
        await p.screenshot({
          path: "/tmp/" + id + width + ".png",
          fullPage: true,
        });
    }
  }
  assert.deepEqual(errors, []);
  console.log("14 linked lesson diagrams × 2 bounds × 2 viewports passed");
} finally {
  await browser.close();
}
