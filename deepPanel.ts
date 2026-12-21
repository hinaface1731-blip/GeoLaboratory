import WorkerDC from "./deep.worker?worker&inline";
import type { World } from "./spatial";
import type { deepProfile } from "./deepProfile";
import { fmt } from "./potentialMap";
let worker: Worker | undefined;
export function stopDeep() {
  worker?.terminate();
  worker = undefined;
}
export function deepPanel(
  el: HTMLElement,
  t: (ru: string, en: string) => string,
  adapt: () => void,
) {
  const m = t("м", "m");
  el.innerHTML = `<div class="earthHead"><h2>${t("Электрический отклик тела", "Electrical response of the source")}</h2><small>2.5D · ${t("Веннер", "Wenner")}</small></div>
 <p>${t("Насколько глубинное тело меняет кажущееся сопротивление? Сравните два опыта с одинаковыми слоями и разломом. В первом на месте тела остаётся гранит 850 Ом·м. Во втором используется заданное сопротивление тела.", "How much does the deep source affect apparent resistivity? Compare two surveys with identical layers and fault geometry. The first keeps 850 Ω·m granite in place of the source. The second uses the source resistivity.")}</p>
 <div class="deepDesign"></div><div class="earthActions"><button id="dcAdapt">${t("Выбрать цилиндр и N = 200 м", "Select cylinder and N = 200 m")}</button><button id="dcRun" class="primary">${t("Рассчитать ЭРТ", "Compute ERT")}</button><label><input id="dcFine" type="checkbox" checked> ${t("Уточнить сетку до 6,25 м", "Refine grid to 6.25 m")}</label></div>
 <div id="dcResult" aria-live="polite"></div>
 <details><summary>${t("Как читать опыт", "Reading the experiment")}</summary>
 <p>${t("13 электродов с шагом 50 м, 22 измерения. В строках показан разнос соседних электродов a, по горизонтали — центр установки E. Разнос не равен глубине. Цвет обозначает относительное изменение 100 × (ρₐ с телом / ρₐ фона − 1). Для проверки поставьте 850 Ом·м и повторите расчёт.", "13 electrodes at 50 m pitch, 22 readings. Rows show adjacent electrode spacing a, columns show array midpoint E. Spacing does not give depth. Colour encodes 100 × (source apparent resistivity / host apparent resistivity − 1). Set the source to 850 Ω·m and repeat as a control.")}</p>
 <p>${t("Плоская поверхность. Центральный разрез продолжен без изменений на север и юг. Используются точечные источники, преобразование Фурье и конечные объёмы. Сравните результаты на сетках 12,5 и 6,25 м до интерпретации слабого сигнала. Вне блока продолжаются крайние слои.", "Flat surface. The central section extends unchanged to the north and south. Point sources, Fourier transform and finite volumes. Compare 12.5 and 6.25 m grids before interpreting a small signal. End layers extend beyond the block.")}</p></details>`;
  const run = el.querySelector<HTMLButtonElement>("#dcRun")!,
    change = el.querySelector<HTMLButtonElement>("#dcAdapt")!,
    fine = el.querySelector<HTMLInputElement>("#dcFine")!,
    out = el.querySelector<HTMLElement>("#dcResult")!;
  const start = t("Рассчитать ЭРТ", "Compute ERT");
  let key = "",
    world: World;
  change.onclick = adapt;
  function invalidate() {
    stopDeep();
    out.replaceChildren();
    run.textContent = start;
  }
  fine.onchange = invalidate;
  run.onclick = () => {
    if (worker) {
      invalidate();
      return;
    }
    const job = (worker = new WorkerDC());
    run.textContent = t("Прервать", "Cancel");
    out.textContent = t(
      "Два расчёта на общей сетке…",
      "Computing both models on one grid…",
    );
    job.onerror = () => {
      if (worker !== job) return;
      invalidate();
      out.textContent = t(
        "Расчёт прерван из-за ошибки.",
        "Calculation failed.",
      );
    };
    job.onmessage = ({
      data: rows,
    }: {
      data: ReturnType<typeof deepProfile>;
    }) => {
      if (worker !== job || !el.isConnected) return;
      invalidate();
      const peak = rows.reduce((a, b) =>
        Math.abs(a.delta) > Math.abs(b.delta) ? a : b,
      );
      const max = Math.abs(peak.delta);
      const f = (x: number) => Number(x.toPrecision(6));
      const left = rows[0].x - 75;
      const host = t("Гранит", "Granite"),
        source = t("С телом", "With source");
      out.innerHTML = `<div class="deepFigure"><div class="earthScroll"><div class="dcSmall"></div><svg viewBox="0 0 680 258" role="img" aria-label="${t("Влияние цилиндра на 22 измерения", "Cylinder effect across 22 measurements")}">
 <text x="12" y="23">a, ${m}</text>
 ${Array.from({ length: 7 }, (_, i) => `<text x="${87 + 90 * i}" y="23" text-anchor="middle">${left + i * 100}</text>`).join("")}
 ${[50, 100, 150, 200].map((a) => `<text x="53" y="${18 + a * 0.95}" text-anchor="end">${a}</text>`).join("")}
 ${rows
   .map((r) => {
     const fraction = max ? Math.abs(r.delta) / max : 0;
     return `<g transform="translate(${87 + (r.x - left) * 0.9},${13 + r.a * 0.95})"><rect x="-22" y="-20" width="44" height="40" rx="4" fill="${r.delta > 0 ? "#ab4524" : "#18594e"}" opacity="${0.07 + fraction * 0.93}"/><text text-anchor="middle" y="5" fill="${fraction > 0.62 ? "white" : "#152b24"}">${Math.abs(r.delta) < 0.005 ? "0" : r.delta.toFixed(Math.abs(r.delta) >= 1 ? 1 : 2)}</text></g>`;
   })
   .join("")}
 <text x="340" y="247" text-anchor="middle">E · ${m}   /   Δρₐ · %</text></svg></div>
 <div><small>${t("Наибольший эффект по модулю", "Largest absolute effect")}</small><h2>${fmt(peak.delta)} %</h2><p>E = ${peak.x} · a = ${peak.a} ${m}</p>
 <p>${host} · ${f(peak.host)} Ω·m<br>${source} · ${f(peak.full)} Ω·m</p><button id="dcCSV">↓ CSV</button></div></div>
 <details><summary>${t("Все измерения", "All readings")} · 22</summary><div class="earthScroll"><table><thead><tr><th>E</th><th>a</th><th>${host} · Ω·m</th><th>${source} · Ω·m</th><th>Δ %</th></tr></thead><tbody>${rows.map((r) => "<tr>" + [r.x, r.a, r.host, r.full, r.delta].map((n) => "<td>" + f(n) + "</td>").join("") + "</tr>").join("")}</tbody></table></div></details>`;
      const compact = out.querySelector<HTMLElement>(".dcSmall")!;
      compact.innerHTML = `<label>${t("Разнос, м", "Spacing, m")} <select>${[50, 100, 150, 200].map((a) => `<option ${a === peak.a ? "selected" : ""}>${a}</option>`).join("")}</select></label><div></div>`;
      const selector = compact.querySelector("select")!;
      const showRow = () => {
        compact.querySelector("div")!.innerHTML = rows
          .filter((r) => r.a === Number(selector.value))
          .map(
            (r) =>
              `<div class="dcBar"><span>E ${r.x}</span><b><i style="width:${max ? (50 * Math.abs(r.delta)) / max : 0}%;${r.delta > 0 ? "left:50%;background:#ab4524" : "right:50%;background:#18594e"}"></i></b><span>${fmt(r.delta)} %</span></div>`,
          )
          .join("");
      };
      selector.onchange = showRow;
      showRow();
      out.querySelector<HTMLButtonElement>("#dcCSV")!.onclick = () => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob(
            [
              [
                "east_m,spacing_m,host_ohm_m,full_ohm_m,change_pct,cell_m,source_ohm_m",
                ...rows.map((r) =>
                  [
                    r.x,
                    r.a,
                    r.host,
                    r.full,
                    r.delta,
                    fine.checked ? 6.25 : 12.5,
                    world.volume.bodyRho,
                  ].join(","),
                ),
              ].join("\n"),
            ],
            { type: "text/csv" },
          ),
        );
        link.download = "deep-ert.csv";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 3000);
      };
    };
    job.postMessage({ world, refine: fine.checked });
  };
  return (next: World) => {
    world = next;
    const { shape, line, east, radius, depth, bodyRho } = world.volume;
    const k = JSON.stringify([
      world.basin,
      shape,
      line,
      east,
      radius,
      depth,
      bodyRho,
    ]);
    if (k === key) return;
    key = k;
    invalidate();
    const ok = shape === "cylinder" && line === 200;
    run.hidden = fine.parentElement!.hidden = !ok;
    change.hidden = ok;
    const left = Math.max(0, Math.min(200, world.basin.station - 300));
    el.querySelector(".deepDesign")!.textContent = ok
      ? `E ${left}–${left + 600} ${m} · N 200 ${m} · ρ = ${bodyRho} Ω·m`
      : t(
          "Нужны плоское сечение N = 200 м и цилиндр бесконечного простирания. Выбор изменит общую модель. Действие можно отменить.",
          "Requires the flat N = 200 m section and an infinite cylinder. Selecting them changes the shared model. You can undo this.",
        );
  };
}
