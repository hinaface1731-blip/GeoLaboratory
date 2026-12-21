import assert from "node:assert/strict";
import cases from "./ves_reference.json" with { type: "json" };
import { curve, spacings } from "../sounding.ts";
import { ves } from "../core.ts";
const near = (x, y, tol = 1e-4) =>
  assert.ok(Math.abs(x / y - 1) < tol, x + " vs " + y);
let worst = 0;
for (const c of cases)
  curve([...c.rho, ...c.h], c.array, c.a).forEach((x, i) => {
    worst = Math.max(worst, Math.abs(x / c.expected[i] - 1));
    near(x, c.expected[i]);
  });
console.log("SciPy max relative error", worst);
for (const a of ["W", "S"])
  curve([100, 100, 100, 25, 25], a).forEach((x) => near(x, 100, 1e-12));
curve([20, 300, 300, 100, 10], "W").forEach((x, i) =>
  near(x, ves(spacings[i], 20, 100, 300)),
);
for (const x of [0, -1, NaN, Infinity, 1001])
  assert.throws(() => curve([x, 20, 30, 40, 50], "S"));
import { invert, noisy } from "../sounding.ts";
import { surveys } from "../surveys.ts";
for (const [i, survey] of surveys.entries())
  for (const array of ["W", "S"]) {
    const data = noisy(survey[array], 0.03, 42);
    const run = [...invert([80, 50, 200, 25, 50], array, data, 0.03, 1)];
    console.log(
      i,
      array,
      run.length,
      run.at(-1).rms,
      run.at(-1).model.map(Math.round),
    );
  }
for (const survey of surveys)
  for (const a of ["W", "S"]) {
    for (const seed of [7, 42, 55]) {
      const data = noisy(survey[a], 0.03, seed);
      assert.deepEqual(data, noisy(survey[a], 0.03, seed));
      for (const start of [
        [80, 50, 200, 25, 50],
        [150, 100, 100, 15, 20],
      ]) {
        const run = [...invert(start, a, data, 0.03, 1)];
        assert.ok(run.length <= 36);
        for (let i = 1; i < run.length; i++)
          assert.ok(run[i].objective < run[i - 1].objective);
        assert.ok(run.at(-1).rms < run[0].rms);
      }
    }
    const clean = [...invert([80, 50, 200, 25, 50], a, survey[a], 0.03, 0)].at(
      -1,
    );
    assert.ok(clean.rms < 0.001, clean.rms);
  }
const original = [80, 50, 200, 25, 50];
const history = [...invert(original, "W", surveys[0].W, 0.03, 1)];
original[1] = 15;
assert.equal(history[0].model[1], 50);
for (let n = 0; n < 32; n++)
  for (const array of ["W", "S"]) {
    const corner = [1000, 1000, 1000, 150, 150].map((limit, i) =>
      n & (1 << i) ? limit : 5,
    );
    assert.ok(curve(corner, array).every((v) => v > 0 && Number.isFinite(v)));
  }
import { sensitivities, presets } from "../sounding.ts";
for (const array of ["W", "S"]) {
  for (const p of [1, 10, 100, 1000]) {
    const uniform = sensitivities([100, 100, 100, 20, 30], array, p);
    assert.ok(Math.abs(uniform[3]) + Math.abs(uniform[4]) < 1e-7);
    for (const model of Object.values(presets)) {
      const old = model.slice();
      const s = sensitivities(model, array, p);
      // Homogeneity in rho gives an exact sum rule.
      assert.ok(Math.abs(s[0] + s[1] + s[2] - 1) < 1e-6);
      assert.deepEqual(old, model);
    }
  }
  for (const m of [
    [5, 1000, 5, 5, 150],
    [1000, 5, 1000, 150, 5],
  ])
    assert.ok(sensitivities(m, array, 100).every(Number.isFinite));
}
assert.throws(() => sensitivities(presets.H, "W", 0));
import references from "./sensitivity.json" with { type: "json" };
let sensitivityError = 0;
for (const sample of references) {
  const computed = sensitivities(sample.model, sample.array, sample.spacing);
  computed.forEach((v, i) => {
    const diff = Math.abs(v - sample.expected[i]);
    assert.ok(diff < 1e-5);
    sensitivityError = Math.max(sensitivityError, diff);
  });
}
console.log("Max absolute sensitivity difference", sensitivityError);
const start = [80, 50, 200, 25, 50],
  fixed = [80, 15, 200, 25, 50];
const survey3 = noisy(surveys[2].W, 0.03, 42);
const inversion = (lambda, prior) =>
  Array.from(invert(start, "W", survey3, 0.03, lambda, prior));
assert.deepEqual(inversion(0, start), inversion(0, fixed));
const withPrior = inversion(100, fixed),
  linked = inversion(100, start);
near(withPrior[0].penalty, 100 * Math.log(50 / 15) ** 2, 1e-10);
assert.equal(linked[0].penalty, 0);
assert.equal(withPrior[0].misfit, linked[0].misfit);
assert.ok(withPrior.at(-1).model[1] < linked.at(-1).model[1]);
for (const [i, s] of withPrior.entries()) {
  if (i) assert.ok(s.objective < withPrior[i - 1].objective);
  near(
    s.penalty,
    100 * s.model.reduce((sum, x, j) => sum + Math.log(x / fixed[j]) ** 2, 0),
    1e-10,
  );
}
console.log(
  "Prior effect on rho2",
  linked.at(-1).model[1],
  withPrior.at(-1).model[1],
);
