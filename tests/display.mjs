import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 940 } });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto(standalone + "#atlas-lab");
  await p.context().setOffline(true);
  const photos = p.locator(".minGrid img.minCut");
  assert.equal(await photos.count(), 18);
  await photos.evaluateAll(async (imgs) => {
    for (const img of imgs) {
      await img.decode();
      const mask = new Image();
      mask.src = getComputedStyle(img).maskImage.slice(5, -2);
      await mask.decode();
      if (
        mask.naturalWidth !== img.naturalWidth ||
        mask.naturalHeight !== img.naturalHeight
      )
        throw Error(img.parentElement.href);
    }
  });
  await p.screenshot({ path: "/tmp/catalog15.png", fullPage: true });
  await p.addStyleTag({
    content:
      ".minGrid{grid-template-columns:repeat(6,1fr)!important;gap:6px}.minGrid a:has(img.minCut){background:#173236}.minGrid a div{display:none}.minGrid img.minCut{height:160px;padding:0}",
  });
  await p.locator(".minGrid").screenshot({ path: "/tmp/masks15.png" });
  await p.locator('.minGrid a[href="#atlas-quartz"]').click();
  for (const width of [1440, 390, 768, 1920]) {
    await p.setViewportSize({ width, height: 900 });
    await p.click(".photo");
    const modes = p.locator(".minBack button");
    for (const i of [1, 2, 0]) {
      await modes.nth(i).click();
      const mask = await p
        .locator(".minScene img")
        .evaluate((e) => getComputedStyle(e).maskImage);
      assert.equal(mask === "none", i === 2);
      assert.ok(
        await p
          .locator("dialog")
          .evaluate((e) => e.scrollWidth <= e.clientWidth),
      );
      if (i === 1) await p.screenshot({ path: "/tmp/zoom" + width + ".png" });
    }
    await p.keyboard.press("Escape");
  }
  await p.click('.mineralTabs a[href="#atlas-sphalerite"]');
  await p.click(".openCrystal");
  await p.waitForSelector("#crForm");
  assert.match(await p.innerText("#crForm"), /110/);
  await p.click("#lang");
  assert.match(await p.innerText("#crForm"), /Rhombic/);
  assert.deepEqual(errors, []);
  console.log(
    "18 original sizes and SVG masks, 3 backdrops and 4 viewports passed",
  );
} finally {
  await browser.close();
}
