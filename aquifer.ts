import { rock, horizons } from "./basin.ts";
import type { World } from "./spatial.ts";
// One metre strip, no recharge. A thin interface adds resistance but no storage.
export function aquifer({ basin: b, volume: v }: World, subdivisions = 1) {
  if (!Number.isInteger(subdivisions) || subdivisions < 1 || subdivisions > 100)
    throw RangeError("grid");
  const sand = rock(b),
    K = sand.hydraulicK;
  const west = horizons(b, 400 - 1e-9),
    east = horizons(b, 400);
  const overlap = Math.max(
    0,
    Math.min(west.bed, east.bed) - Math.max(west.top, east.top),
  );
  const jumpResistance = overlap > 0 ? v.seal / (K * overlap) : Infinity;
  const drop = 0.8 * b.gradient;
  let resistance = 0,
    storage = 0;
  const edges = [{ x: 0, resistance, storage }];
  const dx = 1 / subdivisions;
  for (let j = 1; j <= 800 * subdivisions; j++) {
    const h = horizons(b, (j - 0.5) * dx).h;
    resistance += dx / (K * h);
    storage += dx * h * sand.phi;
    if (j === 400 * subdivisions) {
      edges.push({ x: 400, resistance, storage });
      resistance += jumpResistance;
    }
    if (j % (5 * subdivisions) === 0)
      edges.push({ x: j / subdivisions, resistance, storage });
  }
  const discharge = drop / resistance;
  const profile = edges.map((e) => ({
    x: e.x,
    head: Number.isFinite(e.resistance) ? drop - discharge * e.resistance : 0,
    time: e.x === 0 ? 0 : discharge > 0 ? e.storage / discharge : Infinity,
  }));
  const chloride = discharge * sand.ions.chloride * 0.03545;
  return {
    profile,
    drop,
    overlap,
    discharge,
    chloride,
    jump: profile[80].head - profile[81].head,
    travel: profile.at(-1)!.time,
  };
}
