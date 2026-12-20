import { importer } from "./importPanel";
import type { Measurements } from "./observations";
import WorkerApp from "./solve.worker?worker&inline";
import {
  limitsByMethod,
  checkInput,
  travel,
  wenner,
  times,
  offsets,
  type Input,
  type Method,
  type Result,
} from "./forward";
import "./advanced.css";
type T = (a: string, b: string) => string;
const f = (v: number) => Number(v.toPrecision(4)).toString();
let worker: Worker | undefined;
export function stopForward() {
  worker?.terminate();
  worker = undefined;
}
const methods: Method[] = ["ert", "tem", "seismic"];
function title(m: Method, t: T) {
  return [
    t("Электротомография", "Resistivity tomography"),
    t("Переходное поле", "Transient EM"),
    t("Сейсмические волны", "Seismic waves"),
  ][methods.indexOf(m)];
}
export function surveyLinks(t: T) {
  return methods
    .map(
      (m, i) =>
        `<a class="row" data-search="${title(m, t)} ${["ERT ЭРТ Веннер Wenner", "TEM ЗС TDEM", "Сейсмика seismic"][i]}" href="#${m}"><span class="num">${["2½D", "1D", "2D"][i]}</span><svg viewBox="0 0 110 60" class="mini" aria-hidden="true"><path d="${["M6 9h98M6 18h98M34 29h42v20H34Z", "M5 6C25 6 21 52 103 53", "M4 9l101 45M4 29Q48 28 105 57M38 23l67 17"][i]}" fill="none" stroke="#186157" stroke-width="2"/></svg><div><strong>${title(m, t)}</strong><div class="muted">${[t("Веннер · 13 электродов · псевдоразрез", "Wenner · 13 electrodes · pseudosection"), t("Центр петли · спад dB/dt", "Central loop · dB/dt decay"), t("Годографы · первые вступления", "Travel times · first arrivals")][i]}</div></div><span class="duration">${t("Инверсия", "Inversion")}</span>→</a>`,
    )
    .join("");
}
const color = (rho: number) =>
  rho < 65
    ? "#205379"
    : rho < 85
      ? "#447d99"
      : rho < 96
        ? "#a5cccf"
        : rho <= 104
          ? "#eae9db"
          : rho <= 120
            ? "#ecc58c"
            : rho <= 155
              ? "#c37642"
              : "#8d4027";
function section(params: number[], t: T) {
  const [x, z, rho] = params;
  return `<svg viewBox="0 0 680 235" role="img" aria-label="${t("Вертикальный разрез", "Vertical section")}"><rect x="45" y="29" width="600" height="175" fill="#eae9db"/>
 <rect x="${45 + (x - 15) * 5}" y="${29 + z * 5}" width="150" height="75" fill="${color(rho)}" stroke="#334f43"/>
 <text x="${45 + 5 * x}" y="${73 + z * 5}" fill="${rho < 85 || rho > 155 ? "white" : "#182f2a"}" text-anchor="middle">${rho} Ω·m</text>
 ${[0, 10, 20, 30].map((v) => `<text x="36" text-anchor="end" y="${35 + v * 5}">${v}</text>`).join("")}
 ${Array.from({ length: 13 }, (_, i) => `<path d="M${45 + i * 50} 22v16" stroke="#132e27" stroke-width="4"/>${i % 2 ? "" : `<text x="${45 + 50 * i}" y="17" text-anchor="middle">${i * 10}</text>`}`).join("")}
 <text x="45" y="228">z ↓ · m</text><text x="645" y="228" text-anchor="end">x → · m</text></svg>`;
}
function pseudo(values: number[], t: T) {
  return `<svg viewBox="0 0 680 206" role="img" aria-label="${t("Псевдоразрез по номеру разноса", "Pseudosection by spacing index")}">
 ${[0, 20, 40, 60, 80, 100, 120].map((x) => `<text x="${45 + x * 5}" y="17" text-anchor="middle">${x}</text>`).join("")}
 ${[1, 2, 3, 4].map((n) => `<text x="6" y="${14 + 38 * n}">n=${n}</text>`).join("")}
 ${wenner.map(({ a, n }, i) => `<g transform="translate(${45 + (a + 1.5 * n) * 50},${5 + 38 * n})"><rect x="-24" y="-16" width="48" height="33" fill="${color(values[i])}"/><text y="6" text-anchor="middle" fill="${values[i] < 85 || values[i] > 155 ? "white" : "#152e27"}">${Math.round(values[i])}</text></g>`).join("")}
 <text x="340" y="199" text-anchor="middle">x → · m</text></svg>`;
}
function chart(v: Input, r: Result, t: T, selected: number) {
  const log = v.method === "tem",
    best = r.fits[selected];
  const timesRay = log
    ? []
    : offsets.map((x) => travel(x, v.params[0], v.params[1], v.params[2]));
  const rays = timesRay.length
    ? [
        timesRay.map((v) => v.direct * 1e3),
        timesRay.map((v) => v.reflection * 1e3),
        timesRay.map((v) => (v.head === null ? null : v.head * 1e3)),
      ]
    : [];
  const all = [
    ...r.exact,
    ...r.observed.flatMap((a, i) => [a - r.sigma[i], a + r.sigma[i]]),
    ...(best?.values ?? []),
    ...rays.flat().filter((v) => v !== null),
  ];
  const floor = log
    ? Math.floor(Math.log10(Math.min(...all.filter((v) => v > 0))))
    : Math.floor(Math.min(...all, 0) / 10) * 10;
  const top = log
    ? Math.ceil(Math.log10(Math.max(...all)))
    : Math.ceil(Math.max(...all) / 10) * 10;
  const ticks = log ? top - floor : 5;
  const X = (i: number) => 86 + 23 * i,
    Y = (v: number) =>
      295 - (250 * ((log ? Math.log10(v) : v) - floor)) / (top - floor);
  const path = (row: (number | null)[], stroke: string, dash = "") =>
    `<polyline points="${row.map((v, i) => (v === null ? "" : X(i) + "," + Y(v))).join(" ")}" fill="none" stroke="${stroke}" stroke-width="3" stroke-dasharray="${dash}"/>`;
  return `<svg viewBox="0 0 690 362" role="img" aria-label="${title(v.method, t)}">
 <text x="86" y="21">${log ? "−dBz/dt · nT/s (log)" : "t · ms"}</text>
 ${Array.from({ length: ticks + 1 }, (_, i) => `<path d="M86 ${295 - (i * 250) / ticks}H638" stroke="#d1ddd8"/><text x="78" y="${301 - (i * 250) / ticks}" text-anchor="end">${log ? "1e" + (floor + i) : f(floor + (i * (top - floor)) / 5)}</text>`).join("")}
 ${[0, 8, 16, 24].map((i) => `<text x="${X(i)}" y="320" text-anchor="middle">${log ? f(times[i] * 1000) : offsets[i]}</text>`).join("")}
 <text x="362" y="350" text-anchor="middle">${log ? "t · ms (log)" : "x · m"}</text>
 ${rays.map((row, i) => path(row, ["#677672", "#99672d", "#77559b"][i], ["6 4", "3 4", "10 5"][i])).join("")}
 ${path(r.exact, "#165f52")}${best ? path(best.values, "#2b6090", "7 4") : ""}
 ${r.observed.map((y, i) => (log && y <= 0 ? "" : `<path d="M${X(i)} ${Y(y + r.sigma[i])}V${log && y <= r.sigma[i] ? 295 : Y(y - r.sigma[i])}" stroke="#a34427" stroke-width="2"/><circle cx="${X(i)}" cy="${Y(y)}" r="4" fill="#b84b25" stroke="white"/>`)).join("")}</svg>`;
}
export function advanced(main: HTMLElement, method: Method, t: T) {
  const index = methods.indexOf(method);
  const limits = limitsByMethod[method],
    key = "geolab-" + method + "/1";
  const reset = (): Input => ({
    method,
    params: limits.map((p) => p[3]),
    noise: 1,
    seed: 17,
  });
  let v = reset();
  try {
    const saved = checkInput(JSON.parse(localStorage.getItem(key) ?? "null"));
    if (saved.method === method) v = saved;
  } catch {
    /* Default inputs. */
  }
  const get = (s: string) => main.querySelector<HTMLElement>("#" + s)!;
  const names = [
    [
      t("Центр блока", "Block centre") + " · m",
      t("Кровля", "Top") + " · m",
      "ρ · Ω·m",
    ],
    ["ρ · Ω·m", t("Радиус петли", "Loop radius") + " · m", "I · A"],
    [t("Глубина", "Depth") + " · m", "V₁ · m/s", "V₂ · m/s"],
  ][index];
  const theory = [
    t(
      "Плоская поверхность, фон 100 Ом·м. Блок 30 × 15 м бесконечен вдоль простирания. Точечные электроды через 10 м. Для A–M–N–B равный шаг a = 10n м. Коэффициент 2πa. Показаны 22 измерения с численной нормировкой по однородному полупространству. Номер разноса n не задаёт глубину.",
      "Flat surface, 100 Ω·m background. A 30 × 15 m block extends infinitely along strike. Point electrodes every 10 m. A–M–N–B have equal spacing a = 10n m and factor 2πa. All 22 readings use numerical homogeneous half-space normalization. Spacing index n is not depth.",
    ),
    t(
      "Круглая одновитковая петля на однородном немагнитном полупространстве. Мгновенное выключение тока. Ось z направлена по первичному полю. В центре измеряется производная магнитной индукции с обратным знаком. Время от 10 мкс до 10 мс. Инверсия оценивает только сопротивление при известном радиусе и токе.",
      "Single circular loop on a homogeneous nonmagnetic half-space. Instantaneous current shutoff. Positive z follows the primary field. The central receiver measures the negative time derivative of magnetic flux density from 10 µs to 10 ms. Inversion estimates resistivity for known radius and current.",
    ),
    t(
      "Горизонтальная граница двух изотропных сред. Головная волна появляется при V₂ > V₁ и x ≥ 2h tan i, где sin i = V₁/V₂. Первое вступление берётся по меньшему времени прямой и головной волн. Использована лучевая кинематика без амплитуд.",
      "Horizontal contact between two isotropic media. A head wave exists for V₂ > V₁ and x ≥ 2h tan i where sin i = V₁/V₂. First arrival is the earlier of direct and head waves. Ray kinematics only, without amplitudes.",
    ),
  ][index];
  const goal = [
    t(
      "Как меняется ширина аномалии при погружении блока?",
      "How does anomaly width change with burial?",
    ),
    t(
      "При каком сопротивлении поздний сигнал сильнее?",
      "Which resistivity produces the stronger late signal?",
    ),
    t(
      "Когда преломлённая волна обгоняет прямую?",
      "When does the head wave overtake the direct wave?",
    ),
  ][index];
  document.title = title(method, t) + " · GeoLab";
  let measurements: Measurements | null = null,
    source = "";
  let result: Result | undefined,
    selected = 0;
  const columns = [...names, t("Шум", "Noise") + " · %", t("Вариант", "Seed")];
  main.innerHTML = `<article class="wrap advanced"><a href="#lab">← ${t("Лаборатории", "Labs")}</a>
 <div class="cases">${methods.map((s) => `<a href="#${s}" ${s === method ? 'aria-current="page"' : ""}>${title(s, t)}</a>`).join("")}</div>
 <small id="originLabel"><i></i>${["2.5D · ERT", "1D · TEM", "2D · P"][index]} · ${t("Синтетические данные", "Synthetic data")}</small>
 <h1>${title(method, t)}</h1><p>${goal}</p>
 <details id="importer"></details><p id="currentFile"></p><div class="forwardGrid"><section class="adjust">${[...limits, [0, 10, 1], [0, 9999, 1]].map(([lo, hi, d], i) => `<label>${columns[i]} <output id="fout${i}"></output><input type="range" data-var="${i}" min="${lo}" max="${hi}" step="${d}"></label>`).join("")}
 <div class="studyActions"><button class="primary" id="invert">${t("Запустить инверсию", "Run inversion")}</button><button id="cancelFit" hidden>${t("Отмена", "Cancel")}</button><button id="resetF">${t("Сброс", "Reset")}</button><button id="csvF">↓ CSV</button></div>
 <p role="status" id="forwardState"></p></section>
 <section><div id="surface"></div><div id="readings"></div></section></div>
 <section id="solutions"></section>
 <button id="saveReport" hidden>↓ ${t("Отчёт об инверсии", "Inversion report")} JSON</button>
 <h2>${t("Метод и ограничения", "Method and limitations")}</h2><p>${theory}</p>
 <p>${t("Поиск перебирает сетку допустимых моделей. Минимум χ² = Σ((d−F)/σ)² относится только к этой сетке. Погрешность σ объединяет заданный процент от сигнала и постоянную составляющую в квадратуре. Последняя сохраняется при 0 %.", "The search enumerates a grid of candidate models. Minimum χ² = Σ((d−F)/σ)² applies only to that grid. Standard deviation combines relative noise and a fixed floor in quadrature. The floor remains at 0%.")} ${["0.05 Ω·m", "0.0001 nT/s", "0.2 ms"][index]}.</p>
 <a href="#study-${["misfit", "tem", "moveout"][index]}">${t("Связанное занятие", "Related lesson")} →</a> · <a href="${["https://www.pygimli.org/", "https://geoana.simpeg.xyz/", "https://gpg.geosci.xyz/content/seismic/index.html"][index]}" target="_blank" rel="noopener noreferrer">${["pyGIMLi", "Geoana", "GeoSci"][index]} →</a>
 <details><summary>${t("Наблюдения и невязки", "Observations and residuals")}</summary><div class="logWrap" id="fTable"></div></details></article>`;
  const controls = main.querySelectorAll<HTMLInputElement>("[data-var]");
  const disable = (id: string, disabled: boolean) => {
    (get(id) as HTMLButtonElement).disabled = disabled;
  };
  const state = get("forwardState");
  function rows(r: Result) {
    const fit = r.fits[selected]?.values;
    const unit = ["ohm_m", "nT_per_s", "ms"][index];
    return [
      [
        ...(index === 0
          ? ["A_m", "M_m", "N_m", "B_m"]
          : index === 1
            ? ["t_s"]
            : ["x_m", "direct_ms", "reflected_ms", "head_ms"]),
        ...[measurements ? "trial" : "exact", "observed", "sigma", "fit"].map(
          (k) => k + "_" + unit,
        ),
        "residual_sigma",
      ],
      ...r.observed.map((y, i) => {
        const ray =
          index === 2
            ? travel(offsets[i], v.params[0], v.params[1], v.params[2])
            : null;
        const points = ray
          ? [
              offsets[i],
              ray.direct * 1000,
              ray.reflection * 1000,
              ray.head === null ? "" : ray.head * 1000,
            ]
          : index === 1
            ? [times[i]]
            : [0, 1, 2, 3].map((j) => (wenner[i].a + wenner[i].n * j) * 10);
        return [
          ...points,
          r.exact[i],
          y,
          r.sigma[i],
          fit?.[i] ?? "",
          fit ? (y - fit[i]) / r.sigma[i] : "",
        ];
      }),
    ];
  }
  function display(r: Result) {
    const best = r.fits[selected];
    get("saveReport").hidden = !best;
    get("saveReport").onclick = () => {
      const a = document.createElement("a");
      a.download = method + "-report.json";
      a.href = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify(
              {
                format: "geolab-inversion/1",
                source: measurements ? source : "synthetic",
                spec: v,
                selected,
                observations: rows(r),
                fits: r.fits,
                method,
                limits,
                units: columns,
              },
              null,
              2,
            ),
          ],
          { type: "application/json" },
        ),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    const keyLabel = measurements
      ? t("Пробная модель", "Trial model")
      : t("Истинная модель", "True model");
    get("surface").innerHTML =
      index === 0 ? `<h3>${keyLabel} · 1:1</h3>${section(v.params, t)}` : "";
    get("readings").innerHTML =
      index === 0
        ? `<h3>${t("Псевдоразрез наблюдений", "Observed pseudosection")} · ρₐ (Ω·m)</h3>${pseudo(r.observed, t)}<div class="swatches">${[50, 75, 90, 100, 110, 140, 200].map((v) => `<span style="border-top:10px solid ${color(v)}">${v}</span>`).join("")}</div><p>${t("n — номер разноса. Цветовые классы разделены при 65, 85, 96, 104, 120 и 155 Ом·м.", "n is spacing index. Class breaks are 65, 85, 96, 104, 120 and 155 Ω·m.")}</p>`
        : `<h3>${index === 1 ? t("Спад поля", "Field decay") : t("Годографы", "Travel times")}</h3>${chart(v, r, t, selected)}
 <p>━ ${keyLabel} · <b style="color:#a34427">● ${t("Наблюдения", "Readings")} ± σ</b> ${best ? " · ┅ " + t("Подбор", "Fit") : ""}</p>
 ${index === 2 ? `<p>${t("Зелёная линия показывает первое вступление. Штрихи обозначают прямую (серый), отражённую (охра) и головную (фиолетовый) волны. Критический угол", "Green shows first arrival. Dashes show direct (grey), reflected (ochre) and head (violet) waves. Critical angle")} ${f((Math.asin(v.params[1] / v.params[2]) * 180) / Math.PI)}°.</p>` : `<p>${t("На логарифмической оси скрыты неположительные отсчёты. Их число", "Nonpositive readings omitted on the log axis")} · ${r.observed.filter((y) => y <= 0).length}. ${t("В таблице и инверсии сохранены все значения.", "Table and inversion retain all samples.")}</p>`}`;
    get("solutions").innerHTML = best
      ? `<h2>${t("Три наименьшие невязки", "Three lowest misfits")}</h2>
 <div class="studyActions">${r.fits.map((fit, i) => `<button data-fit="${i}" aria-pressed="${i === selected}">${i + 1} · χ² = ${f(fit.chi)}</button>`).join("")}</div>
 <p>${t("Отсчёты с |d−F| > 3σ", "Readings with |d−F| > 3σ")} · ${best.values.filter((a, i) => Math.abs(a - r.observed[i]) > 3 * r.sigma[i]).length} / ${best.values.length}</p><p>${best.params.map((n, i) => names[i] + " = " + n).join(" · ")}</p>
 ${index === 0 ? `<div class="fitPlots"><div><h3>${t("Восстановленный блок", "Recovered block")}</h3>${section(best.params, t)}</div><div><h3>${t("Расчётный псевдоразрез", "Predicted pseudosection")} · Ω·m</h3>${pseudo(best.values, t)}</div></div>` : ""}`
      : "";
    main.querySelectorAll<HTMLButtonElement>("[data-fit]").forEach(
      (b, i) =>
        (b.onclick = () => {
          selected = i;
          display(r);
          main
            .querySelector<HTMLButtonElement>('[data-fit="' + i + '"]')!
            .focus({ preventScroll: true });
        }),
    );
    get("fTable").innerHTML =
      "<table>" +
      rows(r)
        .map(
          (row) =>
            "<tr>" +
            row
              .map((x) => "<td>" + (typeof x === "number" ? f(x) : x) + "</td>")
              .join("") +
            "</tr>",
        )
        .join("") +
      "</table>";
  }
  function run(invert = false) {
    stopForward();
    get("currentFile").textContent = measurements
      ? t("Источник", "Source") +
        " · " +
        source +
        " · " +
        t(
          "Наблюдения и σ из CSV. Параметры модели меняют только прогноз.",
          "Observed values and σ from CSV. Model controls change only predictions.",
        )
      : "";
    get("originLabel").textContent =
      ["2.5D · ERT", "1D · TEM", "2D · P"][index] +
      " · " +
      (measurements ? "CSV" : t("Синтетические данные", "Synthetic data"));
    selected = 0;
    if (!invert) {
      result = undefined;
      get("surface").innerHTML = get("readings").innerHTML = "";
    }
    get("saveReport").hidden = true;
    get("solutions").innerHTML = "";
    controls.forEach((el, i) => {
      el.disabled = !!measurements && i >= 3;
      el.value = String([...v.params, v.noise, v.seed][i]);
      get("fout" + i).textContent = el.value;
    });
    get("fTable").innerHTML = "";
    disable("invert", true);
    disable("csvF", true);
    get("cancelFit").hidden = !invert;
    state.textContent = t("Расчёт…", "Computing…");
    localStorage.setItem(key, JSON.stringify(v));
    const task = (worker = new WorkerApp());
    task.onmessage = ({ data }) => {
      if (worker !== task) return;
      if (!data.result) {
        state.textContent =
          t("Модели", "Models") + " · " + data.n + " / " + data.total;
        return;
      }
      result = data.result as Result;
      display(result);
      state.textContent =
        t("Измерений", "Readings") + " · " + result.observed.length;
      disable("invert", false);
      disable("csvF", false);
      get("cancelFit").hidden = true;
      stopForward();
    };
    task.onerror = () => {
      state.textContent = t(
        "Ошибка расчёта. Сбросьте параметры.",
        "Calculation failed. Reset parameters.",
      );
      stopForward();
    };
    task.postMessage({ spec: v, invert, measurements });
  }
  controls.forEach(
    (el, i) =>
      (el.oninput = () => {
        if (i < 3) v.params[i] = el.valueAsNumber;
        else if (i === 3) v.noise = el.valueAsNumber;
        else v.seed = el.valueAsNumber;
        run();
      }),
  );
  const clearImport = importer(main, method, t, (data, name) => {
    measurements = data;
    source = name;
    run();
  });
  get("resetF").onclick = () => {
    measurements = null;
    source = "";
    clearImport();
    v = reset();
    run();
  };
  get("invert").onclick = () => run(true);
  get("cancelFit").onclick = () => run();
  get("csvF").onclick = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.download = "GeoLab-" + method + "-" + v.seed + ".csv";
    a.href = URL.createObjectURL(
      new Blob(
        [
          rows(result)
            .map((row) => row.join(","))
            .join("\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  run();
}
