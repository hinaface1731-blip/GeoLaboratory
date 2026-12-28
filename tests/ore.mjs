import assert from "node:assert/strict";
import {
  freshOre,
  validateOre,
  oreReport,
  acquire,
  evidence,
  funds,
  grid,
  hypotheses,
  maxima,
} from "../src/expeditions/state.ts";

// Independent axial quadrature. Integrate thin circular disks of density contrast,
// and the surface poles M cos(theta) of a uniformly magnetized sphere.
function axial(s, n) {
  let gravity = 0,
    magnetic = 0;
  for (let k = 0; k < n; k++) {
    const u = ((k + 0.5) * 2) / n - 1;
    const z = s.depth + s.radius * u,
      a = s.radius * Math.sqrt(1 - u * u),
      r = Math.hypot(z, a);
    gravity +=
      (2 * Math.PI * 6.6743e-11 * s.contrast * (1 - z / r) * s.radius * 2) / n;
    magnetic +=
      (((1e-7 * 2 * Math.PI * s.radius ** 2 * s.mag * u * -z) / r ** 3) * 2) /
      n;
  }
  return [gravity * 1e5, magnetic * 1e9];
}
for (const [i, s] of hypotheses.entries()) {
  const fine = axial(s, 10000),
    coarse = axial(s, 1000);
  for (let m = 0; m < 2; m++) {
    const y = grid[i][m][s.x / 100 - 1];
    assert.ok(Math.abs(fine[m] / y - 1) < 1e-7);
    assert.ok(Math.abs(fine[m] - y) < Math.abs(coarse[m] - y) / 90);
  }
}
const visit = (s, plan) => acquire({ ...s, stage: "plan", plan });
const g = [1, 3, 5].map((p) => ({ p, m: 0 }));
const data = visit(freshOre(), g);
assert.equal(evidence(data).uncertainty, "magnetization");
assert.equal(evidence(data).quality, "none");
assert.equal(evidence(data).hit[5], 1);
assert.deepEqual(evidence(data).plausible, [4, 5]);
assert.ok(!("truth" in evidence(data)));
assert.throws(() => oreReport(data));
assert.throws(() => visit(data, [g[0], g[0]]));
assert.throws(() => visit(data, [{ m: 1, p: -1 }]));
assert.throws(() =>
  visit(
    data,
    Array.from({ length: 7 }, (_, p) => ({ p, m: 0 })),
  ),
);
assert.throws(() => validateOre({ ...data, stage: "report" }));
assert.throws(() => validateOre({ ...data, quality: "skip" }));
const decision = {
  ...data,
  stage: "report",
  reason: "Need magnetics",
  uncertainty: "magnetization",
  quality: "none",
  run: { ...data.run, model: 4 },
};
assert.equal(oreReport(decision).score.well, 15);
assert.equal(oreReport(decision).well, null);
assert.equal(funds(decision), 18);
// A lucky intersection alone earns no credit for a poor interpretation.
const rich = visit(data, [g[0], { p: 5, m: 1 }]);
const good = {
  ...rich,
  stage: "report",
  quality: "consistent",
  uncertainty: "resolved",
  reason: "Peak at 600 m",
  run: { ...rich.run, model: 5, point: 5, finished: true },
};
assert.equal(oreReport(good).total, 100);
assert.deepEqual(oreReport(good).score, maxima);
assert.equal(oreReport(good).spent, 15);
const bad = {
  ...good,
  quality: "none",
  uncertainty: "location",
  run: { ...good.run, model: 1 },
};
assert.ok(oreReport(bad).well.intersection);
assert.equal(oreReport(bad).total, 45);
assert.equal(
  oreReport({ ...bad, run: { ...bad.run, point: 4 } }).score.well,
  0,
);
const statuses = new Set();
for (let seed = 0; seed < 200; seed++) {
  const one = visit(freshOre(seed), g);
  const two = visit(one, [g[0]]);
  const d = evidence(two);
  assert.deepEqual(evidence(validateOre(JSON.parse(JSON.stringify(two)))), d);
  assert.deepEqual(d.observations.slice(0, 3), evidence(one).observations);
  assert.ok(Math.abs(d.hit.reduce((a, b) => a + b) - 1) < 1e-12);
  const [a, , , b] = d.observations;
  assert.ok(
    Math.abs((a.y - b.y) ** 2 - 2 * a.sigma ** 2 * b.difference ** 2) < 1e-15,
  );
  statuses.add(d.quality);
}
assert.deepEqual(statuses, new Set(["review", "consistent"]));
console.log(
  "Ore axial quadrature, budget, reproducibility, repeats, ambiguity and scoring passed",
);
