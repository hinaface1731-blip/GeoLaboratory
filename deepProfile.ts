import { traverse, wenner } from "./forward.ts";
import { horizons, rock } from "./basin.ts";
import { parseWorld, intersection, type World } from "./spatial.ts";

// Resistivity measurements are invariant under uniform scaling of every length,
// including the geometric factor. Scale the numerical 10 m pitch to 50 m.
export function deepProfile(input: World, refine = true) {
  const w = parseWorld(input),
    v = w.volume;
  if (v.shape !== "cylinder" || v.line !== 200)
    throw RangeError("central cylinder section only");
  const factor = 5,
    left = Math.min(200, Math.max(0, w.basin.station - 300));
  const sand = rock(w.basin).rho;
  function solve(rho: number) {
    return traverse(
      (u, depth, height) => {
        const x = left + factor * u,
          z = factor * depth,
          dz = factor * height;
        const h = horizons(w.basin, Math.max(0, Math.min(800, x)));
        const gravel = Math.min(1, Math.max(0, (h.top - z) / dz));
        const basement = Math.min(1, Math.max(0, (z + dz - h.bed) / dz));
        const middle = Math.max(0, 1 - gravel - basement);
        const src = intersection(v, x, 200);
        const body = src
          ? Math.max(0, Math.min(z + dz, src.bed) - Math.max(z, src.top)) / dz
          : 0;
        const granite = Math.max(0, basement - body);
        return [
          gravel / 120 + middle / sand + granite / 850 + body / rho,
          1 / (gravel * 120 + middle * sand + granite * 850 + body * rho),
        ];
      },
      refine ? 1.25 : 2.5,
    );
  }
  const host = solve(850),
    full = v.bodyRho === 850 ? host : solve(v.bodyRho);
  return wenner.map(({ a, n }, i) => ({
    x: left + 50 * a + 75 * n,
    a: 50 * n,
    host: host[i],
    full: full[i],
    delta: 100 * (full[i] / host[i] - 1),
  }));
}
