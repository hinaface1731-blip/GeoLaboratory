import { classify, type Mode, groups } from "./qap.ts";
import { ranges } from "./spatial.ts";
export type Modal = {
  kind: "qapf";
  mode: Mode;
  rho: number[];
  porePercent: number;
  fluid: number;
  k: number;
};
export const modalKey = "geolab.modal.v1";
export const defaultRho = [2650, 2560, 2700, 2600, 3000];
export function modalDensity(d: Modal) {
  const { mode, rho, porePercent, fluid, k } = d;
  const c = classify(mode);
  if (
    d.kind !== "qapf" ||
    "error" in c ||
    !Array.isArray(rho) ||
    rho.length !== 5 ||
    !Array.from(rho).every(
      (x) => Number.isInteger(x) && x >= 1000 && x <= 10000,
    ) ||
    !Number.isInteger(porePercent * 10) ||
    typeof porePercent !== "number" ||
    porePercent < 0 ||
    porePercent > 60 ||
    !Number.isInteger(fluid) ||
    fluid < 0 ||
    fluid > 1500 ||
    !Number.isInteger(k) ||
    k < 0 ||
    k > mode.u
  )
    throw RangeError("modal density");
  const { q, a, p, f, m, u } = mode;
  const total = c.total;
  const phi = porePercent / 100;
  function at(i: number) {
    const counts = [q, a + u - i, p + i, f, m];
    const grains = counts.reduce((s, n, j) => s + n * rho[j], 0) / total;
    const dry = grains * (1 - phi),
      bulk = dry + phi * fluid;
    return { grains, dry, bulk };
  }
  const values = at(k),
    ends = [at(0).bulk, at(u).bulk];
  const delta = values.bulk - 2700;
  const [min, max, step] = ranges.contrast;
  const selected = classify({ ...mode, a: a + u - k, p: p + k, u: 0 });
  if ("error" in selected) throw RangeError("allocation");
  return {
    ...values,
    low: Math.min(...ends),
    high: Math.max(...ends),
    ids: selected.ids,
    delta,
    transfer:
      delta < min || delta > max ? null : step * Math.round(delta / step),
  };
}
export function cleanModal(d: Modal): Modal {
  modalDensity(d);
  return {
    kind: "qapf",
    mode: Object.fromEntries(
      [...groups, "an" as const].map((x) => [x, d.mode[x]]),
    ) as Mode,
    rho: [...d.rho],
    porePercent: d.porePercent,
    fluid: d.fluid,
    k: d.k,
  };
}
let editing: Modal | undefined;
export function editModal(d: Modal) {
  editing = cleanModal(d);
}
export function takeModal() {
  const d = editing;
  editing = undefined;
  return d;
}
