import assert from "node:assert/strict";
import ref from "./spatial.json" with { type: "json" };
import { base, horizons, G } from "../basin.ts";
import {
  fieldSolver,
  initialVolume as v,
  sectionAt,
  borehole,
  intersection,
  parseWorld,
  parseVolume,
  survey,
  Revisions,
} from "../spatial.ts";
let maxB = 0,
  maxG = 0;
for (const test of ref) {
  const f = fieldSolver({
    ...v,
    remanence: 0,
    inclination: test.inc,
    declination: test.dec,
  });
  test.xyz.forEach((xyz, i) => {
    const r = f.at(...xyz);
    maxG = Math.max(maxG, Math.abs(r.g - test.g[i]));
    maxB = Math.max(maxB, ...r.B.map((b, j) => Math.abs(b - test.B[i][j])));
  });
}
console.log("Geoana sphere |Δg| (mGal), |ΔB| (nT)", maxG, maxB);
assert.ok(maxG < 1e-10 && maxB < 1e-7);
const w = { basin: base, volume: v };
for (let x = 0; x <= 800; x += 5) {
  const a = sectionAt(w, x, 200),
    b = horizons(base, x);
  assert.ok(a.surface === 0 && a.top === b.top && a.bed === b.bed);
}
for (const plunge of [-20, 20])
  for (const offset of [0, 45])
    for (const fold of [0, 14])
      for (let x = 0; x <= 800; x += 5)
        for (const y of [0, 200, 400]) {
          const a = sectionAt(
            {
              basin: { ...base, fold, offset, thickness: 85 },
              volume: { ...v, plunge },
            },
            x,
            y,
          );
          assert.ok(a.surface < a.top && a.top < a.bed && a.bed < 270 - 75);
        }
const core = borehole({ basin: { ...base, station: 495 }, volume: v });
assert.equal(core.intervals[3].from, 200);
assert.equal(core.intervals[3].to, 340);
assert.equal(intersection(v, 565, 200), null);
assert.equal(borehole(w).hit, null);
const c = { ...v, shape: "cylinder", remanence: 0, inclination: 90 };
const f = fieldSolver(c);
const center = f.at(495, 0, 0);
assert.ok(
  Math.abs(
    center.g - (2e5 * G * Math.PI * c.radius ** 2 * c.contrast) / c.depth,
  ) < 1e-11,
);
assert.ok(
  Math.abs(
    center.delta -
      ((c.field * 0.052) / (2 + 0.052)) * (c.radius / c.depth) ** 2,
  ) < 1e-9,
);
assert.deepEqual(center, f.at(495, 385, 0));
assert.throws(() => f.at(495, 100, c.depth));
const zero = fieldSolver({
  ...v,
  remanence: 0,
  susceptibility: 0,
  contrast: 0,
}).sample(0, 0);
assert.ok([zero.g, zero.delta, zero.gradT, zero.gradG].every((x) => x === 0));
const map = survey(v);
assert.deepEqual(map.map[20], map.line);
assert.equal(map.map.flat().length, 3321);
for (const obj of [
  { ...v, depth: 260 },
  { ...v, north: 99 },
  { ...v, shape: "unknown" },
  { ...v, radius: Infinity },
])
  assert.throws(() => parseVolume(obj));
assert.throws(() => parseWorld({ basin: { ...base, fold: 20 }, volume: v }));
const stack = new Revisions(w);
stack.save({ ...w, volume: c });
assert.deepEqual(stack.undo(), w);
assert.deepEqual(stack.redo().volume, c);
stack.undo();
stack.save({ ...w, volume: { ...v, radius: 40 } });
assert.equal(stack.canRedo, false);
console.log("Spatial geometry, maps and undo passed");
import cylinder from "./cylinder.json" with { type: "json" };
const solver = fieldSolver({ ...v, shape: "cylinder" });
let errG = 0,
  errB = 0;
for (const { xyz, B, g } of cylinder) {
  const predicted = solver.at(...xyz);
  errB = Math.max(errB, ...B.map((x, i) => Math.abs(x - predicted.B[i])));
  errG = Math.max(errG, Math.abs(g - predicted.g));
}
console.log("Cylinder quadrature errors mGal, nT", errG, errB);
assert.ok(errG < 1e-10 && errB < 1e-7);
for (const xyz of ref[0].xyz) {
  const at = (radius, contrast) =>
    fieldSolver({ ...v, radius, contrast }).at(...xyz);
  const a = at(50, 1350),
    b = at(75, 400);
  assert.ok(Math.abs(a.g - b.g) < 1e-12);
  assert.ok(Math.abs(a.delta - b.delta) > 1e-5);
}
import { aquifer } from "../aquifer.ts";
import { rock } from "../basin.ts";
const flat = {
  basin: { ...base, fold: 0, offset: 0, erosion: 0 },
  volume: { ...v, seal: 0 },
};
const flow = aquifer(flat);
const pet = rock(flat.basin);
assert.ok(Math.abs(flow.discharge / (pet.q * 64) - 1) < 1e-12);
assert.ok(Math.abs(flow.travel / ((800 * pet.phi) / pet.q) - 1) < 1e-12);
assert.ok(Math.abs(flow.profile[80].head - 1.6) < 1e-12);
const seal = aquifer({ ...flat, volume: v });
assert.ok(Math.abs(seal.discharge / flow.discharge - 8 / 9) < 1e-12);
assert.ok(Math.abs(seal.jump - flow.drop / 9) < 1e-12);
assert.ok(
  Math.abs(flow.chloride - flow.discharge * pet.ions.chloride * 0.03545) <
    1e-14,
);
const noFlow = aquifer({ ...flat, basin: { ...flat.basin, gradient: 0 } });
assert.equal(noFlow.travel, Infinity);
assert.equal(noFlow.chloride, 0);
const actual = aquifer(w),
  fine = aquifer(w, 20);
console.log(
  "Aquifer discharge, jump, chloride kg/day, mesh relative error",
  actual.discharge,
  actual.jump,
  actual.chloride * 86400,
  Math.abs(actual.discharge / fine.discharge - 1),
);
assert.ok(actual.profile.every((e, i, p) => !i || e.head <= p[i - 1].head));
assert.ok(Math.abs(actual.discharge / fine.discharge - 1) < 1e-5);
