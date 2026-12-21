import assert from "node:assert/strict";
import { angle, cleavage, families, rotate, dot } from "../crystal.ts";
for (const [key, F, V, edges, angles] of [
  ["halite", 6, 8, 12, [90]],
  ["fluorite", 8, 6, 12, [70.52877936550931]],
  ["sphalerite", 12, 14, 24, [60, 90]],
]) {
  const { faces, vertices } = cleavage(key);
  assert.equal(faces.length, F);
  assert.equal(vertices.length, V);
  const incidence = new Map();
  for (const { points, n } of faces) {
    assert.equal(points.length, (2 * edges) / F);
    points.forEach((v, i) => {
      assert.ok(Math.abs(dot(v, n) - 1) < 1e-10);
      const id = [
        vertices.indexOf(v),
        vertices.indexOf(points[(i + 1) % points.length]),
      ]
        .sort()
        .join(",");
      incidence.set(id, (incidence.get(id) ?? 0) + 1);
    });
  }
  assert.equal(incidence.size, edges);
  assert.ok([...incidence.values()].every((count) => count === 2));
  const axes = families[key],
    found = new Set();
  axes.forEach((a, i) =>
    axes.slice(i + 1).forEach((b) => {
      const val = angle(a, b);
      const ref = angles.find((x) => Math.abs(x - val) < 1e-9);
      assert.ok(ref);
      found.add(ref);
      for (let yaw = 0; yaw <= 360; yaw += 15)
        for (const tilt of [-90, -47, 0, 26, 90]) {
          assert.ok(
            Math.abs(angle(rotate(a, yaw, tilt), rotate(b, yaw, tilt)) - ref) <
              1e-9,
          );
        }
    }),
  );
  assert.equal(found.size, angles.length);
  console.log(key, V, edges, F, angles);
}
