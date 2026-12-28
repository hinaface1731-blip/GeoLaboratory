import { base, weights } from "../../key201.ts";
import { spacings, type ArrayType } from "../../sounding.ts";

export type Stack = { rho: number[]; h: number[] };
export const cases = {
  thin: {
    model: { rho: [100, 60, 400], h: [75, 1] },
    reference: { rho: [100, 400], h: [75] },
  },
  equiv: {
    model: { rho: [120, 10, 500], h: [70, 4] },
    reference: { rho: [120, 5, 500], h: [70, 2] },
  },
};

export function valid(v: unknown): v is Stack {
  if (!v || typeof v !== "object") return false;
  const { rho, h } = v as Stack;
  return (
    Array.isArray(rho) &&
    Array.isArray(h) &&
    rho.length >= 1 &&
    rho.length <= 12 &&
    h.length === rho.length - 1 &&
    rho.every((x) => Number.isFinite(x) && x >= 5 && x <= 1000) &&
    h.every((x) => Number.isFinite(x) && x >= 1 && x <= 150)
  );
}

// Same DC transform as sounding.ts. T is propagated up from the half-space.
function calculate({ rho, h }: Stack, array: ArrayType, ab: number[]) {
  const basement = rho[h.length];
  const f = (d: number) => {
    let sum = 0;
    for (let j = 0; j < base.length; j++) {
      const k = base[j] / d;
      let T = basement;
      for (let i = h.length - 1; i >= 0; i--) {
        const r = rho[i],
          u = Math.tanh(k * h[i]);
        T = (r * (T + r * u)) / (r + T * u);
      }
      sum += weights[j] * (T - basement);
    }
    return (basement + sum) / d;
  };
  return ab.map((p) => {
    const x = array === "W" ? p : 0.9 * p,
      y = array === "W" ? 2 * p : 1.1 * p;
    const a = (f(x) - f(y)) / (1 / x - 1 / y);
    if (!(a > 0 && Number.isFinite(a)))
      throw RangeError("Invalid apparent resistivity");
    return a;
  });
}
export function forward(model: Stack, array: ArrayType, ab = spacings) {
  if (
    !valid(model) ||
    !["W", "S"].includes(array) ||
    !ab.length ||
    !ab.every((p) => Number.isFinite(p) && p >= 1 && p <= 1000)
  )
    throw RangeError("VES domain");
  return calculate(model, array, ab);
}
export function sensitivity(
  model: Stack,
  array: ArrayType,
  parameter: keyof Stack,
  i: number,
) {
  if (
    !valid(model) ||
    !["W", "S"].includes(array) ||
    !["rho", "h"].includes(parameter) ||
    !Number.isInteger(i) ||
    i < 0 ||
    i >= model[parameter].length
  )
    throw RangeError("VES derivative");
  const step = 1e-4;
  // Small symmetric perturbations are allowed across UI bounds.
  const perturb = (d: number) => {
    const m = structuredClone(model);
    m[parameter][i] *= Math.exp(d);
    return calculate(m, array, spacings);
  };
  const plus = perturb(step),
    minus = perturb(-step);
  return plus.map((v, j) => Math.log(v / minus[j]) / (2 * step));
}
