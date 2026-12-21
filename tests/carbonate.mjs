import assert from "node:assert/strict";
import { carbonate, solution } from "../carbonate.ts";
import { tally, distance } from "../pointCount.ts";
import { base, rock } from "../basin.ts";
import refs from "../benchmarks/carbonate.json" with { type: "json" };
const errors = { pH: 0, total: 0, free: 0, carbonate: 0, bicarbonate: 0 };
assert.equal(refs.length, 18);
for (const r of refs) {
  const s = carbonate(r.logp, r.salt);
  const delta = {
    pH: Math.abs(s.pH - r.pH),
    total: Math.abs(s.calcium / r.totalCa - 1),
    free: Math.abs(s.freeCa / r.freeCa - 1),
    carbonate: Math.abs(s.carbonate / r.carbonate - 1),
    bicarbonate: Math.abs(s.bicarbonate / r.bicarbonate - 1),
  };
  for (const k of Object.keys(errors))
    errors[k] = Math.max(errors[k], delta[k]);
}
assert.ok(
  errors.pH < 0.006 &&
    errors.total < 0.023 &&
    errors.free < 0.02 &&
    errors.carbonate < 0.055 &&
    errors.bicarbonate < 0.021,
);
console.log("PHREEQC 3.7.3 max pH and fractional differences", errors);
for (const salt of [5, 10, 15, 20, 25])
  for (const ideal of [false, true]) {
    let prev = 0;
    for (let step = -400; step <= -150; step += 5) {
      const logp = step / 100,
        q = carbonate(logp, salt, ideal);
      assert.ok(
        q.calcium > prev &&
          Math.abs(q.charge) < 1e-12 &&
          Math.abs(q.si) < 1e-10,
      );
      if (ideal)
        assert.ok(
          Math.abs((q.freeCa * q.carbonate * 1e-6) / 10 ** -8.48 - 1) < 1e-12,
        );
      assert.ok(Math.abs(carbonate(logp, salt, ideal, q.calcium).si) < 1e-8);
      assert.ok(carbonate(logp, salt, ideal, q.calcium / 2).si < 0);
      assert.ok(Math.abs(q.freeCa + q.CaHCO3 + q.CaCO3 - q.calcium) < 1e-10);
      assert.ok(Math.abs(q.freeNa + q.NaCO3 + q.NaHCO3 - salt) < 1e-10);
      prev = q.calcium;
      const sim = solution({ ...base, brine: (salt - 5) * 5 }, logp, ideal);
      if (sim.proposed) {
        assert.ok(Math.abs(sim.after.ions.calcium - q.calcium) < 0.050001);
        assert.equal(sim.after.rho, rock(sim.proposed).rho);
      } else assert.ok(sim.extent > 2);
    }
  }
assert.equal(carbonate(-4, 5, false, 0).si, null);
for (const params of [
  [-5, 10],
  [-2, Infinity],
  [-2, 0],
  [NaN, 10],
  [-2, 10, false, -1],
])
  assert.throws(() => carbonate(...params));
assert.deepEqual(tally(["uncertain", "target", "other"]), {
  target: 1,
  other: 1,
  uncertain: 1,
  unread: 17,
  min: 0.05,
  max: 0.95,
});
assert.throws(() => tally(["bad"]));
assert.throws(() => tally(Array(21).fill("target")));
assert.equal(
  distance({ x: 0, y: 0 }, { x: 1, y: 1 }, 300, 400, 250, 0.25),
  0.5,
);
assert.throws(() =>
  distance({ x: -1, y: 0 }, { x: 1, y: 1 }, 300, 400, 250, 0.25),
);
console.log(
  "510 equilibrium states, saturation, point counts and ruler passed",
);
