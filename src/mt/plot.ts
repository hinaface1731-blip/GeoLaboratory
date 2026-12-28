import {
  gridR,
  gridH,
  threshold,
  type Fit,
  type Run,
  type Settings,
} from "./model.ts";

export type T = (ru: string, en: string) => string;
export const fmt = (v: number) => Number(v.toPrecision(4)).toString();
export const palette = ["#04554a", "#af4219", "#434283", "#6c5347", "#005c94"];
export const pattern = ["", "8 4", "2 3", "10 3 2 3", "13 4"];
const label = (s: string, x: number, y: number, a = "start") =>
  `<text fill="#192521" text-anchor="${a}" x="${x}" y="${y}">${s}</text>`;
const line = (
  x: number,
  y: number,
  x2: number,
  y2: number,
  color = "#d5e0dc",
) => `<path d="M${x} ${y} L${x2} ${y2}" stroke="${color}" />`;
const begin = (w: number, h: number, title: string) =>
  `<svg role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="sans-serif" font-size="13"><rect width="${w}" height="${h}" fill="white"/>`;
const path = (points: string[], i: number) =>
  `<path stroke="${palette[i]}" fill="none" stroke-width="2.4" stroke-dasharray="${pattern[i] || "none"}" d="M${points.join("L")}"/>`;
export function spectra(
  t: T,
  obs: Run["obs"],
  curves: Map<number, Fit>,
  point: number,
  width: number,
  residual?: Fit,
  data?: Settings["data"],
) {
  const w = Math.min(850, Math.max(260, width)),
    left = 57,
    right = w - 20,
    n = obs.length - 1;
  const x = (i: number) => left + (i * (right - left)) / n;
  const height = residual ? 475 : 349;
  let g = begin(
    w,
    height,
    t("Кривые МТЗ и погрешности", "MT curves and errors"),
  );
  for (const [j, key] of (["rho", "phase", "er"] as const).entries()) {
    if (key === "er" && !residual) break;
    const y0 = 31 + j * 152,
      y1 = y0 + (j === 2 ? 94 : 112);
    const log = key === "rho";
    const norm = (u: number) => (log ? Math.log10(u) : u);
    const values = [...curves.values()].flatMap((c) =>
      c.rows.map((r) => norm(r[key])),
    );
    const error =
      key === "er"
        ? []
        : obs.map((o) => (key === "rho" ? o.sr / Math.LN10 : o.sp));
    let lo: number, hi: number;
    if (key === "er") {
      const peak = Math.max(2, ...residual!.residual.map(Math.abs));
      hi = Math.ceil(peak);
      lo = -hi;
    } else {
      obs.forEach((o, i) =>
        values.push(norm(o[key]) - error[i], norm(o[key]) + error[i]),
      );
      lo = Math.min(...values);
      hi = Math.max(...values);
      const pad = Math.max((hi - lo) * 0.07, log ? 0.02 : 0.5);
      lo -= pad;
      hi += pad;
    }
    const y = (u: number) => y1 - ((y1 - y0) * (u - lo)) / (hi - lo);
    const title = [
      t("ρₐ · Ом·м  (log)", "ρₐ · Ω·m  (log)"),
      "φ · °",
      t("Невязки", "Residuals") +
        (data !== "phase" ? "   ερ  ━" : "") +
        (data !== "rho" ? "   εφ  ┄" : ""),
    ][j];
    g += label(title, left, y0 - 12);
    const delta = (hi - lo) / 4;
    const power = 10 ** Math.floor(Math.log10(delta));
    const step =
      power *
      [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10].find((d) => d * power >= delta * 0.8)!;
    const ticks: number[] = [];
    if (log && hi - lo >= 0.65) {
      const marks = hi - lo > 1.8 ? [1] : hi - lo > 1.25 ? [1, 3] : [1, 2, 5];
      for (let k = Math.floor(lo); k <= Math.floor(hi); k++)
        for (const mark of marks) ticks.push(k + Math.log10(mark));
    } else {
      for (let i = Math.ceil(lo / step); i * step <= hi; i++)
        ticks.push(i * step);
    }
    for (const v of ticks) {
      if (v < lo || v > hi) continue;
      g +=
        line(
          left,
          y(v),
          right,
          y(v),
          key === "er" && v === 0 ? "#57706a" : undefined,
        ) +
        label(
          String(Number((log ? 10 ** v : v).toPrecision(3))),
          left - 7,
          y(v) + 4,
          "end",
        );
    }
    obs.forEach((o, i) => {
      if (i % (w < 460 && n > 12 ? 8 : 4)) return;
      g += line(x(i), y0, x(i), y1);
      if (j === (residual ? 2 : 1))
        g += label(fmt(o.f), x(i), y1 + 18, "middle");
    });
    if (key === "er") {
      if (data !== "phase")
        g += path(
          residual!.rows.map((r, i) => x(i) + " " + y(r.er)),
          0,
        );
      if (data !== "rho")
        g += path(
          residual!.rows.map((r, i) => x(i) + " " + y(r.ep)),
          1,
        );
    } else {
      for (const [i, c] of curves)
        g += path(
          c.rows.map((r, k) => x(k) + " " + y(norm(r[key]))),
          i,
        );
      obs.forEach((o, i) => {
        const v = norm(o[key]),
          a = y(v - error[i]),
          b = y(v + error[i]);
        g += `<path d="M${x(i)} ${a}V${b}m-3 0h6M${x(i) - 3} ${a}h6" stroke="#1b2b28"/><circle cx="${x(i)}" cy="${y(v)}" r="3" fill="white" stroke="#1b2b28" stroke-width="1.6"/>`;
      });
    }
    g += line(x(point), y0, x(point), y1, "#a6451c");
  }
  return (
    g +
    label(
      t("Частота · Гц (log)", "Frequency · Hz (log)"),
      (left + right) / 2,
      height - 3,
      "middle",
    ) +
    "</svg>"
  );
}

export function map(t: T, run: Run) {
  const x = (v: number) => 46 + (270 * Math.log10(v)) / 3;
  const y = (v: number) => 207 - (174 * Math.log(v / 4)) / Math.log(50);
  let g = begin(
    344,
    256,
    t("Карта невязки на сетке параметров", "Parameter grid misfit map"),
  );
  g += label(t("h₂ · м (log)", "h₂ · m (log)"), 46, 14);
  const dx = 270 / (gridR - 1),
    dy = 174 / (gridH - 1);
  const colors = ["#144754", "#62a991", "#efd596", "#e9ede9"];
  const paths = colors.map(() => [] as string[]);
  for (const { r, h, rms } of run.grid) {
    const i = rms <= threshold ? 0 : rms <= 2 ? 1 : rms <= 4 ? 2 : 3;
    paths[i].push(
      `M${(x(r) - dx / 2).toFixed(2)} ${(y(h) - dy / 2).toFixed(2)}h${dx}v${dy}h-${dx}z`,
    );
  }
  paths.forEach((v, i) => {
    g += `<path d="${v.join("")}" shape-rendering="crispEdges" fill="${colors[i]}"/>`;
  });
  for (const r of [1, 10, 100, 1000])
    g += label(String(r), x(r), 226, "middle");
  for (const h of [4, 10, 20, 50, 100, 200])
    g += label(String(h), 36, y(h) + 4, "end");
  g += label(t("ρ₂ · Ом·м (log)", "ρ₂ · Ω·m (log)"), 181, 248, "middle");
  g += `<path d="M${run.path.map((m) => x(m.r) + " " + y(m.h)).join("L")}" fill="none" stroke="#754120" stroke-width="2" stroke-dasharray="3 2"/>`;
  run.fits.slice(0, 3).forEach(({ m }, i) => {
    g += `<g transform="translate(${x(m.r)} ${y(m.h)})" stroke="#fff" stroke-width="1.8" fill="${palette[i]}">${['<circle r="6"/>', '<path d="M0 -7L7 6H-7Z"/>', '<path stroke-width="4" stroke="#fff" d="M-5 -5L5 5M-5 5L5 -5"/><path stroke-width="2" stroke="#434283" d="M-5 -5L5 5M-5 5L5 -5"/>'][i]}</g>`;
  });
  return g + "</svg>";
}
