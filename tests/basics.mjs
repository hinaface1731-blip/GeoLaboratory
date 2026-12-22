import { basics } from "../foundations.ts";
import { scene } from "../earthMotion.ts";
import assert from "node:assert/strict";
// Independent worked examples, in the displayed units.
const expected = {
  scale: [4, 1000],
  logs: [100, 2],
  plates: [10, 200],
  age: [300, 12.5],
  beds: [120, 60],
  erosion: [20, 75],
  dip: [60, 30],
  fault: [30, 50],
  stress: [1000, 24.525],
  heat: [30, 75],
  grains: [25, 3287.5],
  pores: [80, 20],
  calcite: [5, 10],
  salt: [10, 0.1262],
  darcy: [10, 4.32],
  archie: [20, 250],
  waves: [40, 60],
  echo: [200, 200],
  snell: [3000, 30],
  sphere: [
    0,
    ((6.6743e-11 * ((4 * Math.PI * 20 ** 3 * 500) / 3)) / 60 ** 2) * 1e5,
  ],
  sampling: [16, 3],
  misfit: [5, 4],
  fourier: [10, 50],
  joint: [10, 46],
};
assert.deepEqual(
  basics.map((b) => b.id),
  Object.keys(expected),
);
let count = 0;
for (const u of basics) {
  const { id, d, start } = u;
  assert.equal(id, d.id);
  assert.match(u.url, /^https:\/\//);
  for (const k of ["title", "text", "task", "question", "yes", "no", "why"]) {
    const a = u[k].split("|");
    assert.ok(a.every((s) => s.trim().length > 0));
    if (a.length === 1) assert.match(a[0], /^[0-9 °%]+$/);
  }
  assert.ok(start >= d.lo && start <= d.hi);
  const [x, y] = expected[id];
  assert.ok(Math.abs(d.calc(x) - y) < 1e-8, id + " " + d.calc(x));
  for (const t of [(a) => a, (_, b) => b]) {
    for (const xi of new Set([d.lo, d.hi, start, x])) {
      const svg = scene(u, xi, t);
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|(?:width|height)="-/);
      assert.match(svg, /^<svg/);
      count++;
    }
    assert.notEqual(scene(u, d.lo, t), scene(u, d.hi, t));
  }
}
for (let n = 0; n < 6; n++) {
  const a = n * 0.02 * 2 * Math.PI;
  assert.ok(Math.abs(Math.sin(40 * a) + Math.sin(10 * a)) < 1e-12);
}
console.log(
  "24 foundation benchmarks, 40 Hz alias and",
  count,
  "bilingual SVG states passed",
);
