import { ohm, field, ves, skin, mt, inverse } from "../core.ts";
import assert from "node:assert/strict";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + " != " + b);
assert.deepEqual(ohm(24, 6), { i: 4, p: 96 });
near((2 * Math.PI * 10 * field(10, 100, 2)) / 2, 100);
near(ves(100, 20, 100, 300), 28.317348154751738);
for (const a of [0.01, 1, 100, 1e6]) {
  near(ves(a, 42, 30, 42), 42);
  near(mt(a, 42, 30, 42).phase, 45);
  near(mt(a, 42, 30, 42).rho, 42);
}
near(ves(0.001, 20, 100, 300), 20);
near(ves(1e10, 20, 100, 300), 300);
near(skin(1, 100), 5032.92121045);
for (const [f, r, p] of [
  [1, 218.66921962, 37.30941704],
  [100, 36.24067277, 23.20426555],
  [10000, 19.99440081, 44.99520252],
]) {
  near(mt(f, 20, 100, 300).rho, r);
  near(mt(f, 20, 100, 300).phase, p);
}
for (const x of [NaN, Infinity, 0, -1])
  for (const fn of [ohm, field, skin, mt, ves])
    assert.throws(() => fn(x, 10, 10, 10));
for (const s of [42, 43, 44])
  for (const w of [false, true]) {
    const { models } = inverse(w, s);
    assert.deepEqual(models, inverse(w, s).models);
    console.log(s, w, models[0].rms, models.filter((m) => m.rms <= 1).length);
  }
assert.equal(inverse(false, 42).models.filter((m) => m.rms <= 1).length, 52);
assert.equal(inverse(true, 42).models.filter((m) => m.rms <= 1).length, 2);
import { layeredMT } from "../core.ts";
for (const [f, r, p] of [
  [0.01, 145.41968208, 17.66396102],
  [1, 23.57082238, 61.65513808],
  [100, 102.66495169, 44.17237379],
  [10000, 100, 45],
]) {
  const z = layeredMT(f, [100, 10, 1000], [1000, 2000]);
  near(z.rho, r);
  near(z.phase, p);
  near(layeredMT(f, [20, 20, 300], [40, 60]).rho, mt(f, 20, 100, 300).rho);
  near(layeredMT(f, [100], []).phase, 45);
}
assert.throws(() => layeredMT(1, [1, 2], []));
assert.throws(() => layeredMT(1, [1, 2], [-10]));
import { dipoleField } from "../core.ts";
const atCentre = dipoleField(0, 10);
near(atCentre.potential, 0);
near(atCentre.ex, (100 * 40) / (2 * Math.PI * 500 ** 1.5));
near(atCentre.ez, 0);
near(
  dipoleField(-5, 0, 15).potential - dipoleField(5, 0, 15).potential,
  field(10, 100, 1),
);
for (const x of [-24, -8, 0, 14, 29]) {
  const z = 6,
    dx = 0.0001;
  const { potential, ex, ez } = dipoleField(x, z);
  near(dipoleField(-x, z).potential, -potential);
  near(
    ex,
    (dipoleField(x - dx, z).potential - dipoleField(x + dx, z).potential) /
      (2 * dx),
  );
  near(
    ez,
    (dipoleField(x, z - dx).potential - dipoleField(x, z + dx).potential) /
      (2 * dx),
  );
  near(dipoleField(x, 0).ez, 0);
}
for (const pt of [
  [20, 0],
  [-20, 0],
  [0, -1],
  [NaN, 5],
])
  assert.throws(() => dipoleField(...pt));
