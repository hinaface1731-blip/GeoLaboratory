import { standalone } from "./standalone.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  p.setDefaultTimeout(7500);
  const snap = async (name, widths = [320, 390, 768, 1440, 1920]) => {
    for (const width of widths) {
      await p.setViewportSize({ width, height: 940 });
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((a) => a.decode()));
      });
      await p.screenshot({
        path: "/tmp/" + name + width + ".png",
        fullPage: true,
      });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " " + width,
      );
    }
  };
  await p.goto(standalone + "#lab0");
  await p.waitForSelector("#wiring svg");
  await p.context().setOffline(true);
  assert.match(await p.innerText("#output"), /96/);
  await snap("wiring");
  await p.click('a[href="#specimen"]');
  await p.click("#mark");
  await snap("stone");
  for (const k of [1, 2]) {
    await p.click('[data-scale="' + k + '"]');
    assert.ok(await p.isHidden("#why"));
    await p.click("#mark");
    await snap("stone" + k + "-", [390, 1440]);
  }
  const adjust = async (id, value) => p.locator("#" + id).fill(String(value));
  await p.click("#fixPlug");
  await adjust("len", 20);
  await p.click("#fixPlug");
  await adjust("area", 40);
  await p.click("#fixPlug");
  assert.deepEqual(
    await p.locator("#readings tbody tr td:nth-child(5)").allTextContents(),
    ["5000", "10000", "5000"],
  );
  const [dl] = await Promise.all([
    p.waitForEvent("download"),
    p.click("#plugCSV"),
  ]);
  assert.equal(
    readFileSync(await dl.path(), "utf8")
      .trim()
      .split("\n").length,
    4,
  );
  await p.click('[data-plug="ρ"]');
  assert.match(await p.innerText("#plugAnswer"), /Верно/);
  await p.selectOption("#material", { index: 1 });
  await adjust("sat", 50);
  assert.match(await p.innerText("#calculation"), /373.3/);
  await p.click("#clearPlug");
  assert.ok(await p.isDisabled("#plugCSV"));
  await p.click("#plugReset");
  assert.match(await p.innerText(".plugValues"), /4.8/);
  assert.match(await p.innerText("#layerRead"), /160 Ω·m.*250 Ω·m.*1.25/);
  await adjust("layerFraction", 0);
  assert.match(await p.innerText("#layerRead"), /400 Ω·m.*400 Ω·m.*λ = 1$/);
  await p.click("#lang");
  assert.match(await p.innerText("h1"), /From outcrop/);
  await p.click('a[href="#array"]');
  await p.waitForSelector("#quadResult b");
  const readings = () => p.locator("#quadResult b").allTextContents();
  assert.equal((await readings())[2], "1.5915 V");
  await p.click("#swapMN");
  assert.equal((await readings())[2], "-1.5915 V");
  await p.click("#reciprocal");
  assert.equal((await readings())[2], "-1.5915 V");
  await adjust("qM", 5);
  assert.match(await p.innerText("#quadResult"), /Degenerate/);
  await p.click("#arrayReset");
  await p.click("#lang");
  await snap("quad");
  for (const k of [1, 2]) {
    await p.click('[data-array="' + k + '"]');
    assert.equal((await readings())[4], "100 Ω·m");
  }
  await snap("dipole", [390, 1440]);
  assert.deepEqual(errors, []);
  console.log(
    "Photo overlays, offline assets, circuit, core, Archie, journal and CSV passed",
  );
} finally {
  await browser.close();
}
