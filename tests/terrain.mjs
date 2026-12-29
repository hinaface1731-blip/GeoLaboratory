import assert from "node:assert/strict";
import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";

const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const results = [];
  for (const fallback of [false, true]) {
    const p = await b.newPage();
    if (fallback)
      await p.addInitScript(() => {
        Object.defineProperty(window, "OffscreenCanvas", { value: undefined });
      });
    const errors = [];
    let workers = 0;
    p.on("worker", () => workers++);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(standalone);
    await p.context().setOffline(true);
    await p.waitForSelector('#geoScene canvas[data-render="complete"]');
    const sample = async () =>
      p.locator("#geoScene canvas").evaluate((canvas) => {
        const ctx = canvas.getContext("2d");
        // Central profile at E=495 m. Sample inside the sphere and in basement.
        return [270, 370].map((z) =>
          Array.from(
            ctx.getImageData(
              824,
              Math.round((166 + 495 * 0.12 + z * 0.88) * 1.5),
              1,
              1,
            ).data,
          ),
        );
      });
    const pigments = await sample();
    assert.equal(pigments[0][3], 255);
    assert.ok(pigments[0][0] > pigments[0][1]);
    await p.evaluate(() => {
      const input = document.querySelector("#geoProperty");
      for (const s of ["rho", "rock", "density"]) {
        input.value = s;
        input.dispatchEvent(new Event("change"));
      }
    });
    await p.waitForSelector('#geoScene canvas[data-render="complete"]');
    const density = await sample();
    assert.notDeepEqual(pigments, density);
    results.push([pigments, density]);
    assert.equal(workers > 0, !fallback);
    await p.selectOption("#geoProperty", "rho");
    await p.goto(standalone + "#lab");
    await p.waitForSelector(".studioLink");
    assert.deepEqual(errors, []);
    await p.close();
  }
  for (const [i, colors] of results[0].entries())
    for (const [j, color] of colors.entries())
      for (const [c, v] of color.entries())
        assert.ok(Math.abs(v - results[1][i][j][c]) <= 2);
  console.log(
    "Terrain worker and synchronous fallback, rapid property changes and route cancellation passed",
  );
} finally {
  await b.close();
}
