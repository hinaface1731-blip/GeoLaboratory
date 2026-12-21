import { standalone } from "./standalone.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage({ hasTouch: true });
p.setDefaultTimeout(4500);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const url = "http://127.0.0.1:5173/";
const snap = async (name, widths = [1440, 390, 768, 320]) => {
  for (const width of widths) {
    await p.setViewportSize({ width, height: 850 });
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.decode()));
    });
    await p.waitForTimeout(100);
    await p.screenshot({
      path: "/tmp/" + name + width + ".png",
      fullPage: true,
    });
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      errors.push([name, width]);
  }
};
await p.goto(url);
await p.waitForSelector("#probex");
await snap("entry");
await p.tap("#centreProbe");
assert.equal(await p.innerText("#phi"), "0.000 В");
assert.match(await p.innerText("#fieldMagnitude"), /0\.05694/);
await p.locator("#probex").press("End");
assert.match(await p.innerText("#phi"), /^-/);
await p.locator("#probex").press("Home");
assert.doesNotMatch(await p.innerText("#phi"), /^-/);
await p.goto(url + "#field");
await p.setViewportSize({ width: 390, height: 850 });
await p.tap("canvas", { position: { x: 256, y: 56 } });
assert.match(await p.innerText("#phi"), /^-/);
await p.click("#lang");
await p.click("#centreProbe");
assert.equal(await p.innerText("#phi"), "0.000 V");
await p.click("#lang");
await p.goto(url + "#ves");
await p.waitForSelector("#spacingProbe");
await p.locator("#spacingProbe").press("End");
assert.equal(await p.innerText("#probeCount"), "25 / 25");
await p.click("#previous");
assert.equal(await p.innerText("#probeCount"), "24 / 25");
await p.locator("#spacingProbe").press("Home");
assert.equal(await p.isDisabled("#previous"), true);
await p.tap(".vesGraph", { position: { x: 160, y: 100 } });
assert.notEqual(await p.innerText("#probeCount"), "1 / 25");
await p.click("#influence summary");
await p.waitForSelector(".influenceRow");
assert.equal(await p.locator(".influenceRow").count(), 5);
await p.click('[data-preset="K"]');
assert.equal(
  await p.evaluate(() => document.activeElement.dataset.preset),
  "K",
);
await snap("probe");
await p.click('[data-jump="responsePane"]');
assert.equal(await p.evaluate(() => document.activeElement.id), "responsePane");
await p.click("#lang");
await snap("english", [320, 390, 720, 1024]);
await p.goto(url + "#learn1");
await p.click('a[href="#field"]');
await p.waitForSelector("#centreProbe");
await p.click('nav a[href="#atlas"]');
await p.waitForSelector(".photo img");
await p.click("#lang");
await snap("atlas");
await p.click("#contrast");
await p.selectOption("#viewer select", "pyrite");
assert.match(await p.innerText("#viewer"), /FeS₂/);
await p.screenshot({ path: "/tmp/compare320.png" });
await p.keyboard.press("Escape");
assert.ok(await p.evaluate(() => document.activeElement.id === "contrast"));
await p.click(".photo");
await p.waitForSelector("#viewer[open] .enlarged img");
await p.click("#viewer button");
for (const k of [
  "graphite",
  "hematite",
  "calcite",
  "pyrite",
  "quartz",
  "magnetite",
]) {
  await p.click('.mineralTabs [href="#atlas-' + k + '"]');
  await p.waitForSelector(
    '.mineralTabs [href="#atlas-' + k + '"][aria-current]',
  );
  await p.locator(".photo img").evaluate((e) => e.decode());
}
await p.click("#lang");
await snap("atlasEN", [320, 390, 900, 1065]);
await p.click("#identify");
for (let i = 0; i < 6; i++) {
  await p.click(".identify summary");
  const formula = (await p.innerText(".identify details")).split(" · ").at(-1);
  const correct = {
    "Fe₃O₄": "magnetite",
    "Fe₂O₃": "hematite",
    "FeS₂": "pyrite",
    C: "graphite",
    "SiO₂": "quartz",
    "CaCO₃": "calcite",
    "Mg₃Si₄O₁₀(OH)₂": "talc",
    "CaSO₄·2H₂O": "gypsum",
    NaCl: "halite",
    "CaF₂": "fluorite",
    "KAlSi₃O₈": "orthoclase",
    "NaAlSi₃O₈": "albite",
    "Al₂SiO₄(F,OH)₂": "topaz",
    "Be₃Al₂Si₆O₁₈": "beryl",
    ZnS: "sphalerite",
    "CuFeS₂": "chalcopyrite",
    "Cu₂CO₃(OH)₂": "malachite",
    "Cu₃(CO₃)₂(OH)₂": "azurite",
  }[formula];
  await p.click('[data-answer-key]:not([data-answer-key="' + correct + '"])');
  assert.match(await p.innerText(".identify [role=status]"), /Try again/);
  await p.click('[data-answer-key="' + correct + '"]');
  await p.click("#nextRock");
}
assert.match(await p.innerText(".identify h2"), /0 \/ 6/);
await p.keyboard.press("Escape");
await p.click("#contrast");
await p.waitForSelector("#viewer .paired img");
await p.screenshot({ path: "/tmp/compare1065.png" });
await p.keyboard.press("Escape");
await p.goto(standalone + "#atlas");
await p.waitForSelector(".photo");
await p.context().setOffline(true);
for (const item of await p.locator(".mineralTabs a").all()) {
  await item.click();
  await p.waitForTimeout(50);
  const src = await p.locator(".photo img").evaluate(async (e) => {
    await e.decode();
    return e.src.slice(0, 15);
  });
  assert.equal(src, "data:image/jpeg");
  assert.match(
    await p.locator(".specimen figure a").first().getAttribute("href"),
    /^https:\/\/commons.wikimedia.org\/wiki\/File:[A-Za-z]+-\d+\.jpg$/,
  );
}
await browser.close();
assert.deepEqual(errors, []);
console.log("Explore passed");
