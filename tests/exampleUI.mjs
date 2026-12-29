import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(standalone + "#projects");
  await p.context().setOffline(true);
  await p.setInputFiles("#projectFile", "examples/ambiguity.geolab");
  await p.waitForSelector("#projectStatus button");
  await p.evaluate(() => document.fonts.ready);
  assert.match(await p.inputValue('[name="title"]'), /радиуса/);
  assert.match(await p.innerText("main"), /9 \/ 22/);
  if (process.env.EXAMPLE_SHOTS)
    await p.screenshot({
      path: process.env.EXAMPLE_SHOTS + "/after-projects-1440.png",
    });
  await p.check("#projectChart input[type=checkbox]");
  assert.match(await p.locator(".surveyFrame").textContent(), /минус снимок/);
  await p.selectOption("#projectChart select", { index: 1 });
  const [d] = await Promise.all([
    p.waitForEvent("download"),
    p.click("#jsonProject"),
  ]);
  const data = JSON.parse(readFileSync(await d.path(), "utf8"));
  assert.equal(data.results.well[3].from, 195);
  assert.equal(data.results.ertQC.length, 22);
  assert.equal(data.results.vesLayers.reference_ohm_m.length, 25);
  assert.ok(Math.abs(data.results.mt.fit.rms - 0.745) < 0.001);
  await p.goto(standalone + "#ert-qc");
  assert.match(await p.innerText("#qcCount"), /9 \/ 22/);
  await p.goto(standalone + "#ves-layers");
  assert.equal(await p.inputValue("#vlArray"), "W");
  await p.goto(standalone + "#lab");
  await p.waitForSelector(".studioLink");
  if (process.env.EXAMPLE_SHOTS)
    await p.screenshot({
      path: process.env.EXAMPLE_SHOTS + "/after-lab-1440.png",
    });
  assert.deepEqual(errors, []);
  console.log("Teaching example, restored surveys, journal and report passed");
} finally {
  await b.close();
}
