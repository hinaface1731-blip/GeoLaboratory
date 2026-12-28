import assert from "node:assert/strict";
import { topics, exercise, sources } from "../curriculum.ts";
import { hint, sensitivity } from "../src/education/feedback.ts";
const en = (_, e) => e;
for (const d of topics) {
  for (const field of ["intro", "why", "limit", "title"])
    assert.equal(
      d[field].split("|").filter(Boolean).length,
      2,
      d.id + " " + field,
    );
  assert.ok(d.formula && sources[d.source][1].startsWith("https://"));
  for (const x of [d.lo, d.hi, exercise(d, 42).example]) {
    const { a, b, rate } = sensitivity(d, x);
    assert.ok(a >= d.lo && b <= d.hi && a < b && Number.isFinite(rate));
    assert.equal(hint(d.id, x, d.calc(x), d.calc(x), en), "");
  }
}
for (const [id, x, v, key] of [
  ["echo", 10, 20, "back"],
  ["archie", 20, 50, "quadruples"],
  ["misfit", 5, 2, "square"],
  ["waves", 40, 96000, "period"],
  ["archie", 20, 0.004, "reciprocals"],
  ["scale", 4, 1, "prefixes"],
  ["scale", 4, -1000, "sign"],
]) {
  const d = topics.find((d) => d.id === id);
  assert.ok(hint(id, x, d.calc(x), v, en).includes(key));
}
console.log(
  "48 bilingual lessons, secants and calculation-specific hints passed",
);
