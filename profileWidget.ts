import ProfileWorker from "./traverse.worker?worker&inline";
import type { Basin } from "./basin";
import type { compareProfile } from "./traverse";
type T = (a: string, b: string) => string;
let worker: Worker | undefined;
let pending: number | undefined;
export function stopTraverse() {
  worker?.terminate();
  worker = undefined;
  clearTimeout(pending);
}
export function drawTraverse(box: HTMLElement, b: Basin, t: T) {
  const left = Math.max(0, Math.min(680, b.station - 60));
  const m = t("м", "m");
  box.innerHTML = `<p role="status">${t("Расчёт профиля", "Computing profile")} · ${left}–${left + 120} ${m}…</p>`;
  pending = window.setTimeout(() => {
    const job = (worker = new ProfileWorker());
    job.onmessage = ({ data }: { data: ReturnType<typeof compareProfile> }) => {
      if (!box.isConnected || worker !== job) return;
      stopTraverse();
      const largest = data.reduce((a, b) =>
        Math.abs(a.difference) > Math.abs(b.difference) ? a : b,
      );
      const f = (v: number) => Number(v.toPrecision(5)).toString();
      const bound = Math.max(
        0.1,
        ...data.map((row) => Math.abs(row.difference)),
      );
      const color = (v: number) => (v > 0 ? "#a04425" : "#196654");
      const icon = (v: number) => (v >= 0 ? "+" : "");
      box.innerHTML = `<h3>${t("Веннер · 13 электродов", "Wenner · 13 electrodes")} · ${left}–${left + 120} ${m}</h3>
 <p>${t("Для каждого четырёхэлектродного измерения сравниваем весь разрез с горизонтальной моделью под центром установки. Разность 100 × (ρₐ(2.5D) / ρₐ(1D) − 1) включает также погрешность сетки.", "For each quadrupole compare the full section to a layered model at the array midpoint. The difference 100 × (ρₐ(2.5D) / ρₐ(1D) − 1) includes discretization error.")}</p>
 <div class="transectFlex"><svg viewBox="0 0 690 255" role="img" aria-label="${t("Относительное расхождение по шагу и центру установки", "Relative difference by spacing and midpoint")}">
 <text x="5" y="20">a · ${m}</text>${Array.from({ length: 7 }, (_, i) => `<text x="${98 + 90 * i}" y="20" text-anchor="middle">${left + 20 * i}</text>`).join("")}
 ${[1, 2, 3, 4].map((i) => `<text x="48" y="${11 + 48 * i}" text-anchor="end">${i * 10}</text>`).join("")}
 ${data.map(({ x, a, difference: v }) => `<g transform="translate(${98 + (x - left) * 4.5},${6 + a * 4.8})"><rect width="43" x="-21.5" y="-20" height="40" rx="3" fill="${color(v)}" fill-opacity="${0.08 + (0.92 * Math.abs(v)) / bound}"/><text text-anchor="middle" y="5" fill="${Math.abs(v) / bound > 0.62 ? "white" : "#102a23"}">${Math.abs(v) < 0.05 ? "0.0" : icon(v) + v.toFixed(Math.abs(v) < 10 ? 1 : 0)}</text></g>`).join("")}
 <text x="368" y="244" text-anchor="middle">x · ${m}</text></svg>
 <div><small>${t("Наибольшее расхождение", "Largest discrepancy")}</small><h2 style="color:${color(largest.difference)}">${icon(largest.difference) + f(largest.difference)} %</h2>
 <p>x = ${largest.x} ${m} · a = ${largest.a} ${m}</p>
 <p>2.5D · ${f(largest.full)} Ω·m<br>1D · ${f(largest.local)} Ω·m</p>
 <button id="profileDownload">↓ CSV</button></div></div>
 <details><summary>${t("Все 22 измерения и допущения", "All 22 readings and assumptions")}</summary>
 <p>${t("Плоская поверхность, точечные источники, шаг электродов 10 м. Свойства постоянны вдоль простирания. Краевые колонки продолжаются за границы профиля. Базовая ячейка 2,5 м, вдали сетка растягивается. Строки обозначают шаг электродов, глубину по ним определять нельзя. Цвет нормирован на максимум данного опыта.", "Flat surface, point sources, 10 m electrode pitch. Properties are invariant along strike. End columns extend past the section. The 2.5 m core grid expands outward. Rows denote spacing and cannot be read as depth. Colour is scaled to this run’s maximum.")}</p>
 <div class="earthScroll"><table><thead><tr><th>x · m</th><th>a · m</th><th>2.5D · Ω·m</th><th>1D · Ω·m</th><th>Δ · %</th></tr></thead><tbody>${data.map((row) => "<tr>" + [row.x, row.a, row.full, row.local, row.difference].map((v) => "<td>" + f(v) + "</td>").join("") + "</tr>").join("")}</tbody></table></div></details>`;
      box.querySelector<HTMLButtonElement>("#profileDownload")!.onclick =
        () => {
          const a = document.createElement("a");
          a.download = "GeoLab-traverse-" + left + ".csv";
          a.href = URL.createObjectURL(
            new Blob(
              [
                [
                  "x_m,a_m,rhoa_2_5D_ohm_m,rhoa_1D_ohm_m,difference_pct",
                  ...data.map((r) =>
                    [r.x, r.a, r.full, r.local, r.difference].join(","),
                  ),
                ].join("\n"),
              ],
              { type: "text/csv" },
            ),
          );
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        };
    };
    job.onerror = () => {
      box.textContent = t(
        "Ошибка расчёта профиля",
        "Profile calculation failed",
      );
      stopTraverse();
    };
    job.postMessage(b);
  }, 160);
}
