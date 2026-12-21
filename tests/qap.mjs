import { classify, example, formula, fields, names } from "../qap.ts";
import assert from "node:assert/strict";
const mode = (q, a, p, f = 0, m = 0, u = 0, an = null) => ({
  q,
  a,
  p,
  f,
  m,
  u,
  an,
});
const ids = (...args) => classify(mode(...args)).ids;
assert.deepEqual(ids(20, 28, 52), ["3b", "4", "8*", "9*"]);
assert.deepEqual(ids(0, 45, 45, 10), ["8′", "12", "13"]);
assert.deepEqual(ids(0, 50, 20, 20, 10), ["12"]);
assert.deepEqual(ids(25, 18, 37, 0, 20, 20), ["3b", "4"]);
assert.deepEqual(ids(0, 0, 0, 0, 0, 1), ["6", "10"]);
assert.deepEqual(ids(100, 0, 0), ["1a"]);
assert.deepEqual(ids(0, 0, 0, 100), ["15"]);
assert.deepEqual(ids(0, 0, 100), ["10"]);
assert.deepEqual(ids(0, 100, 0), ["6"]);
assert.equal(classify(mode(1, 0, 0, 0, 9)).error, "ultra");
assert.equal(classify(mode(1, 0, 0, 1)).error, "pair");
assert.equal(classify(mode(0, 0, 0)).error, "empty");
for (const v of [-1, 0.2, Infinity, NaN, null, "4", 1000001])
  assert.equal(classify(mode(v, 1, 1)).error, "range");
for (const v of [4, 101, NaN, "50"])
  assert.equal(classify(mode(1, 1, 1, 0, 0, 0, v)).error, "range");
const en = (_, b) => b;
for (const [an, m, expected] of [
  [35, 10, "diorite"],
  [65, 10, "gabbro"],
  [50, 10, "diorite/gabbro"],
  [null, 9, "anorthosite"],
])
  assert.equal(names("10", an, m, en).join("/"), expected);
const seen = new Set();
let count = 0;
for (const f of [true, false])
  for (let z = f ? 1 : 0; z <= 100; z++)
    for (let p = 0; p <= 100 - z; p++) {
      const args = [f ? 0 : z, 100 - z - p, p, f ? z : 0, 10];
      const got = ids(...args);
      assert.ok(got.length && got.length <= 4);
      if (got.length === 1) seen.add(got[0]);
      assert.deepEqual(got, ids(...args.map((x) => x * 17)));
      count++;
    }
assert.equal(seen.size, 27);
assert.equal(fields.length, seen.size);
console.log("QAPF", count, "compositions and scaling, fields", seen.size);
for (const field of fields)
  assert.deepEqual(classify(example(field)).ids, [field.id]);
for (let i = 0; i <= 100; i++) {
  const { Na, Ca, Al, Si, O } = formula(i);
  assert.ok(Math.abs(Na + 2 * Ca + 3 * Al + 4 * Si - 2 * O) < 1e-12);
  assert.equal(Al + Si, 4);
  assert.equal(Na + Ca, 1);
}

// Independent lookup from BGS RR 99–06, fig. 12, by row, left to right.
// Separate representative compositions catch swapped labels within a band.
for (const [height, xValues, labels] of [
  [95, [50], ["1a"]],
  [75, [50], ["1b"]],
  [40, [5, 20, 45, 75, 95], ["2", "3a", "3b", "4", "5"]],
  [12, [5, 20, 45, 75, 95], ["6*", "7*", "8*", "9*", "10*"]],
  [2, [5, 20, 45, 75, 95], ["6", "7", "8", "9", "10"]],
  [-5, [5, 20, 45, 75, 95], ["6′", "7′", "8′", "9′", "10′"]],
  [-35, [5, 25, 75, 95], ["11", "12", "13", "14"]],
  [-80, [50], ["15"]],
]) {
  const feld = 100 - Math.abs(height);
  xValues.forEach((x, i) =>
    assert.deepEqual(
      ids(
        Math.max(height, 0) * 100,
        feld * (100 - x),
        feld * x,
        Math.max(-height, 0) * 100,
      ),
      [labels[i]],
    ),
  );
}
for (const [q, a, p, f, m, u] of [
  [15, 14, 30, 0, 9, 24],
  [0, 2, 1, 7, 9, 20],
  [0, 0, 0, 0, 1, 1000],
  [1, 2, 1, 0, 7, 1],
]) {
  const explicit = new Set();
  for (let k = 0; k <= u; k++)
    for (const id of ids(q, a + k, p + u - k, f, m)) explicit.add(id);
  assert.deepEqual(new Set(ids(q, a, p, f, m, u)), explicit);
}
console.log(
  "BGS field labels, explicit feldspar allocations and Ab–An charge balance passed",
);
// Perkins, Petrology §8.4 fig. 8.51 gives ternary fractions only.
// If these are modal fractions of a suitable intrusion, BGS fig. 12 implies 3b.
const perkins = classify(mode(54, 28, 18));
assert.equal(perkins.z, 54);
assert.ok(Math.abs(perkins.lo - 39.130434782608695) < 1e-10);
assert.ok(Math.abs((1 - perkins.z / 100) * (100 - perkins.lo) - 28) < 1e-10);
assert.deepEqual(perkins.ids, ["3b"]);
console.log("Perkins fig. 8.51 ternary composition passed");
