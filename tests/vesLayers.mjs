import assert from "node:assert/strict";
import references from "./ves_reference.json" with { type: "json" };
import { cases, forward, sensitivity, valid } from "../src/vesLayers/model.ts";
import { spacings } from "../sounding.ts";

let worst3 = 0,
  worst12 = 0;
for (const c of references)
  forward(c, c.array, c.a).forEach((p, i) => {
    worst3 = Math.max(worst3, Math.abs(p / c.expected[i] - 1));
  });
assert.ok(worst3 < 1e-4);

const stack = {
  rho: [100, 20, 50, 200, 35, 45, 50, 10, 95, 42, 130, 570],
  h: [18, 10, 6, 30, 1, 17, 12, 6, 9, 9, 11],
};
// Reflected field quadrature, script and conventions in docs/VES_LAYERS.md.
const benchmark = {
  W: [
    99.99325946948741, 95.02385251262241, 65.08005276910788, 91.32250596007808,
    191.0099425636428, 295.7129532556155,
  ],
  S: [
    99.9977711231525, 98.04542316790682, 63.7642458088102, 81.79638108129294,
    151.19108475643733, 244.73743726132452,
  ],
};
for (const array of ["W", "S"]) {
  forward(stack, array, [1, 10, 50, 150, 500, 1000]).forEach((v, i) => {
    worst12 = Math.max(worst12, Math.abs(v / benchmark[array][i] - 1));
  });
  const half = { rho: [100], h: [] };
  for (const v of forward(half, array))
    assert.ok(Math.abs(v / 100 - 1) < 1e-12);
  for (const v of sensitivity(half, array, "rho", 0))
    assert.ok(Math.abs(v - 1) < 1e-9);
  const split = { rho: [100, 100, 100], h: [40, 60] };
  for (const v of sensitivity(split, array, "h", 0))
    assert.ok(Math.abs(v) < 1e-9);
  for (let n = 1; n <= 12; n++) {
    const m = { rho: stack.rho.slice(0, n), h: stack.h.slice(0, n - 1) };
    assert.equal(forward(m, array).length, spacings.length);
    if (n === 12) continue;
    const copy = { rho: [...m.rho, m.rho.at(-1)], h: [...m.h, 10] };
    const initial = forward(m, array);
    forward(copy, array).forEach((v, i) =>
      assert.ok(Math.abs(v / initial[i] - 1) < 1e-11),
    );
  }
  // Scaling all resistivities by the same factor scales the response proportionally.
  const d = stack.rho.map((_, i) => sensitivity(stack, array, "rho", i));
  spacings.forEach((_, i) =>
    assert.ok(Math.abs(d.reduce((s, col) => s + col[i], 0) - 1) < 1e-6),
  );
  for (const [key, { model, reference }] of Object.entries(cases)) {
    const ref = forward(reference, array);
    const peak = (m) =>
      Math.max(...forward(m, array).map((v, i) => Math.abs(v / ref[i] - 1)));
    assert.ok(peak(model) < (key === "thin" ? 0.03 : 0.001));
    if (key === "thin") assert.ok(peak({ ...model, h: [75, 20] }) > 0.03);
    console.log(array, key, "peak %", peak(model) * 100);
  }
  assert.throws(() => sensitivity(half, array, "h", 0));
}
assert.ok(worst12 < 1e-8);
for (const bad of [
  null,
  {},
  [],
  { rho: [], h: [] },
  { rho: [2], h: [] },
  { rho: [Infinity], h: [] },
  { rho: [120, 10], h: [0] },
  { rho: [120, 40], h: [] },
  { rho: [...stack.rho, 100], h: [...stack.h, 5] },
]) {
  assert.equal(valid(bad), false);
  assert.throws(() => forward(bad, "W"));
}
assert.throws(() => forward(stack, "X"));
assert.throws(() => forward(stack, "W", [0]));
console.log(
  "VES 1–12 layers passed, SciPy max relative errors",
  worst3,
  worst12,
);
