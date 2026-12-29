import { standalone } from "./standalone.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage();
  p.setDefaultTimeout(40000);
  await p.goto(standalone + "#lesson-lattice");
  await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  await p.context().setOffline(true);
  for (const lang of ["ru", "en"]) {
    if (lang === "en") await p.click("#lang");
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: 900 });
      for (const slug of ["lattice", "river"]) {
        await p.goto(standalone + "#lesson-" + slug);
        await p.evaluate(() =>
          document.querySelector("#restartLesson").click(),
        );
        for (const stage of ["prediction", "experiment", "result"]) {
          if (stage === "experiment")
            await p.evaluate(() => {
              document.querySelector("[data-predict]").click();
              const s = document.querySelector("#experience");
              s.value = s.max;
              s.dispatchEvent(new Event("input"));
            });
          if (stage === "result")
            await p.evaluate(() => {
              for (const btn of document.querySelectorAll("[data-check]")) {
                btn.click();
                if (document.querySelector("#repeatLesson")) break;
              }
            });
          const issues = await p.evaluate(async () => {
            await document.fonts.ready;
            return (
              await window.axe.run({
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
            ]);
          });
          console.log(lang, width, slug, stage, JSON.stringify(issues));
          assert.deepEqual(issues, []);
        }
      }
    }
  }
} finally {
  await b.close();
}
