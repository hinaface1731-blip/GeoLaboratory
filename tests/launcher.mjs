import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage();
p.setDefaultTimeout(14000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const origin = process.env.GEOLAB_RELEASE_URL ?? "http://127.0.0.1:8765/";
p.on("request", (r) => {
  if (r.url().startsWith("http") && !r.url().startsWith(origin))
    errors.push(r.url());
});

await p.goto(origin + "#learn");
await p.context().setOffline(true);
await p.click(".chapterLink");
await p.waitForSelector("#notes");
await p.click(".fieldTask a");
await p.click("#atFault");
await p.waitForSelector("#profileDownload");
await p.click('nav a[href="#lab"]');
await p.click('a[href="#tem"]');
await p.click("#invert");
await p.waitForSelector("[data-fit]");
await b.close();
assert.deepEqual(errors, []);
console.log("Local Python launcher and offline navigation passed");
