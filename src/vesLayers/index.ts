import { spacings, type ArrayType } from "../../sounding.ts";
import { cases, forward, sensitivity, type Stack } from "./model.ts";
import "./style.css";

import { layerKey as key, parseLayers } from "../projects/electrical.ts";
const fmt = (x: number) => String(+x.toPrecision(4));
const sequence = (s: Stack) =>
  s.rho.map((r, i) => r + " × " + (s.h[i] ?? "∞")).join("  /  ");

export function vesLayers(root: HTMLElement, en: boolean) {
  const t = (ru: string, eng: string) => (en ? eng : ru);
  const get = <E extends HTMLElement = HTMLElement>(q: string) =>
    root.querySelector<E>(q)!;
  let { model, reference }: { model: Stack; reference: Stack } =
    structuredClone(cases.thin);
  let array: ArrayType = "W",
    param = "rho",
    layer = 1;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null)
      ({ model, reference, array } = parseLayers(JSON.parse(raw)));
  } catch {
    /* Local storage is optional. */
  }
  const m = t("м", "m"),
    unit = t("Ом·м", "Ω·m");
  const current = t("Разрез", "Model"),
    held = t("Опора", "Reference");
  root.innerHTML = `<section class="vesLayers wrap">
  <a href="#ves">← ${t("ВЭЗ · инверсия трёх слоёв", "VES · three-layer inversion")}</a>
  <h1>${t("Виден ли тонкий пласт?", "Can we detect a thin bed?")}</h1>
  <p>${t("Сравните прогнозы двух разрезов. До изменения мощности оцените, на каком разносе различие будет самым заметным.", "Compare two synthetic soundings. Before changing a thickness, predict which spacing will show the largest difference.")}</p>
  <div class="vlGrid"><div>
  <label>${t("Загрузить пример", "Load example")}<select id="vlExample"><option value="">${t("Выберите пару моделей", "Choose a pair of models")}</option><option value="thin">${t("Подавление пласта", "Suppression")}</option><option value="equiv">${t("Эквивалентность", "Equivalence")}</option></select></label>
  <label>${t("Установка", "Array")}<select id="vlArray"><option value="W">${t("Веннера", "Wenner")} · a</option><option value="S">${t("Шлюмберже", "Schlumberger")} · AB/2</option></select></label>
  <table><thead><tr><th>№</th><th>ρ, ${unit}</th><th>h, ${m}</th></tr></thead><tbody id="vlRows"></tbody></table>
  <div class="vlActions"><button id="vlAdd">+ ${t("Слой", "Layer")}</button><button id="vlRemove">− ${t("Слой", "Layer")}</button><button id="vlHold">${t("В опору", "Pin model")}</button></div>
  <p>${t("1–12 сред. ρ от 5 до 1000 Ом·м, h от 1 до 150 м. Добавление делит основание на две одинаковые среды.", "1–12 layers. ρ from 5 to 1000 Ω·m, h from 1 to 150 m. Adding a layer splits the basement into two identical media.")}</p>
  <p id="vlStatus" role="status"></p>
  </div><div>
  <div class="vlActions"><strong>ρₐ, ${unit}</strong><span class="vlSolid">${current}</span><span class="vlDash">${held}</span><button id="vlCSV">↓ CSV</button></div>
  <div id="vlPlot"></div>
  <input type="range" min="0" max="24" value="12" id="vlRead" aria-label="${t("Разнос", "Spacing")}">
  <div id="vlValues" role="status"></div>
  <p id="vlMax"></p>
  <label>${t("Локальная чувствительность к параметру p", "Local sensitivity to parameter p")}<select id="vlParameter"></select></label>
  <p>${t("J = ∂ln ρₐ / ∂ln p. При изменении p на 1 % отклик около выбранной точки меняется примерно на J %.", "J = ∂ln ρₐ / ∂ln p. A 1% change in p changes the local response by approximately J%.")}</p>
  <p id="vlRef"></p>
  </div></div>
  <details><summary>${t("Как проверить вывод", "How to test your interpretation")}</summary>
  <p>${t("В примере подавления сравните пласт 60 Ом·м мощностью 1 м с разрезом без него. Увеличьте мощность до 20 м. Сравните наибольшую разницу с условной ошибкой 3 % одной точки.", "In the suppression example, compare a 1 m layer of 60 Ω·m with its absence. Increase the thickness to 20 m. Compare the largest difference to an illustrative 3% error for one datum.")}</p>
  <p>${t("В примере эквивалентности обе проводящие прослойки имеют h/ρ = 0,4 См. Измените только ρ второго слоя. Что теперь различает кривые? Близость к опоре в отдельных точках не доказывает статистическую эквивалентность.", "In the equivalence example, both conductors have h/ρ = 0.4 S. Change only the second resistivity. What separates the curves now? Pointwise similarity does not establish statistical equivalence.")}</p>
  <p>${t("Прямая задача постоянного тока. Плоские горизонтальные изотропные слои, точечные электроды, у Шлюмберже MN/AB = 0,1. Обе шкалы логарифмические. Разнос не равен глубине.", "DC forward problem. Horizontal isotropic layers, point electrodes and MN/AB = 0.1 for Schlumberger. Both axes are logarithmic. Spacing is not depth.")}</p>
  </details></section>`;
  const arr = get<HTMLSelectElement>("#vlArray"),
    example = get<HTMLSelectElement>("#vlExample"),
    read = get<HTMLInputElement>("#vlRead"),
    select = get<HTMLSelectElement>("#vlParameter");
  arr.value = array;
  const field = (k: keyof Stack, i: number) =>
    `<input aria-label="${k === "rho" ? "ρ" : "h"} ${i + 1}, ${k === "rho" ? unit : m}" type="number" step="any" data-key="${k}" data-row="${i}" min="${k === "rho" ? 5 : 1}" max="${k === "rho" ? 1000 : 150}" value="${model[k][i]}">`;
  function rows() {
    get("#vlRows").innerHTML = model.rho
      .map(
        (_, i) =>
          `<tr><th scope="row">${i + 1}</th><td>${field("rho", i)}</td><td>${i < model.h.length ? field("h", i) : "∞"}</td></tr>`,
      )
      .join("");
    get<HTMLButtonElement>("#vlAdd").disabled = model.rho.length >= 12;
    get<HTMLButtonElement>("#vlRemove").disabled = model.rho.length <= 1;
    select.innerHTML = model.rho
      .map(
        (_, i) =>
          `<option value="rho-${i}">ρ · ${i + 1}</option>` +
          (i < model.h.length
            ? `<option value="h-${i}">h · ${i + 1}</option>`
            : ""),
      )
      .join("");
    if (
      layer >= model.rho.length ||
      (param === "h" && layer >= model.h.length)
    ) {
      layer = 0;
      param = "rho";
    }
    select.value = param + "-" + layer;
    draw();
  }
  function draw() {
    const a = forward(model, array),
      b = forward(reference, array),
      j = sensitivity(model, array, param === "h" ? "h" : "rho", layer);
    const delta = a.map((v, i) => 100 * (v / b[i] - 1)),
      peak = delta.reduce(
        (best, v, i) => (Math.abs(v) > Math.abs(delta[best]) ? i : best),
        0,
      );
    const ab = array === "W" ? "a" : "AB/2";
    const lo = Math.floor(Math.log10(Math.min(...a, ...b)) - 0.01),
      hi = Math.ceil(Math.log10(Math.max(...a, ...b)) + 0.01);
    const x = (i: number) => 62 + (404 * i) / 24,
      y = (v: number) => 22 + (208 * (hi - Math.log10(v))) / (hi - lo);
    const path = (v: number[]) =>
      v.map((n, i) => [x(i), y(n)].join(" ")).join("L");
    get("#vlPlot").innerHTML =
      `<svg viewBox="0 0 498 300" role="img" aria-label="${t("Кажущееся сопротивление по разносам", "Apparent resistivity by spacing")}">
      ${Array.from({ length: hi - lo + 1 }, (_, i) => `<path stroke="#b0c7bf" d="M62 ${y(10 ** (lo + i))}H466"/><text x="54" y="${y(10 ** (lo + i)) + 6}" text-anchor="end">${fmt(10 ** (lo + i))}</text>`).join("")}
      ${[0, 8, 16, 24].map((i) => `<path stroke="#b0c7bf" d="M${x(i)} 22V230"/><text x="${x(i)}" y="257" text-anchor="middle">${spacings[i]}</text>`).join("")}
      <text x="264" y="288" text-anchor="middle">${ab}, ${m}</text>
      <path d="M${path(a)}" fill="none" stroke="#185a50" stroke-width="5"/>
      <path d="M${path(b)}" fill="none" stroke="#aa3e18" stroke-width="3" stroke-dasharray="9 6"/>
      <g id="vlCursor"></g></svg>`;
    function cursor() {
      const i = +read.value;
      get("#vlCursor").innerHTML =
        `<path d="M${x(i)} 22V230" stroke="#1b3732" stroke-width="2" stroke-dasharray="3 4"/><circle cx="${x(i)}" cy="${y(a[i])}" r="6" fill="#185a50" stroke="white" stroke-width="2"/>`;
      get("#vlValues").textContent =
        `${ab} = ${fmt(spacings[i])} ${m} · ${current} ${fmt(a[i])} · ${held} ${fmt(b[i])} ${unit} · Δ ${fmt(delta[i])}% · J ${fmt(j[i])}`;
    }
    cursor();
    read.oninput = cursor;
    get("#vlPlot").onclick = (e) => {
      const box = get("#vlPlot svg").getBoundingClientRect();
      read.value = String(
        Math.round(
          ((((e.clientX - box.left) * 498) / box.width - 62) * 24) / 404,
        ),
      );
      cursor();
    };
    get("#vlMax").textContent =
      t("Максимум |Δ|", "Peak |Δ|") +
      ` = ${fmt(Math.abs(delta[peak]))}% · ${ab} = ${fmt(spacings[peak])} ${m} · Δ = 100 (${current} / ${held} − 1)`;
    get("#vlRef").textContent = `${held} · ρ × h · ${sequence(reference)}`;
    get("#vlCSV").onclick = () => {
      const csv = [
        `array,${array === "W" ? "a" : "AB_over_2"}_m,model_ohm_m,reference_ohm_m,delta_percent,J_${param}_${layer + 1}`,
        ...spacings.map((p, i) =>
          [array, p, a[i], b[i], delta[i], j[i]].join(","),
        ),
      ].join("\n");
      const link = document.createElement("a");
      link.download = "GeoLab-VES.csv";
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
    get("#vlStatus").textContent = "";
    try {
      localStorage.setItem(key, JSON.stringify({ model, reference, array }));
    } catch {
      get("#vlStatus").textContent = t(
        "Не удалось сохранить изменения.",
        "Could not save changes.",
      );
    }
  }
  get("#vlRows").onchange = (e) => {
    const f = e.target as HTMLInputElement,
      k = f.dataset.key as keyof Stack,
      i = Number(f.dataset.row);
    if (!f.value || !f.validity.valid) {
      f.value = String(model[k][i]);
      get("#vlStatus").textContent = t(
        "Вне диапазона. Сохранено прежнее значение.",
        "Out of range. Previous value retained.",
      );
      return;
    }
    model[k][i] = +f.value;
    param = k;
    layer = i;
    select.value = k + "-" + i;
    draw();
  };
  select.onchange = () => {
    const [p, i] = select.value.split("-");
    param = p;
    layer = +i;
    draw();
  };
  get("#vlAdd").onclick = () => {
    if (model.rho.length < 12) {
      model.rho.push(model.rho.at(-1)!);
      model.h.push(10);
      rows();
    }
  };
  get("#vlRemove").onclick = () => {
    if (model.rho.length > 1) {
      model.rho.pop();
      model.h.pop();
      rows();
    }
  };
  get("#vlHold").onclick = () => {
    reference = structuredClone(model);
    draw();
  };
  arr.onchange = () => {
    array = arr.value === "S" ? "S" : "W";
    draw();
  };
  example.onchange = () => {
    if (!example.value) return;
    ({ model, reference } = structuredClone(
      cases[example.value === "thin" ? "thin" : "equiv"],
    ));
    example.value = "";
    param = "rho";
    layer = 1;
    rows();
  };
  rows();
}
