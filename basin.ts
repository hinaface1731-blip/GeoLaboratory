import { layeredMT } from "./core.ts";
import { curve, spacings, type Model } from "./sounding.ts";

// x east and z down in metres. Local synthetic transect, no geographic CRS.
export const bounds = {
  station: [0, 800, 5],
  thickness: [50, 85, 1],
  fold: [0, 14, 1],
  offset: [0, 45, 1],
  erosion: [0, 24, 1],
  cement: [1, 16, 1],
  brine: [0, 100, 1],
  reaction: [0, 20, 1],
  gradient: [0, 20, 1],
} as const;
export type Parameter = keyof typeof bounds;
export type Basin = Record<Parameter, number>;
export const base: Basin = {
  station: 275,
  thickness: 64,
  fold: 11,
  offset: 32,
  erosion: 17,
  cement: 7,
  brine: 25,
  reaction: 10,
  gradient: 4,
};
export function parseBasin(raw: unknown): Basin {
  if (!raw || typeof raw !== "object") throw RangeError("model");
  const parsed = { ...base };
  for (const name of Object.keys(bounds) as Parameter[]) {
    const [min, max, step] = bounds[name],
      v = (raw as Basin)[name];
    if (!Number.isInteger(v) || v < min || v > max || (v - min) % step !== 0)
      throw RangeError(name);
    parsed[name] = v;
  }
  return parsed;
}
export function horizons(b: Basin, x: number) {
  if (!Number.isFinite(x) || x < 0 || x > 800) throw RangeError("station");
  const fold = -b.fold * Math.cos((2 * Math.PI * (x - 240)) / 530);
  const shift = fold + (x >= 400 ? b.offset : 0);
  const roof = 22 + shift;
  const bed = roof + b.thickness;
  const cut = 22 + b.erosion * Math.exp(-(((x - 305) / 135) ** 2));
  const top = Math.max(roof, cut);
  return { roof, top, bed, removed: top - roof, h: bed - top, shift, fold };
}
// Quartz 66% of total rock volume. Cement occupies original pore space.
// Reaction extent in mol per m³ of initial pore water. Added volume is filled
// with pure water. No ion pairing, activity or kinetic calculation.
export function rock(b: Basin) {
  const pore0 = 0.34 - b.cement / 100;
  const dissolved = (b.reaction / 10) * pore0;
  const cement = b.cement / 100 - (dissolved * 0.1000869) / 2710;
  const phi = 0.34 - cement;
  const sodium = ((5 + (20 * b.brine) / 100) * pore0) / phi;
  const calcium = dissolved / phi;
  const ions = { sodium, chloride: sodium, calcium, bicarbonate: 2 * calcium };
  const conductivity =
    1e-4 *
    (50 * ions.sodium +
      76.2 * ions.chloride +
      119.1 * ions.calcium +
      44.3 * ions.bicarbonate);
  const rho = 1 / (conductivity * phi ** 2);
  const density = 0.66 * 2650 + cement * 2710 + phi * 1000;
  const hydraulicK = 1e-5; // assigned independently of electrical conductivity
  const q = (hydraulicK * b.gradient) / 1000;
  return {
    phi,
    cement,
    dissolved,
    ions,
    conductivity,
    rho,
    density,
    hydraulicK,
    q,
  };
}
export function column(b: Basin, x = b.station) {
  const layers = horizons(b, x),
    sand = rock(b);
  const electric: Model = [120, sand.rho, 850, layers.top, layers.h];
  return {
    layers,
    sand,
    electric,
    water: layers.h * sand.phi,
    discharge: layers.h * sand.q * 86400,
    calcite: layers.h * sand.cement * 2710,
  };
}
export const frequencies = Array.from(
  { length: 25 },
  (_, i) => 10 ** (i / 4 - 2),
);
export function response(b: Basin) {
  const c = column(b),
    m = c.electric;
  return {
    ...c,
    ves: curve(m, "W", spacings),
    mt: frequencies.map((f) => layeredMT(f, m.slice(0, 3), m.slice(3))),
  };
}
export const G = 6.6743e-11;
// Exact vertical attraction (mGal, positive downward) of a rectangular
// infinite-strike prism. Observation at (station,0) on the surface.
function primitive(x: number, z: number) {
  if (x === 0) return 0;
  return x * Math.log(x * x + z * z) + 2 * z * Math.atan2(x, z);
}
export function prism(
  station: number,
  left: number,
  right: number,
  top: number,
  bottom: number,
  contrast: number,
) {
  if (
    ![station, left, right, top, bottom, contrast].every(Number.isFinite) ||
    left >= right ||
    top < 0 ||
    bottom < top
  )
    throw RangeError("prism");
  const a = left - station,
    b = right - station;
  return (
    G *
    1e5 *
    contrast *
    (primitive(b, bottom) -
      primitive(a, bottom) -
      primitive(b, top) +
      primitive(a, top))
  );
}
export const stations = Array.from({ length: 161 }, (_, i) => 5 * i);
export function gravity(b: Basin, locations = stations, n = 200) {
  if (!Number.isInteger(n) || n < 2 || n > 4000 || n % 2)
    throw RangeError("mesh");
  const dx = 800 / n,
    density = rock(b).density;
  const cells = Array.from({ length: n }, (_, i) =>
    horizons(b, dx * (i + 0.5)),
  );
  // Constant reference column: 22 m of cover and 64 m of sandstone.
  // Both sections replace identical basement inside x = 0...800 m.
  return locations.map((x) => {
    let g = 0;
    for (let i = 0; i < n; i++) {
      const c = cells[i],
        a = i * dx,
        d = (i + 1) * dx;
      g +=
        prism(x, a, d, 0, c.top, 2100 - 2700) +
        prism(x, a, d, c.top, c.bed, density - 2700);
    }
    return (
      g -
      prism(x, 0, 800, 0, 22, 2100 - 2700) -
      prism(x, 0, 800, 22, 86, 2250 - 2700)
    );
  });
}

// Search only the admissible mixing fractions. The target is sandstone
// resistivity, not the apparent resistivity of a layered column.
export function matchWater(model: Basin, reference: Basin) {
  const target = rock(reference).rho;
  const error = (brine: number) =>
    Math.abs(rock({ ...model, brine }).rho / target - 1);
  const [lo, hi, step] = bounds.brine;
  let best: number = lo;
  for (let f: number = lo + step; f <= hi; f += step)
    if (error(f) < error(best)) best = f;
  return {
    brine: best,
    error: error(best),
    reachable:
      target >= rock({ ...model, brine: hi }).rho &&
      target <= rock({ ...model, brine: lo }).rho,
  };
}
