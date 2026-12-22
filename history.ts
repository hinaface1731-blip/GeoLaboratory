import { horizons, column, type Basin } from "./basin.ts";
export type Order = "fold" | "fault";
export const duration = 5;
export const markerFraction = 5 / 7; // fifth lamina above the base in the basin view

// Event progress is dimensionless. All elevations are depths in the present datum.
// The depositional base stays fixed. Each deformation translates the whole stack.
export function restore(b: Basin, x: number, time: number, first: Order) {
  if (!Number.isFinite(time) || time < 0 || time > duration)
    throw RangeError("event");
  if (first !== "fold" && first !== "fault") throw RangeError("order");
  const f = horizons(b, x);
  const progress = (start: number) => Math.min(1, Math.max(0, time - start));
  const deposited = b.thickness * progress(0);
  const fold = f.fold * progress(first === "fold" ? 1 : 2);
  const throwNow = b.offset * progress(first === "fault" ? 1 : 2);
  const bed =
    time >= 3 ? f.bed : 22 + fold + (x >= 400 ? throwNow : 0) + b.thickness;
  const roof = time >= 1 ? bed - b.thickness : bed - deposited;
  const removed = f.removed * progress(3);
  const top = time >= 4 ? f.top : roof + removed;
  const surface = top * (1 - progress(4));
  const marker = bed - markerFraction * b.thickness;
  const state =
    deposited < markerFraction * b.thickness
      ? "pending"
      : marker < top - 1e-10
        ? "lost"
        : "present";
  return {
    bed,
    top,
    roof,
    removed,
    throwNow,
    fold,
    surface,
    marker,
    state,
    retained: bed - top,
    deposited,
  };
}

// Midpoint quadrature split at the fault. Cross-sectional areas per metre of strike.
export function budget(b: Basin, time: number, step = 1) {
  if (!Number.isInteger(step) || step < 1 || 400 % step !== 0)
    throw RangeError("step");
  let deposited = 0,
    retained = 0,
    removed = 0;
  for (let i = 0; i < 800; i += step) {
    const c = restore(b, i + step / 2, time, "fold");
    deposited += step * c.deposited;
    retained += step * c.retained;
    removed += step * c.removed;
  }
  return { deposited, retained, removed };
}

export function timelineCSV(b: Basin, first: Order) {
  const rows = [
    "first,stage,x_m,surface_z_m,sand_top_z_m,sand_base_z_m,deposited_m,retained_m,removed_m,marker,marker_z_m,final_porosity,final_saturated_water_m3_per_m2,final_sand_ohm_m,model_thickness_m,model_fold_m,model_offset_m,model_incision_m,model_cement_pct,model_brine_pct,model_reaction_tenths,model_gradient_permille,model_station_m",
  ];
  for (let time = 0; time <= duration; time++)
    for (let x = 0; x <= 800; x += 5) {
      const s = restore(b, x, time, first);
      const c = time === duration ? column(b, x) : null;
      rows.push(
        [
          first,
          time,
          x,
          s.surface,
          s.top,
          s.bed,
          s.deposited,
          s.retained,
          s.removed,
          s.state,
          s.state === "present" ? s.marker : "",
          c?.sand.phi,
          c?.water,
          c?.sand.rho,
          b.thickness,
          b.fold,
          b.offset,
          b.erosion,
          b.cement,
          b.brine,
          b.reaction,
          b.gradient,
          b.station,
        ]
          .map((v) => (typeof v === "number" ? Number(v.toFixed(8)) : v))
          .join(","),
      );
    }
  return rows.join("\r\n") + "\r\n";
}
