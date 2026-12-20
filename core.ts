function positive(...xs: number[]) {
  if (xs.some((x) => !(x > 0 && Number.isFinite(x))))
    throw RangeError("positive finite input required");
}
export function ohm(u: number, r: number) {
  positive(u, r);
  return { i: u / r, p: (u * u) / r };
}
export function field(a: number, r: number, i: number) {
  positive(a, r, i);
  return (r * i) / (2 * Math.PI * a);
}
export function ves(a: number, r: number, h: number, b: number) {
  positive(a, r, h, b);
  const k = (b - r) / (b + r);
  if (Math.abs(k) > 0.99) throw RangeError("contrast");
  let s = 1;
  for (let n = 1, p = k; Math.abs(p) > 1e-14; n++, p *= k) {
    const z = (2 * n * h) / a;
    s += 4 * p * (1 / Math.hypot(1, z) - 1 / Math.hypot(2, z));
  }
  return r * s;
}
export function skin(f: number, r: number) {
  positive(f, r);
  return Math.sqrt(r / (4e-7 * Math.PI ** 2 * f));
}
export function mt(f: number, r: number, h: number, b: number) {
  positive(f, r, h, b);
  const d = (2 * h) / skin(f, r),
    k =
      ((Math.sqrt(b) - Math.sqrt(r)) / (Math.sqrt(b) + Math.sqrt(r))) *
      Math.exp(-d);
  const x = k * Math.cos(d),
    y = -k * Math.sin(d);
  return {
    rho: (r * ((1 + x) ** 2 + y * y)) / ((1 - x) ** 2 + y * y),
    phase: 45 + (180 / Math.PI) * Math.atan2(2 * y, 1 - k * k),
  };
}
export function inverse(wide: boolean, seed: number) {
  const freqs = wide ? [0.1, 1, 10, 100, 1000, 10000] : [0.1, 1, 10];
  const data = freqs.map((f) => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return (
      mt(f, 20, 100, 300).rho *
      Math.exp(0.05 * Math.sqrt(12) * (seed / 2 ** 32 - 0.5))
    );
  });
  const models = [];
  for (let h = 40; h <= 200; h += 5)
    for (let r = 8; r <= 40; r++) {
      const pred = freqs.map((f) => mt(f, r, h, 300).rho);
      const residual = pred.map((p, i) => Math.log(p / data[i]) / 0.05);
      const rms = Math.sqrt(
        residual.reduce((s, v) => s + v * v, 0) / data.length,
      );
      models.push({ r, h, pred, residual, rms });
    }
  models.sort((a, b) => a.rms - b.rms);
  return { freqs, data, models };
}
// Impedance divided by sqrt(i omega mu), starting at the half-space.
export function layeredMT(f: number, rho: number[], h: number[]) {
  if (!rho.length || rho.length !== h.length + 1)
    throw RangeError("layer count");
  positive(f, ...rho, ...h);
  let re = Math.sqrt(rho[rho.length - 1]),
    im = 0;
  for (let j = h.length - 1; j >= 0; j--) {
    const z = Math.sqrt(rho[j]),
      den = (re + z) ** 2 + im ** 2;
    const u = (re * re + im * im - z * z) / den,
      v = (2 * z * im) / den;
    const d = (2 * h[j]) / skin(f, rho[j]),
      e = Math.exp(-d);
    const x = e * (u * Math.cos(d) + v * Math.sin(d)),
      y = e * (v * Math.cos(d) - u * Math.sin(d));
    const q = z / ((1 - x) ** 2 + y * y);
    re = q * (1 - x * x - y * y);
    im = q * 2 * y;
  }
  return {
    rho: re ** 2 + im ** 2,
    phase: 45 + (Math.atan2(im, re) * 180) / Math.PI,
  };
}

// Surface source A and sink B in an isotropic half-space, z positive down.
// x, z, half-spacing in m. Resistivity in Ω·m, injected current in A.
export function dipoleField(
  x: number,
  z: number,
  half = 20,
  rho = 100,
  current = 1,
) {
  positive(half, rho, current);
  if (!Number.isFinite(x) || !Number.isFinite(z) || z < 0)
    throw RangeError("coordinates");
  const a = Math.hypot(x + half, z),
    b = Math.hypot(x - half, z);
  if (!a || !b) throw RangeError("electrode singularity");
  const k = (rho * current) / (2 * Math.PI);
  const potential = k * (1 / a - 1 / b);
  const ex = k * ((x + half) / a ** 3 - (x - half) / b ** 3);
  const ez = k * z * (1 / a ** 3 - 1 / b ** 3);
  return { potential, ex, ez, strength: Math.hypot(ex, ez) };
}
