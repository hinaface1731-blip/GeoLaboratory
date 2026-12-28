import "./style.css";
import MTWorker from "./invert.worker?worker&inline";
import { basinStation } from "../../earth.ts";
import { skin } from "../../core.ts";
import {
  target,
  sample,
  evaluate,
  type Run,
  type Survey,
  threshold,
  gridR,
  gridH,
} from "./model.ts";
import { parseMT, initial, storageKey, type State } from "./state.ts";
import { fmt, map, spectra, palette, pattern } from "./plot.ts";

let last:
  | {
      settings: State;
      survey: Survey;
      obs: Run["obs"];
      fits: Run["fits"];
      count: number;
    }
  | undefined;
export function mtReport() {
  if (!last) return;
  try {
    if (JSON.stringify(load()) !== JSON.stringify(last.settings)) return;
    if (last.settings.source === "basin") {
      const { model } = basinStation();
      if (
        model[3] !== last.survey.top ||
        model[4] !== last.survey.truth.h ||
        model[1] !== last.survey.truth.r
      )
        return;
    }
    return structuredClone(last);
  } catch {
    return;
  }
}
let worker: Worker | undefined;
let observer: ResizeObserver | undefined;
export function stopMT() {
  worker?.terminate();
  worker = undefined;
  observer?.disconnect();
  observer = undefined;
}

function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "GeoLab-MT." + name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function load() {
  try {
    return parseMT(JSON.parse(localStorage.getItem(storageKey) || "null"));
  } catch {
    return parseMT(initial);
  }
}

export function mountMT(root: HTMLElement, en: boolean) {
  stopMT();
  let c = load();
  const t = (ru: string, eng: string) => (en ? eng : ru);
  const station = basinStation();
  const basin = {
    top: station.model[3],
    truth: { r: station.model[1], h: station.model[4] },
  };
  const m = t("м", "m"),
    unit = t("Ом·м", "Ω·m"),
    hz = t("Гц", "Hz");
  const get = <T extends HTMLElement = HTMLElement>(id: string) =>
    root.querySelector<T>("#mt-" + id)!;
  const select = (
    key: keyof State,
    label: string,
    options: [number | string, string][],
  ) =>
    `<label>${label}<select name="${key}" id="mt-${key}">${options.map(([val, title]) => `<option value="${val}" ${c[key] === val ? "selected" : ""}>${title}</option>`).join("")}</select></label>`;
  const pair = (
    key: "start" | "prior",
    title: string,
  ) => `<fieldset><legend>${title}</legend><label>ρ₂ · ${unit}<input required type="number" step="any" name="${key}R" min="1" max="1000" value="${c[key].r}"></label>
 <label>h₂ · ${m}<input required type="number" step="any" name="${key}H" min="4" max="200" value="${c[key].h}"></label></fieldset>`;
  const names = [
    t("Решение", "Recovered"),
    t("Альтернатива", "Alternative"),
    t("Истина", "Truth"),
    t("Старт", "Start"),
    t("Априори", "Prior"),
  ];
  const visible = new Set([0, 1]);
  root.innerHTML = `<div class="mt-lab">
 <div class="mt-meta"><a href="#lab">← ${t("Лаборатория", "Laboratory")}</a> / ${t("МТЗ и АМТЗ", "MT and AMT")} · 1D · ${t("Университетский уровень · 15 мин", "Undergraduate · 15 min")}</div>
 <h1>${t("Можно ли доверять хорошей подгонке?", "Can we trust a good fit?")}</h1>
 <p>${t("По измерениям на поверхности оцените мощность второго слоя. Проверьте, могут ли разные разрезы объяснить одни и те же данные.", "Estimate the thickness of the second layer from surface observations. Can different sections explain the same data?")}</p>
 <div class="mt-layout">
 <form id="mt-controls">
 ${select("source", t("Синтетический разрез", "Synthetic section"), [
   ["target", t("Проводящий пласт", "Conductive bed")],
   ["basin", t("Бассейн", "Basin") + " · E " + station.x + " " + m],
 ])}
 <div id="mt-rock"></div>
 ${select("band", t("Диапазон", "Band") + " · " + hz, [
   ["mt", t("МТЗ", "MT") + " · 0.01 – 10"],
   ["amt", t("АМТЗ", "AMT") + " · 10 – 10 000"],
   ["full", t("Весь", "Full") + " · 0.01 – 10 000"],
 ])}
 ${select("data", t("Подбор по данным", "Fit to"), [
   ["joint", t("Совместно · ρₐ и φ", "Joint · ρₐ and φ")],
   ["rho", t("Только ρₐ", "Only ρₐ")],
   ["phase", t("Только φ", "Only φ")],
 ])}
 <details><summary>${t("Шум и сдвиг", "Noise and shift")}</summary>
 ${select("noise", "σ ln ρₐ / σ φ", [
   [0.5, "0.025 / 0.75°"],
   [1, "0.05 / 1.5°"],
   [2, "0.10 / 3°"],
 ])}
 ${select("seed", t("Вариант шума", "Noise seed"), [
   [42, "42"],
   [43, "43"],
   [44, "44"],
 ])}
 ${select("shift", t("Статический сдвиг ρₐ", "Static shift of ρₐ"), [
   [0.8, "× 0.80"],
   [1, "× 1.00"],
   [1.25, "× 1.25"],
 ])}
 <small>${t("Сдвиг внесён только в наблюдения ρₐ. Ошибки на 0,01 и 10 000 Гц в 1,5 раза выше.", "Shift affects only observed ρₐ. Errors are 1.5 times higher at 0.01 and 10,000 Hz.")}</small></details>
 <details><summary>${t("Условия инверсии", "Inversion settings")}</summary>
 ${pair("start", t("Начальная модель", "Initial model"))}
 ${pair("prior", t("Априорная модель", "Prior model"))}
 ${select("lambda", t("Вес априорной модели λ", "Prior weight λ"), [
   [0, t("0 · без штрафа", "0 · no penalty")],
   [3, "3"],
   [30, "30"],
 ])}</details>
 <button type="button" id="mt-reset">${t("Сбросить опыт", "Reset experiment")}</button>
 </form>
 <div class="mt-data">
 <div id="mt-legend"></div>
 <div id="mt-charts"></div>
 <label for="mt-point" id="mt-read"></label>
 <input id="mt-point" type="range" min="0" step="1" aria-label="${t("Точка измерения", "Measurement point")}">
 <div id="mt-values"></div>
 </div>
 <div class="mt-side">
 <p role="status" id="mt-status"></p>
 <div id="mt-predict"><h2>${t("Ваш прогноз", "Your prediction")}</h2>
 <p>${t("Мы знаем сопротивления верхнего слоя и основания. Хватит ли данных, чтобы однозначно определить мощность пласта при неизвестном ρ₂?", "We know the resistivities of the cover and basement. Are the observations enough to determine a unique thickness when ρ₂ is unknown?")}</p>
 <button data-guess="one">${t("Да, решение единственное", "Yes, only one model fits")}</button>
 <button data-guess="many">${t("Возможны разные модели", "Several models may fit")}</button>
 <small>${t("Выберите ответ, чтобы запустить инверсию. Сравните результаты для разных диапазонов.", "Choose to run inversion. Compare results across frequency bands.")}</small>
 </div>
 <div id="mt-result" hidden>
 <div id="mt-map"></div>
 <div class="mt-key">${["≤ 1.2", "≤ 2", "≤ 4", "> 4"].map((x, i) => `<span><i style="background:${["#144754", "#62a991", "#efd596", "#e9ede9"][i]}"></i>${x}</span>`).join("")}</div>
 <div id="mt-models"></div>
 </div></div></div>
 <div id="mt-report" hidden>
 <h2>${t("Что удалось определить?", "What did we resolve?")}</h2>
 <p id="mt-conclusion"></p>
 <details><summary>${t("Таблица данных и чувствительность", "Table of data and sensitivity")}</summary>
 <p id="mt-sensitivity"></p><div id="mt-table" class="mt-scroll"></div></details>
 <div class="mt-tools">
 <button id="mt-csv">${t("Данные", "Data")} · CSV</button>
 <button id="mt-json">${t("Эксперимент", "Experiment")} · JSON</button>
 <button id="mt-svg">${t("Кривые", "Curves")} · SVG</button><button id="mt-png">${t("Кривые", "Curves")} · PNG</button></div>
 <h2>${t("Проверка понимания", "Check your understanding")}</h2>
 <p>${t("Удвоим мощность тонкого проводящего слоя и удвоим ρ₂. Как изменится его продольная проводимость S?", "Double the thickness of a thin conductive bed and double ρ₂. How will its conductance S change?")}</p>
 <div class="mt-tools">${[t("Вырастет", "Increase"), t("Сохранится", "Stay the same"), t("Уменьшится", "Decrease")].map((s, i) => `<button data-check="${i}">${s}</button>`).join("")}</div>
 <p role="status" id="mt-feedback"></p>
 </div>
 <div class="mt-theory">
 <h2>${t("От поля к модели", "From fields to model")}</h2>
 <p>${t("С поверхности мы видим суммарный отклик слоёв. Тонкий слой с высокой проводимостью может дать почти ту же кривую, что и более мощный, но менее проводящий. Сравните их на высоких частотах, где меняется глубина проникновения поля.", "The surface response combines the layers. A thin, very conductive bed can look like a thicker, less conductive one. Compare them at higher frequencies where the penetration depth changes.")}</p>
 <details><summary>${t("Физика · импеданс и скин-эффект", "Physics · impedance and skin effect")}</summary>
 <p>Z = Eₓ/Hᵧ · Ω, ω = 2πf, ρₐ = |Z|²/(ωμ₀), φ = arg Z, δ = √(ρ/πμ₀f).</p>
 <p>${t("Для естественной плоской волны exp(+iωt) ось z направлена вниз. Магнитная проницаемость μ₀ ≈ 4π·10⁻⁷ Гн/м. Фаза над однородной Землёй +45°. За δ амплитуда в однородном проводнике падает в e раз. Это масштаб затухания, по нему нельзя напрямую найти кровлю.", "Assume a natural plane wave exp(+iωt), z down, μ₀ ≈ 4π·10⁻⁷ H/m. A uniform half-space gives +45°. Amplitude in a homogeneous conductor falls by a factor of e over δ. This attenuation scale does not locate the bed.")}</p></details>
 <details><summary>${t("Численный метод · ограничения", "Numerical method · limitations")}</summary>
 <p>εᵨ = ln(ρₚ/ρₒ)/σₗₙ ᵨ, εφ = (φₚ − φₒ)/σφ, RMS = √(Σ ε²/N).</p>
 <p>${t("Индексы p и o означают прогноз и наблюдение. Для выбранных N данных минимизируем Σ ε² + λ‖ln(m/m₀)‖², m = (ρ₂, h₂), m₀ — априорная модель. Шум независимый, нормальный в ln ρₐ и фазе в градусах. Статический сдвиг в инверсии игнорируется.", "Subscripts p and o denote predicted and observed. For N selected data minimize Σ ε² + λ‖ln(m/m₀)‖² where m = (ρ₂, h₂) and m₀ is the prior. Noise is independent Gaussian in ln ρₐ and phase in degrees. Inversion ignores static shift.")}</p>
 <p>${t("Штриховая траектория показывает принятые шаги демпфированного метода Гаусса — Ньютона от старта. Итог может быть локальным или граничным. Сетка отдельно показывает RMS без штрафа. Критерий RMS ≤ 1,2 учебный, без вероятностной интерпретации. Изотропные горизонтальные слои не учитывают боковые изменения вблизи разлома.", "The dashed track shows accepted damped Gauss–Newton steps from the start. The result may be local or on a bound. The separate grid shows unpenalized RMS. RMS ≤ 1.2 is a teaching criterion without a probability interpretation. Horizontal isotropic layers ignore lateral changes near a fault.")}</p></details>
 <p>${t("Самостоятельно", "Try this")} · ${t("Введите сдвиг ×1,25 и сравните подбор по фазе и по ρₐ. Объясните, почему меняется только одно решение. Проверьте вывод на колонке бассейна.", "Apply a ×1.25 shift and compare phase-only and resistivity-only fits. Explain why only one changes. Test the conclusion on the basin column.")}</p>
 <div class="mt-tools"><a href="#lab4">${t("Повторить основы МТЗ", "Review MT basics")}</a><a href="#earth">${t("Изменить бассейн", "Edit basin")}</a><a href="#ves">${t("Сравнить с ВЭЗ", "Compare VES")} →</a>
 <a href="https://doi.org/10.1190/1.1437915">Cagniard, 1953</a></div>
 </div></div>`;

  const form = get<HTMLFormElement>("controls");
  const point = get<HTMLInputElement>("point");
  let survey = target,
    obs = sample(survey, c),
    start = evaluate(c.start, survey.top, obs, c),
    run: Run | undefined;
  function read() {
    const i = +point.value,
      o = obs[i],
      z = (run?.fits[0] ?? start).rows[i];
    get("read").textContent =
      `${fmt(o.f)} ${hz} · T = ${fmt(1 / o.f)} ${t("с", "s")} · δ₁ = ${fmt(skin(o.f, 120))} ${m}`;
    get("values").innerHTML =
      `<div>${t("Замер", "Observed")} · ${fmt(o.rho)} ${unit} / ${fmt(o.phase)}°</div>
   <div>${run ? names[0] : names[3]} · ${fmt(z.rho)} ${unit} / ${fmt(z.phase)}°</div>
   <div>Z = ${fmt(z.re)} + i ${fmt(z.im)} Ω</div>`;
  }
  function plot() {
    const el = get("charts");
    const lines = run
      ? new Map([...visible].map((i) => [i, run!.fits[i]]))
      : new Map([[3, start]]);
    el.innerHTML = spectra(
      t,
      obs,
      lines,
      +point.value,
      el.clientWidth,
      run?.fits[0],
      c.data,
    );
    read();
  }
  function legend() {
    get("legend").innerHTML =
      `<span>○ ${t("Замер", "Data")} ± σ</span>` +
      names
        .map((s, i) =>
          !run && i !== 3
            ? ""
            : `<label><input type="checkbox" data-line="${i}" ${!run || visible.has(i) ? "checked" : ""} ${!run ? "disabled" : ""}><svg aria-hidden="true" width="22" height="8"><path d="M0 4H22" stroke="${palette[i]}" stroke-width="3" stroke-dasharray="${pattern[i] || "none"}"/></svg>${s}</label>`,
        )
        .join("");
    get("legend")
      .querySelectorAll<HTMLInputElement>("input")
      .forEach(
        (input) =>
          (input.onchange = () => {
            const i = Number(input.dataset.line);
            if (input.checked) visible.add(i);
            else visible.delete(i);
            plot();
          }),
      );
  }
  function show(result: Run) {
    run = result;
    const { count, fits, path, sensitivities } = result;
    last = { settings: c, survey, obs, fits, count };
    const [a, b] = fits;
    get("result").hidden = get("report").hidden = false;
    get("status").textContent =
      `${t("Узлы", "Nodes")} · RMS ≤ ${threshold}   ·   ${count} / ${gridR * gridH}`;
    get("map").innerHTML = map(t, result);
    get("models").innerHTML =
      `<table><thead><tr><th>${t("Модель", "Model")}</th><th>ρ₂</th><th>h₂</th><th>RMS</th></tr></thead><tbody>${fits.map(({ m, rms }, i) => `<tr><th scope="row" style="color:${palette[i]}">${["● ", "▲ ", "× ", "", ""][i]}${names[i]}</th><td>${fmt(m.r)}</td><td>${fmt(m.h)}</td><td>${fmt(rms)}</td></tr>`).join("")}</tbody></table>
   <small>ρ₂ · ${unit} &nbsp; h₂ · ${m} &nbsp; ${t("Шагов", "Steps")} · ${path.length - 1}</small>`;
    const enough = count > 1;
    get("conclusion").textContent =
      (enough
        ? (c.guess === "many"
            ? t("Прогноз подтвердился. ", "Your prediction holds. ")
            : t("Проверьте альтернативу. ", "Check the alternative. ")) +
          t(
            "На сетке подходит несколько моделей. ",
            "Several grid models fit. ",
          )
        : t(
            "Единственность не доказана. Проверьте диапазон, сдвиг, старт и штраф. ",
            "Uniqueness is unproven. Check the band, shift, start and penalty. ",
          )) +
      (count
        ? t(
            "Показан самый удалённый допустимый узел в логарифмах параметров. ",
            "Shown is the farthest accepted node in log parameter space. ",
          )
        : t(
            "Подходящих узлов нет. Альтернатива — пример за пределами порога. ",
            "No node qualifies. The alternative lies outside the threshold. ",
          )) +
      t(
        "Продольная проводимость S = h₂/ρ₂ для решения и альтернативы",
        "Conductance S = h₂/ρ₂ for the fit and alternative",
      ) +
      ` · ${fmt(a.m.h / a.m.r)} / ${fmt(b.m.h / b.m.r)} ${t("См", "S")}. ` +
      t(
        "Теперь смените диапазон и сравните число тёмных узлов.",
        "Now change the band and compare dark node counts.",
      );
    const headings = [
      "Hz",
      "T (s)",
      "ρₒ (Ω·m)",
      "σ ln ρ",
      "φₒ (°)",
      "σφ (°)",
      "ρₚ (Ω·m)",
      "φₚ (°)",
      "Re Z (Ω)",
      "Im Z (Ω)",
      "ερ",
      "εφ",
    ];
    const rows = obs.map(({ f, rho, sr, phase, sp }, i) => {
      const z = a.rows[i];
      return [
        f,
        1 / f,
        rho,
        sr,
        phase,
        sp,
        z.rho,
        z.phase,
        z.re,
        z.im,
        z.er,
        z.ep,
      ];
    });
    const norm = (x: number[]) => fmt(Math.hypot(...x) / Math.sqrt(x.length));
    get("sensitivity").textContent =
      t(
        "Локальная чувствительность · RMS производной нормированных невязок по логарифму параметра",
        "Local sensitivity · RMS derivative of normalized residuals with respect to the log parameter",
      ) +
      ` · ln ρ₂ → ${norm(sensitivities.r)}, ln h₂ → ${norm(sensitivities.h)}. Σ ε² = ${fmt(a.chi)}, Φ = ${fmt(a.score)}. ` +
      t(
        "Таблица показывает оба канала независимо от выбора для подбора.",
        "Both channels are tabulated regardless of the fit selection.",
      );
    get("table").innerHTML =
      `<table><thead><tr>${headings.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${fmt(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    get("csv").onclick = () =>
      save(
        new Blob([[headings, ...rows].map((row) => row.join(",")).join("\n")], {
          type: "text/csv",
        }),
        "csv",
      );
    get("json").onclick = () =>
      save(
        new Blob(
          [
            JSON.stringify(
              {
                format: "geolab-mt-result/1",
                settings: c,
                survey,
                obs,
                path,
                fits,
                sensitivities,
                count,
                threshold,
                units: headings,
              },
              null,
              2,
            ),
          ],
          { type: "application/json" },
        ),
        "json",
      );
    legend();
    plot();
  }
  function refresh() {
    if (!run) {
      worker?.terminate();
      worker = undefined;
    }
    run = undefined;
    last = undefined;
    survey = c.source === "basin" ? basin : target;
    obs = sample(survey, c);
    start = evaluate(c.start, survey.top, obs, c);
    get("rock").innerHTML =
      `<div>120 ${unit} · ${fmt(survey.top)} ${m}</div><div>ρ₂ · h₂</div><div>850 ${unit} · ∞</div>`;
    point.max = String(obs.length - 1);
    point.value = String((obs.length - 1) / 2);
    get("predict").hidden = !!c.guess;
    get("result").hidden = get("report").hidden = true;
    get("status").textContent = "";
    legend();
    plot();
    try {
      localStorage.setItem(storageKey, JSON.stringify(c));
    } catch {
      /* Storage may be restricted. */
    }
    if (!c.guess) return;
    get("status").textContent = t("Подбор модели…", "Fitting model…");
    worker ??= new MTWorker();
    worker.onmessage = ({ data }) => {
      if (data.result) show(data.result);
      else
        get("status").textContent =
          t("Карта невязки", "Misfit map") + " · " + data.progress + " %";
    };
    worker.onerror = () => {
      get("status").textContent = t(
        "Ошибка вычисления. Сбросьте опыт.",
        "Calculation failed. Reset the experiment.",
      );
    };
    worker.postMessage({ survey, settings: c });
  }
  function apply() {
    if (!form.reportValidity()) return;
    const obj = Object.fromEntries(new FormData(form));
    const opt = { ...c, ...obj };
    c = parseMT({
      ...opt,
      noise: +opt.noise,
      shift: +opt.shift,
      seed: +opt.seed,
      lambda: +opt.lambda,
      start: { r: +obj.startR, h: +obj.startH },
      prior: { r: +obj.priorR, h: +obj.priorH },
    });
    refresh();
  }
  form.onchange = apply;
  form.onsubmit = (e) => {
    e.preventDefault();
    apply();
  };
  get("reset").onclick = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* Restricted storage. */
    }
    mountMT(root, en);
  };
  root.querySelectorAll<HTMLButtonElement>("[data-guess]").forEach(
    (b) =>
      (b.onclick = () => {
        if (!form.reportValidity()) return;
        c.guess = b.dataset.guess === "one" ? "one" : "many";
        apply();
      }),
  );
  root.querySelectorAll<HTMLButtonElement>("[data-check]").forEach(
    (b) =>
      (b.onclick = () => {
        get("feedback").textContent = [
          t(
            "Сопротивление выросло тоже. Как оно входит в выражение для проводимости?",
            "Resistivity also increased. How does it enter the conductance formula?",
          ),
          t(
            "Верно. S = h₂/ρ₂. Оба множителя 2 сокращаются. В низкочастотном пределе тонкий проводник может быть лучше определён по S, чем по отдельным параметрам.",
            "Yes. S = h₂/ρ₂. The factors of two cancel. At low frequencies a thin conductor may be better resolved in S than in either parameter.",
          ),
          t(
            "При большем ρ ток слабее, но стало больше параллельных путей. Проверьте оба изменения.",
            "Higher resistivity reduces current, but there are more parallel paths. Check both changes.",
          ),
        ][Number(b.dataset.check)];
      }),
  );
  point.oninput = plot;
  get("charts").onpointermove = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = get("charts").getBoundingClientRect();
    const w = Math.min(850, Math.max(260, box.width));
    const next = String(
      Math.round(
        Math.min(
          1,
          Math.max(
            0,
            (((e.clientX - box.left) * w) / box.width - 57) / (w - 77),
          ),
        ) *
          (obs.length - 1),
      ),
    );
    if (next !== point.value) {
      point.value = next;
      plot();
    }
  };
  function svg() {
    const lines = new Map([...visible].map((i) => [i, run!.fits[i]]));
    const temp = document.createElement("div");
    temp.innerHTML = spectra(
      t,
      obs,
      lines,
      +point.value,
      850,
      run?.fits[0],
      c.data,
    );
    const doc = temp.querySelector("svg")!;
    const h = doc.viewBox.baseVal.height;
    doc.viewBox.baseVal.height += 60;
    doc.querySelector("rect")!.setAttribute("height", String(h + 60));
    doc.insertAdjacentHTML(
      "beforeend",
      `<text x="56" y="${h + 24}">MT 1D · ${get<HTMLSelectElement>("data").selectedOptions[0].textContent} · ${t("вариант", "seed")} ${c.seed} · λ = ${c.lambda} · ${t("сдвиг", "shift")} × ${c.shift} · ○ ±σ</text>` +
        [...visible]
          .map(
            (i, j) =>
              `<path d="M${56 + j * 150} ${h + 42}h30" stroke-width="2.4" stroke="${palette[i]}" stroke-dasharray="${pattern[i] || "none"}"/><text x="${94 + j * 150}" y="${h + 47}">${names[i]}</text>`,
          )
          .join(""),
    );
    doc.setAttribute("width", String(doc.viewBox.baseVal.width));
    doc.setAttribute("height", String(doc.viewBox.baseVal.height));
    return new Blob([doc.outerHTML], { type: "image/svg+xml" });
  }
  get("svg").onclick = () => save(svg(), "svg");
  get("png").onclick = async () => {
    const img = new Image();
    img.src = URL.createObjectURL(svg());
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width * 2;
    canvas.height = img.height * 2;
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(img.src);
    canvas.toBlob((b) => {
      if (b) save(b, "png");
    });
  };
  refresh();
  observer = new ResizeObserver(plot);
  observer.observe(get("charts"));
}
