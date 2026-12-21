export type Vec = [number, number, number];
// One representative per pair of parallel planes. Cubic axes only.
export const families: Record<string, Vec[]> = {
  halite: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  fluorite: [
    [1, 1, 1],
    [1, -1, 1],
    [-1, 1, 1],
    [-1, -1, 1],
  ],
  sphalerite: [
    [1, 1, 0],
    [1, 0, 1],
    [1, 0, -1],
    [1, -1, 0],
    [0, 1, 1],
    [0, 1, -1],
  ],
};
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = ([x, y, z]: Vec, [u, v, w]: Vec): Vec => [
  y * w - z * v,
  z * u - x * w,
  x * v - y * u,
];
const unit = (a: Vec) => a.map((x) => x / Math.hypot(...a)) as Vec;
export function angle(a: Vec, b: Vec) {
  return (
    (Math.acos(Math.min(1, Math.abs(dot(unit(a), unit(b))))) * 180) / Math.PI
  );
}
// Intersect n·x = 1 for every independent triple. Keep only the corners
// inside every half-space. A four-face vertex is emitted once.
export function cleavage(key: string) {
  const axes = families[key].map(unit);
  const normals = [...axes, ...axes.map((n) => n.map((x) => -x) as Vec)];
  const vertices: Vec[] = [];
  const eps = 1e-8;
  normals.forEach((a, i) =>
    normals.slice(i + 1).forEach((b, j) => {
      for (const c of normals.slice(i + j + 2)) {
        const bc = cross(b, c),
          ca = cross(c, a),
          ab = cross(a, b),
          det = dot(a, bc);
        if (Math.abs(det) < eps) continue;
        const v = bc.map((x, k) => (x + ca[k] + ab[k]) / det) as Vec;
        if (
          normals.some((n) => dot(n, v) > 1 + eps) ||
          vertices.some((p) => p.every((x, k) => Math.abs(x - v[k]) < eps))
        )
          continue;
        vertices.push(v);
      }
    }),
  );
  const faces = normals.map((n, i) => {
    const points = vertices.filter((v) => Math.abs(dot(n, v) - 1) < eps);
    const u = unit(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])),
      v = cross(n, u);
    const theta = (x: Vec) => Math.atan2(dot(x, v), dot(x, u));
    return {
      n,
      index: i % axes.length,
      points: points.sort((a, b) => theta(a) - theta(b)),
    };
  });
  return {
    vertices,
    faces,
    radius: Math.max(...vertices.map((v) => Math.hypot(...v))),
  };
}
export function rotate([x, y, z]: Vec, yaw: number, tilt: number): Vec {
  const a = (yaw * Math.PI) / 180,
    b = (tilt * Math.PI) / 180;
  const u = x * Math.cos(a) - y * Math.sin(a),
    v = x * Math.sin(a) + y * Math.cos(a);
  return [
    u,
    z * Math.cos(b) - v * Math.sin(b),
    v * Math.cos(b) + z * Math.sin(b),
  ];
}
