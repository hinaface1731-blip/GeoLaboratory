import { modalDensity, defaultRho } from "../modalDensity.ts";
import { parseRecipe, recipeContrast, mix } from "../mineralPhysics.ts";
import assert from "node:assert/strict";
const mode = { q: 25, a: 18, p: 37, f: 0, m: 20, u: 20, an: null };
const d = {
  kind: "qapf",
  rho: defaultRho,
  mode,
  k: 0,
  fluid: 1000,
  porePercent: 2,
};
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-8);
const first = modalDensity(d);
assert.deepEqual(first.ids, ["3b"]);
near(first.grains, (25 * 2650 + 38 * 2560 + 37 * 2700 + 20 * 3000) / 120);
for (let k = 0; k <= 20; k++) {
  const r = { ...d, k };
  const a = modalDensity(r);
  near(a.bulk, first.low + ((140 * k) / 120) * 0.98);
  assert.deepEqual(a.ids, [k < 12 ? "3b" : "4"]);
  assert.deepEqual(parseRecipe(r, a.transfer), r);
  assert.ok(Math.abs(a.delta - a.transfer) <= 5);
}
const quartz = {
  ...d,
  mode: { ...mode, q: 100, a: 0, p: 0, m: 0, u: 0 },
  porePercent: 46,
  fluid: 0,
};
// Groundwater Project total porosity, Fig. 6 and Eq. 5. Rounding as printed.
assert.equal(Math.round(modalDensity(quartz).dry / 10) / 100, 1.43);
assert.equal(Math.round((1 - 1430 / 2650) * 100), 46);
for (let i = 0; i <= 100; i++)
  for (const porePercent of [0, 2, 10, 31.5, 60]) {
    const r = {
      ...quartz,
      mode: { ...quartz.mode, q: i, a: 100 - i },
      porePercent,
      fluid: 1000,
    };
    near(
      modalDensity(r).bulk,
      mix(2650, 2560, i / 100, porePercent / 100).bulk,
    );
  }
for (const patch of [
  { k: 21 },
  { k: -1 },
  { fluid: NaN },
  { fluid: -1 },
  { rho: [] },
  { rho: [2650, 2600, 0, 3200, 3100] },
  { porePercent: 61 },
  { mode: { ...mode, f: 1 } },
])
  assert.throws(() => modalDensity({ ...d, ...patch }));
assert.throws(() => parseRecipe(d, first.transfer + 10));
assert.throws(() => recipeContrast({ ...d, rho: Array(5).fill(6000) }));
console.log(
  "Modal density: GW Project sand, 505 binary mixtures, 21 allocations, JSON and bounds passed",
  first,
);
