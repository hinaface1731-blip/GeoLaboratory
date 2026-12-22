import assert from "node:assert/strict";
import { base, horizons, column } from "../basin.ts";
import { sectionAt, initialVolume } from "../spatial.ts";
import { budget, restore, timelineCSV } from "../history.ts";
const near = (x, y, tol = 1e-9) =>
  assert.ok(Math.abs(x - y) < tol, x + " vs " + y);
let n = 0;
for (const fold of [0, 11, 14])
  for (const offset of [0, 32, 45])
    for (const erosion of [0, 17, 24])
      for (const thickness of [50, 64, 85]) {
        const b = { ...base, fold, offset, erosion, thickness };
        for (const x of [
          ...Array.from({ length: 161 }, (_, i) => i * 5),
          399.9999,
          400.0001,
        ]) {
          let prev = 0;
          for (const time of [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.8, 4, 4.2, 5]) {
            const a = restore(b, x, time, "fold"),
              r = restore(b, x, time, "fault");
            for (const s of [a, r]) {
              near(s.deposited, s.retained + s.removed);
              assert.ok(
                s.retained >= 0 && s.surface >= 0 && s.surface <= s.top,
              );
              assert.ok(s.removed >= prev);
              if (s.state === "present")
                assert.ok(s.marker >= s.top - 1e-10 && s.marker <= s.bed);
              if (time < 3) near(s.removed, 0);
              if (time <= 4) near(s.top, s.surface);
              if (time === 5) {
                const f = horizons(b, x),
                  sec = sectionAt({ basin: b, volume: initialVolume }, x, 200);
                assert.equal(s.bed, sec.bed);
                assert.equal(s.top, sec.top);
                assert.equal(s.retained, f.h);
                assert.equal(s.surface, 0);
              }
              n++;
            }
            prev = a.removed;
            if (time <= 1 || time >= 3) assert.deepEqual(a, r);
          }
        }
        const area = budget(b, 5);
        near(area.retained + area.removed, 800 * thickness, 1e-7);
      }
const flat = { ...base, fold: 0, offset: 0 };
const blank = { ...flat, erosion: 0 };
near(budget(blank, 5).removed, 0);
// Analytic Gaussian integral from 0 to 800, evaluated with Python math.erf.
const check = 4064.9378827637283;
near(budget(flat, 5).removed, check, 0.001);
assert.ok(
  Math.abs(budget(flat, 5, 4).removed - check) >
    Math.abs(budget(flat, 5, 1).removed - check),
);
near(budget(flat, 3.5).removed, check / 2, 0.001);
near(restore(base, 400, 2, "fault").bed, 118);
near(restore(base, 240, 2, "fold").bed, 75);
near(restore(base, 240, 2, "fault").bed, 86);
assert.equal(restore(base, 275, 4, "fault").state, "lost");
assert.equal(restore(base, 275, 0.5, "fault").state, "pending");
assert.equal(
  restore({ ...flat, thickness: 70, erosion: 20 }, 305, 5, "fault").state,
  "present",
);
for (const v of [-1, 6, NaN, Infinity])
  assert.throws(() => restore(base, 0, v, "fold"));
for (const x of [-1, 801, NaN])
  assert.throws(() => restore(base, x, 0, "fold"));
for (const step of [0, 3, -1, Infinity])
  assert.throws(() => budget(base, 5, step));
assert.throws(() => restore(base, 2, 1, "other"));
const csv = timelineCSV(base, "fault").trim().split("\r\n");
assert.equal(csv.length, 967);
assert.equal(csv[1].split(",")[10], "");
assert.equal(csv[805].split(",")[12], "");
near(+csv.at(-1).split(",")[12], column(base, 800).water, 1e-8);
console.log(
  n,
  "history states, closure, central 3D contacts, analytic Gaussian, CSV passed",
  budget(base, 5),
);
