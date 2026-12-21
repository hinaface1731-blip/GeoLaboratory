import assert from "node:assert/strict";
import {
  mix,
  scratch,
  parseRecipe,
  recipeContrast,
  applyDensity,
  takeDensity,
} from "../mineralPhysics.ts";
import { properties, additions } from "../mineralData.ts";
import { fieldSolver, initialVolume } from "../spatial.ts";
const t = (ru, en) => en;
const list = additions(t);
assert.equal(new Set(list.map((s) => s.key)).size, 12);
for (const s of list) {
  assert.equal(s.src, "/minerals/" + s.file);
  assert.ok(properties(s.key, t).density > 2000);
  assert.equal(scratch(s.hardness, s.hardness), 0);
}
assert.equal(scratch("3.5–4", "6–6.5"), -1);
assert.equal(scratch("4", "3.5–4"), 0);
assert.equal(scratch("7", "6–6.5"), 1);
for (const bad of ["0", "11", "4–3", "a", "", "2–3–4"])
  assert.throws(() => scratch(bad, "5"));
// 1 cubic metre: 0.225 m³ magnetite, 0.675 m³ quartz, 0.1 m³ water.
const r = mix(5175, 2650, 0.25, 0.1);
assert.equal(r.bulk, 3053.125);
assert.equal(r.transfer, 350);
assert.equal(r.mass, 1164.375 / 2953.125);
assert.equal(mix(2650, 5175, 0.75, 0.1).bulk, r.bulk);
assert.equal(mix(2170, 2700, 0, 0).transfer, 0);
assert.equal(mix(4501, 2700, 1, 0).transfer, null);
assert.equal(mix(4500, 2700, 1, 0).transfer, 1800);
for (const invalid of [-1, 1, NaN, Infinity])
  assert.throws(() => mix(1, 1, 1, invalid));
const recipe = {
  a: "magnetite",
  b: "quartz",
  solidPercent: 25,
  porePercent: 10,
};
assert.equal(recipeContrast(recipe), 350);
for (const invalid of [
  { a: "constructor" },
  { b: "zzz" },
  { solidPercent: 0.1 },
  { porePercent: 61 },
  { porePercent: -1 },
  { porePercent: "10" },
  { solidPercent: 100 },
  { solidPercent: NaN },
])
  assert.throws(() => parseRecipe({ ...recipe, ...invalid }, 350));
assert.throws(() => parseRecipe(recipe, 340));
assert.equal(parseRecipe(undefined, 920), null);
applyDensity(recipe);
assert.deepEqual(takeDensity(), recipe);
assert.equal(takeDensity(), undefined);
const v = { ...initialVolume, relief: 0, altitude: 0, contrast: r.transfer };
const g = fieldSolver(v).sample(v.east, v.north).g;
const expected =
  (1e5 * 6.6743e-11 * ((4 * Math.PI) / 3) * v.radius ** 3 * 350) / v.depth ** 2;
assert.ok(Math.abs(g - expected) < 1e-10);
console.log("Mineral density, Mohs and sphere benchmarks", r.bulk, g);
import { readFileSync } from "node:fs";
import { parseWorld } from "../spatial.ts";
for (const mineral of ["magnetite", "hematite"]) {
  const project = JSON.parse(
    readFileSync(
      new URL("../examples/" + mineral + "-mix.json", import.meta.url),
    ),
  );
  const { volume, basin } = parseWorld(project);
  assert.equal(parseRecipe(project.recipe, volume.contrast).a, mineral);
  assert.equal(fieldSolver(volume).sample(basin.station, volume.line).g, g);
}
