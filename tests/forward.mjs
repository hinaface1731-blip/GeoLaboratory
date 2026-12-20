import { ert, tem, wenner } from "../forward.ts";
import reference from "./forward_reference.json" with { type: "json" };
import assert from "node:assert/strict";
// 5% allows grid and quadrature error at a 2:1 contrast. 1e-5 TEM accounts
// for late-time cancellation in the independent closed form.
for (const { a, rho, values } of reference.tem) {
  const e = Math.max(
    ...values.map((v, i) => Math.abs(tem(10 ** (-5 + i / 4), rho, a) / v - 1)),
  );
  console.log("TEM", rho, e);
  assert.ok(e < 1e-5);
}
assert.throws(() => tem(0, 10, 1));
assert.throws(() => ert({ center: 1, top: 10, rho: 50 }));
assert.equal(wenner.length, 22);
for (const { rho, data } of reference.ert) {
  const curve = ert({ center: 60, top: 10, rho });
  const e = Math.max(
    ...data.map(([a, n, y]) =>
      Math.abs(curve[wenner.findIndex((w) => w.a === a && w.n === n)] / y - 1),
    ),
  );
  console.log("ERT", rho, e);
  assert.ok(e < 0.05);
}
assert.ok(
  ert({ center: 60, top: 10, rho: 100 }).every(
    (v) => Math.abs(v - 100) < 1e-10,
  ),
);
import { travel, experiment } from "../forward.ts";
assert.equal(travel(0, 30, 1500, 3000).reflection, 0.04);
assert.equal(travel(0, 30, 1500, 3000).head, null);
assert.equal(travel(200, 30, 3000, 1500).head, null);
assert.ok(
  Math.abs(travel(120, 30, 1500, 3000).head - (0.04 + 0.02 * Math.sqrt(3))) <
    1e-12,
);
assert.equal(travel(150, 30, 1500, 3000).direct, 0.1);
for (const [method, params] of [
  ["tem", [50, 50, 10]],
  ["seismic", [30, 1500, 3000]],
  ["ert", [60, 10, 50]],
]) {
  const spec = { method, params, noise: 1, seed: 17 };
  const r = experiment(spec, true);
  assert.deepEqual(experiment(spec, false).observed, r.observed);
  assert.ok(r.fits[0].chi <= r.fits[1].chi);
  assert.deepEqual(r.fits[0].params, params);
  console.log(method, r.fits[0].chi);
}
