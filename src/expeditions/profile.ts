import { line, sphereField } from "../../expeditions.ts";
import {
  channels,
  grid,
  hypotheses,
  type evidence,
  type Ore,
} from "./state.ts";

export type T = (ru: string, en: string) => string;
export const tag = (i: number) => String.fromCharCode(i + 65);
export const fmt = (n: number) => String(Number(n.toPrecision(4)));
export const model = (i: number, t: T) =>
  `${tag(i)} · ${hypotheses[i].x} ${t("м", "m")} · ${hypotheses[i].mag} ${t("А/м", "A/m")}`;

// Both channels and the section use the same horizontal transform. z is positive down.
export function profile(
  s: Ore,
  data: ReturnType<typeof evidence>,
  t: T,
  truth?: number,
) {
  const j = s.run.model,
    selected = hypotheses[j];
  const unit = t("м", "m");
  const X = (x: number) => x + 100;
  const compare = truth ?? j ^ 1;
  const other = hypotheses[compare];
  const hole = s.stage === "infer" || s.run.finished;
  const tracks = channels
    .map(({ name, unit }, m) => {
      const readings = data.observations.filter((o) => o.m === m);
      const channel = (x: number, i: number) => {
        const f = sphereField(hypotheses[i], x);
        return m === 0 ? f.g : f.b;
      };
      const path = (i: number) =>
        Array.from({ length: 121 }, (_, k) => {
          const x = 100 + 5 * k;
          return [X(x), channel(x, i)];
        });
      const a = path(j),
        b = path(compare);
      const values = [
        0,
        ...b.map((p) => p[1]),
        ...a.map((p) => p[1]),
        ...readings.flatMap((o) => [o.y - o.sigma, o.y + o.sigma]),
      ];
      const low = Math.min(...values),
        high = Math.max(...values);
      const y0 = m * 186 + 53;
      const Y = (v: number) => y0 + (112 * (high - v)) / (high - low);
      const curve = (points: number[][]) =>
        points.map(([x, v]) => x + "," + Y(v)).join(" ");
      return `<text x="200" y="${y0 - 21}">${name} · ${unit}</text>
  ${[low, high].map((v) => `<text text-anchor="end" x="183" y="${Y(v) + 8}">${Number(v.toPrecision(2))}</text><path d="M200 ${Y(v)}h600" stroke="#bccbc6"/>`).join("")}
  ${low < 0 ? `<path d="M200 ${Y(0)}h600" stroke="#718982" stroke-dasharray="4 4"/>` : ""}
  <polyline fill="none" stroke="#145441" stroke-width="4" points="${curve(a)}"/>
  <polyline fill="none" stroke="#80583b" stroke-width="3" stroke-dasharray="8 6" points="${curve(b)}"/>
  ${grid[j][m].map((v, p) => `<circle cx="${X(line[p])}" cy="${Y(v)}" r="4" fill="#145441"/>`).join("")}
  ${s.plan
    .filter((o) => o.m === m)
    .map(
      (o) =>
        `<circle cx="${X(line[o.p])}" cy="${Y(grid[j][m][o.p])}" r="10" stroke="#145441" stroke-width="3" fill="white"/>`,
    )
    .join("")}
  ${readings.map((o) => `<circle cx="${X(o.x)}" cy="${Y(o.y)}" r="6.5" fill="#b53f1d" stroke="white" stroke-width="2"/><path stroke="#81260d" stroke-width="2" d="M${X(o.x)} ${Y(o.y + o.sigma)}v${Y(o.y - o.sigma) - Y(o.y + o.sigma)}"/>`).join("")}`;
    })
    .join("");
  return `<div class="oreLegend"><span>━ ${t("Прогноз", "Prediction")} ${tag(j)}</span><span>┄ ${truth === undefined ? t("Альтернатива", "Alternative") : t("Истина", "Truth")} ${tag(compare)}</span>
 ${s.plan.length ? `<span>○ ${t("План", "Plan")}</span>` : ""}${s.run.surveys.length ? `<span>● ${t("Замеры", "Data")} ± σ</span>` : ""}</div>
 <svg role="img" aria-label="${t("Расчётные поля и разрез вдоль профиля. Ось z направлена вниз.", "Predicted fields and section along line. Depth positive down.")}" viewBox="0 0 860 576">
 <defs><pattern id="oreStone" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M0 13 13 0" stroke="#b6a887" stroke-width="1"/></pattern></defs>
 <rect x="200" y="406" width="600" height="150" fill="#f3edde"/>
 <rect x="200" y="406" width="600" height="150" fill="url(#oreStone)"/>
 <path stroke="#51645e" stroke-width="3" d="M200 406H800"/>
 ${line.map((x) => `<path d="M${X(x)} 53V351" stroke="#dde5e1"/><text text-anchor="middle" x="${X(x)}" y="389">${x}</text>`).join("")}
 <text x="148" y="389" text-anchor="end">x · ${unit}</text>
 ${tracks}
 <text x="183" text-anchor="end" y="452">z · ${unit}</text>
 <text x="183" text-anchor="end" y="510">95</text>
 <text x="183" text-anchor="end" y="565">150</text>
 <circle cx="${X(selected.x)}" cy="501" r="35" fill="#145441"/>
 
 <circle cx="${X(other.x)}" cy="501" r="35" fill="none" stroke="#80583b" stroke-width="4" stroke-dasharray="8 6"/>
 ${hole ? `<path d="M${X(line[s.run.point])} 401v155" stroke="#ad3817" stroke-width="6"/>` : ""}
 <text text-anchor="middle" x="${X(selected.x)}" y="511" style="fill:white;paint-order:stroke;stroke:#145441;stroke-width:4">${tag(j)}</text>
 </svg>
 <div class="oreCaption">${t("Запад → восток · по вертикали ×1", "West → east · vertical exaggeration ×1")} ${hole ? " · " + t("скважина", "well") + " " + line[s.run.point] + " " + unit : ""}</div>`;
}
