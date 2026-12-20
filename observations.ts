import { wenner, offsets, times, type Method } from "./forward.ts";
export type Measurements = { observed: number[]; sigma: number[] };
export const headings = (method: Method) => {
  const u = method === "ert" ? "ohm_m" : method === "tem" ? "nT_per_s" : "ms";
  return [
    ...(method === "ert"
      ? ["A_m", "M_m", "N_m", "B_m"]
      : method === "tem"
        ? ["t_s"]
        : ["x_m"]),
    "observed_" + u,
    "sigma_" + u,
  ];
};
export const geometry = (m: Method) =>
  m === "ert"
    ? wenner.map((w) => [0, 1, 2, 3].map((i) => (w.a + i * w.n) * 10))
    : m === "tem"
      ? times.map((t) => [t])
      : offsets.map((x) => [x]);
export function parseObservations(raw: string, method: Method): Measurements {
  if (raw.length > 65536) throw Error("size");
  const lines = raw
    .replace(/^\uFEFF/, "")
    .trimEnd()
    .split(/\r?\n/);
  const header = lines
    .shift()!
    .split(",")
    .map((s) => s.trim());
  const wanted = headings(method);
  if (
    new Set(header).size !== header.length ||
    header.some((s) => !/^\w{1,40}$/.test(s)) ||
    wanted.some((k) => !header.includes(k))
  )
    throw Error("header");
  const grid = geometry(method);
  const observed: number[] = [],
    sigma: number[] = [];
  const columns = wanted.map((k) => header.indexOf(k));
  for (const [i, line] of lines.entries()) {
    const row = line.split(",").map((s) => s.trim());
    const fail = (msg: string) => Error(msg + " " + (i + 2));
    if (
      row.length !== header.length ||
      row.some(
        (s) =>
          s !== "" &&
          (!/^[+-]?(?:\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i.test(s) ||
            !Number.isFinite(+s)),
      )
    )
      throw fail("numeric");
    if (columns.some((n) => !row[n])) throw fail("missing");
    const a = columns.map((n) => Number(row[n]));
    const d = a.at(-2)!,
      sd = a.at(-1)!;
    const ix = grid.findIndex((values) =>
      values.every(
        (v, j) => Math.abs(v - a[j]) <= 1e-8 * Math.max(1e-6, Math.abs(v)),
      ),
    );
    if (ix === -1) throw fail("geometry");
    if (observed[ix] !== undefined) throw fail("repeat");
    if (sd < 1e-12 || sd > 1e12 || Math.abs(d) > 1e12) throw fail("range");
    observed[ix] = d;
    sigma[ix] = sd;
  }
  if (lines.length !== grid.length) throw Error("incomplete");
  return { observed, sigma };
}
