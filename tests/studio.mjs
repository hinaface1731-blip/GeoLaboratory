import { standalone } from "./standalone.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage();
p.setDefaultTimeout(5000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await p.goto("http://127.0.0.1:5173/#lab");
await p.click(".studioLink");
const snap = async (name) => {
  for (const width of [1440, 390, 768, 1280, 1920]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 1080 });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({
      path: "/tmp/" + name + width + ".png",
      fullPage: true,
    });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + width,
    );
  }
};
await snap("forward");
for (const n of ["H", "A", "K", "Q"])
  await p.click('[data-preset="' + n + '"]');
await p.selectOption("#array", "S");
await p.reload();
await p.waitForSelector("#array");
assert.equal(await p.inputValue("#array"), "S");
await p.click("#blind");
await p.click("#clear");
await p.selectOption("#task", { label: "3" });
await p.click("#run");
await p.waitForSelector("#status:not(:empty)");
await p.waitForFunction(() =>
  document.querySelector("#status").textContent.includes("Готово"),
);
assert.match(await p.innerText("#results"), /0.7892/);
assert.doesNotMatch(await p.innerText("#results"), /Истина/);
await p.selectOption("#lambda", { label: "10" });
await p.fill('[data-field="1"]', "15");
await p.locator('[data-field="1"]').press("Tab");
await p.click("#run");
await p.waitForFunction(() =>
  document.querySelector("#status").textContent.includes("Готово"),
);
assert.match(await p.innerText("#results"), /Решение 2/);
assert.equal(
  await p
    .locator("#results table")
    .first()
    .locator("tbody tr:first-child td")
    .nth(2)
    .innerText(),
  "50",
);
await p.click("#reveal");
assert.match(await p.innerText("#results"), /Истина/);
assert.match(await p.innerText(".comparison"), /0\.7085%/);
await snap("blind");
const [dl] = await Promise.all([
  p.waitForEvent("download"),
  p.click("#export"),
]);
assert.equal(dl.suggestedFilename(), "GeoLab-VES-W.csv");
const [project] = await Promise.all([
  p.waitForEvent("download"),
  p.click("#saveProject"),
]);
const projectFile = {
  name: "ves.json",
  mimeType: "application/json",
  buffer: await (
    await import("node:fs/promises")
  ).readFile(await project.path()),
};
await p.setInputFiles("#openFile", {
  ...projectFile,
  buffer: Buffer.from('{"format":"invalid"}'),
});
await p.waitForFunction(() =>
  document.querySelector("#status").textContent.includes("Не удалось"),
);
assert.match(await p.innerText("#results"), /Решение 2/);
await p.click("#clear");
await p.setInputFiles("#openFile", projectFile);
await p.waitForFunction(() =>
  document.querySelector("#status").textContent.includes("восстановлен"),
);
assert.match(await p.innerText("#results"), /Решение 2/);
assert.doesNotMatch(await p.innerText("#results"), /Истина/);
await p.selectOption("#noise", { label: "5" });
assert.doesNotMatch(await p.innerText("#results"), /Истина|Решение/);
await p.evaluate(() => {
  document.querySelector("#run").click();
  document.querySelector("#run").click();
});
assert.equal(await p.isEnabled("#array"), true);
await p.click("#fixPrior");
await p.fill('[data-field="1"]', "30");
await p.locator('[data-field="1"]').press("Tab");
await p.click("#run");
await p.waitForFunction(() =>
  document.querySelector("#status").textContent.includes("Готово"),
);
assert.match(await p.innerText("#results"), /Априорная 1/);
const [pinned] = await Promise.all([
  p.waitForEvent("download"),
  p.click("#saveProject"),
]);
await p.click("#clear");
await p.setInputFiles("#openFile", {
  name: "fixed.json",
  mimeType: "application/json",
  buffer: await (
    await import("node:fs/promises")
  ).readFile(await pinned.path()),
});
await p.waitForSelector("#fixPrior[aria-pressed=true]");
assert.match(await p.innerText("#results"), /Априорная 1/);
await p.click("#lang");
assert.match(await p.innerText("#blind"), /Blind/);
await p.goto(standalone + "#ves");
await p.waitForSelector("#blind");
await p.context().setOffline(true);
await p.click("#blind");
await p.click("#run");
await p.waitForFunction(() =>
  document.querySelector("#status").textContent.includes("Готово"),
);
await p.setInputFiles("#openFile", "examples/ves-equivalence.json");
await p.waitForSelector(".comparison");
assert.match(await p.innerText(".comparison"), /29\.93%/);
assert.match(await p.innerText(".comparison"), /0\.7085%/);
assert.doesNotMatch(await p.innerText("#results"), /Истина/);
await browser.close();
assert.deepEqual(errors, []);
console.log("Studio passed");
