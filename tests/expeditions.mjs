import assert from "node:assert/strict";
import {
  scenarios,
  methods,
  validate,
  interpret,
  predictions,
  fresh,
  core,
  spent,
  sphereField,
  bodies,
} from "../expeditions.ts";
const s = { x: 0, radius: 20, depth: 60, contrast: 500, mag: 3 };
assert.ok(Math.abs(sphereField(s, 0).g - 0.031063602737562) < 1e-12);
assert.ok(Math.abs(sphereField(s, 0).b - (800 * Math.PI) / 27) < 1e-10);
assert.ok(sphereField(s, 100).b < 0);
assert.deepEqual(sphereField(s, -100), sphereField(s, 100));
assert.throws(() => sphereField({ ...s, depth: 10 }, 10));
for (const id of scenarios) {
  const grid = predictions(id);
  for (let j = 0; j < grid.length; j++)
    for (const row of grid[j]) assert.ok(row.every(Number.isFinite));
  const run = fresh(33);
  const prior = interpret(id, run, grid);
  assert.ok(prior.probs.every((v) => v === 1 / grid.length));
  run.surveys = [
    { m: 0, p: 1 },
    { m: 1, p: 2 },
    { m: 0, p: 1 },
  ];
  const inv = interpret(id, run, grid);
  assert.deepEqual(inv, interpret(id, run, grid));
  assert.notEqual(inv.rows[0].y, inv.rows[2].y);
  assert.ok(Math.abs(inv.probs.reduce((a, b) => a + b) - 1) < 1e-12);
  assert.equal(spent(id, run), 4 + methods(id)[1].cost);
  assert.throws(() =>
    validate(id, { ...run, surveys: Array(12).fill({ m: 0, p: 3 }) }),
  );
  assert.throws(() => validate(id, { ...run, point: 7 }));
  assert.throws(() => validate(id, { ...run, method: -1 }));
}
const p = predictions("void");
for (let j = 0; j < 2; j++)
  for (let k = 0; k < 7; k++)
    assert.ok(Math.abs(p[0][j][k] - p[1][j][k]) < 1e-12);
assert.equal(core("void", 0, 100), null);
assert.equal(core("void", 0, 200).top, 27);
assert.equal(core("void", 1, 200).top, 18);
assert.ok(core("water", 0, 275).porosity > 0.27);
assert.equal(bodies("ore").length, 6);
console.log("Survey physics, ambiguity, budget, seed and drilling passed");
