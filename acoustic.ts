import { borehole, gridX, type World } from "./spatial.ts";
export const acousticBounds = {
  frequency: [10, 100, 5],
  cover: [1200, 3000, 50],
  matrix: [4000, 6500, 50],
  fluid: [1300, 1800, 10],
  granite: [4000, 7000, 50],
  source: [1500, 8000, 50],
} as const;
export type Acoustic = Record<keyof typeof acousticBounds, number>;
export const velocities: Acoustic = {
  frequency: 35,
  cover: 1850,
  matrix: 5800,
  fluid: 1500,
  granite: 5500,
  source: 6250,
};
export function parseAcoustic(input: unknown) {
  const out = { ...velocities };
  for (const k of Object.keys(out) as (keyof Acoustic)[]) {
    const [min, max, step] = acousticBounds[k],
      v = (input as Acoustic)?.[k];
    if (!Number.isInteger(v) || v < min || v > max || (v - min) % step)
      throw RangeError(k);
    out[k] = v;
  }
  return out;
}
export function ricker(time: number, hz: number) {
  const u = (Math.PI * time * hz) ** 2;
  return (1 - 2 * u) * Math.exp(-u);
}
export function reflectivity(z1: number, z2: number) {
  if (!Number.isFinite(z1 + z2) || z1 <= 0 || z2 <= 0)
    throw RangeError("impedance");
  return (z2 - z1) / (z1 + z2);
}
export const dt = 0.0005;
export function synthetic(w: World, settings: Acoustic) {
  const a = parseAcoustic(settings),
    log = borehole(w);
  const phi = log.sand.phi;
  const vp = [
    a.cover,
    1 / ((1 - phi) / a.matrix + phi / a.fluid),
    a.granite,
    a.source,
  ];
  const layers = log.intervals.map((h) => ({
    ...h,
    vp: vp[h.kind],
    Z: vp[h.kind] * h.density,
  }));
  let time = 0;
  const events = layers.slice(0, -1).map((layer, i) => {
    time += (2 * (layer.to - layer.from)) / layer.vp;
    return { time, coefficient: reflectivity(layer.Z, layers[i + 1].Z), layer };
  });
  const trace = new Float64Array(1201);
  for (const e of events) {
    for (
      let i = Math.max(0, Math.floor((e.time - 3 / a.frequency) / dt));
      i < trace.length && i * dt < e.time + 3 / a.frequency;
      i++
    )
      trace[i] += e.coefficient * ricker(i * dt - e.time, a.frequency);
  }
  return { trace, events, layers };
}
export function seismicLine(w: World, a: Acoustic) {
  return gridX.map((station) =>
    synthetic({ ...w, basin: { ...w.basin, station } }, a),
  );
}
