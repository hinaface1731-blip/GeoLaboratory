import { base, gravity, response, column, type Basin } from "./basin.ts";
export const line = [100, 200, 300, 400, 500, 600, 700];
export const scenarios = ["water", "ore", "void"] as const;
export type Scenario = (typeof scenarios)[number];
export const budget = 24;
export const drilling = 6;
export const waters: Basin[] = [
  base,
  { ...base, cement: 13, brine: 63 },
  { ...base, offset: 0 },
  { ...base, brine: 70 },
];
export type Sphere = {
  x: number;
  depth: number;
  radius: number;
  contrast: number;
  mag: number;
};
export function bodies(s: Scenario): Sphere[] {
  return [200, 400, 600].flatMap((x) =>
    s === "ore"
      ? [
          { x, depth: 95, radius: 35, contrast: 900, mag: 1.5 },
          { x, depth: 95, radius: 35, contrast: 900, mag: 0.05 },
        ]
      : [
          { x, depth: 45, radius: 18, contrast: -2400, mag: 0 },
          { x, depth: 45, radius: 27, contrast: -2400 * (2 / 3) ** 3, mag: 0 },
        ],
  );
}
export function sphereField(s: Sphere, station: number) {
  if (
    s.radius <= 0 ||
    s.depth <= s.radius ||
    ![s.x, s.depth, s.radius, s.contrast, s.mag, station].every(Number.isFinite)
  )
    throw RangeError("geometry");
  const dx = station - s.x,
    r = Math.hypot(dx, s.depth);
  const volume = (4 * Math.PI * s.radius ** 3) / 3;
  // SI, positive down. Exterior fields of a homogeneous, vertically magnetized sphere.
  return {
    g: (6.6743e-6 * volume * s.contrast * s.depth) / r ** 3,
    b: (100 * volume * s.mag * ((3 * s.depth ** 2) / r ** 2 - 1)) / r ** 3,
  };
}
export function methods(s: Scenario) {
  const g = { name: "Δg", unit: "mGal", sigma: 0.006, cost: 2 };
  if (s === "water")
    return [
      g,
      { name: "DC · a = 100 m", unit: "Ω·m", sigma: 3, cost: 3 },
      { name: "MT · 100 Hz", unit: "Ω·m", sigma: 8, cost: 4 },
    ];
  return s === "ore"
    ? [g, { name: "ΔBz", unit: "nT", sigma: 1.2, cost: 1 }]
    : [g, { name: "Δg · z = −20 m", unit: "mGal", sigma: 0.004, cost: 3 }];
}
export function predictions(s: Scenario) {
  if (s === "water")
    return waters.map((b) => {
      const cols = line.map((station) => response({ ...b, station }));
      return [
        gravity(b, line),
        cols.map((c) => c.ves[16]),
        cols.map((c) => c.mt[16].rho),
      ];
    });
  return bodies(s).map((b) => {
    const fields = line.map((x) => sphereField(b, x));
    return [
      fields.map((v) => v.g),
      s === "ore"
        ? fields.map((v) => v.b)
        : line.map((x) => sphereField({ ...b, depth: b.depth + 20 }, x).g),
    ];
  });
}
export type Survey = { m: number; p: number };
export type Run = {
  seed: number;
  prior: number;
  model: number;
  point: number;
  method: number;
  surveys: Survey[];
  finished: boolean;
};
export const fresh = (seed = 1): Run => ({
  seed,
  prior: 0,
  model: 0,
  point: 3,
  method: 0,
  surveys: [],
  finished: false,
});
export const spent = (s: Scenario, r: Run) =>
  r.surveys.reduce((a, o) => a + methods(s)[o.m].cost, 0) +
  (r.finished ? drilling : 0);
export function validate(s: Scenario, r: Run) {
  const valid = (n: number, max: number) =>
    Number.isInteger(n) && n >= 0 && n < max;
  const station = (m: number, p: number) =>
    valid(m, methods(s).length) && valid(p, line.length);
  const models = s === "water" ? 4 : 6;
  if (
    !r ||
    !valid(r.seed, 10000) ||
    !valid(r.model, models) ||
    !valid(r.prior, models) ||
    !station(r.method, r.point) ||
    typeof r.finished !== "boolean" ||
    !Array.isArray(r.surveys) ||
    r.surveys.length > budget - drilling ||
    r.surveys.some((o) => !o || !station(o.m, o.p)) ||
    spent(s, r) > (r.finished ? budget : budget - drilling) ||
    (r.finished && r.surveys.length < 2)
  )
    throw RangeError("run");
  return r;
}
function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let a = Math.imul(state ^ (state >>> 15), state | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return (((a ^ (a >>> 14)) >>> 0) + 0.5) / 4294967296;
  };
}
export function interpret(s: Scenario, r: Run, grid = predictions(s)) {
  validate(s, r);
  const rng = random(10000 * scenarios.indexOf(s) + r.seed);
  const truth = Math.floor(rng() * grid.length);
  const rows = r.surveys.map(({ m, p }, i) => {
    const occurrence = r.surveys
      .slice(0, i)
      .filter((v) => v.m === m && v.p === p).length;
    const rand = random(
      (((scenarios.indexOf(s) * 10000 + r.seed) * 3 + m) * 7 + p) * 20 +
        occurrence +
        123456,
    );
    const sigma = methods(s)[m].sigma;
    const y =
      grid[truth][m][p] +
      sigma * Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand());
    return { m, p, y, sigma, occurrence };
  });
  const chi = grid.map((model) =>
    rows.reduce(
      (sum, { m, p, y, sigma }) => sum + ((y - model[m][p]) / sigma) ** 2,
      0,
    ),
  );
  const weights = chi.map((v) => Math.exp((Math.min(...chi) - v) / 2));
  const probs = weights.map((w) => w / weights.reduce((a, b) => a + b));
  return { rows, truth, chi, probs };
}
export function core(s: Scenario, truth: number, x: number) {
  if (s === "water") {
    const c = column(waters[truth], x);
    return {
      top: c.layers.top,
      bottom: c.layers.bed,
      porosity: c.sand.phi,
      sodium: c.sand.ions.sodium,
    };
  }
  const b = bodies(s)[truth],
    h2 = b.radius ** 2 - (x - b.x) ** 2;
  if (h2 <= 0) return null;
  return {
    top: b.depth - Math.sqrt(h2),
    bottom: b.depth + Math.sqrt(h2),
    contrast: b.contrast,
    mag: b.mag,
  };
}
