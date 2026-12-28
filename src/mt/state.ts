import { defaults, rLimits, hLimits, type Settings } from "./model.ts";
export interface State extends Settings {
  source: "target" | "basin";
  guess: "one" | "many" | "";
}
export const initial: State = { ...defaults, source: "target", guess: "" };
export const storageKey = "geolab-mt/1";
export function parseMT(raw: unknown): State {
  const c = raw as State;
  const allowed: Partial<Record<keyof State, (string | number)[]>> = {
    source: ["target", "basin"],
    guess: ["", "one", "many"],
    data: ["joint", "rho", "phase"],
    band: ["mt", "amt", "full"],
    noise: [0.5, 1, 2],
    shift: [0.8, 1, 1.25],
    seed: [42, 43, 44],
    lambda: [0, 3, 30],
  };
  for (const key of Object.keys(allowed) as (keyof typeof allowed)[]) {
    if (!c || !allowed[key]!.includes(c[key] as string | number))
      throw RangeError(key);
  }
  function pair(p: State["start"]) {
    if (
      !p ||
      !Number.isFinite(p.r) ||
      !Number.isFinite(p.h) ||
      p.r < rLimits[0] ||
      p.r > rLimits[1] ||
      p.h < hLimits[0] ||
      p.h > hLimits[1]
    )
      throw RangeError("MT model");
    return { r: p.r, h: p.h };
  }
  const { source, guess, band, data, noise, shift, seed, lambda } = c;
  return {
    source,
    guess,
    band,
    data,
    noise,
    shift,
    seed,
    lambda,
    start: pair(c.start),
    prior: pair(c.prior),
  };
}
