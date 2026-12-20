import { traverse, wenner } from "./forward.ts";
import { column, horizons, rock, type Basin } from "./basin.ts";
import { curve } from "./sounding.ts";
export function compareProfile(b: Basin) {
  const left = Math.max(0, Math.min(680, b.station - 60));
  const sand = rock(b).rho;
  const full = traverse((u, z, dz) => {
    const x = Math.max(0, Math.min(800, u + left));
    const h = horizons(b, x);
    const gravel = Math.max(0, Math.min(1, (h.top - z) / dz));
    const granite = Math.max(0, Math.min(1, (z + dz - h.bed) / dz));
    const middle = 1 - gravel - granite;
    return [
      gravel / 120 + middle / sand + granite / 850,
      1 / (gravel * 120 + middle * sand + granite * 850),
    ];
  });
  return wenner.map(({ a, n }, i) => {
    const x = left + 10 * a + 15 * n;
    const local = curve(column(b, x).electric, "W", [n * 10])[0];
    return {
      x,
      a: n * 10,
      full: full[i],
      local,
      difference: 100 * (full[i] / local - 1),
    };
  });
}
