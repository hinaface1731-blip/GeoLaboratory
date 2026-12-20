import {
  scenarios,
  methods,
  validate,
  interpret,
  predictions,
  fresh,
  core,
  spent,
  waters,
  bodies,
  line,
  drilling,
  budget,
  type Scenario,
  type Run,
} from "./expeditions";
import "./missions.css";
type T = (ru: string, en: string) => string;
const fmt = (v: number) => Number(v.toPrecision(4)).toString();
const tag = (i: number) => String.fromCharCode(65 + i);
const names = (t: T) => [
  t("Вода в песчанике", "Sandstone aquifer"),
  t("Рудная линза", "Ore target"),
  t("Карстовая полость", "Karst cavity"),
];
export function missions(main: HTMLElement, t: T, slug: string) {
  const id = scenarios.findIndex((s) => slug === "mission-" + s);
  const s: Scenario = scenarios[id] ?? "water";
  const m = t("м", "m");
  const intro = [
    t(
      "По разрезу полигона определите, какой песчаник вскроет скважина. Сравните влияние пористости и минерализации.",
      "Use the basin section to predict the sandstone encountered in a borehole. Separate porosity from water chemistry.",
    ),
    t(
      "Найдите центр плотного тела и проверьте, насколько сильно оно намагничено. Выберите точку бурения.",
      "Locate a dense body, test its magnetization and choose where to drill.",
    ),
    t(
      "Выберите скважину, которая различит пустоту и более крупную зону разуплотнения с тем же дефицитом массы.",
      "Choose a borehole that separates an empty cavity from a larger low-density zone with the same mass deficit.",
    ),
  ];
  const tabs = scenarios
    .map(
      (v, j) =>
        `<a ${v === s ? 'aria-current="page"' : ""} href="#mission-${v}">0${j + 1} · ${names(t)[j]}</a>`,
    )
    .join("");
  const key = "geolab-mission/1/" + s;
  let run: Run;
  try {
    run = validate(s, JSON.parse(localStorage.getItem(key) ?? "null"));
  } catch {
    run = fresh();
  }
  const grid = predictions(s),
    channels = methods(s);
  const models =
    s === "water"
      ? waters.map(
          (b) =>
            t("Цемент", "Cement") +
            " " +
            b.cement +
            "% · " +
            t("смесь", "mix") +
            " " +
            b.brine +
            "% · " +
            t("сброс", "throw") +
            " " +
            b.offset +
            " " +
            m,
        )
      : bodies(s).map(
          (b) =>
            "x = " +
            b.x +
            " " +
            m +
            " · R = " +
            b.radius +
            " " +
            m +
            " · Δρ = " +
            fmt(b.contrast) +
            t(" кг/м³", " kg/m³") +
            (s === "ore" ? " · M = " + b.mag + t(" А/м", " A/m") : ""),
        );
  const note = [
    t(
      "Остальные параметры взяты из исходной модели полигона. Смесь обозначает долю раствора NaCl 25 ммоль/л. ВЭЗ Веннера и МТ используют локальную колонку 1D. Δg учитывает весь профиль 2D. Особенно осторожно интерпретируйте электрические данные вблизи разлома x = 400 м.",
      "Other parameters use basin defaults. Mix is the fraction of 25 mmol/L NaCl water. Wenner VES and MT use local 1D columns. Gravity uses the full 2D profile. Treat electrical data near the fault at 400 m with caution.",
    ),
    t(
      "Однородная сфера на глубине центра 95 м. Вертикальная намагниченность направлена вниз. Измеряется вертикальная компонента аномального поля. Содержание металла нельзя вывести из неё однозначно.",
      "Uniform sphere centred at 95 m depth with downward magnetization. The sensor records the vertical anomalous field component. It cannot uniquely determine metal grade.",
    ),
    t(
      "Центр сферы на глубине 45 м. Второй канал измеряет поле на 20 м выше поверхности. При одинаковой избыточной массе внешние поля совпадают на обеих высотах.",
      "Sphere centre depth is 45 m. The second channel is 20 m above ground. Equal excess masses produce identical external fields at both heights.",
    ),
  ];
  const get = (v: string) => main.querySelector<HTMLElement>("#" + v)!;
  document.title = names(t)[id] + " · GeoLab";
  function draw(focus?: string) {
    const { point: p, method: k, model: j, finished: end, seed, surveys } = run;
    const { truth, chi, rows, probs } = interpret(s, run, grid);
    const left = budget - spent(s, run),
      obs = channels[k],
      x = line[p];
    const selected = rows.filter((r) => r.m === k);
    const vals = grid[j][k];
    const all = [
      ...vals,
      ...selected.flatMap((r) => [r.y - r.sigma, r.y + r.sigma]),
    ];
    const low = Math.min(...all),
      high = Math.max(...all);
    const X = (a: number) => 105 + 90 * a,
      Y = (y: number) => 231 - (156 * (y - low)) / (high - low || 1);
    const unit = obs.unit;
    const order = probs.map((_, i) => i).sort((a, b) => probs[b] - probs[a]);
    const c = core(s, truth, x);
    const grade = chi[j] - Math.min(...chi);
    const readings = rows.map(({ m: a, p: b, y, sigma, occurrence }, i) => [
      i + 1,
      line[b],
      channels[a].name + " · " + channels[a].unit,
      fmt(y),
      fmt(sigma),
      fmt((y - grid[j][a][b]) / sigma),
      occurrence + 1,
    ]);
    const tab = (head: string[], data: (number | string)[][]) =>
      `<div class="logWrap"><table><thead><tr>${head.map((a) => "<th>" + a + "</th>").join("")}</tr></thead><tbody>${data.map((r) => "<tr>" + r.map((v) => "<td>" + v + "</td>").join("") + "</tr>").join("")}</tbody></table></div>`;
    const result = !end
      ? ""
      : `<section id="report" tabindex="-1"><small>${t("Итоги бурения", "Drilling report")}</small><h2>${t("Скважина", "Borehole")} · x = ${x} ${m}</h2>
 <p>${c ? `${t("Интервал", "Interval")} ${fmt(c.top)}–${fmt(c.bottom)} ${m} · ${c.porosity !== undefined ? "φ = " + fmt(c.porosity * 100) + " % · Na⁺ = " + fmt(c.sodium) + t(" ммоль/л", " mmol/L") : (s === "void" ? (truth % 2 ? t("Разуплотнённая порода", "Low-density rock") : t("Полость", "Cavity")) : t("Плотная порода", "Dense rock")) + " · " + models[truth]}` : t("Вскрыта только вмещающая порода. Скважина прошла мимо цели.", "Only host rock encountered. The hole missed the target.")}</p>
 <p>${t("Исходная гипотеза", "Initial hypothesis")} ${tag(run.prior)} → ${t("выбор до бурения", "pre-drill choice")} ${tag(j)} · ${t("Истинная модель", "True model")} ${tag(truth)} · ${models[truth]}</p>
 <p>${grade <= 2 ? t("Выбранная модель согласуется с лучшей в пределах Δχ² ≤ 2.", "The choice lies within Δχ² ≤ 2 of the best fit.") : t("Данные лучше объясняет другая модель. Проверьте большие нормированные невязки.", "Another model fits better. Inspect large normalized residuals.")} ${order.filter((i) => chi[i] - chi[order[0]] <= 2).length > 1 ? t("Есть близкие альтернативы. Однозначный вывод преждевременен.", "Several models fit closely. A unique interpretation is premature.") : t("Лидер выделяется только среди предложенных вариантов.", "The leading fit stands out only within the tested set.")}</p>
 <p>${t("Каналов использовано", "Channels used")} · ${new Set(surveys.map((o) => o.m)).size} / ${channels.length} · ${t("Расход", "Spent")} ${spent(s, run)} / ${budget}</p>
 <button id="reportSave">↓ ${t("Отчёт", "Report")} JSON</button></section>`;
    main.innerHTML = `<article class="wrap mission"><a href="#learn">← ${t("Карта курса", "Course map")}</a>
 <div class="cases">${tabs}</div><small><i></i>${t("Полевая задача", "Field mission")} · ${seed}</small><h1>${names(t)[id]}</h1><p>${intro[id]}</p>
 <div class="expGrid"><section><div class="lineTitle"><strong>${obs.name} · ${unit}</strong><span>${t("Профиль запад — восток", "West–east profile")}</span></div>
 <svg viewBox="0 0 700 302" role="img" aria-label="${t("Расчётный профиль и измерения", "Predicted profile and readings")}">
 <rect x="${X(p) - 18}" y="34" width="36" height="226" fill="#f6efe4"/>
 ${[0, 0.5, 1].map((v) => `<path d="M105 ${231 - 156 * v}H645" stroke="#d1ddd8"/><text x="94" y="${237 - 156 * v}" text-anchor="end">${fmt(low + (high - low) * v)}</text>`).join("")}
 <polyline stroke="#186157" stroke-width="3" fill="none" points="${vals.map((v, i) => X(i) + "," + Y(v)).join(" ")}"/>
 ${line.map((a, i) => `<circle cx="${X(i)}" cy="${Y(vals[i])}" r="4" fill="#186157"/><text text-anchor="middle" x="${X(i)}" y="260">${a}</text>`).join("")}
 ${selected.map((r) => `<path stroke="#a34427" stroke-width="2" d="M${X(r.p)} ${Y(r.y + r.sigma)}V${Y(r.y - r.sigma)}"/><circle cx="${X(r.p)}" cy="${Y(r.y)}" r="6" fill="#be4e26" stroke="white"/> `).join("")}
 <path d="M${X(p) - 9} 31h18l-9 13Z" fill="#a34427"/><text x="375" y="290" text-anchor="middle">x · ${m}</text></svg>
 <div class="lineTitle"><span>━ ${t("Модель", "Model")} ${tag(j)} · ${fmt(vals[p])} ${unit}</span><span>● ${t("Замеры", "Data")} ± σ</span></div>
 <label>${t("Станция", "Station")} · x <output>${x} ${m}</output><input id="stationPick" type="range" min="0" max="6" value="${p}" ${end ? "disabled" : ""}></label>
 <div class="stations">${line.map((x, i) => `<button id="pt${i}" data-point="${i}" aria-pressed="${i === p}" ${end ? "disabled" : ""}>${x}</button>`).join("")}</div>
 </section>
 <section><div class="lineTitle"><strong>${t("Бюджет", "Budget")}</strong><b>${left} / ${budget}</b></div>
 <label>${t("Рабочая гипотеза", "Working hypothesis")}<select id="chooseModel" ${end ? "disabled" : ""}>${models.map((v, i) => `<option value="${i}" ${j === i ? "selected" : ""}>${tag(i)} · ${v}</option>`).join("")}</select></label>
 <label>${t("Канал наблюдения", "Survey channel")}<select id="chooseMethod">${channels.map((v, i) => `<option value="${i}" ${i === k ? "selected" : ""}>${v.name} · ${v.unit} · σ = ${v.sigma}</option>`).join("")}</select></label>
 ${
   end
     ? ""
     : `<button class="primary" id="acquire" ${left < drilling + obs.cost ? "disabled" : ""}>${t("Измерить", "Measure")} · −${obs.cost}</button>
 <p role="status">${rows.length ? t("Последний замер", "Last reading") + " · " + fmt(rows.at(-1)!.y) + " " + channels[rows.at(-1)!.m].unit : t("Выберите гипотезу, станцию и метод. Сделайте минимум два замера.", "Choose a hypothesis, station and method. Take at least two readings.")}</p>
 <button id="drill" ${rows.length < 2 ? "disabled" : ""}>${t("Завершить и бурить", "Finish and drill")} · ${x} ${m} · −6</button>
 <p>${t("На бурение зарезервировано 6 единиц. Каждое повторное измерение оплачивается отдельно.", "Six units reserved for drilling. Repeat readings cost extra.")}</p>`
 }
 </section></div>${result}
 <h2>${t("Сравнение гипотез", "Compare hypotheses")}</h2><p>${note[id]}</p>
 ${tab(
   [t("Модель", "Model"), t("Параметры", "Parameters"), "χ²", "P · %"],
   order.map((i) => [tag(i), models[i], fmt(chi[i]), fmt(100 * probs[i])]),
 )}
 <p>${t("Равные исходные вероятности. Веса пропорциональны exp(−χ²/2). Доли условны для этого набора моделей до бурения. Порог Δχ² = 2 служит учебным правилом сравнения.", "Equal priors. Weights scale as exp(−χ²/2). Probabilities are conditional on these candidates before drilling. Δχ² = 2 is a classroom comparison rule.")}</p>
 ${rows.length ? `<h2>${t("Журнал наблюдений", "Survey log")}</h2>${tab(["№", "x · " + m, t("Канал", "Channel"), t("Замер", "Value"), "σ", "(d−F)/σ", t("Отсчёт", "Repeat")], readings)}` : ""}
 <details><summary>${t("Методика и бюджет", "Methods and budget")}</summary><p>${t("Синтетический ровный профиль. Ось z направлена вниз. Шум независимый гауссов с известным σ. Повторите замер и сравните разброс с σ. Выбирайте точки, где прогнозы отличаются больше шума. Большая невязка может указывать на ошибочную модель. Стоимость условно отражает трудоёмкость. Шаг перебора соответствует одной гипотезе.", "Synthetic level profile, z positive down. Noise is independent Gaussian with known σ. Repeat a reading and compare scatter with σ. Seek sites where predictions differ by more than the noise. Large residuals may indicate a poor model. Costs represent illustrative effort. Inversion enumerates individual hypotheses.")}</p>
 <a href="#study-misfit">${t("Разобрать невязку", "Study residuals")} →</a> · <a href="#study-bayes">${t("Вероятность гипотезы", "Posterior probability")} →</a></details>
 <div class="studyActions"><button id="newGame">${t("Следующий вариант", "Next variant")} →</button><button id="restart">${t("Повторить этот вариант", "Retry this variant")}</button></div></article>`;
    function change(control: string) {
      validate(s, run);
      localStorage.setItem(key, JSON.stringify(run));
      draw(control);
    }
    get("chooseModel").onchange = (e) => {
      run.model = Number((e.target as HTMLSelectElement).value);
      change("chooseModel");
    };
    get("chooseMethod").onchange = (e) => {
      run.method = Number((e.target as HTMLSelectElement).value);
      change("chooseMethod");
    };
    if (!end) {
      get("stationPick").onchange = (e) => {
        run.point = Number((e.target as HTMLInputElement).value);
        change("stationPick");
      };
      line.forEach(
        (_, i) =>
          (get("pt" + i).onclick = () => {
            run.point = i;
            change("pt" + i);
          }),
      );
      get("acquire").onclick = () => {
        if (!surveys.length) run.prior = j;
        surveys.push({ m: k, p });
        change("acquire");
      };
      get("drill").onclick = () => {
        run.finished = true;
        change("report");
        get("report").scrollIntoView({ block: "center" });
      };
    } else
      get("reportSave").onclick = () => {
        const a = document.createElement("a");
        a.download = "GeoLab-" + s + "-" + seed + ".json";
        a.href = URL.createObjectURL(
          new Blob(
            [
              JSON.stringify(
                {
                  format: "geolab-survey/1",
                  scenario: s,
                  run,
                  models,
                  line_m: line,
                  channels,
                  rows,
                  truth,
                  chi,
                  probs,
                  selectedX_m: x,
                  spent: spent(s, run),
                  core: c,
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
    function start(n: number) {
      if (
        !end &&
        rows.length &&
        !confirm(t("Сбросить текущие измерения?", "Discard current readings?"))
      )
        return;
      run = fresh(n);
      change("chooseModel");
      window.scrollTo(0, 0);
    }
    get("newGame").onclick = () => start((seed + 1) % 10000);
    get("restart").onclick = () => start(seed);
    if (focus) get(focus).focus({ preventScroll: true });
  }
  draw();
}
