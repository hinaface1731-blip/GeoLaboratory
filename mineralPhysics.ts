import { cleanModal, modalDensity, type Modal } from "./modalDensity.ts";
import { ranges } from "./spatial.ts";
export function scratch(a: string, b: string) {
  function endpoints(h: string) {
    const [lo, hi = lo, ...rest] = h.split("–").map(Number);
    if (rest.length || !(lo >= 1 && lo <= hi && hi <= 10))
      throw RangeError("Mohs");
    return { lo, hi };
  }
  const x = endpoints(a),
    y = endpoints(b);
  return x.lo > y.hi ? 1 : y.lo > x.hi ? -1 : 0;
}
export function mix(a: number, b: number, x: number, phi: number) {
  if (
    ![a, b, x, phi].every(Number.isFinite) ||
    a <= 0 ||
    b <= 0 ||
    x < 0 ||
    x > 1 ||
    phi < 0 ||
    phi >= 1
  )
    throw RangeError("mixture");
  const grains = a * x + b * (1 - x);
  const mass = (a * x) / grains;
  const bulk = grains * (1 - phi) + 1000 * phi;
  const contrast = bulk - 2700;
  const [min, max, step] = ranges.contrast;
  return {
    grains,
    mass,
    bulk,
    contrast,
    transfer:
      contrast < min || contrast > max
        ? null
        : step * Math.round(contrast / step),
  };
}
import { properties } from "./mineralData.ts";
export type Recipe =
  | Modal
  | {
      a: string;
      b: string;
      solidPercent: number;
      porePercent: number;
    };
export const recipeKey = "geolab-minerals/1";
function density(key: string) {
  if (
    typeof key !== "string" ||
    !/^[a-z]{3,18}$/.test(key) ||
    Object.hasOwn(Object.prototype, key)
  )
    throw RangeError("mineral");
  return properties(key, (ru) => ru).density;
}
export function recipeContrast(r: Recipe) {
  if ("kind" in r) {
    const contrast = modalDensity(r).transfer;
    if (contrast === null) throw RangeError("contrast");
    return contrast;
  }
  const { a, b, solidPercent, porePercent } = r;
  if (
    !Number.isInteger(solidPercent) ||
    typeof porePercent !== "number" ||
    !Number.isInteger(porePercent * 10) ||
    porePercent > 60
  )
    throw RangeError("fraction");
  const contrast = mix(
    density(a),
    density(b),
    solidPercent / 100,
    porePercent / 100,
  ).transfer;
  if (contrast === null) throw RangeError("contrast");
  return contrast;
}
export function parseRecipe(value: unknown, expected: number): Recipe | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "object" || Array.isArray(value))
    throw RangeError("recipe");
  if ("kind" in value) {
    const r = cleanModal(value as Modal);
    if (recipeContrast(r) !== expected)
      throw RangeError("inconsistent density");
    return r;
  }
  const { a, b, solidPercent, porePercent } = value as Exclude<Recipe, Modal>;
  const r = { a, b, solidPercent, porePercent };
  if (recipeContrast(r) !== expected) throw RangeError("inconsistent density");
  return r;
}
export function savedRecipe(expected: number) {
  try {
    return parseRecipe(
      JSON.parse(localStorage.getItem(recipeKey) ?? "null"),
      expected,
    );
  } catch {
    return null;
  }
}
let pending: Recipe | undefined;
export function applyDensity(recipe: Recipe) {
  recipeContrast(recipe);
  pending = { ...recipe };
}
export function takeDensity() {
  const result = pending;
  pending = undefined;
  return result;
}
