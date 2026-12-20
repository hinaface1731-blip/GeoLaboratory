import assert from "node:assert/strict";
import {
  base,
  matchWater,
  parseBasin,
  rock,
  horizons,
  column,
  response,
  gravity,
  prism,
  G,
  stations,
} from "../basin.ts";
import fixtures from "./prisms.json" with { type: "json" };
const near = (a, b, tol = 1e-9) =>
  assert.ok(Math.abs(a - b) < tol, a + " vs " + b);
let worst = 0;
for (const [p, val] of fixtures) {
  const g = prism(...p);
  worst = Math.max(worst, Math.abs(g - val));
  near(g, val);
}
console.log("Independent gravity error, mGal", worst);
near(prism(0, -1e6, 1e6, 0, 20, 500), 2 * Math.PI * G * 500 * 20 * 1e5, 3e-5);
assert.throws(() => prism(0, 1, 0, 1, 2, 3));
assert.throws(() => gravity(base, [0], 3));
for (const bad of [
  {},
  null,
  { ...base, station: 1 },
  { ...base, offset: 46 },
  { ...base, cement: 0 },
  { ...base, fold: NaN },
])
  assert.throws(() => parseBasin(bad));
for (const fold of [0, 14])
  for (const offset of [0, 45])
    for (const thickness of [50, 85])
      for (const erosion of [0, 24]) {
        const b = { ...base, fold, offset, thickness, erosion };
        for (const x of stations) {
          const s = horizons(b, x);
          assert.ok(
            s.top >= 22 && s.bed <= 166 && s.h >= 12 - 1e-10 && s.removed >= 0,
          );
          near(s.h + s.removed, thickness);
        }
      }
for (const cement of [1, 16])
  for (const brine of [0, 100])
    for (const reaction of [0, 20]) {
      const b = { ...base, cement, brine, reaction };
      const { phi, ions, dissolved, rho, cement: c } = rock(b);
      near(phi + c + 0.66, 1);
      near(ions.calcium * 2 + ions.sodium, ions.chloride + ions.bicarbonate);
      near(ions.calcium * phi, dissolved);
      near(c * 2710 + 0.1000869 * dissolved, (cement / 100) * 2710);
      assert.ok(rho > 5 && rho < 1000);
      assert.ok(response(b).ves.every((x) => x > 0));
    }
const fresh = { ...base, brine: 0, reaction: 0 };
near(rock(fresh).conductivity, 0.0631);
near(rock(fresh).rho / rock({ ...fresh, brine: 100 }).rho, 5);
assert.deepEqual(gravity(fresh), gravity({ ...fresh, brine: 100 }));
assert.ok(rock({ ...fresh, cement: 12 }).density > rock(fresh).density);
assert.equal(column({ ...base, gradient: 0 }).discharge, 0);
assert.deepEqual(
  column(base).electric,
  column({ ...base, offset: 0 }).electric,
);
assert.notDeepEqual(
  column(base, 600).electric,
  column({ ...base, offset: 0 }, 600).electric,
);
assert.notDeepEqual(gravity(base), gravity({ ...base, offset: 0 }));
const ref = gravity(base, stations, 1600),
  g = gravity(base);
const diff = Math.max(...g.map((v, i) => Math.abs(v - ref[i])));
console.log("Gravity grid difference / mGal", diff);
assert.ok(diff < 0.001);
const r = response(base);
console.log(
  "Basin station",
  base.station,
  r.electric,
  "Wenner 100m",
  r.ves[16],
  "MT 100Hz",
  r.mt[16],
  "gravity",
  g[base.station / 5],
);
const dense = { ...base, cement: 13 };
const mix = matchWater(dense, base);
assert.equal(mix.brine, 63);
assert.ok(mix.reachable && mix.error < 0.0003);
assert.equal(
  matchWater({ ...base, cement: 16 }, { ...base, cement: 1, brine: 100 })
    .reachable,
  false,
);
const other = { ...dense, brine: mix.brine };
const second = response(other);
for (let i = 0; i < r.ves.length; i++) {
  assert.ok(Math.abs(second.ves[i] / r.ves[i] - 1) < 0.0003);
  assert.ok(Math.abs(second.mt[i].rho / r.mt[i].rho - 1) < 0.0003);
}
assert.ok(gravity(other)[55] - g[55] > 0.18);
