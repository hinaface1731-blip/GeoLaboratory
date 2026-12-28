import {
  bodies,
  budget,
  core,
  drilling,
  fresh,
  interpret,
  line,
  methods,
  predictions,
  spent,
  validate,
  type Run,
  type Survey,
} from "../../expeditions.ts";

export const oreKey = "geolab-ore/1";
export const channels = methods("ore");
export const hypotheses = bodies("ore");
export const grid = predictions("ore");

export interface Ore {
  format: typeof oreKey;
  run: Run;
  plan: Survey[];
  stage: "plan" | "qc" | "infer" | "report";
  quality: "" | "none" | "review" | "consistent";
  uncertainty: "" | "location" | "magnetization" | "resolved";
  reason: string;
  conclusion: string;
}

export function freshOre(seed = 1): Ore {
  return {
    format: oreKey,
    run: fresh(seed),
    plan: [],
    stage: "plan",
    quality: "",
    uncertainty: "",
    reason: "",
    conclusion: "",
  };
}

export const price = (plan: Survey[]) =>
  plan.reduce((v, s) => v + channels[s.m].cost, 0);
export const funds = (s: Ore) => budget - spent("ore", s.run);
export function validateOre(value: unknown): Ore {
  const s = value as Ore;
  const fail = () => {
    throw new RangeError("Invalid ore expedition");
  };
  if (
    !s ||
    s.format !== oreKey ||
    !Array.isArray(s.plan) ||
    s.plan.length > 14 ||
    !["plan", "qc", "infer", "report"].includes(s.stage) ||
    !["", "none", "consistent", "review"].includes(s.quality) ||
    !["", "location", "magnetization", "resolved"].includes(s.uncertainty) ||
    typeof s.reason !== "string" ||
    s.reason.length > 800 ||
    typeof s.conclusion !== "string" ||
    s.conclusion.length > 2000
  )
    fail();
  const r = validate("ore", s.run);
  if (
    (s.stage !== "plan" && (s.plan.length || r.surveys.length < 2)) ||
    (s.stage !== "report" && (r.finished || s.conclusion)) ||
    (s.stage === "report" && (!s.reason.trim() || !s.uncertainty)) ||
    ((s.stage === "infer" || s.stage === "report") && !s.quality) ||
    (!r.surveys.length && r.prior !== r.model)
  )
    fail();
  validate("ore", { ...r, surveys: [...r.surveys, ...s.plan] });
  if (new Set(s.plan.map(({ m, p }) => m * 7 + p)).size !== s.plan.length)
    fail();
  return s;
}

export function acquire(s: Ore): Ore {
  if (validateOre(s).stage !== "plan" || !s.plan.length)
    throw new RangeError("Empty plan");
  const surveys = [...s.run.surveys, ...s.plan];
  return validateOre({
    ...s,
    run: { ...s.run, surveys },
    plan: [],
    stage: surveys.length >= 2 ? "qc" : "plan",
    quality: "",
    uncertainty: "",
    reason: "",
  });
}

// Consecutive readings at the same station and channel. No observations are censored.
export function evidence(s: Ore) {
  const { rows, chi, probs } = interpret("ore", s.run, grid);
  const best = Math.min(...chi);
  const order = chi.map((_, i) => i).sort((a, b) => chi[a] - chi[b]);
  const plausible = order.filter((i) => chi[i] - best <= 2);
  const uncertainty: Exclude<Ore["uncertainty"], ""> =
    plausible.length === 1
      ? "resolved"
      : new Set(plausible.map((i) => hypotheses[i].x)).size === 1
        ? "magnetization"
        : "location";
  const observations = rows.map(({ y, sigma, m, p, occurrence }, i) => {
    const previous = rows
      .slice(0, i)
      .reverse()
      .find((a) => a.m === m && a.p === p);
    const difference = previous
      ? Math.abs(y - previous.y) / (Math.SQRT2 * sigma)
      : null;
    const predicted = grid[s.run.model][m][p];
    return {
      x: line[p],
      m,
      y,
      sigma,
      occurrence,
      difference,
      predicted,
      residual: (y - predicted) / sigma,
    };
  });
  const checks = observations.flatMap((r) =>
    r.difference === null ? [] : [r.difference],
  );
  const quality: Exclude<Ore["quality"], ""> = !checks.length
    ? "none"
    : Math.max(...checks) > 2
      ? "review"
      : "consistent";
  // Marginalise over both possible magnetizations for each potential well.
  const hit = line.map((x) =>
    probs.reduce((p, w, i) => p + (core("ore", i, x) ? w : 0), 0),
  );
  return {
    observations,
    quality,
    chi,
    probs,
    order,
    plausible,
    uncertainty,
    hit,
  };
}

export const maxima = {
  methods: 15,
  network: 15,
  qc: 10,
  interpretation: 20,
  uncertainty: 15,
  well: 15,
  economy: 10,
};
export function oreReport(s: Ore) {
  if (validateOre(s).stage !== "report") throw new RangeError("No decision");
  const r = s.run;
  const data = evidence(s);
  const { observations, quality, plausible, uncertainty, hit } = data;
  const n = new Set(observations.map((o) => o.m)).size;
  const coverage = new Set(
    observations
      .filter((o) => hypotheses.some((h) => h.x === o.x))
      .map((o) => o.x),
  ).size;
  const supported = plausible.includes(r.model);
  const optimal = hit[r.point] >= Math.max(...hit) - 1e-10;
  const cautious = uncertainty !== "resolved" && s.uncertainty === uncertainty;
  const justified = r.finished ? optimal && hit[r.point] >= 0.5 : cautious;
  const score = {
    methods: n === 2 ? 15 : 5,
    network: coverage * 5,
    qc: s.quality === quality ? (quality === "none" ? 3 : 10) : 0,
    interpretation: supported ? (plausible.length < 6 ? 20 : 5) : 0,
    uncertainty: s.uncertainty === uncertainty ? 15 : 0,
    well: justified ? 15 : 0,
    economy:
      justified && supported && coverage >= 2 && n === 2
        ? Math.min(10, 4 + funds(s))
        : 0,
  };
  // Reveal the hidden body only after scoring the recorded decision.
  const { truth } = interpret("ore", r, grid);
  return {
    format: "geolab-ore-report/1",
    expedition: s,
    stations: line,
    channels,
    hypotheses,
    ...data,
    score,
    maxima,
    total: Object.values(score).reduce((a, b) => a + b),
    budget,
    spent: spent("ore", r),
    drillingCost: r.finished ? drilling : 0,
    truth,
    well: r.finished
      ? {
          x: line[r.point],
          depth: 150,
          intersection: core("ore", truth, line[r.point]),
        }
      : null,
  };
}
