import assert from "node:assert/strict";
import {
  defaults,
  experiment,
  sample,
  target,
  predict,
  evaluate,
} from "../src/mt/model.ts";
import { parseMT, initial } from "../src/mt/state.ts";
const near = (x, y, tol = 1e-10) =>
  assert.ok(Math.abs(x - y) < tol, `${x} != ${y}`);
assert.deepEqual(parseMT(initial), initial);
for (const v of [
  null,
  {},
  { start: { r: 0, h: 1 } },
  { noise: 0 },
  { seed: 1 },
  { prior: { h: 100, r: NaN } },
  { guess: "<script>" },
]) {
  assert.throws(() =>
    parseMT(v === null || !Object.keys(v).length ? v : { ...initial, ...v }),
  );
}
const observations = sample(target, defaults);
assert.deepEqual(observations, sample(target, defaults));
assert.deepEqual(
  observations,
  sample(target, { ...defaults, band: "full" }).slice(0, 13),
);
const shifted = sample(target, { ...defaults, shift: 1.25 });
for (const [i, o] of observations.entries()) {
  near(shifted[i].rho / o.rho, 1.25);
  near(shifted[i].phase, o.phase);
}
const narrow = experiment(target, defaults);
const wide = experiment(target, { ...defaults, band: "full" });
assert.ok(narrow.count > wide.count && wide.count > 1);
assert.ok(
  narrow.fits[0].rms < 1 &&
    narrow.fits[1].rms < 1 &&
    Math.abs(narrow.fits[0].m.h - narrow.fits[1].m.h) > 100,
);
for (const data of ["rho", "phase", "joint"]) {
  const c = { ...defaults, data, lambda: 3 };
  const run = experiment(target, c);
  const fit = run.fits[0];
  assert.ok(run.path.slice(1).every((p, i) => p.score < run.path[i].score));
  near(fit.score, fit.chi + fit.penalty);
  const a = evaluate(fit.m, target.top, observations, { ...c, data: "rho" });
  const b = evaluate(fit.m, target.top, observations, { ...c, data: "phase" });
  near(
    fit.chi,
    data === "joint" ? a.chi + b.chi : data === "rho" ? a.chi : b.chi,
  );
  for (const i of [0, 55, 1200, 2500]) {
    const m = run.grid[i];
    near(m.rms, evaluate(m, target.top, observations, c).rms);
  }
}
for (const f of [0.01, 10, 1e4]) {
  const z = predict(target.top, target.truth, f);
  near((z.re ** 2 + z.im ** 2) / (8e-7 * Math.PI ** 2 * f), z.rho);
  near((Math.atan2(z.im, z.re) * 180) / Math.PI, z.phase);
}
console.log("MT · counts, narrow → wide", narrow.count, wide.count);
