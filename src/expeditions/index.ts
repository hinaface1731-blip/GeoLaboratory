import {routeMap} from "./routeMap.ts";
import { budget, drilling, line } from "../../expeditions.ts";
import {
  acquire,
  channels,
  evidence,
  freshOre,
  funds,
  hypotheses,
  oreKey,
  oreReport,
  price,
  validateOre,
  type Ore,
} from "./state.ts";
import { model, profile, tag, type T } from "./profile.ts";
import { marks, records } from "./book.ts";
import "./ore.css";

const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const percent = (p: number) =>
  p > 0.999 ? ">99.9%" : p < 0.001 ? "&lt;0.1%" : (100 * p).toFixed(1) + "%";
const disabled = (condition: boolean) => (condition ? "disabled" : "");

export function mountOre(root: HTMLElement, en: boolean) {
  const t: T = (ru, eng) => (en ? eng : ru);
  const title = t("Поиск рудного тела", "Ore exploration");
  document.title = title + " · GeoLab";
  const metre = t("м", "m");
  const error = t(
    "Не удалось прочитать или сохранить экспедицию. Скачайте отчёт перед выходом.",
    "Cannot read or save this expedition. Download the report before leaving.",
  );
  let s = freshOre(),
    warning = "";
  try {
    const stored = localStorage.getItem(oreKey);
    if (stored) s = validateOre(JSON.parse(stored));
  } catch {
    warning = error;
  }
  const save = () => {
    try {
      localStorage.setItem(oreKey, JSON.stringify(validateOre(s)));
    } catch {
      warning = error;
      root.querySelector("#oreWarning")!.textContent = warning;
    }
  };
  const steps = {
    plan: t("Съёмка", "Survey"),
    qc: t("Контроль", "Quality"),
    infer: t("Инверсия", "Inversion"),
    report: t("Отчёт", "Report"),
  };
  const QC = {
    none: t("Повторов нет", "No repeats"),
    consistent: t("Все D ≤ 2", "All D ≤ 2"),
    review: t("Есть D > 2, перепроверить", "D > 2 somewhere, review"),
  };
  const uncertainty = {
    location: t("Возможны разные центры", "Multiple locations"),
    magnetization: t("Один центр, разные M", "One location, different M"),
    resolved: t("Один кандидат", "One candidate"),
  };
  const choose = (
    id: string,
    label: string,
    items: Record<string, string>,
    value: string,
  ) =>
    `<label>${label}<select id="${id}">${Object.entries(items)
      .map(
        ([v, n]) =>
          `<option value="${v}" ${v === value ? "selected" : ""}>${n}</option>`,
      )
      .join("")}</select></label>`;
  const empty = { "": t("Выберите ответ", "Choose an answer") };

  function render(focus?: string) {
    const r = s.run,
      d = evidence(s),
      left = funds(s);
    const planned = price(s.plan),
      free = left - planned - drilling;
    const report = s.stage === "report" ? oreReport(s) : undefined;
    const R = (id: string) => root.querySelector<HTMLElement>("#" + id);
    const modelSelect = choose(
      "oreModel",
      r.surveys.length
        ? t("Рабочая модель · x, M", "Current model · x, M")
        : t("Начальная гипотеза · x, M", "Initial hypothesis · x, M"),
      Object.fromEntries(hypotheses.map((_, i) => [i, model(i, t)])),
      String(r.model),
    );
    const plan =
      s.stage !== "plan"
        ? ""
        : `<div class="orePlan">${routeMap(s,t)}${channels
            .map(
              (c, m) => `
  <div>${m===0?t("Гравиметр","Gravimeter"):t("Магнитометр","Magnetometer")} · ${c.name} · σ = ${c.sigma} ${c.unit} <span>${t("Цена за точку", "Cost per site")} · ${c.cost}</span></div>
  <div class="oreStations">${line
    .map((x, p) => {
      const chosen = s.plan.some((v) => v.m === m && v.p === p),
        count = r.surveys.filter((v) => v.m === m && v.p === p).length;
      return `<button id="orePt${m}${p}" data-site="${m}${p}" aria-label="${c.name}, ${x} ${metre}, ${t("замеров", "readings")} ${count}" aria-pressed="${chosen}" ${disabled(!chosen && free < c.cost)}>${x}${count ? " ·" + count : ""}</button>`;
    })
    .join("")}</div>`,
            )
            .join("")}
  <p>${t("Выберите станции по x в метрах. Число после точки — замеры.", "Select stations by x in metres. Count after dot shows prior readings.")}</p></div>`;
    const back = `<button id="oreBack">${t("Вернуться к сети", "Back to survey")}</button>`;
    let panel = "";
    if (s.stage === "plan") {
      panel = `<div class="oreBrief"><h2>${t("Где бурить?", "Where to drill?")}</h2>
   <p>${t("Найдите плотное тело и оцените его намагниченность M. Возможные центры на профиле — 200, 400 и 600 м. Глубина центра 95 м, радиус 35 м.", "Find a dense body and estimate magnetization M. Possible centres lie at 200, 400 and 600 m along the line. Centre depth 95 m, radius 35 m.")}</p>
   ${modelSelect}
   <p>${t("Отметьте точки наблюдений. Нужны хотя бы два замера. Для контроля повторите точку в следующем выезде.", "Select stations for each method. Collect at least two readings. Revisit a station on the next trip for quality control.")}</p>
   </div><div class="oreCosts"><p role="status">${t("В резерве на скважину", "Reserved for drilling")} · ${drilling}<br>${t("Свободно после выезда", "Available after trip")} · ${free}</p>
   <button class="oreMain" id="oreAcquire" ${disabled(!planned)}>${t("Выполнить замеры", "Collect readings")}${planned ? " · −" + planned : ""}</button>
   ${r.surveys.length >= 2 ? `<button id="oreReview">${t("К контролю без замеров", "Review existing data")}</button>` : ""}</div>`;
    } else if (s.stage === "qc") {
      panel = `<h2>${t("Сходятся ли повторы?", "Do repeats agree?")}</h2>
   <p>${t("Сравните соседние замеры в одной точке одним методом. Для независимого шума делите модуль разности на √2σ.", "Compare consecutive readings at the same station by the same method. For independent noise, divide the absolute difference by √2σ.")}</p>
   <p class="oreFormula">D = |d₂ − d₁| / (√2 σ)</p>
   <p>${t("В журнале проверьте столбец D. Значения выше двух требуют внимания. Это учебный порог. Все замеры сохраняются в расчёте.", "Inspect column D in the log. Values above two merit review. This is a classroom threshold. The calculation retains every reading.")}</p>
   ${choose("oreQC", t("Ваш вывод", "Your assessment"), { ...empty, ...QC }, s.quality)}
   <button class="oreMain" id="oreInvert" ${disabled(!s.quality)}>${t("Сопоставить 6 моделей", "Compare 6 models")} →</button>${back}`;
    } else if (s.stage === "infer") {
      panel = `<h2>${t("Какой прогноз защищаете?", "Which model fits?")}</h2>
   <p>${t("Сравните χ² в таблице. Считайте допустимыми варианты с Δχ² ≤ 2 от минимума. Это учебное правило сравнения.", "Compare χ² in the table. Consider all candidates within Δχ² ≤ 2 of the minimum. This is a teaching rule.")}</p>
   ${modelSelect}
   ${choose("oreUncertainty", t("Что допускают данные?", "What do the data allow?"), { ...empty, ...uncertainty }, s.uncertainty)}
   ${choose("oreWell", t("Скважина · x и шанс пересечения", "Well · x and hit probability"), Object.fromEntries(line.map((x, i) => [i, x + " " + metre + " · " + (hypotheses.some((h) => h.x === x) ? percent(d.hit[i]) : "0%")])), String(r.point))}
   <label>${t("Обоснуйте решение до бурения", "Explain your decision before drilling")}<textarea id="oreReason" maxlength="800" rows="3">${escape(s.reason)}</textarea></label>
   <button class="oreMain" id="oreDrill">${t("Бурить до 150 м", "Drill to 150 m")} · −${drilling}</button>
   <button id="oreHold">${t("Закончить · данных мало", "Finish · insufficient data")}</button>
   <p>${t("Оба решения окончательны. Для выбора укажите неопределённость и приведите обоснование.", "Both decisions are final. Select the uncertainty and explain your reasoning first.")}</p>${back}`;
    } else if (report) {
      const c = report.well?.intersection;
      panel = `<h2>${report.well ? t("Керн", "Core") + " · x = " + report.well.x + " " + metre : t("Бурение отложено", "Drilling deferred")}</h2>
   <p>${report.well ? (c ? t(`0–${c.top} м и ${c.bottom}–150 м — вмещающая порода. ${c.top}–${c.bottom} м — плотное тело.`, `0–${c.top} m and ${c.bottom}–150 m are host rock. ${c.top}–${c.bottom} m is the dense body.`) + " Δρ = " + c.contrast + t(" кг/м³", " kg/m³") + ", M = " + c.mag + t(" А/м", " A/m") : t("0–150 м — только вмещающая порода.", "0–150 m is host rock only.")) : t("Керновой проверки нет.", "No core verification.")}</p>
   <p>${t("Гипотеза → прогноз", "Prior guess → prediction")} · ${tag(r.prior)} → ${tag(r.model)}<br>${t("Истина", "Truth")} · ${model(report.truth, t)}<br>${t("Допустимы до бурения", "Plausible before drilling")} · ${d.plausible.map(tag).join(", ")}</p>
   <p>${t("Контроль · ответ и проверка", "QC · answer and check")}<br>${s.quality && QC[s.quality]} → ${QC[d.quality]}<br>${t("Неопределённость", "Uncertainty")}<br>${s.uncertainty && uncertainty[s.uncertainty]} → ${uncertainty[d.uncertainty]}</p>
   <p>${t("Обоснование", "Reasoning")} · ${escape(s.reason)}</p>
   <label>${t("Заключение и ограничения", "Conclusion and limitations")}<textarea id="oreConclusion" maxlength="2000" rows="3">${escape(s.conclusion)}</textarea></label><div class="orePrint">${escape(s.conclusion)}</div>
   <button class="oreMain" id="oreJSON">${t("Скачать отчёт", "Save report")} JSON</button>
   <button id="orePrint">${t("Печать / PDF", "Print / PDF")}</button><a href="#projects">${t("Учебный отчёт", "Student report")} →</a>`;
    }
    root.innerHTML = `<article class="wrap ore">
   <div class="oreHeading"><div><small>${t("Экспедиция · вариант", "Expedition · variant")} ${r.seed}</small><h1>${title}</h1></div>
   <div class="oreBudget">${t("Остаток · учебные единицы", "Balance · teaching units")} <b>${left} / ${budget}</b></div></div>
   <ol>${Object.entries(steps)
     .map(
       ([k, name], i) =>
         `<li ${s.stage === k ? 'aria-current="step"' : ""}>0${i + 1} · ${name}</li>`,
     )
     .join("")}</ol>
   <div id="oreWarning" role="alert">${warning}</div>
   <div class="oreGrid ore-${s.stage}">
    <div>${plan}${profile(s, d, t, report?.truth)}${s.stage === "plan" ? "" : records(s, d, t)}</div>
    <div class="oreSheet" id="oreSheet" tabindex="-1">${panel}</div>
   </div>
   ${s.stage === "plan" ? records(s, d, t) : ""}${report ? marks(report, t) : ""}
   <div class="oreTools"><details><summary>${t("Начать заново", "Start over")}</summary><form id="oreReset"><label>${t("Номер варианта", "Variant number")}<input type="number" min="0" max="9999" value="${r.seed}" required></label><button>${t("Заменить текущую экспедицию", "Replace current expedition")}</button></form></details>
   <a href="#mission-water">${t("Подземные воды", "Groundwater")}</a><a href="#mission-void">${t("Карст", "Karst")}</a><a href="#mission-ore">${t("Свободная съёмка", "Free survey")}</a></div>
   </article>`;
    function update(id: string) {
      save();
      render(id);
    }
    const action = (id: string, fn: () => void) => {
      const a = R(id);
      if (a) a.onclick = fn;
    };
    root.querySelectorAll<HTMLButtonElement>("[data-site]").forEach(
      (b) =>
        (b.onclick = () => {
          const [m, p] = b.dataset.site!.split("").map(Number);
          const index = s.plan.findIndex((v) => v.m === m && v.p === p);
          if (index >= 0) s.plan.splice(index, 1);
          else s.plan.push({ m, p });
          update(b.id);
        }),
    );
    const switchStage = (stage: Ore["stage"]) => {
      s.stage = stage;
      s.plan = [];
      update("oreSheet");
    };
    action("oreAcquire", () => {
      s = acquire(s);
      update("oreSheet");
    });
    action("oreReview", () => switchStage("qc"));
    action("oreBack", () => switchStage("plan"));
    action("oreInvert", () => switchStage("infer"));
    for (const id of ["oreDrill", "oreHold"]) {
      action(id, () => {
        r.finished = id === "oreDrill";
        switchStage("report");
      });
    }
    const enable = () => {
      for (const id of ["oreDrill", "oreHold"]) {
        const button = R(id) as HTMLButtonElement | null;
        if (button) button.disabled = !s.reason.trim() || !s.uncertainty;
      }
    };
    enable();
    root.querySelectorAll<HTMLSelectElement>(".ore select").forEach(
      (el) =>
        (el.onchange = () => {
          if (el.id === "oreModel") {
            r.model = Number(el.value);
            if (!r.surveys.length) r.prior = r.model;
          }
          if (el.id === "oreWell") r.point = Number(el.value);
          if (el.id === "oreQC") s.quality = el.value as Ore["quality"];
          if (el.id === "oreUncertainty")
            s.uncertainty = el.value as Ore["uncertainty"];
          update(el.id);
        }),
    );
    root.querySelectorAll<HTMLTextAreaElement>(".ore textarea").forEach(
      (el) =>
        (el.oninput = () => {
          if (el.id === "oreReason") s.reason = el.value;
          else {
            s.conclusion = el.value;
            root.querySelector(".orePrint")!.textContent = el.value;
          }
          save();
          enable();
        }),
    );
    action("oreJSON", () => {
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(oreReport(s), null, 2)], {
          type: "application/json",
        }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "GeoLab-ore-" + r.seed + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    });
    action("orePrint", () => window.print());
    R("oreReset")!.onsubmit = (event) => {
      event.preventDefault();
      s = freshOre(
        root.querySelector<HTMLInputElement>("#oreReset input")!.valueAsNumber,
      );
      update("oreSheet");
    };
    if (focus) {
      R(focus)?.focus({ preventScroll: true });
      if (focus === "oreSheet") {
        const target =
          window.matchMedia("(max-width:860px)").matches && s.stage !== "plan"
            ? ".oreSheet"
            : ".oreGrid";
        root.querySelector(target)!.scrollIntoView({ block: "start" });
      }
    }
  }
  render();
}
