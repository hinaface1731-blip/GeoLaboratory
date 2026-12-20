import assert from "node:assert/strict";
import { topics, exercise, assess, sources } from "../curriculum.ts";
const cases = [
  [4, 1000],
  [300, 45],
  [100, 2],
  [16, 3],
  [1000, 24.525],
  [20, 50],
  [5, 100],
  [200, 25],
  [100, 50],
  [60, 25],
  [60, 30],
  [30, 50],
  [50, 3925],
  [40, 10],
  [5, 0.0631],
  [4, 8],
  [10, 4.32],
  [20, 250],
  [60, 40],
  [500, 500],
  [600, 0.5],
  [2320, 20],
  [500, 2000],
  [9, 5],
  [0, 0.031063602738],
  [100, 11.19687560675],
  [25, 1],
  [100, 20],
  [100, 7.35758882343],
  [1, 126.1566261],
  [2, 560],
  [75, 140],
  [20, 25],
  [5, 4],
  [1, 60],
  [10, 100 / 3],
];
assert.equal(new Set(topics.map((d) => d.id)).size, cases.length);
topics.forEach((d, i) => {
  const [x, y] = cases[i];
  assert.ok(Math.abs(d.calc(x) - y) < 1e-7, d.id);
  assert.ok(sources[d.source][1].startsWith("https://"));
  for (const text of [d.intro, d.why, d.limit, d.title])
    assert.equal(text.split("|").length, 2, d.id);
  for (let p = d.lo; p <= d.hi; p++) assert.ok(Number.isFinite(d.calc(p)));
  for (let seed = 0; seed < 100; seed++) {
    const { task, example, target, answer } = exercise(d, seed);
    assert.ok(
      task !== example && task !== target && task >= d.lo && task <= d.hi,
    );
    assert.equal(
      assess(answer.toPrecision(5).replace(".", ","), answer),
      "correct",
    );
    assert.equal(assess(String(answer * 1.02), answer), "high");
    assert.equal(assess(String(answer * 0.98), answer), "low");
  }
});
for (const val of ["", "NaN", "Infinity", "0x1", "1e999", "1,1.1", "5 m"])
  assert.equal(assess(val, 5), "invalid");
console.log("36 formula anchors and 3600 tasks passed");
