import {
  curve,
  sensitivities,
  evaluate,
  invert,
  limits,
  noisy,
  presets,
  spacings,
  valid,
  type ArrayType,
  type Model,
} from "./sounding";
import { surveys } from "./surveys";
import "./studio.css";

type State = {
  prior?: Model;
  array: ArrayType;
  blind: boolean;
  model: Model;
  task: number;
  seed: number;
  noise: number;
  lambda: number;
};
type Score = ReturnType<typeof evaluate>;
type Run = { prior: Model; scores: Score[]; reason: string; lambda: number };
const initial = (): State => ({
  array: "W",
  blind: false,
  model: presets.H.slice(),
  task: 0,
  seed: 42,
  noise: 3,
  lambda: 1,
});
const key = "geolab.ves.v1";
const defaults = [80, 50, 200, 25, 50];
const names = ["ρ₁", "ρ₂", "ρ₃", "h₁", "h₂"];
const fmt = (n: number) => Number(n.toPrecision(4)).toString();
function parseState(raw: string): State {
  const v = JSON.parse(raw);
  if (
    v &&
    valid(v.model) &&
    (v.prior === undefined || valid(v.prior)) &&
    ["W", "S"].includes(v.array) &&
    typeof v.blind === "boolean" &&
    [0, 1, 2].includes(v.task) &&
    [1, 3, 5, 10].includes(v.noise) &&
    [0, 1, 10, 100].includes(v.lambda) &&
    Number.isInteger(v.seed) &&
    v.seed >= 1 &&
    v.seed <= 9999
  ) {
    const { model, array, blind, task, noise, lambda, seed } = v;
    return { model, array, blind, task, noise, lambda, seed, prior: v.prior };
  }
  throw RangeError("VES schema");
}
function read(): State {
  try {
    return parseState(localStorage.getItem(key) || "null");
  } catch {
    return initial();
  }
}
function download(filename: string, content: string, type: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function restore(text: string) {
  const obj = JSON.parse(text);
  if (
    obj?.format !== "geolab-ves/1" ||
    !Array.isArray(obj.runs) ||
    obj.runs.length > 2
  )
    throw RangeError("schema");
  const state = parseState(JSON.stringify(obj.state));
  if (!state.blind && obj.runs.length) throw RangeError("forward");
  const obs = noisy(
    surveys[state.task][state.array],
    state.noise / 100,
    state.seed,
  );
  const history: Run[] = [];
  for (const run of obj.runs) {
    if (
      !valid(run?.start) ||
      (run.prior !== undefined && !valid(run.prior)) ||
      ![0, 1, 10, 100].includes(run.lambda)
    )
      throw RangeError("run");
    const solver = invert(
      run.start,
      state.array,
      obs,
      state.noise / 100,
      run.lambda,
      run.prior,
    );
    const scores: Score[] = [];
    for (;;) {
      const result = solver.next();
      if (result.done) {
        history.push({
          prior: run.prior ?? run.start,
          scores,
          reason: result.value,
          lambda: run.lambda,
        });
        break;
      }
      scores.push(result.value);
    }
  }
  return { state, history };
}
function compareRuns(
  first: Run,
  second: Run,
  sigma: number,
  t: (ru: string, en: string) => string,
) {
  const a = first.scores.at(-1)!,
    b = second.scores.at(-1)!;
  const delta = Math.sqrt(
    a.pred.reduce(
      (sum, v, i) => sum + (Math.log(v / b.pred[i]) / sigma) ** 2,
      0,
    ) / a.pred.length,
  );
  const diff = (x: number, y: number) =>
    fmt((200 * Math.abs(x - y)) / (x + y)) + "%";
  const h = diff(a.model[4], b.model[4]);
  const conductance = diff(a.model[4] / a.model[1], b.model[4] / b.model[1]);
  const resistance = diff(a.model[4] * a.model[1], b.model[4] * b.model[1]);
  const bothFit = a.rms <= 1 && b.rms <= 1;
  const message = bothFit
    ? t(
        "У обеих моделей RMS ≤ 1. Сопоставьте расхождение кривых с отличиями разрезов. Проверьте ответ по скрытой модели.",
        "Both fits have RMS ≤ 1. Compare curve separation with the differences in layer structure. Check the hidden model.",
      )
    : t(
        "Хотя бы одна RMS выше 1. Проверьте остатки и попробуйте изменить старт или ослабить регуляризацию.",
        "At least one RMS exceeds 1. Inspect the residuals and try a different start or weaker regularization.",
      );
  return `<div class="comparison"><strong>${t("Насколько различаются решения?", "How different are the fits?")}</strong>
 <p>${message}</p>
 <div class="metrics"><span>${t("Кривые, RMS", "Curve separation, RMS")}<b>${fmt(delta)} σ</b></span><span>Δh₂<b>${h}</b></span><span>Δ(h₂ / ρ₂)<b>${conductance}</b></span><span>Δ(h₂ · ρ₂)<b>${resistance}</b></span></div>
 <details><summary>${t("Как интерпретировать различия", "Interpreting differences")}</summary>
 <p>${t("Для тонкого проводящего слоя сравните продольную проводимость h₂/ρ₂, для высокоомного — поперечное сопротивление h₂ρ₂. Эти комбинации могут быть устойчивее, чем параметры по отдельности. Проценты показывают абсолютную разницу относительно среднего двух значений. Различие кривых — RMS логарифма отношения прогнозов в единицах σ. Это описательная мера, а не тест статистической значимости.", "For a thin conductive layer compare longitudinal conductance h₂/ρ₂. For a resistive one compare transverse resistance h₂ρ₂. These combinations can be more stable than individual parameters. Percentages are absolute differences divided by the pair mean. Curve separation is the RMS log prediction ratio in units of σ, a descriptive measure only.")}</p></details></div>`;
}

function profiles(
  items: { name: string; model: Model }[],
  unit: string,
  metre: string,
  t: (a: string, b: string) => string,
) {
  const bottom =
    Math.ceil(
      (Math.max(...items.map(({ model: m }) => m[3] + m[4])) * 1.25) / 20,
    ) * 20;
  const x = (n: number) => 47 + (230 * Math.log10(n / 5)) / Math.log10(200);
  const y = (d: number) => 28 + (180 * d) / bottom;
  return `<div class="profiles">${items
    .map(
      ({
        name,
        model: [a, b, c, h, k],
      }) => `<figure><figcaption>${name}</figcaption><svg viewBox="0 0 304 255" role="img" aria-label="${name} · ρ(z)">
 ${[0, 1, 2, 3, 4].map((i) => `<path class="grid" d="M47 ${y((i * bottom) / 4)}H277"/><text x="41" y="${y((i * bottom) / 4) + 4}" text-anchor="end">${(i * bottom) / 4}</text>`).join("")}
 ${[5, 20, 100, 1000].map((n) => `<path class="grid" d="M${x(n)} 28V208"/><text x="${x(n)}" y="226" text-anchor="middle">${n}</text>`).join("")}
 <text x="12" y="15">z ↓ · ${metre}</text><text x="160" y="249" text-anchor="middle">ρ · ${unit} (log)</text>
 <path d="M47 28 H${x(a)} V${y(h)} H${x(b)} V${y(h + k)} H${x(c)} V208H47Z" fill="#217568" opacity=".1"/>
 <path d="M${x(a)} 28 V${y(h)} H${x(b)} V${y(h + k)} H${x(c)} V208" stroke="#17675d" fill="none" stroke-width="3"/>
 </svg></figure>`,
    )
    .join(
      "",
    )}</div><p>${t("Шкала глубины общая. Нижний слой продолжается за границей графика.", "All plots share a depth scale. The basement extends below the plot.")}</p>`;
}

function chart(
  lines: number[][],
  obs: number[],
  sigma: number,
  residual: number[],
  label: string,
  axis: string,
  small: boolean,
) {
  const w = small ? 354 : 650,
    l = 54,
    r = w - 21;
  const all = lines
    .flat()
    .concat(obs.flatMap((v) => [v * Math.exp(-sigma), v * Math.exp(sigma)]));
  const low = Math.floor(Math.log10(Math.min(...all)) - 0.02),
    high = Math.ceil(Math.log10(Math.max(...all)) + 0.02);
  const y = (v: number) => 252 - (226 * (Math.log10(v) - low)) / (high - low);
  const x = (i: number) => l + ((r - l) * i) / 24;
  const peak = Math.max(3, ...residual.map((v) => Math.ceil(Math.abs(v))));
  const z = (v: number) => 341 - (v * 34) / peak;
  const dots = obs
    .map((n, i) => {
      const a = y(n * Math.exp(sigma)),
        b = y(n * Math.exp(-sigma));
      return `<g transform="translate(${x(i)} 0)"><path stroke="#1b2b28" d="M-3 ${a}h6m-3 0V${b}m-3 0h6"/><circle cy="${y(n)}" r="3" fill="#1b2b28"><title>${fmt(spacings[i])} → ${fmt(n)}</title></circle></g>`;
    })
    .join("");
  return `<svg class="vesGraph" role="img" aria-label="${label}" viewBox="0 0 ${w} ${obs.length ? 423 : 310}">
 ${Array.from({ length: high - low + 1 }, (_, i) => 10 ** (low + i))
   .map(
     (n) =>
       `<path class="grid" d="M${l} ${y(n)}H${r}"/><text x="${l - 8}" y="${y(n) + 4}" text-anchor="end">${n}</text>`,
   )
   .join("")}
 ${[0, 8, 16, 24].map((i) => `<path class="grid" d="M${x(i)} 26V252"/><text x="${x(i)}" y="271" text-anchor="middle">${spacings[i]}</text>`).join("")}
 ${lines.map((line, j) => `<polyline fill="none" stroke="${["#17675d", "#b04d2d", "#64548f"][j]}" stroke-width="2.5" stroke-dasharray="${["none", "7 4", "2 4"][j]}" points="${line.map((n, i) => x(i) + "," + y(n)).join(" ")}"/>`).join("")}${dots}
 <text x="${(l + r) / 2}" y="293" text-anchor="middle">${axis} · log</text>
 ${obs.length ? `<rect x="${l}" width="${r - l}" y="${z(1)}" height="${68 / peak}" fill="#dfece5"/><path stroke="#8fa79d" d="M${l} 341H${r}"/><text x="9" y="345">ε</text>${[-peak, peak].map((v) => `<text x="${l - 5}" text-anchor="end" y="${z(v) + 4}">${v}</text>`).join("")}${residual.map((v, i) => `<path d="M${x(i)} 341V${z(v)}" stroke-width="${small ? 4 : 7}" stroke="${Math.abs(v) > 1 ? "#a94a29" : "#22665b"}"/>`).join("")}` : ""}<g id="guide" pointer-events="none"><path d="M0 26V252${obs.length ? " M0 307V375" : ""}" stroke="#283d37" stroke-dasharray="4 4"/><circle r="5.2" fill="#17675d" stroke="#fff" stroke-width="2"/></g></svg>`;
}
const savedRuns: { runs: Run[]; revealed: boolean } = {
  runs: [],
  revealed: false,
};

let disconnect = () => {};
let cancel: () => void = () => {};
export function stopStudio() {
  cancel();
  disconnect();
}
export function studio(
  root: HTMLElement,
  t: (ru: string, en: string) => string,
  site?: { model: Model; x: number },
) {
  let s = site ? { ...initial(), model: site.model.slice() } : read();
  let runs = site ? [] : savedRuns.runs,
    revealed = site ? false : savedRuns.revealed;

  let point = 12,
    showInfluence = false;
  const unit = t("Ом·м", "Ω·m"),
    metre = t("м", "m");
  const get = (sel: string) => root.querySelector<HTMLElement>(sel)!;
  const reasons: Record<string, string> = {
    tolerance: t("Малое изменение цели", "Small objective change"),
    stalled: t("Нет улучшающего шага", "No improving step"),
    limit: t("Лимит итераций", "Iteration limit"),
  };
  let busy = false,
    current: Score | undefined;
  function save() {
    if (!site) localStorage.setItem(key, JSON.stringify(s));
  }
  function resetRuns() {
    runs = [];
    revealed = false;
    current = undefined;
  }
  function data() {
    return noisy(surveys[s.task][s.array], s.noise / 100, s.seed);
  }
  function change(restart = false) {
    if (restart) resetRuns();
    save();
    draw();
  }
  function draw() {
    const focus = document.activeElement as HTMLElement | null;
    const restoreId = focus && root.contains(focus) ? focus.id : "";
    const restorePreset = focus?.dataset.preset;
    const { blind, model, array } = s;
    function options(values: number[], value: number) {
      return values
        .map((v) => `<option ${v === value ? "selected" : ""}>${v}</option>`)
        .join("");
    }
    root.innerHTML = `<section class="wrap studio">
 ${site ? `<div class="siteNote"><a href="#earth">← ${t("Полигон", "Basin")} · x = ${site.x} ${metre}</a><p>${t("Исходная колонка скопирована с полигона. Правки здесь локальны. Сброс восстанавливает колонку. Слепые задачи используют отдельные данные.", "Initial column copied from the basin. Edits are local. Reset restores the column. Blind exercises use separate data.")}</p></div>` : ""}
 <a href="#lab">← ${t("Лаборатории", "Labs")}</a>
 <div class="topline"><h1>${t("Зондирование · ВЭЗ", "Electrical sounding · VES")}</h1><div class="modes"><button id="direct" aria-pressed="${!blind}">${t("Прямая задача", "Forward")}</button><button id="blind" aria-pressed="${blind}">${t("Слепая инверсия", "Blind inversion")}</button></div></div>
 <p>${blind ? t("Восстановите три сопротивления и две мощности по 25 измерениям. Сравните решения при разных стартах.", "Recover three resistivities and two thicknesses from 25 measurements. Compare different starting models.") : t("Задайте свойства двух слоёв и основания. Сравните отклик проводящего и высокоомного промежуточного слоя.", "Set two finite layers and a basement. Compare a conductive and a resistive middle layer.")}</p>
 <div class="quickJump"><button data-jump="settings">${t("Модель", "Model")}</button><button data-jump="responsePane">${t("Кривая", "Curve")}</button><button data-jump="results">${t("Результаты", "Results")}</button></div>
 <div class="surveyControls" id="settings" tabindex="-1">
 <label>${t("Установка", "Array")}<select id="array"><option value="W">${t("Веннер", "Wenner")}</option><option value="S" ${array === "S" ? "selected" : ""}>${t("Шлюмберже", "Schlumberger")}</option></select></label>
 ${
   blind
     ? `<label>${t("Задача", "Survey")}<select id="task">${options([1, 2, 3], s.task + 1)}</select></label><label>σ (ln ρ), %<select id="noise">${options([1, 3, 5, 10], s.noise)}</select></label><label>Seed<input id="seed" type="number" required min="1" max="9999" value="${s.seed}"></label><label>λ<select id="lambda">${options([0, 1, 10, 100], s.lambda)}</select></label>`
     : `<div class="families">${Object.keys(presets)
         .map(
           (n) =>
             `<button data-preset="${n}" aria-pressed="${model.every((x, i) => x === presets[n][i])}">${n} <span>${({ H: t("минимум", "low"), K: t("максимум", "high"), A: t("рост", "rising"), Q: t("спад", "falling") } as Record<string, string>)[n]}</span></button>`,
         )
         .join("")}</div>`
 }
 <button id="clear">${t("Сброс", "Reset")}</button></div>
 <div class="soundBench"><div class="modelPane"><h3>${blind ? t("Начальная модель", "Starting model") : t("Модель среды", "Earth model")}</h3>
 <div id="column"></div>
 ${[0, 3, 1, 4, 2].map((i) => `<label class="parameter"><span>${names[i]} · ${i < 3 ? unit : metre}</span><input type="number" required data-field="${i}" min="5" max="${limits[i]}" step="any" value="${model[i]}"><input data-slider="${i}" aria-label="${names[i]} · ${i < 3 ? unit : metre}" type="range" min="5" max="${limits[i]}" value="${model[i]}"></label>`).join("")}
 <div id="invalid" role="alert"></div>
 ${blind ? `<div class="priorControl"><button id="fixPrior" aria-pressed="${!!s.prior}">${s.prior ? t("Привязать к старту", "Follow start") : t("Зафиксировать априорную модель", "Pin prior model")}</button><p>${s.prior ? t("Априорная модель", "Prior") + " · " + s.prior.slice(0, 3).join(" / ") + " " + unit + " · " + s.prior.slice(3).join(" / ") + " " + metre : t("Априорная модель меняется вместе со стартовой.", "Prior follows the starting model.")}</p></div>` : ""}
 ${blind ? `<button class="primary" id="run">${t("Запустить инверсию", "Run inversion")}</button><button id="reveal">${revealed ? t("Скрыть ответ", "Hide truth") : t("Показать ответ", "Reveal truth")}</button>` : ""}
 </div><div class="plotPane" id="responsePane" tabindex="-1"><div class="topline"><h3>${t("Кажущееся сопротивление", "Apparent resistivity")}</h3><button id="export">↓ CSV</button></div>
 <div id="plot"></div><div role="status" id="status"></div></div></div>
 <div class="projectTools"><button id="saveProject">${t("Сохранить проект", "Save project")} ↓</button><button id="loadProject">${t("Открыть проект", "Open project")} ↑</button><input hidden type="file" id="openFile" accept=".json"><span>${t("JSON · параметры и два последних запуска", "JSON · settings and two latest runs")}</span></div>
 <div id="results" tabindex="-1"></div>
 <details class="notes"><summary>${t("Как читать эксперимент", "Reading the experiment")}</summary>
 <p>${t("ρ — удельное сопротивление. h — мощность, то есть толщина слоя. Глубина растёт вниз. Третий слой бесконечен. Сравните ρ₂ с соседями. H — минимум, K — максимум, A — рост, Q — спад по глубине.", "ρ denotes resistivity, h layer thickness. Depth increases downwards. Layer 3 is infinite. Compare ρ₂ with its neighbours. H has a minimum, K a maximum, A increases and Q decreases with depth.")}</p>
 <p>${t("Точечные электроды A–M–N–B на поверхности плоских изотропных слоёв. Для Веннера все шаги равны a. Для Шлюмберже MN/AB = 0,1. Разнос не задаёт глубину границы. Цифровой фильтр J₀ Ки (2012), учебный расчёт.", "Point electrodes A–M–N–B over horizontal isotropic layers. Wenner uses equal spacing a. Schlumberger uses MN/AB = 0.1. Spacing is not interface depth. Educational calculation with the Key (2012) J₀ filter.")}</p>
 <p>${t("Синтетические наблюдения получены интегрированием в SciPy с гауссовым шумом в ln ρ. ε = ln(расчёт / наблюдение) / σ. Полоса показывает ±1. RMS = √⟨ε²⟩. Минимизируем Σ ε² + λ Σ ln²(модель / априорная модель). Зафиксируйте текущее предположение, затем измените старт. При λ = 0 штраф исчезает. Низкая ошибка не гарантирует верное строение.", "Synthetic observations from SciPy quadrature with Gaussian noise in ln ρ. ε = ln(predicted / observed) / σ. Shaded band is ±1. RMS = √⟨ε²⟩. We minimize Σ ε² + λ Σ ln²(model / prior). Pin your assumption, then edit the start. At λ = 0 the penalty vanishes. Low error does not guarantee correct structure.")}</p>
 <p>${t("Попробуйте задачу 3. Меняйте λ и старт, сравнивайте отношение h₂/ρ₂. Два последних решения хранятся до смены данных или перезагрузки.", "Try survey 3. Change λ and the start, compare h₂/ρ₂. The last two fits are kept until a data change or reload.")}</p><a href="https://doi.org/10.1190/geo2011-0237.1">Key (2012) ↗</a></details>
 </section>`;
    root.querySelectorAll<HTMLButtonElement>("[data-jump]").forEach(
      (button) =>
        (button.onclick = () => {
          const panel = get("#" + button.dataset.jump);
          panel.focus({ preventScroll: true });
          panel.scrollIntoView({ block: "start" });
        }),
    );
    get("#saveProject").onclick = () => {
      if (root.querySelector("input:invalid")) return;
      download(
        "GeoLab-VES.json",
        JSON.stringify(
          {
            format: "geolab-ves/1",
            version: "1.10.0",
            state: s,
            runs: runs.map((r) => ({
              start: r.scores[0].model,
              prior: r.prior,
              lambda: r.lambda,
            })),
          },
          null,
          2,
        ),
        "application/json",
      );
    };
    const upload = get("#openFile") as HTMLInputElement;
    get("#loadProject").onclick = () => upload.click();
    upload.onchange = async () => {
      const file = upload.files?.[0];
      if (!file) return;
      try {
        if (file.size > 16384 || !file.name.toLowerCase().endsWith(".json"))
          throw RangeError("file");
        const raw = await file.text();
        if (!upload.isConnected || busy) return;
        const { state, history } = restore(raw);
        s = state;
        runs = history;
        revealed = false;
        const last = runs.at(-1);
        current =
          last &&
          last.lambda === s.lambda &&
          last.prior.every((v, i) => v === (s.prior ?? s.model)[i]) &&
          last.scores[0].model.every((v, i) => v === s.model[i])
            ? last.scores.at(-1)
            : undefined;
        change();
        get("#status").textContent = t(
          "Проект восстановлен. Расчёты повторены.",
          "Project restored and recomputed.",
        );
      } catch {
        upload.value = "";
        if (upload.isConnected)
          get("#status").textContent = t(
            "Не удалось открыть проект. Нужен файл geolab-ves/1 в JSON до 16 КиБ.",
            "Invalid project. Use a geolab-ves/1 JSON file up to 16 KiB.",
          );
      }
    };
    get("#direct").onclick = () => {
      if (blind) {
        s.model = (site?.model ?? presets.H).slice();
        s.blind = false;
        s.prior = undefined;
        change(true);
      }
    };
    get("#blind").onclick = () => {
      if (!blind) {
        s.model = defaults.slice();
        s.blind = true;
        change(true);
      }
    };
    get("#clear").onclick = () => {
      s = {
        ...initial(),
        blind,
        model: blind ? defaults.slice() : (site?.model ?? presets.H).slice(),
      };
      change(true);
    };
    get("#array").onchange = (e) => {
      s.array = (e.target as HTMLSelectElement).value as ArrayType;
      change(true);
    };
    root.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach(
      (b) =>
        (b.onclick = () => {
          s.model = presets[b.dataset.preset!].slice();
          change();
        }),
    );
    root
      .querySelectorAll<HTMLInputElement>(".parameter input")
      .forEach((input) => {
        const i = Number(input.dataset.field ?? input.dataset.slider);
        const update = () => {
          const v = input.valueAsNumber;
          if (!Number.isFinite(v) || v < 5 || v > limits[i]) {
            input.setCustomValidity(
              t("Допустимый диапазон", "Valid range") + " 5–" + limits[i],
            );
            input.reportValidity();
            get("#invalid").textContent =
              names[i] + " ∈ [5, " + limits[i] + "]";
            return;
          }
          input.setCustomValidity("");
          const slider = get('[data-slider="' + i + '"]') as HTMLInputElement;
          const field = get('[data-field="' + i + '"]') as HTMLInputElement;
          field.setCustomValidity("");
          field.value = String(v);
          slider.value = String(v);
          model[i] = v;
          save();
          current = undefined;
          get("#status").textContent = "";
          updatePlot();
          if (!root.querySelector(".parameter input:invalid"))
            get("#invalid").textContent = "";
        };
        if (input.type === "range") input.oninput = update;
        else input.onchange = update;
      });
    if (blind) {
      for (const name of ["task", "noise", "lambda", "seed"] as const) {
        const el = get("#" + name) as HTMLInputElement;
        el.onchange = () => {
          if (!el.value || !el.checkValidity()) {
            el.reportValidity();
            return;
          }
          current = undefined;
          s[name] = Number(el.value) - (name === "task" ? 1 : 0);
          change(name !== "lambda");
        };
      }
      get("#fixPrior").onclick = () => {
        if (root.querySelector("input:invalid")) return;
        s.prior = s.prior ? undefined : s.model.slice();
        current = undefined;
        change();
      };
      get("#reveal").onclick = () => {
        revealed = !revealed;
        draw();
      };
      get("#run").onclick = () => {
        if (busy) cancel();
        else if (!root.querySelector("input:invalid")) run();
      };
    }
    updatePlot();
    if (restoreId)
      root
        .querySelector<HTMLElement>("#" + restoreId)
        ?.focus({ preventScroll: true });
    if (restorePreset)
      root
        .querySelector<HTMLElement>('[data-preset="' + restorePreset + '"]')
        ?.focus({ preventScroll: true });
  }
  function updatePlot() {
    const { blind, model, array, lambda, noise } = s;
    const obs = blind ? data() : [],
      sigma = noise / 100;
    const start = blind
      ? evaluate(model, array, obs, sigma, s.prior ?? model, lambda)
      : undefined;
    const active = current ?? start;
    const pred = active?.pred ?? curve(model, array);
    const axis = (array === "W" ? "a" : "AB/2") + " · " + metre;
    const title = "ρₐ · " + unit + " · log";
    const prior = runs.at(-1)?.scores.at(-1);
    const lines = [pred];
    const legends = [
      current
        ? t("Решение", "Fit")
        : blind
          ? t("Старт", "Start")
          : t("Расчёт", "Model"),
    ];
    if (current && start) {
      lines.push(start.pred);
      legends.push(t("Старт", "Start"));
    }
    if (prior && prior !== current) {
      lines.push(prior.pred);
      legends.push(t("Последнее решение", "Last fit"));
    }
    if (current === prior && runs.length > 1) {
      lines.push(runs[0].scores.at(-1)!.pred);
      legends.push(t("Предыдущее", "Previous"));
    }
    root
      .querySelectorAll<HTMLButtonElement>("[data-preset]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(model.every((v, i) => v === presets[b.dataset.preset!][i])),
        ),
      );
    get("#column").innerHTML = `<div class="strata" aria-hidden="true">${model
      .slice(0, 3)
      .map(
        (v, i) =>
          `<span style="flex:${i === 2 ? 45 : model[i + 3]};background-color:${v < 50 ? "#265d5c" : v < 200 ? "#976342" : "#613e32"}">${i + 1} · ${fmt(v)} ${unit}</span>`,
      )
      .join(
        "",
      )}</div><div class="depthList">0 ${metre}<br>↓ ${fmt(model[3])} ${metre}<br>↓ ${fmt(model[3] + model[4])} ${metre}<br>∞</div><div class="schemeLabel">${t("Схема без масштаба", "Schematic · not to scale")}</div>`;
    get("#plot").innerHTML =
      `<div class="keys">${legends.map((n) => `<span>${n}</span>`).join("")}${blind ? `<b>● ${t("Данные", "Data")} ±σ</b>` : ""}</div><div class="plotLabel">${title}</div>` +
      chart(
        lines,
        obs,
        sigma,
        active?.residual ?? [],
        title,
        axis,
        get("#plot").clientWidth < 500,
      ) +
      `<section class="probePanel"><div class="probeHead">${t("Точка кривой", "Curve sample")} <span id="probeCount"></span><span>ρₐ · ${unit}</span></div>
      <div class="pointNav"><button id="previous" aria-label="${t("Предыдущая точка", "Previous point")}">←</button><input type="range" id="spacingProbe" min="0" max="24" step="1" aria-label="${t("Разнос", "Spacing")}"><button id="following" aria-label="${t("Следующая точка", "Next point")}">→</button></div>
      <div class="probeReadout" aria-live="polite"></div>
      <details id="influence"><summary>${t("Чувствительность к параметрам", "Parameter sensitivity")}</summary>
      <div id="bars"></div>
      <p>${t("Коэффициент ∂ln ρₐ / ∂ln m показывает, на сколько процентов примерно изменится ρₐ при увеличении параметра m на 1% при прочих равных. Знак указывает направление. Это локальная оценка для выбранной модели и разноса. По ней нельзя определить глубину объекта.", "Each ∂ln ρₐ / ∂ln m approximates the percentage change in ρₐ for a 1% increase in m, all else fixed. The sign gives the direction. This local estimate depends on the model and spacing. It does not locate a target.")}</p>
      </details></section>` +
      (active
        ? `<div class="metrics"><span>RMS <b>${fmt(active.rms)}</b></span><span>Σ ε² <b>${fmt(active.misfit)}</b></span><span>${t("Штраф", "Penalty")} <b>${fmt(active.penalty)}</b></span><span>Φ <b>${fmt(active.objective)}</b></span></div>`
        : "");
    const svg = root.querySelector<SVGSVGElement>(".vesGraph")!;
    const readout = get(".probeReadout");
    const cursor = get("#spacingProbe") as HTMLInputElement;
    const explanation = get("#influence") as HTMLDetailsElement;
    explanation.open = showInfluence;
    function inspect(index: number) {
      point = Math.max(0, Math.min(24, index));
      cursor.value = String(point);
      const a = spacings[point];
      const points = svg.querySelector("polyline")!.points;
      const at = points.getItem(point);
      const guide = svg.querySelector("#guide")!;
      guide.setAttribute("transform", "translate(" + at.x + " 0)");
      guide.querySelector("circle")!.setAttribute("cy", String(at.y));
      const sample = fmt(a) + " " + metre;
      cursor.setAttribute("aria-valuetext", sample);
      const vals = [
        [array === "W" ? "a" : "AB/2", sample],
        ...lines.map((line, i) => [legends[i], fmt(line[point])]),
      ];
      if (active)
        vals.push(
          [t("Данные", "Data"), fmt(obs[point])],
          ["ε", fmt(active.residual[point])],
        );
      readout.innerHTML = vals
        .map(([n, v]) => `<div>${n}<b>${v}</b></div>`)
        .join("");
      get("#probeCount").textContent = point + 1 + " / 25";
      get("#previous").toggleAttribute("disabled", point === 0);
      get("#following").toggleAttribute("disabled", point === 24);
      if (!explanation.open) return;
      const values = sensitivities(active?.model ?? model, array, a);
      const range = Math.max(1, Math.ceil(Math.max(...values.map(Math.abs))));
      const largest = values.reduce(
        (j, v, i) => (Math.abs(v) > Math.abs(values[j]) ? i : j),
        0,
      );
      get("#bars").innerHTML =
        `<p>${t("Самый сильный локальный отклик при одинаковом относительном изменении даёт", "Largest local effect for equal fractional changes")} <b>${names[largest]}</b> · ${sample}</p>
      <div class="barScale"><span>−${range}</span><span>0</span><span>+${range}</span></div>
      ${values.map((v, i) => `<div class="influenceRow"><span>${names[i]}</span><div><i style="left:${50 + (Math.min(0, v) * 50) / range}%;width:${(Math.abs(v) * 50) / range}%;background:${v < 0 ? "#ac4728" : "#206359"}"></i></div><b>${Math.abs(v) < 0.0005 ? "≈ 0" : (v > 0 ? "+" : "") + v.toFixed(3)}</b></div>`).join("")}`;
    }
    cursor.oninput = () => inspect(+cursor.value);
    explanation.ontoggle = () => {
      if (explanation.isConnected) {
        showInfluence = explanation.open;
        inspect(point);
      }
    };
    get("#previous").onclick = () => inspect(point - 1);
    get("#following").onclick = () => inspect(point + 1);
    const pick = (e: PointerEvent) => {
      const matrix = svg.getScreenCTM();
      if (!matrix || busy) return;
      const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        matrix.inverse(),
      );
      inspect(
        Math.round(((pos.x - 54) / (svg.viewBox.baseVal.width - 75)) * 24),
      );
    };
    svg.onpointerdown = (e) => {
      svg.setPointerCapture(e.pointerId);
      pick(e);
    };
    svg.onpointermove = (e) => {
      if (svg.hasPointerCapture(e.pointerId)) pick(e);
    };
    inspect(point);
    const cols = [
      axis,
      "rho_a_model (" + unit + ")",
      ...(blind ? ["rho_a_obs (" + unit + ")", "epsilon"] : []),
    ];
    const values = spacings.map((v, i) => [
      v,
      pred[i],
      ...(active ? [obs[i], active.residual[i]] : []),
    ]);
    get("#export").onclick = () => {
      if (root.querySelector("input:invalid")) return;
      const head = [
        ...cols,
        "array",
        "survey",
        "seed",
        "sigma_log",
        "lambda",
        "rho1_ohm_m",
        "rho2_ohm_m",
        "rho3_ohm_m",
        "h1_m",
        "h2_m",
        "prior_rho1",
        "prior_rho2",
        "prior_rho3",
        "prior_h1",
        "prior_h2",
      ];
      const csv = [
        head,
        ...values.map((row) => [
          ...row,
          array,
          blind ? s.task + 1 : "",
          blind ? s.seed : "",
          blind ? sigma : "",
          blind ? lambda : "",
          ...(active?.model ?? model),
          ...(s.prior ?? model),
        ]),
      ]
        .map((row) => row.join(","))
        .join("\n");
      download("GeoLab-VES-" + array + ".csv", csv, "text/csv");
    };
    const table = (cols: string[], rows: (string | number)[][]) =>
      `<div class="scrollTable"><table><thead><tr>${cols.map((n) => `<th>${n}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${typeof x === "number" ? fmt(x) : x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    const compare: (string | number)[][] = [];
    if (blind) {
      for (const [i, r] of runs.entries()) {
        const z = r.scores.at(-1)!;
        compare.push([
          t("Старт", "Start") + " " + (i + 1),
          ...r.scores[0].model,
          r.scores[0].model[4] / r.scores[0].model[1],
          r.lambda,
          r.scores[0].rms,
        ]);
        if (r.prior.some((v, j) => v !== r.scores[0].model[j]))
          compare.push([
            t("Априорная", "Prior") + " " + (i + 1),
            ...r.prior,
            r.prior[4] / r.prior[1],
            r.lambda,
            "—",
          ]);
        compare.push([
          t("Решение", "Fit") + " " + (i + 1),
          ...z.model,
          z.model[4] / z.model[1],
          r.lambda,
          z.rms,
        ]);
      }
      if (revealed) {
        const truth = surveys[s.task].model;
        compare.push([
          t("Истина", "Truth"),
          ...truth,
          truth[4] / truth[1],
          "—",
          "—",
        ]);
      }
    }
    const items = runs.map((run, i) => ({
      name: t("Решение ", "Fit ") + (i + 1),
      model: run.scores.at(-1)!.model,
    }));
    if (items.length < 2)
      items.unshift({
        name: t("Старт", "Start"),
        model: runs[0]?.scores[0].model ?? model,
      });
    if (revealed)
      items.push({ name: t("Истина", "Truth"), model: surveys[s.task].model });
    get("#results").innerHTML =
      (compare.length
        ? `<h3>${t("Сравнение моделей", "Model comparison")}</h3>${runs.length === 2 ? compareRuns(runs[0], runs[1], sigma, t) : ""}${profiles(items, unit, metre, t)}${table([t("Модель", "Model"), ...names.map((n, i) => n + " · " + (i < 3 ? unit : metre)), "h₂/ρ₂ · S", "λ", "RMS"], compare)}`
        : "") +
      runs
        .map(
          (run, i) =>
            `<details><summary>${t("Сходимость", "Convergence")} ${i + 1} · ${run.scores.length - 1} ${t("шагов", "steps")} · ${reasons[run.reason]}</summary>${table(
              ["i", "RMS", "Σ ε²", t("Штраф", "Penalty"), "Φ"],
              run.scores.map((z, i) => [
                i,
                z.rms,
                z.misfit,
                z.penalty,
                z.objective,
              ]),
            )}</details>`,
        )
        .join("") +
      `<details><summary>${t("Таблица измерений", "Data table")} · 25</summary>${table(cols, values)}</details>`;
  }
  function run() {
    busy = true;
    const gen = invert(
      s.model,
      s.array,
      data(),
      s.noise / 100,
      s.lambda,
      s.prior,
    );
    const scores: Score[] = [];
    root
      .querySelectorAll<HTMLInputElement>("button:not(#run),input,select")
      .forEach((el) => (el.disabled = true));
    get("#run").textContent = t("Остановить", "Stop");
    let frame = 0;
    cancel = () => {
      cancelAnimationFrame(frame);
      busy = false;
      current = undefined;
      cancel = () => {};
      if (root.querySelector("#run")) draw();
    };
    function advance() {
      const res = gen.next();
      if (res.done) {
        runs = [
          ...runs.slice(-1),
          {
            prior: (s.prior ?? s.model).slice(),
            scores,
            reason: res.value,
            lambda: s.lambda,
          },
        ];
        busy = false;
        cancel = () => {};
        draw();
        get("#status").textContent =
          t("Готово", "Complete") +
          " · " +
          reasons[res.value] +
          " · " +
          (scores.length - 1) +
          " " +
          t("шагов", "steps");
        return;
      }
      scores.push(res.value);
      current = res.value;
      get("#status").textContent =
        t("Шаг ", "Step ") + (scores.length - 1) + " · RMS " + fmt(current.rms);
      frame = requestAnimationFrame(advance);
    }
    advance();
  }
  draw();
  let small = get("#plot").clientWidth < 500;
  const observer = new ResizeObserver(() => {
    const plot = root.querySelector<HTMLElement>("#plot");
    if (plot && !busy && small !== plot.clientWidth < 500) {
      small = !small;
      updatePlot();
    }
  });
  observer.observe(root);
  disconnect = () => {
    observer.disconnect();
    if (!site) {
      savedRuns.runs = runs;
      savedRuns.revealed = revealed;
    }
  };
}
