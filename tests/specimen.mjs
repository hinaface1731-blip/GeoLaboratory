import assert from "node:assert/strict";
import { plug, archie, electrodes } from "../specimen.ts";
import { field, ohm } from "../core.ts";
import { base, rock } from "../basin.ts";
const close = (a, b) =>
  assert.ok(Math.abs(a - b) < 1e-10 * Math.max(1, Math.abs(b)), a + " vs " + b);
assert.deepEqual(ohm(24, 6), { i: 4, p: 96 });
const p = plug(24, 10, 20, 100);
close(p.resistance, 5000);
close(p.i, 0.0048);
close(p.p, 0.1152);
close(plug(24, 20, 20, 100).i, p.i / 2);
close(plug(24, 10, 40, 100).i, p.i * 2);
close(archie(1, 0.25, 0.5), 64);
for (const cement of [1, 7, 16])
  for (const brine of [0, 30, 100]) {
    const s = rock({ ...base, cement, brine });
    close(archie(1 / s.conductivity, s.phi, 1), s.rho);
  }
for (const v of [0, -1, Infinity, NaN]) {
  assert.throws(() => plug(24, v, 20, 100));
  assert.throws(() => plug(24, 10, v, 100));
  assert.throws(() => archie(1, v, 1));
  assert.throws(() => archie(1, 0.25, v));
}
const layout = { A: -15, M: -5, N: 5, B: 15 };
const read = (l) => electrodes(l, 100, 1);
const w = read(layout);
close(w.delta, field(10, 100, 1));
close(w.factor, 20 * Math.PI);
close(read({ ...layout, N: -5, M: 5 }).delta, -w.delta);
close(read({ ...layout, N: -5, M: 5 }).apparent, 100);
close(read({ A: -30, M: -10, N: 10, B: 30 }).delta, w.delta / 2);
for (let A = -20; A < -4; A++)
  for (let B = 5; B < 20; B++) {
    const a = read({ A, B, M: -3, N: 2 });
    close(a.apparent, 100);
    close(a.delta, read({ A: -3, B: 2, M: A, N: B }).delta);
  }
assert.throws(() => read({ ...layout, M: -15 }));
assert.throws(() => read({ A: 0, B: 3, M: 1, N: -1.3722813232690143 }));
console.log("Plug, Archie and 240 reciprocity checks passed");
import { laminate } from "../specimen.ts";
const mixed = laminate(100, 400, 0.5);
close(mixed.parallel, 160);
close(mixed.normal, 250);
close(mixed.anisotropy, 1.25);
for (const v of [0, 1]) close(laminate(100, 400, v).anisotropy, 1);
for (let j = 0; j <= 100; j++)
  assert.ok(laminate(25, 800, j / 100).anisotropy >= 1 - 1e-12);
assert.throws(() => laminate(10, 400, -0.1));
import { sketch } from "../studySketch.ts";
import { topics } from "../curriculum.ts";
const ru = (s) => s;
let grids = 0;
for (const d of topics.filter((d) =>
  ["grains", "pores", "archie"].includes(d.id),
)) {
  for (let k = d.lo; k <= d.hi; k++) {
    const markup = sketch(d.id, k, d.calc(k), ru);
    assert.equal(
      markup.match(/<circle /g).length,
      d.id === "grains" ? 100 : 400,
    );
    assert.equal(
      (markup.match(/fill="(?:#11689c|#21312e)"/g) || []).length,
      d.id === "archie" ? 4 * k : k,
    );
    grids++;
  }
}
for (const angle of [5, 30, 45, 60, 85]) {
  const d = topics.find((a) => a.id === "fault");
  const nodes = Array.from(
    sketch(d.id, angle, d.calc(angle), ru).matchAll(
      /<circle cx="([^"]+)" cy="([^"]+)"/g,
    ),
    (v) => [+v[1], +v[2]],
  );
  const dx = nodes[1][0] - nodes[0][0],
    dy = nodes[1][1] - nodes[0][1];
  close(Math.hypot(dx, dy), 150);
  close(dy / 1.5, d.calc(angle));
}
console.log(grids, "synthetic point grids, 5 fault slip vectors passed");
