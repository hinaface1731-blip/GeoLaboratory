import { base, parseBasin, horizons, rock, G, type Basin } from "./basin.ts";
// Local orthogonal axes East, North, Down. Elevation is positive UP.
export const ranges = {
  bodyRho: [10, 5000, 10],
  seal: [0, 2000, 10],
  line: [0, 400, 5],
  relief: [0, 80, 1],
  plunge: [-20, 20, 1],
  east: [80, 720, 5],
  north: [80, 320, 5],
  depth: [270, 350, 5],
  radius: [15, 75, 5],
  contrast: [-2400, 1800, 10],
  susceptibility: [0, 100, 1],
  field: [20000, 70000, 500],
  inclination: [-90, 90, 1],
  declination: [-180, 180, 1],
  remanence: [0, 500, 5],
  remDip: [-90, 90, 1],
  remAzimuth: [-180, 180, 1],
  altitude: [0, 250, 5],
  separation: [5, 50, 5],
} as const;
export type SpatialKey = keyof typeof ranges;
export type Volume = Record<SpatialKey, number> & {
  shape: "sphere" | "cylinder";
};
export const initialVolume: Volume = {
  line: 200,
  bodyRho: 50,
  seal: 100,
  relief: 58,
  plunge: 12,
  east: 495,
  north: 200,
  depth: 270,
  radius: 70,
  contrast: 920,
  susceptibility: 52,
  field: 50000,
  inclination: 61,
  declination: 12,
  remanence: 65,
  remDip: -25,
  remAzimuth: -80,
  altitude: 10,
  separation: 10,
  shape: "sphere",
};
export type World = { basin: Basin; volume: Volume };
export const worldFormat = "geolab-world/1";
export function parseVolume(value: unknown) {
  const v = value as Volume;
  if (!v || !["sphere", "cylinder"].includes(v.shape))
    throw RangeError("shape");
  const out = { ...initialVolume, shape: v.shape };
  for (const name of Object.keys(ranges) as SpatialKey[]) {
    const [min, max, step] = ranges[name],
      a =
        name === "bodyRho" && v[name] === undefined
          ? initialVolume.bodyRho
          : v[name];
    if (!Number.isInteger(a) || a < min || a > max || (a - min) % step)
      throw RangeError(name);
    out[name] = a;
  }
  return out;
}
export function parseWorld(value: unknown): World {
  const v = value as World;
  if (!v) throw RangeError("world");
  return { basin: parseBasin(v.basin), volume: parseVolume(v.volume) };
}
export function readWorld(): World {
  let basin = { ...base },
    volume = { ...initialVolume };
  try {
    basin = parseBasin(
      JSON.parse(localStorage.getItem("geolab-basin/1") ?? "null"),
    );
  } catch {
    /* defaults */
  }
  try {
    volume = parseVolume(
      JSON.parse(localStorage.getItem(worldFormat) ?? "null"),
    );
  } catch {
    /* defaults */
  }
  return { basin, volume };
}
export function elevation(v: Volume, x: number, y: number) {
  const dy = (y - 200) / 200;
  const ridge = Math.exp(-(((x + 90 * dy - 270) / 173) ** 2));
  const hill = Math.exp(-(((x - 80 * dy - 640) / 114) ** 2));
  return (
    v.relief *
    Math.sin(Math.PI * dy * 0.5) ** 2 *
    (0.14 + 0.7 * ridge + 0.3 * hill + 0.065 * Math.sin(x / 34 + y / 51))
  );
}
export function sectionAt(w: World, x: number, y: number) {
  if (!Number.isFinite(y) || y < 0 || y > 400) throw RangeError("line");
  const { top, bed } = horizons(w.basin, x);
  const shift = ((y - 200) / 200) * w.volume.plunge;
  return {
    surface: -elevation(w.volume, x, y),
    top: top + shift,
    bed: bed + shift,
  };
}
export function intersection(v: Volume, x: number, y: number) {
  const q =
    v.radius ** 2 -
    (x - v.east) ** 2 -
    (v.shape === "cylinder" ? 0 : (y - v.north) ** 2);
  return q <= 0
    ? null
    : { top: v.depth - Math.sqrt(q), bed: v.depth + Math.sqrt(q) };
}
const rad = Math.PI / 180;
const mu0 = 4 * Math.PI * 1e-7;
const vector = (dip: number, az: number) => [
  Math.cos(rad * dip) * Math.sin(rad * az),
  Math.cos(rad * dip) * Math.cos(rad * az),
  Math.sin(rad * dip),
];
const dot = (a: number[], b: number[]) =>
  a.reduce((s, v, i) => s + v * b[i], 0);
export function fieldSolver(v: Volume) {
  const unit = vector(v.inclination, v.declination);
  const background = unit.map((d) => d * v.field);
  const rem = vector(v.remDip, v.remAzimuth);
  const sphere = v.shape === "sphere",
    chi = v.susceptibility * 0.001;
  const M = background.map(
    (b, i) =>
      ((chi * b * 1e-9) / mu0 + rem[i] * v.remanence * 0.01) /
      (1 + chi * (sphere ? 1 / 3 : i === 1 ? 0 : 0.5)),
  );
  const volume = sphere
    ? (4 * Math.PI * v.radius ** 3) / 3
    : Math.PI * v.radius ** 2;
  const order = sphere ? 3 : 2;
  // Isolated source contrast. Downward component of gravity, exact total-field anomaly.
  function at(x: number, y: number, z: number) {
    const disp = [x - v.east, sphere ? y - v.north : 0, z - v.depth];
    const r = Math.hypot(...disp);
    if (!Number.isFinite(r) || r <= v.radius)
      throw RangeError("observation must be outside source");
    const u = disp.map((d) => d / r),
      strength = (volume * (sphere ? 1 : 2)) / r ** order;
    const g = -1e5 * G * v.contrast * disp[2] * strength;
    const proj = dot(M, u);
    const B = u.map((d, i) =>
      !sphere && i === 1 ? 0 : 100 * strength * (order * proj * d - M[i]),
    );
    const total = Math.hypot(...B.map((a, i) => a + background[i]));
    const delta = (2 * dot(background, B) + dot(B, B)) / (total + v.field);
    return { g, B, delta, linear: dot(B, unit) };
  }
  return {
    M,
    at,
    sample(x: number, y: number) {
      const h = elevation(v, x, y) + v.altitude;
      const first = at(x, y, -h),
        second = at(x, y, -h - v.separation);
      return {
        x,
        y,
        h,
        ...first,
        gradT: (first.delta - second.delta) / v.separation,
        gradG: (1e4 * (first.g - second.g)) / v.separation,
      };
    },
  };
}
export function borehole(w: World) {
  const { basin: b, volume: v } = w;
  const x = b.station,
    y = v.line;
  const { surface, top, bed } = sectionAt(w, x, y);
  const hit = intersection(v, x, y);
  const sand = rock(b);
  const intervals = [
    { kind: 0, top: surface, bed: top, density: 2100, rho: 120 },
    { kind: 1, top, bed, density: sand.density, rho: sand.rho },
    { kind: 2, top: bed, bed: hit?.top ?? 440, density: 2700, rho: 850 },
    ...(hit
      ? [
          { kind: 3, ...hit, density: 2700 + v.contrast, rho: v.bodyRho },
          { kind: 2, top: hit.bed, bed: 440, density: 2700, rho: 850 },
        ]
      : []),
  ];
  return {
    intervals: intervals.map((a) => ({
      ...a,
      from: a.top - surface,
      to: a.bed - surface,
    })),
    hit,
    sand,
    surface,
  };
}
export const gridX = Array.from({ length: 81 }, (_, i) => 10 * i);
export const gridY = Array.from({ length: 41 }, (_, i) => 10 * i);
export function survey(v: Volume) {
  const { sample } = fieldSolver(v);
  return {
    map: gridY.map((y) => gridX.map((x) => sample(x, y))),
    line: gridX.map((x) => sample(x, v.line)),
  };
}
export class Revisions<T> {
  private past: T[] = [];
  private future: T[] = [];
  current: T;
  constructor(current: T) {
    this.current = structuredClone(current);
  }
  get canUndo() {
    return this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }
  save(next: T) {
    if (JSON.stringify(next) === JSON.stringify(this.current)) return;
    this.past.push(this.current);
    if (this.past.length > 60) this.past.shift();
    this.current = structuredClone(next);
    this.future = [];
  }
  undo() {
    if (this.canUndo) {
      this.future.push(this.current);
      this.current = this.past.pop()!;
    }
    return structuredClone(this.current);
  }
  redo() {
    if (this.canRedo) {
      this.past.push(this.current);
      this.current = this.future.pop()!;
    }
    return structuredClone(this.current);
  }
}
