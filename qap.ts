export const groups = ["q", "a", "p", "f", "m", "u"] as const;
export type Mode = Record<(typeof groups)[number], number> & {
  an: number | null;
};
type Field = {
  id: string;
  bottom: number;
  top: number;
  left: number;
  right: number;
  foid: boolean;
};
function band(
  bottom: number,
  top: number,
  ids: string[],
  edges = [0, 10, 35, 65, 90, 100],
  foid = false,
): Field[] {
  return ids.map((id, i) => ({
    id,
    bottom,
    top,
    left: edges[i],
    right: edges[i + 1],
    foid,
  }));
}
// BGS RR/99/006, fig. 12. Coordinates are normalized Q (or F) and P/(A+P).
export const fields = [
  ...band(90, 100, ["1a"], [0, 100]),
  ...band(60, 90, ["1b"], [0, 100]),
  ...band(20, 60, ["2", "3a", "3b", "4", "5"]),
  ...band(5, 20, ["6*", "7*", "8*", "9*", "10*"]),
  ...band(0, 5, ["6", "7", "8", "9", "10"]),
  ...band(0, 10, ["6′", "7′", "8′", "9′", "10′"], undefined, true),
  ...band(10, 60, ["11", "12", "13", "14"], [0, 10, 50, 90, 100], true),
  ...band(60, 100, ["15"], [0, 100], true),
];
export function classify(mode: Mode) {
  if (
    !mode ||
    groups.some(
      (k) =>
        !Number.isInteger(mode[k]) ||
        mode[k] < 0 ||
        mode[k] > (k === "u" ? 1000 : 1000000),
    ) ||
    !(
      mode.an === null ||
      (Number.isFinite(mode.an) && mode.an >= 5 && mode.an <= 100)
    )
  )
    return { error: "range" } as const;
  const { q, a, p, f, m, u } = mode;
  const feld = a + p + u,
    sum = q + f + feld,
    total = sum + m;
  if (!total) return { error: "empty" } as const;
  if (q && f) return { error: "pair" } as const;
  if (m * 10 >= 9 * total) return { error: "ultra" } as const;
  const height = 100 * (q + f),
    hits = new Set<string>();
  let boundary = false;
  for (let k = 0; k <= u; k++) {
    const x = 100 * (p + k);
    const at = fields.filter(
      (b) =>
        b.foid === f > 0 &&
        b.bottom * sum <= height &&
        height <= b.top * sum &&
        b.left * feld <= x &&
        x <= b.right * feld,
    );
    if (at.length > 1) boundary = true;
    at.forEach((b) => hits.add(b.id));
  }
  return {
    total,
    sum,
    feld,
    z: height / sum,
    mafic: (100 * m) / total,
    lo: feld ? (100 * p) / feld : null,
    hi: feld ? (100 * (p + u)) / feld : null,
    ids: [...hits],
    boundary,
  };
}
export function names(
  id: string,
  an: number | null,
  m: number,
  t: (ru: string, en: string) => string,
): string[] {
  const dict: Record<string, string> = {
    "1a": t("кварцолит", "quartzolite"),
    "1b": t("богатая кварцем гранитоидная порода", "quartz-rich granitic rock"),
    "2": t("щелочнополевошпатовый гранит", "alkali feldspar granite"),
    "3a": t("сиеногранит", "syenogranite"),
    "3b": t("монцогранит", "monzogranite"),
    "4": t("гранодиорит", "granodiorite"),
    "5": t("тоналит", "tonalite"),
    "6": t("щелочнополевошпатовый сиенит", "alkali feldspar syenite"),
    "7": t("сиенит", "syenite"),
    "8": t("монцонит", "monzonite"),
    "11": t("фоидовый сиенит", "foid syenite"),
    "12": t("фоидовый монцосиенит", "foid monzosyenite"),
    "15": t("фоидолит", "foidolite"),
  };
  const key = id.replace(/[*′]/, "");
  const prefix = id.includes("*")
    ? t("кварцевый ", "quartz ")
    : id.includes("′")
      ? t("фоидсодержащий ", "foid-bearing ")
      : ["13", "14"].includes(key)
        ? t("фоидовый ", "foid ")
        : "";
  if (dict[key]) return [prefix + dict[key]];
  if (key === "10" && m < 10) return [prefix + t("анортозит", "anorthosite")];
  const mono = key === "9" || key === "13";
  const low = mono ? t("монцодиорит", "monzodiorite") : t("диорит", "diorite");
  const high = mono ? t("монцогаббро", "monzogabbro") : t("габбро", "gabbro");
  return (
    an === null || an === 50 ? [low, high] : an < 50 ? [low] : [high]
  ).map((s) => prefix + s);
}

// An interior point rounded on a 200-point QAP/FAP grid.
export function example(b: Field): Mode {
  const apex = b.top + b.bottom;
  const p = Math.round(((200 - apex) * (b.left + b.right)) / 200);
  return {
    q: b.foid ? 0 : apex,
    a: 200 - apex - p,
    p,
    f: b.foid ? apex : 0,
    m: 50,
    u: 0,
    an: null,
  };
}
// Ideal binary Ab–An solid solution per eight oxygens.
export function formula(an: number) {
  const ca = an / 100;
  return { Na: 1 - ca, Ca: ca, Al: 1 + ca, Si: 3 - ca, O: 8 };
}
