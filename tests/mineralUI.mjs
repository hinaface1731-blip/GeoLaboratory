import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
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
  await p.goto(standalone + "#atlas-lab");
  await p.waitForSelector(".minGrid a");
  await p.context().setOffline(true);
  const mode = (i) => p.locator(".minModes button").nth(i).click();
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((e) => e.decode()));
  });
  for (const lang of ["ru", "en"]) {
    if (lang === "en") await p.click("#lang");
    for (const width of [1440, 390, 768, 1920, 320]) {
      await p.setViewportSize({ width, height: 960 });
      for (let i = 0; i < 5; i++) {
        await mode(i);
        await p.evaluate(() => scrollTo(0, 0));
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          lang + " " + width + " " + i,
        );
        await p.screenshot({
          path: "/tmp/min" + lang + i + "-" + width + ".png",
        });
      }
    }
  }
  await mode(4);
  assert.equal(await p.innerText("#crAngle"), "70.53°");
  await p.click('[data-crystal="halite"]');
  assert.equal(await p.innerText("#crAngle"), "90.00°");
  await p.click('[data-crystal="sphalerite"]');
  assert.equal(await p.innerText("#crAngle"), "60.00°");
  await p.selectOption("#crB", "3");
  const before = await p.innerHTML("#crFigure");
  await p.fill("#crYaw", "137");
  assert.equal(await p.innerText("#crAngle"), "90.00°");
  assert.notEqual(await p.innerHTML("#crFigure"), before);
  await p.click("#crReset");
  assert.equal(await p.innerHTML("#crFigure"), before);
  await mode(0);
  assert.equal(await p.locator(".minGrid a").count(), 18);
  await p.fill("#minSearch", "FeS2");
  assert.equal(await p.locator(".minGrid a").count(), 2);
  await p.selectOption("#minGroup", "Oxides");
  assert.equal(await p.locator(".minGrid a").count(), 0);
  await p.click("#minReset");
  await mode(1);
  await p.click('[data-ref="diamond"]');
  assert.match(await p.innerText("#scratchOut"), /B · Chalcopyrite/);
  await p.click('[data-ref="fluorite"]');
  assert.match(await p.innerText("#scratchOut"), /overlap/);
  await mode(2);
  await p.click(".mineralLab summary");
  await mode(3);
  await p.fill("#fraction", "100");
  assert.ok(await p.isDisabled("#toVolume"));
  await p.fill("#fraction", "25");
  assert.match(await p.innerText("#toVolume"), /350 kg/);
  await p.click("#toVolume");
  await p.waitForSelector("#num-contrast", { state: "attached" });
  assert.equal(await p.inputValue("#num-contrast"), "350");
  await p.click("#vUndo");
  assert.equal(await p.inputValue("#num-contrast"), "920");
  await p.click("#vRedo");
  await p.context().setOffline(false);
  await p.reload();
  assert.equal(await p.inputValue("#num-contrast"), "350");
  assert.match(await p.innerText("#vRecipe"), /Magnetite 25%/);
  const d = p.waitForEvent("download");
  await p.click("#vSave");
  const project = JSON.parse(readFileSync(await (await d).path(), "utf8"));
  assert.equal(project.recipe.porePercent, 10);
  await p.fill("#num-contrast", "410");
  await p.keyboard.press("Tab");
  assert.doesNotMatch(await p.innerText("#vRecipe"), /Magnetite/);
  const load = async (obj) =>
    p.setInputFiles("#vFile", {
      name: "rock.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(obj)),
    });
  await load({ ...project, recipe: { ...project.recipe, solidPercent: 80 } });
  await p.waitForFunction(() =>
    document.querySelector("#vStatus").textContent.includes("Invalid JSON"),
  );
  assert.equal(await p.inputValue("#num-contrast"), "410");
  await load(project);
  await p.waitForFunction(() =>
    document.querySelector("#vStatus").textContent.includes("Model loaded"),
  );
  assert.equal(await p.inputValue("#num-contrast"), "350");
  await p.click("#vRecipe");
  await p.waitForSelector("#mix0");
  assert.equal(await p.inputValue("#mix0"), "magnetite");
  await p.selectOption("#mix0", "halite");
  await p.fill("#porosity", "11.5");
  await p.click("#toVolume");
  await p.waitForSelector("#vRecipe");
  await p.reload();
  await p.click("#vRecipe");
  await p.waitForSelector("#mix0");
  assert.equal(await p.inputValue("#mix0"), "halite");
  assert.equal(await p.inputValue("#porosity"), "11.5");
  assert.deepEqual(errors, []);
  console.log(
    "Mineralogy · 50 views, offline search, scratch, section and survey undo/redo passed",
  );
} finally {
  await browser.close();
}
