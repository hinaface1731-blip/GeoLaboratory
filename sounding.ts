import { base, weights } from "./key201.ts";
export type ArrayType = "W" | "S";
export type Model = number[]; // rho1, rho2, rho3, h1, h2
export const limits = [1000, 1000, 1000, 150, 150];
export const presets: Record<string, Model> = {
  H: [100, 12, 450, 18, 42],
  K: [40, 600, 30, 18, 42],
  A: [15, 90, 700, 18, 42],
  Q: [600, 95, 10, 18, 42],
};
export const spacings = Array.from({ length: 25 }, (_, i) => 10 ** (i / 8));
export function valid(m: unknown): m is Model {
  return (
    Array.isArray(m) &&
    m.length === 5 &&
    m.every((v, i) => Number.isFinite(v) && v >= 5 && v <= limits[i])
  );
}
export function curve(model: Model, array: ArrayType, a = spacings) {
  if (
    !valid(model) ||
    !["W", "S"].includes(array) ||
    !a.length ||
    a.some((v) => !Number.isFinite(v) || v < 1 || v > 1000)
  )
    throw RangeError("VES domain");
  const [r, s, b, h, g] = model;
  // Subtract the zero-wavenumber value before the digital transform.
  function potential(distance: number) {
    let sum = 0;
    for (let i = 0; i < base.length; i++) {
      const k = base[i] / distance;
      const t = Math.tanh(k * g),
        u = Math.tanh(k * h);
      const layer = (s * (b + s * t)) / (s + b * t);
      sum += weights[i] * ((r * (layer + r * u)) / (r + layer * u) - b);
    }
    return (b + sum) / distance;
  }
  return a.map((p) => {
    const x = array === "W" ? p : p * 0.9,
      y = array === "W" ? 2 * p : p * 1.1;
    const value = (potential(x) - potential(y)) / (1 / x - 1 / y);
    if (!(value > 0 && Number.isFinite(value)))
      throw RangeError("VES response");
    return value;
  });
}
export function noisy(values: number[], sigma: number, seed: number) {
  if (
    !Number.isInteger(seed) ||
    seed < 1 ||
    seed > 9999 ||
    !(sigma >= 0.01 && sigma <= 0.1)
  )
    throw RangeError("noise");
  function draw() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return (seed + 0.5) / 2 ** 32;
  }
  return values.map(
    (v) =>
      v *
      Math.exp(
        sigma *
          Math.sqrt(-2 * Math.log(draw())) *
          Math.cos(2 * Math.PI * draw()),
      ),
  );
}
function squares(v: number[]) {
  return v.reduce((sum, x) => sum + x * x, 0);
}
export function evaluate(
  model: Model,
  array: ArrayType,
  data: number[],
  sigma: number,
  prior: Model,
  lambda: number,
) {
  if (
    !valid(prior) ||
    data.length !== spacings.length ||
    data.some((x) => !(Number.isFinite(x) && x > 0)) ||
    !(sigma >= 0.01 && sigma <= 0.1) ||
    !(lambda >= 0 && lambda <= 100)
  )
    throw RangeError("inversion");
  const pred = curve(model, array);
  const residual = pred.map((x, i) => Math.log(x / data[i]) / sigma);
  const penalty = lambda * squares(model.map((x, i) => Math.log(x / prior[i])));
  const misfit = squares(residual);
  return {
    model,
    pred,
    residual,
    misfit,
    penalty,
    objective: misfit + penalty,
    rms: Math.sqrt(misfit / data.length),
  };
}
// Gaussian elimination with partial pivoting. Rows include the right-hand side.
function solve(matrix: number[][]) {
  const n = matrix.length;
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let j = i + 1; j < n; j++)
      if (Math.abs(matrix[j][i]) > Math.abs(matrix[pivot][i])) pivot = j;
    [matrix[i], matrix[pivot]] = [matrix[pivot], matrix[i]];
    const d = matrix[i][i];
    if (Math.abs(d) < 1e-14) throw RangeError("singular");
    for (let k = i; k <= n; k++) matrix[i][k] /= d;
    for (let j = 0; j < n; j++)
      if (j !== i) {
        const c = matrix[j][i];
        for (let k = i; k <= n; k++) matrix[j][k] -= c * matrix[i][k];
      }
  }
  return matrix.map((row) => row[n]);
}
export function* invert(
  start: Model,
  array: ArrayType,
  data: number[],
  sigma: number,
  lambda: number,
  prior: Model = start,
) {
  prior = prior.slice();
  start = start.slice();
  data = data.slice();
  const score = (m: Model) => evaluate(m, array, data, sigma, prior, lambda);
  let state = score(start),
    damping = 1;
  yield state;
  for (let it = 0; it < 35; it++) {
    const { model, residual, objective } = state;
    const jac = model.map((x, j) => {
      const m = model.slice();
      const h = x > limits[j] * 0.999 ? -1e-4 : 1e-4;
      m[j] *= Math.exp(h);
      return score(m).residual.map((y, i) => (y - residual[i]) / h);
    });
    const dot = (a: number[], b: number[]) =>
      a.reduce((s, v, i) => s + v * b[i], 0);
    let accepted = false;
    for (let trial = 0; trial < 10; trial++) {
      const delta = solve(
        jac.map((col, i) => [
          ...jac.map((c, j) => dot(col, c) + (i === j ? lambda + damping : 0)),
          -dot(col, residual) - lambda * Math.log(model[i] / prior[i]),
        ]),
      );
      const scale = Math.max(1, ...delta.map((x) => Math.abs(x) / 0.8));
      const candidate = score(
        model.map((v, i) =>
          Math.max(5, Math.min(limits[i], v * Math.exp(delta[i] / scale))),
        ),
      );
      if (candidate.objective < objective) {
        state = candidate;
        yield state;
        if (objective - state.objective < 1e-6 * Math.max(1, objective))
          return "tolerance";
        damping = Math.max(1e-6, damping / 3);
        accepted = true;
        break;
      }
      damping *= 10;
    }
    if (!accepted) return "stalled";
  }
  return "limit";
}

// Logarithmic partial derivatives at one survey spacing.
// At box limits use a one-sided stencil, without changing the user's model.
export function sensitivities(model: Model, array: ArrayType, spacing: number) {
  if (!valid(model)) throw RangeError("sensitivity model");
  const h = 1e-4;
  return model.map((v, i) => {
    const left = model.slice(),
      right = model.slice();
    left[i] = Math.max(5, v * Math.exp(-h));
    right[i] = Math.min(limits[i], v * Math.exp(h));
    return (
      Math.log(
        curve(right, array, [spacing])[0] / curve(left, array, [spacing])[0],
      ) / Math.log(right[i] / left[i])
    );
  });
}
