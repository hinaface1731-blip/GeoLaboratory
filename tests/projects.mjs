import { standalone } from "./standalone.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("pageerror", (error) => errors.push(error.message));
  await p.goto(standalone + "#volume");
  await p.waitForSelector("#block");
  await p.context().setOffline(true);
  await p.setInputFiles("#vFile", "examples/equal-mass.json");
  await p.waitForFunction(() =>
    document.querySelector("#vStatus").textContent.includes("открыта"),
  );
  const compare = await p.innerText("#comparison");
  console.log(compare);
  assert.match(await p.innerText("#vWell"), /150/);
  assert.ok(Number(compare.split("Δg RMS ")[1].split(" ")[0]) < 1e-12);
  assert.ok(Number(compare.split("ΔT RMS ")[1].split(" ")[0]) > 1);
  await p.locator(".vMaps").screenshot({ path: "/tmp/equal.png" });
  await p.click("#vUndo");
  assert.equal(await p.inputValue("#num-station"), "275");
  await p.click("#vRedo");
  assert.equal(await p.inputValue("#num-station"), "495");
  await p.click('[data-vtab="1"]');
  await p.fill("#num-offset", "41");
  await p.keyboard.press("Tab");
  await p.click('main a[href="#earth"]');
  await p.waitForSelector("#basinScene svg");
  await p.click('main a[href="#volume"]');
  assert.equal(await p.inputValue("#num-offset"), "41");
  await p.goto(standalone + "#ves");
  await p.setInputFiles("#openFile", "examples/ves-prior.json");
  await p.waitForSelector("#fixPrior[aria-pressed=true]");
  assert.match(await p.innerText("#results"), /66\.28/);
  assert.match(await p.innerText("#results"), /35\.26/);
  assert.deepEqual(errors, []);
  console.log("Offline example projects and shared geometry passed");
} finally {
  await browser.close();
}
