export type Body = { center: number; top: number; rho: number };
export const wenner = Array.from({ length: 4 }, (_, i) =>
  Array.from({ length: 13 - 3 * (i + 1) }, (_, a) => ({ a, n: i + 1 })),
).flat();
const baseline = new Map<number, number[]>();
// Transverse Fourier transform. Node-centred control volumes. A cell
// contributes half its conductivity to each parallel face connection.
function potentials(
  body: Body,
  h: number,
  section?: (x: number, z: number, v: number) => [number, number],
) {
  const side = Array.from({ length: 11 }, (_, i) => h * 1.6 ** (i + 1));
  const dx = [...side.slice().reverse(), ...Array(120 / h).fill(h), ...side];
  const dz = [...Array((section ? 95 : 35) / h).fill(h), ...side];
  const nz = dz.length + 1,
    N = (dx.length + 1) * nz,
    band = nz + 1;
  const stiff = new Float64Array(N * band),
    mass = new Float64Array(N);
  function edge(p: number, q: number, w: number) {
    stiff[p * band] += w;
    stiff[q * band] += w;
    stiff[p * band + q - p] -= w;
  }
  let x = -side.reduce((a, b) => a + b);
  for (let a = 0; a < dx.length; a++) {
    const u = dx[a];
    let z = 0;
    for (let b = 0; b < dz.length; b++) {
      const v = dz[b],
        i = a * nz + b;
      const inside =
        Math.abs(x + u / 2 - body.center) < 15 &&
        z + v / 2 > body.top &&
        z + v / 2 < body.top + 15;
      const homogeneous = 1 / (inside ? body.rho : 100);
      const [sigma, normal] = section
        ? section(x + u / 2, z, v)
        : [homogeneous, homogeneous];
      edge(i, i + 1, (normal * u) / (2 * v));
      edge(i + nz, i + nz + 1, (normal * u) / (2 * v));
      edge(i, i + nz, (sigma * v) / (2 * u));
      edge(i + 1, i + nz + 1, (sigma * v) / (2 * u));
      for (const p of [i, i + 1, i + nz, i + nz + 1])
        mass[p] += (sigma * u * v) / 4;
      z += v;
    }
    x += u;
  }
  const points = Array.from(
    { length: 13 },
    (_, i) => (side.length + (10 * i) / h) * nz,
  );
  const potential = points.map(() => new Float64Array(13));
  const rhs = new Float64Array(N),
    A = new Float64Array(stiff.length);
  // Trapezoidal rule in log k, ∫₀∞ u(k) dk / π.
  for (let l = -20; l <= 4; l++) {
    const k = Math.exp(l * 0.5);
    A.set(stiff);
    for (let i = 0; i < N; i++) A[i * band] += mass[i] * k * k;
    // Symmetric banded Cholesky, one factorization for all 13 poles.
    for (let i = 0; i < N; i++) {
      const offset = i * band,
        stop = Math.min(nz, N - 1 - i);
      const inv = 1 / Math.sqrt(A[offset]);
      A[offset] = inv;
      for (let j = 1; j <= stop; j++) A[offset + j] *= inv;
      for (let j = 1; j <= stop; j++) {
        const v = A[offset + j];
        if (!v) continue;
        const row = offset + j * nz;
        for (let p = j; p <= stop; p++) A[row + p] -= v * A[offset + p];
      }
    }
    for (let a = 0; a < 13; a++) {
      rhs.fill(0);
      rhs[points[a]] = 1;
      for (let i = points[a]; i < N; i++) {
        const p = i * band,
          y = rhs[i] * A[p];
        rhs[i] = y;
        for (let j = 1; j <= nz && i + j < N; j++) rhs[i + j] -= y * A[p + j];
      }
      for (let i = N - 1; i >= points[0]; i--) {
        const p = i * band;
        let y = rhs[i];
        for (let j = 1; j <= nz && i + j < N; j++) y -= rhs[i + j] * A[p + j];
        rhs[i] = y * A[p];
      }
      for (let j = 0; j < 13; j++)
        potential[a][j] += (rhs[points[j]] * k * 0.5) / Math.PI;
    }
  }
  return wenner.map(({ a, n }) => {
    const b = a + 3 * n,
      m = a + n,
      r = a + 2 * n;
    return (
      2 *
      Math.PI *
      10 *
      n *
      (potential[a][m] - potential[a][r] - potential[b][m] + potential[b][r])
    );
  });
}
export function ert(body: Body, h = 2.5) {
  if (
    ![2.5, 1.25].includes(h) ||
    ![body.center, body.top, body.rho].every(Number.isFinite) ||
    body.center < 20 ||
    body.center > 100 ||
    body.center % 5 ||
    body.top < 5 ||
    body.top > 20 ||
    body.top % 5 ||
    body.rho < 25 ||
    body.rho > 400
  )
    throw RangeError("body");
  const ref = baseline.get(h) ?? potentials({ ...body, rho: 100 }, h);
  baseline.set(h, ref);
  return potentials(body, h).map((v, i) => (100 * v) / ref[i]);
}
// Central-loop step-off dB/dt. The integral is the derivative-integrated
// form of the erf expression, avoiding cancellation for small arguments.
export function tem(t: number, rho: number, radius: number, current = 10) {
  if (![t, rho, radius, current].every((v) => Number.isFinite(v) && v > 0))
    throw RangeError("TEM");
  const x = Math.min(9, radius * Math.sqrt((Math.PI * 1e-7) / (rho * t)));
  let integral = 0;
  for (let i = 0; i <= 128; i++) {
    const v = (x * i) / 128;
    integral +=
      (i === 0 || i === 128 ? 1 : i % 2 ? 4 : 2) * v ** 4 * Math.exp(-v * v);
  }
  return (
    (((-current * rho) / radius ** 3) *
      (8 / Math.sqrt(Math.PI)) *
      integral *
      x) /
    384
  );
}
export function travel(x: number, z: number, v1: number, v2: number) {
  if (
    ![z, v1, v2].every((v) => Number.isFinite(v) && v > 0) ||
    !Number.isFinite(x) ||
    x < 0
  )
    throw RangeError("kinematics");
  const direct = x / v1,
    reflection = Math.hypot(x, 2 * z) / v1;
  const angle = v2 > v1 ? Math.asin(v1 / v2) : null;
  const head =
    angle !== null && x >= 2 * z * Math.tan(angle)
      ? x / v2 + (2 * z * Math.cos(angle)) / v1
      : null;
  return {
    direct,
    reflection,
    head,
    angle,
    first: Math.min(direct, head ?? Infinity),
  };
}
export const times = Array.from({ length: 25 }, (_, i) => 10 ** (-5 + i / 8));
export const offsets = Array.from({ length: 25 }, (_, i) => 10 * i);
export type Method = "ert" | "tem" | "seismic";
export type Input = {
  method: Method;
  params: number[];
  noise: number;
  seed: number;
};
export type Fit = { params: number[]; values: number[]; chi: number };
export type Result = {
  observed: number[];
  sigma: number[];
  exact: number[];
  fits: Fit[];
};
export const limitsByMethod = {
  ert: [
    [40, 80, 20, 60],
    [5, 15, 5, 10],
    [50, 200, 50, 50],
  ],
  tem: [
    [10, 200, 5, 50],
    [30, 100, 10, 50],
    [1, 20, 1, 10],
  ],
  seismic: [
    [10, 60, 5, 30],
    [1000, 2000, 100, 1500],
    [2200, 4000, 200, 3000],
  ],
};
export function checkInput(v: Input) {
  if (
    !v ||
    !Object.hasOwn(limitsByMethod, v.method) ||
    !Number.isInteger(v.seed) ||
    v.seed < 0 ||
    v.seed > 9999 ||
    !Number.isInteger(v.noise) ||
    v.noise < 0 ||
    v.noise > 10 ||
    !Array.isArray(v.params) ||
    v.params.length !== 3 ||
    limitsByMethod[v.method].some(
      ([lo, hi, d], i) =>
        !Number.isFinite(v.params[i]) ||
        v.params[i] < lo ||
        v.params[i] > hi ||
        (v.params[i] - lo) % d,
    )
  )
    throw RangeError("survey");
  return v;
}
const cache = new Map<string, number[]>();
export function predict(method: Method, params: number[]) {
  const [a, b, c] = params;
  if (method === "ert") {
    const key = params.join(",");
    if (!cache.has(key)) cache.set(key, ert({ center: a, top: b, rho: c }));
    return cache.get(key)!;
  }
  if (method === "tem") return times.map((t) => -tem(t, a, b, c) * 1e9);
  return offsets.map((x) => travel(x, a, b, c).first * 1000);
}
export function experiment(
  spec: Input,
  invert: boolean,
  progress = (n: number, total: number) => {
    void n;
    void total;
  },
  data?: { observed: number[]; sigma: number[] },
): Result {
  const { method, params, noise, seed } = checkInput(spec);
  const exact = predict(method, params);
  let state = seed;
  const uniform = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return (state + 0.5) / 2 ** 32;
  };
  const sigma =
    data?.sigma ??
    exact.map((v) =>
      Math.hypot(
        (v * noise) / 100,
        method === "seismic" ? 0.2 : method === "tem" ? 0.0001 : 0.05,
      ),
    );
  const observed =
    data?.observed ??
    exact.map(
      (v, i) =>
        v +
        sigma[i] *
          Math.sqrt(-2 * Math.log(uniform())) *
          Math.sin(2 * Math.PI * uniform()),
    );
  if (
    observed.length !== exact.length ||
    sigma.length !== exact.length ||
    observed.some((x) => !Number.isFinite(x) || Math.abs(x) > 1e12) ||
    sigma.some((x) => !Number.isFinite(x) || x < 1e-12 || x > 1e12)
  )
    throw RangeError("data");
  const fits: Fit[] = [];
  if (invert) {
    const axes = limitsByMethod[method].map(([a, b, h], i) =>
      method === "tem" && i > 0
        ? [params[i]]
        : Array.from({ length: 1 + (b - a) / h }, (_, k) => a + k * h),
    );
    const total = axes.reduce((n, values) => n * values.length, 1);
    for (const a of axes[0])
      for (const b of axes[1])
        for (const c of axes[2]) {
          const p = [a, b, c],
            values = predict(method, p);
          const chi = values.reduce(
            (sum, v, i) => sum + ((observed[i] - v) / sigma[i]) ** 2,
            0,
          );
          fits.push({ params: p, values, chi });
          if (fits.length % Math.max(1, Math.floor(total / 40)) === 0)
            progress(fits.length, total);
        }
    fits.sort((a, b) => a.chi - b.chi);
  }
  return { observed, exact, sigma, fits: fits.slice(0, 3) };
}

const layeredRef = new Map<number, number[]>();
export function traverse(
  section: (x: number, z: number, v: number) => [number, number],
  h = 2.5,
) {
  if (![2.5, 1.25].includes(h)) throw RangeError("grid");
  const body = { center: 0, top: 0, rho: 100 };
  const ref = layeredRef.get(h) ?? potentials(body, h, () => [0.01, 0.01]);
  layeredRef.set(h, ref);
  const values = potentials(body, h, section);
  return values.map((y, i) => (100 * y) / ref[i]);
}
