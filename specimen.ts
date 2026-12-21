import { ohm } from "./core.ts";
export function plug(
  volts: number,
  lengthCm: number,
  areaCm2: number,
  rho: number,
) {
  if (
    ![volts, lengthCm, areaCm2, rho].every((a) => a > 0 && Number.isFinite(a))
  )
    throw RangeError("core");
  const length = lengthCm * 0.01,
    area = areaCm2 * 0.0001;
  const resistance = (rho * length) / area;
  const { i, p } = ohm(volts, resistance);
  if (![i, p, resistance].every((a) => Number.isFinite(a) && a > 0))
    throw RangeError("scale");
  return { i, p, resistance, length, area };
}
export function archie(water: number, phi: number, saturation: number) {
  if (
    ![phi, saturation].every((a) => a > 0 && a <= 1) ||
    !Number.isFinite(water) ||
    water <= 0
  )
    throw RangeError("pores");
  const rho = water / (phi * saturation) ** 2;
  if (!Number.isFinite(rho)) throw RangeError("scale");
  return rho;
}
export type Layout = { A: number; B: number; M: number; N: number };
export function electrodes(
  { A, B, M, N }: Layout,
  rho: number,
  current: number,
) {
  const points = [A, B, M, N];
  if (!points.every(Number.isFinite) || new Set(points).size !== 4)
    throw RangeError("spacing");
  if (![rho, current].every((n) => Number.isFinite(n) && n > 0))
    throw RangeError("source");
  const d = (x: number) => 1 / Math.abs(x - A) - 1 / Math.abs(x - B);
  const geom = d(M) - d(N);
  const scale = Math.max(
    ...points.map((x) => Math.abs(x - A)),
    ...points.map((x) => Math.abs(x - B)),
  );
  if (
    !Number.isFinite(geom) ||
    !Number.isFinite(scale) ||
    Math.abs(geom) * scale < 1e-10
  )
    throw RangeError("geometry");
  const factor = (2 * Math.PI) / geom;
  const potential = (x: number, z = 0) =>
    ((rho * current) / (2 * Math.PI)) *
    (1 / Math.hypot(x - A, z) - 1 / Math.hypot(x - B, z));
  const vm = potential(M),
    vn = potential(N),
    delta = vm - vn,
    apparent = (factor * delta) / current;
  if (![factor, vm, vn, delta, apparent].every(Number.isFinite))
    throw RangeError("scale");
  return { factor, vm, vn, delta, apparent, potential };
}
export function laminate(first: number, second: number, fraction: number) {
  if (
    ![first, second].every((n) => Number.isFinite(n) && n > 0) ||
    !(fraction >= 0 && fraction <= 1)
  )
    throw RangeError("layers");
  const parallel = 1 / (fraction / first + (1 - fraction) / second);
  const normal = fraction * first + (1 - fraction) * second;
  return { parallel, normal, anisotropy: Math.sqrt(normal / parallel) };
}
