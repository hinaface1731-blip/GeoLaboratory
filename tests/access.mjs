import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const issues = [];
try {
  const p = await browser.newPage();
  const routes = [
    "",
    "lab",
    "projects",
    "teacher",
    "expedition",
    "mt-inversion",
    "conference",
    "ves-layers",
    "ert-qc",
    "lab0",
    "specimen",
    "lab1",
    "array",
    "basic-plates",
    "basic-fourier",
    "study-dip",
    "study-pores",
    "learn",
    "lesson-river",
    "lesson-lattice",
    "lesson-inverse",
    "checkpoint-1",
    "level-6",
    "expeditions",
    "atlas-objects",
    "atlas",
    "atlas-lab",
    "atlas-crystal-fluorite",
    "atlas-mix",
    "atlas-water",
    "atlas-thin",
    "atlas-rocks",
    "home",
    "volume",
    "history",
    "earth",
    "ves",
    "field",
  ];
  await p.goto(standalone + "#lab0");
  await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (const lang of ["ru", "en"]) {
    if (lang === "en") await p.click("#lang");
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await p.goto(standalone + "#" + route);
        await p.evaluate(async () => {
          await document.fonts.ready;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
        });
        const audit = await p.evaluate(async () => {
          const result = await window.axe.run({
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          });
          return result.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            count: v.nodes.length,
            target: v.nodes[0].target[0],
            cause: v.nodes[0].failureSummary,
          }));
        });
        issues.push({ lang, width, route, audit });
        console.log(
          lang,
          width,
          route,
          audit.map((a) => a.id + "×" + a.count + " " + a.target).join(" | ") ||
            "OK",
        );
        writeFileSync("/tmp/axe-geolab.json", JSON.stringify(issues, null, 2));
      }
    }
  }
} finally {
  await browser.close();
}
if (issues.some((r) => r.audit.length)) process.exitCode = 1;
