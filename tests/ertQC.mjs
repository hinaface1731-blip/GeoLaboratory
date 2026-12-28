import assert from "node:assert/strict";
import {
  acquire,
  arrays,
  initial,
  reciprocal,
  limit,
} from "../src/ertQC/model.ts";
const near = (x, y) =>
  assert.ok(
    Math.abs(x - y) <= 1e-11 * Math.max(1, Math.abs(y)),
    x + " vs " + y,
  );
for (const [j, array] of arrays.entries()) {
  for (const rho of [50, 100, 200]) {
    const setup = { ...initial, array, rho };
    const rows = acquire(setup);
    assert.equal(rows.length, [22, 28, 34][j]);
    assert.equal(
      new Set(rows.map(({ n, mid }) => [n, mid].join("/"))).size,
      rows.length,
    );
    assert.ok(
      rows.some(({ direct, inverse }) => direct.loaded && !inverse.loaded),
    );
    assert.ok(
      rows.some(({ direct, inverse }) => !direct.loaded && inverse.loaded),
    );
    for (const { n, q, direct, inverse, error, flag } of rows) {
      assert.deepEqual(reciprocal(reciprocal(q)), q);
      assert.ok(
        Object.values(q).every((x) => x % 10 === 0 && x >= 0 && x <= 120),
      );
      // Closed-form K for a symmetric Wenner, Schlumberger and oriented axial dipoles.
      const k = Math.PI * 10 * [2 * n, n * (n + 1), -n * (n + 1) * (n + 2)][j];
      for (const measurement of [direct, inverse]) {
        near(measurement.factor, k);
        near(measurement.voltage, (measurement.current * rho) / k);
        near(measurement.apparent, rho);
        near(measurement.current, measurement.loaded ? 0.001 : 0.02);
      }
      near(error, 0);
      assert.ok(!flag);
    }
    const pulse = acquire({ ...setup, spike: true });
    assert.deepEqual(
      pulse.map((r, i) => (r.flag ? i : null)).filter((i) => i !== null),
      [4],
    );
    near(pulse[4].direct.voltage - rows[4].direct.voltage, 0.02);
    const noisy = acquire({ ...setup, noise: true });
    assert.deepEqual(noisy, acquire({ ...setup, noise: true }));
    const clean = acquire({ ...setup, noise: true, poor: false });
    for (const [i, { direct, inverse, error, flag }] of noisy.entries()) {
      near(direct.voltage - rows[i].direct.voltage, 0.00015);
      near(inverse.voltage - rows[i].inverse.voltage, -0.00015);
      assert.ok(error >= 0 && error <= 200 + 1e-10);
      assert.equal(flag, error > limit);
      if (direct.loaded || inverse.loaded)
        assert.ok(error >= clean[i].error - 1e-10);
    }
  }
}
assert.throws(() => acquire({ ...initial, array: "bad" }), RangeError);
assert.throws(() => acquire({ ...initial, rho: NaN }), RangeError);
assert.throws(() => acquire({ ...initial, poor: "false" }), RangeError);
console.log(
  "ERT QC: geometry, polarity, contacts, reciprocity and outliers passed",
);
