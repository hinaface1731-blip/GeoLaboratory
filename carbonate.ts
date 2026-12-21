import { rock, column, parseBasin, type Basin } from "./basin.ts";
// 25 °C. Log K from phreeqc.dat v3.7.3. mol/L ~ mol/kg water at this dilution.
const k1 = 10 ** -6.352,
  k2 = 10 ** -10.329,
  kw = 1e-14,
  ksp = 10 ** -8.48;
export function carbonate(
  logp: number,
  salt: number,
  ideal = false,
  fixedTotal?: number,
) {
  if (
    !Number.isFinite(logp) ||
    logp < -4 ||
    logp > -1.5 ||
    !Number.isFinite(salt) ||
    salt < 5 ||
    salt > 25 ||
    typeof ideal !== "boolean" ||
    (fixedTotal !== undefined &&
      (!Number.isFinite(fixedTotal) || fixedTotal < 0 || fixedTotal > 5))
  )
    throw RangeError("carbonate");
  const co2 = 10 ** (logp - 1.468);
  function balance(I: number) {
    const r = Math.sqrt(I),
      gamma = ideal ? 1 : 10 ** (-0.509 * (r / (1 + r) - 0.3 * I)),
      double = gamma ** 4;
    function species(pH: number) {
      const h = 10 ** -pH;
      const H = h / gamma,
        OH = kw / h / gamma,
        HCO3 = (k1 * co2) / h / gamma,
        CO3 = (k1 * k2 * co2) / h ** 2 / double;
      // Binding ratios relative to free Ca²⁺ and Na⁺, neutral γ = 1.
      const neutralRatio = 10 ** 3.224 * double ** 2 * CO3;
      const acidRatio = 10 ** (11.435 - 10.329) * double * HCO3;
      const Ca =
        fixedTotal === undefined
          ? ksp / (double ** 2 * CO3)
          : fixedTotal / 1000 / (1 + neutralRatio + acidRatio);
      const CaHCO3 = acidRatio * Ca,
        CaCO3 = neutralRatio * Ca;
      const sodiumRatio = 10 ** 1.27 * double * CO3,
        sodiumAcid = 10 ** -0.25 * gamma ** 2 * HCO3;
      const Na = salt / 1000 / (1 + sodiumRatio + sodiumAcid),
        NaCO3 = Na * sodiumRatio,
        NaHCO3 = Na * sodiumAcid;
      return {
        pH,
        H,
        OH,
        HCO3,
        CO3,
        Ca,
        CaHCO3,
        CaCO3,
        Na,
        NaCO3,
        NaHCO3,
        charge:
          H + 2 * Ca + CaHCO3 + Na - salt / 1000 - NaCO3 - OH - HCO3 - 2 * CO3,
        ionic:
          (salt / 1000 +
            Na +
            NaCO3 +
            CaHCO3 +
            H +
            OH +
            4 * Ca +
            HCO3 +
            4 * CO3) /
          2,
        si: Ca === 0 ? null : Math.log10((double ** 2 * CO3 * Ca) / ksp),
      };
    }
    let lo = 3,
      hi = 11;
    for (let n = 0; n < 50; n++) {
      const mid = (lo + hi) / 2;
      if (species(mid).charge > 0) lo = mid;
      else hi = mid;
    }
    return species((lo + hi) / 2);
  }
  let I = salt / 1000;
  for (let n = 0; n < 40; n++) {
    const q = balance(I);
    if (Math.abs(q.ionic - I) < 1e-12 && Math.abs(q.charge) < 1e-12)
      return {
        logp,
        salt,
        co2: co2 * 1000,
        pH: q.pH,
        calcium: (q.Ca + q.CaHCO3 + q.CaCO3) * 1000,
        freeCa: q.Ca * 1000,
        CaHCO3: q.CaHCO3 * 1000,
        CaCO3: q.CaCO3 * 1000,
        freeNa: q.Na * 1000,
        NaCO3: q.NaCO3 * 1000,
        NaHCO3: q.NaHCO3 * 1000,
        bicarbonate: q.HCO3 * 1000,
        carbonate: q.CO3 * 1000,
        ionic: q.ionic,
        charge: q.charge,
        si: q.si,
      };
    I = q.ionic;
  }
  throw RangeError("convergence");
}
export function solution(b: Basin, logp: number, ideal: boolean) {
  const salt = 5 + b.brine / 5;
  const eq = carbonate(logp, salt, ideal);
  const initial = column(b);
  const now = carbonate(logp, salt, ideal, initial.sand.ions.calcium);
  // GeoLab fills the volume freed by calcite with water, so solve for
  // reaction per initial litre given a concentration per final litre.
  const extent = eq.calcium / (1 - (eq.calcium * 0.1000869) / 2710);
  const proposed =
    extent > 2 ? null : parseBasin({ ...b, reaction: Math.round(extent * 10) });
  const after = proposed ? rock(proposed) : null;
  const dissolved =
    initial.layers.h * (0.34 - b.cement / 100) * extent * 0.1000869;
  return { eq, now, extent, proposed, initial, after, dissolved };
}
let pending: Basin | undefined;
export function submitReaction(b: Basin) {
  pending = parseBasin(b);
}
export function takeReaction() {
  const value = pending;
  pending = undefined;
  return value;
}
