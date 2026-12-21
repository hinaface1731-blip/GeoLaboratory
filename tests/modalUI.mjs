import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage();
  const errors = [];
  p.setDefaultTimeout(18000);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(standalone + "#atlas-rocks");
  await p.context().setOffline(true);
  await p.click('[data-example="2"]');
  await p.locator(".rockPhoto img").scrollIntoViewIfNeeded();
  assert.equal(
    await p.locator(".rockPhoto img").evaluate(async (el) => {
      await el.decode();
      return el.naturalWidth;
    }),
    985,
  );
  for (const lang of ["ru", "en"]) {
    if (lang === "en") await p.click("#lang");
    await p.fill("#rockK", "20");
    assert.match(await p.innerText("#modalAnswer"), /Δρ = -20 /);
    for (const width of [1440, 390, 768, 1920, 320]) {
      await p.setViewportSize({ width, height: 960 });
      await p
        .locator("#modalRock")
        .screenshot({ path: "/tmp/modal" + lang + width + ".png" });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
  }
  await p.setViewportSize({ width: 1440, height: 960 });
  await p.fill("#rockPhi", "61");
  assert.ok(await p.isDisabled("#modalApply"));
  await p.fill("#rockPhi", "2");
  await p.click("#modalApply");
  await p.waitForSelector("#num-contrast", { state: "attached" });
  assert.equal(await p.inputValue("#num-contrast"), "-20");
  await p.click("#vUndo");
  assert.equal(await p.inputValue("#num-contrast"), "920");
  await p.click("#vRedo");
  const dl = p.waitForEvent("download");
  await p.click("#vSave");
  const obj = JSON.parse(readFileSync(await (await dl).path(), "utf8"));
  assert.equal(obj.recipe.k, 20);
  assert.equal(obj.recipe.mode.m, 20);
  const load = async (data) =>
    p.setInputFiles("#vFile", {
      name: "rock.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    });
  await load({ ...obj, recipe: { ...obj.recipe, k: 0 } });
  await p.waitForFunction(() =>
    document.querySelector("#vStatus").textContent.includes("Invalid JSON"),
  );
  await load(obj);
  await p.waitForFunction(() =>
    document.querySelector("#vStatus").textContent.includes("Model loaded"),
  );
  await p.click("#vRecipe");
  assert.equal(await p.inputValue("#rockK"), "20");
  assert.equal(await p.inputValue("#rock-u"), "20");
  assert.deepEqual(errors, []);
  console.log(
    "Modal density offline, 10 layouts, grain photo, undo/redo, roundtrip, invalid JSON passed",
  );
} finally {
  await browser.close();
}
