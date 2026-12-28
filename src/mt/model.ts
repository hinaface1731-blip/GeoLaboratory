import { layeredMT } from "../../core.ts";
import { frequencies } from "../../basin.ts";

export type Pair = { r: number; h: number };
export type Survey = { top: number; truth: Pair };
export const target: Survey = { top: 35, truth: { r: 7.6, h: 43 } };
export type Settings = {
  band: "mt" | "amt" | "full";
  data: "joint" | "rho" | "phase";
  noise: number;
  shift: number;
  seed: number;
  lambda: number;
  start: Pair;
  prior: Pair;
};
export const defaults: Settings = {
  band: "mt",
  data: "joint",
  noise: 1,
  shift: 1,
  seed: 42,
  lambda: 0,
  start: { r: 90, h: 90 },
  prior: { r: 4, h: 20 },
};
export const rLimits = [1, 1000],
  hLimits = [4, 200];
export function predict(top: number, model: Pair, f: number) {
  const { rho, phase } = layeredMT(f, [120, model.r, 850], [top, model.h]);
  const modulus = Math.sqrt(rho * 2 * Math.PI * f * 4e-7 * Math.PI);
  return {
    rho,
    phase,
    re: modulus * Math.cos((phase * Math.PI) / 180),
    im: modulus * Math.sin((phase * Math.PI) / 180),
  };
}

export function sample(s: Survey, c: Settings) {
  let seed = c.seed;
  const uniform = () =>
    ((seed = (1664525 * seed + 1013904223) >>> 0) + 0.5) / 2 ** 32;
  // Generate the entire spectrum before subsetting to keep overlapping samples identical.
  return frequencies
    .map((f, i) => {
      const z = predict(s.top, s.truth, f);
      const radius = Math.sqrt(-2 * Math.log(uniform())),
        angle = 2 * Math.PI * uniform();
      const scale =
        Math.max(0.5, c.noise) *
        (i === 0 || i === frequencies.length - 1 ? 1.5 : 1);
      const sr = 0.05 * scale,
        sp = 1.5 * scale;
      return {
        f,
        sr,
        sp,
        rho: c.shift * z.rho * Math.exp(sr * radius * Math.cos(angle)),
        phase: z.phase + sp * radius * Math.sin(angle),
      };
    })
    .filter(({ f }) =>
      c.band === "mt" ? f <= 10 : c.band === "amt" ? f >= 10 : true,
    );
}
type Observations = ReturnType<typeof sample>;
export function evaluate(m: Pair, top: number, obs: Observations, c: Settings) {
  const rows = obs.map((o) => {
    const z = predict(top, m, o.f);
    return {
      ...z,
      er: Math.log(z.rho / o.rho) / o.sr,
      ep: (z.phase - o.phase) / o.sp,
    };
  });
  const residual = rows.flatMap(({ er, ep }) =>
    c.data === "joint" ? [er, ep] : [c.data === "rho" ? er : ep],
  );
  const chi = residual.reduce((a, x) => a + x * x, 0);
  const penalty =
    c.lambda *
    (Math.log(m.r / c.prior.r) ** 2 + Math.log(m.h / c.prior.h) ** 2);
  return {
    m,
    rows,
    residual,
    chi,
    penalty,
    score: chi + penalty,
    rms: Math.sqrt(chi / residual.length),
  };
}
export type Fit = ReturnType<typeof evaluate>;

function vary(m: Pair, dr: number, dh: number) {
  return { r: m.r * Math.exp(dr), h: m.h * Math.exp(dh) };
}

function gradient(m: Pair, at: (m: Pair) => Fit) {
  const diff = (r: number, h: number) => {
    const up = at(vary(m, r, h)).residual,
      down = at(vary(m, -r, -h)).residual;
    return up.map((x, i) => (x - down[i]) / (2 * (r + h)));
  };
  return { r: diff(1e-4, 0), h: diff(0, 1e-4) };
}
const dot = (a: number[], b: number[]) =>
  a.reduce((s, x, i) => s + x * b[i], 0);
const clamp = (v: number, limits: number[]) =>
  Math.max(limits[0], Math.min(limits[1], v));

// Bounded two-parameter Gauss–Newton with diagonal damping and step rejection.
function solve(c: Settings, at: (m: Pair) => Fit) {
  let best = at(c.start),
    damping = 0.1;
  const path = [{ ...best.m, score: best.score }];
  for (let i = 0; i < 60; i++) {
    const { r, h } = gradient(best.m, at),
      l = c.lambda;
    const a = dot(r, r) + l + damping,
      b = dot(r, h),
      d = dot(h, h) + l + damping;
    const u = dot(r, best.residual) + l * Math.log(best.m.r / c.prior.r);
    const v = dot(h, best.residual) + l * Math.log(best.m.h / c.prior.h);
    const det = a * d - b * b;
    const p = vary(best.m, (b * v - d * u) / det, (b * u - a * v) / det);
    const candidate = at({ r: clamp(p.r, rLimits), h: clamp(p.h, hLimits) });
    if (candidate.score < best.score) {
      const delta = best.score - candidate.score;
      best = candidate;
      path.push({ ...best.m, score: best.score });
      if (delta < 1e-8) break;
      damping = Math.max(1e-6, damping / 3);
    } else if ((damping *= 5) > 1e8) break;
  }
  return { best, path };
}

// A data-only diagnostic. Count grid nodes, never treat node density as probability.
export const threshold = 1.2;
export const gridR = 61,
  gridH = 41;
const ticks = (limits: number[], n: number) =>
  Array.from(
    { length: n },
    (_, i) => limits[0] * (limits[1] / limits[0]) ** (i / (n - 1)),
  );
export function envelope(
  top: number,
  obs: Observations,
  data: Settings["data"],
  progress?: (percent: number) => void,
) {
  const n = obs.length * (data === "joint" ? 2 : 1);
  return ticks(hLimits, gridH).flatMap((h, i) => {
    if (i % 8 === 0) progress?.(Math.round((100 * i) / gridH));
    return ticks(rLimits, gridR).map((r) => {
      let chi = 0;
      for (const o of obs) {
        const z = layeredMT(o.f, [120, r, 850], [top, h]);
        if (data !== "phase") chi += (Math.log(z.rho / o.rho) / o.sr) ** 2;
        if (data !== "rho") chi += ((z.phase - o.phase) / o.sp) ** 2;
      }
      return { r, h, rms: Math.sqrt(chi / n) };
    });
  });
}

export function experiment(
  s: Survey,
  c: Settings,
  cache?: ReturnType<typeof envelope>,
  progress?: (percent: number) => void,
) {
  const obs = sample(s, c);
  const grid = cache ?? envelope(s.top, obs, c.data, progress);
  const at = (m: Pair) => evaluate(m, s.top, obs, c);
  const { best, path } = solve(c, at);
  const sensitivities = gradient(best.m, at);
  const accepted = grid.filter((x) => x.rms <= threshold);
  const distance = (m: Pair) =>
    Math.hypot(Math.log(m.h / best.m.h), Math.log(m.r / best.m.r));
  const candidates = accepted.length
    ? accepted
    : grid.filter((m) => distance(m) > 0.1);
  const other = candidates.reduce((a, b) =>
    accepted.length
      ? distance(a) > distance(b)
        ? a
        : b
      : a.rms < b.rms
        ? a
        : b,
  );
  return {
    obs,
    path,
    sensitivities,
    grid,
    count: accepted.length,
    fits: [
      best,
      at({ r: other.r, h: other.h }),
      at(s.truth),
      at(c.start),
      at(c.prior),
    ],
  };
}
export type Run = ReturnType<typeof experiment>;
