import { acquire, initial, type Setup, type ArrayName } from "./model.ts";
import "./style.css";

import { qcKey, parseQC } from "../projects/electrical.ts";
export function ertQC(root: HTMLElement, en: boolean) {
  let settings: Setup = { ...initial },
    selected = 4,
    prediction = "";
  try {
    const raw = localStorage.getItem(qcKey);
    if (raw !== null)
      ({ settings, selected, prediction } = parseQC(JSON.parse(raw)));
  } catch {
    /* Leave malformed storage untouched until the first change. */
  }
  function persist() {
    try {
      localStorage.setItem(
        qcKey,
        JSON.stringify({ settings, selected, prediction }),
      );
    } catch {
      get("Hint").textContent = t(
        "Не удалось сохранить настройки.",
        "Could not save settings.",
      );
    }
  }
  const t = (ru: string, eng: string) => (en ? eng : ru);
  const metres = t("м", "m"),
    unit = t("Ом·м", "Ω·m"),
    ohm = t("Ом", "Ω");
  const fmt = (v: number, p = 3) => v.toFixed(p).replace(".", en ? "." : ",");
  const reading = t("Прямое", "Forward"),
    reciprocal = t("Взаимное", "Reciprocal");
  const names = {
    wenner: t("Веннер", "Wenner"),
    schlumberger: t("Шлюмберже", "Schlumberger"),
    dipole: t("Дипольная", "Dipole–dipole"),
  };
  const get = <T extends HTMLElement = HTMLElement>(id: string) =>
    root.querySelector<T>("#qc" + id)!;
  const controls = [
    ["Poor", t("Плохой контакт на 40 м", "Poor contact at 40 m")],
    ["Noise", t("Смещение ±0,15 мВ", "Offset ±0.15 mV")],
    ["Spike", t("Импульс +20 мВ в замере № 5", "Pulse +20 mV in reading 5")],
  ];
  root.innerHTML = `<article class="qcLab">
 <div class="qcNav"><a href="#array">← ${t("Четыре электрода", "Four electrodes")}</a><a href="#ert">${t("ЭРТ с включением", "ERT with a target")} →</a></div>
 <h1>${t("Можно ли доверять измерению?", "Can you trust the reading?")}</h1>
 <p>${t("На профиле ЭРТ поменяли местами питающую пару AB и приёмную MN. Из-за плохого контакта ток в первом замере был 1 мА, во втором стал 20 мА. Что должно совпасть при отсутствии помех?", "On an ERT line we swap current electrodes AB with potential electrodes MN. A poor contact limits the first current to 1 mA. The second current is 20 mA. What should agree in the absence of interference?")}</p>
 <div class="qcChoice">
 <button id="qcGuessU">ΔU · ${t("Напряжение", "Voltage")}</button>
 <button id="qcGuessR">ΔU / I · ${t("Передаточное сопротивление", "Transfer resistance")}</button>
 <button id="qcReset">${t("Сначала", "Reset")}</button></div>
 <p id="qcHint" role="status"></p>
 <div id="qcSurvey" hidden>
 <div class="qcLayout">
 <div class="qcOptions">
 <label>${t("Установка", "Array")}<select id="qcArray">${Object.entries(names)
   .map(([v, s]) => `<option value="${v}">${s}</option>`)
   .join("")}</select></label>
 <label>ρ · ${unit}<select id="qcRho">${[50, 100, 200].map((v) => `<option>${v}</option>`).join("")}</select></label>
 ${controls.map(([id, label]) => `<label><input type="checkbox" id="qc${id}">${label}</label>`).join("")}
 <p>${t("Ровная поверхность, однородное полупространство. 13 электродов через 10 м. Приёмник идеальный.", "Level surface over a uniform half-space. 13 electrodes at 10 m spacing. Ideal receiver.")}</p>
 </div>
 <div>
 <h2>${t("Псевдоразрез невязки", "Reciprocity pseudosection")}</h2>
 <p>${t("Выберите пару замеров. По горизонтали — центр установки. Строки — уровни разноса n от 1 до 4, без привязки к глубине.", "Select a measurement pair. Horizontal position gives the array midpoint. Rows show separation levels n from 1 to 4, with no depth scale.")}</p>
 <div class="qcAxis"><span>10 ${metres}</span><span>60 ${metres}</span><span>110 ${metres}</span></div>
 <div id="qcPlot"></div>
 <p role="status">${t("✓ в пределах порога · ! проверить при D > 5 %", "✓ within threshold · ! review if D > 5%")} <strong id="qcCount"></strong></p>
 <div id="qcPair" aria-live="polite"></div>
 </div></div>
 <details><summary>${t("От напряжения к решению о повторе", "From voltage to a repeat decision")}</summary>
 <p>${t("Ток входит через A и выходит через B. ΔU = U(M) − U(N). Взаимный замер использует M и N как источники тока, A и B как приёмники. Все расстояния в метрах.", "Current enters at A and leaves at B. ΔU = U(M) − U(N). In the reciprocal reading, M and N inject current while A and B sense voltage. Distances in metres.")}</p>
 <p>K = 2π / (1/AM − 1/BM − 1/AN + 1/BN) · ρₐ = K R · R = ΔU / I</p>
 <p>D = 200 |R₁ − R₂| / (|R₁| + |R₂|) %</p>
 <p>${t("В дипольной установке порядок A, B, M, N даёт отрицательные K и идеальное ΔU. Проверяйте полярность. В реальных данных близкие к нулю сигналы требуют контроля абсолютной ошибки.", "For the dipole array, the A, B, M, N order gives negative K and ideal ΔU. Check polarity. In real data, inspect absolute errors when signals approach zero.")}</p>
 <p>${t("Источник ограничен 48 В и 20 мА. Задаём нагрузку цепи 2 кОм или 48 кОм при питании через плохой контакт. Помеха добавляет +0,15 мВ к прямому и −0,15 мВ к взаимному замеру. Импульс действует только на прямой замер № 5.", "The transmitter is limited to 48 V and 20 mA. We prescribe a total load of 2 kΩ or 48 kΩ when injecting through the poor contact. The offset adds +0.15 mV forward and −0.15 mV reciprocal. The pulse affects only forward reading 5.")}</p>
 </details>
 <h2>${t("Какие точки повторить?", "Which points should you repeat?")}</h2>
 <p>${t("Включите смещение, затем улучшите контакт. Сравните три установки. Объясните, почему слабое напряжение повышает D. Верните чистые данные и добавьте один импульс. Запишите, какие замеры повторите и почему. Порог 5 % учебный. Совпадение результатов не исключает общую ошибку калибровки.", "Enable the offset, then improve contact. Compare all three arrays. Explain why weak voltages increase D. Restore clean data and add one pulse. Record which readings you would repeat and why. The 5% threshold is illustrative. Agreement cannot rule out a shared calibration error.")}</p>
 </div></article>`;
  const select = get<HTMLSelectElement>("Array"),
    rho = get<HTMLSelectElement>("Rho");
  const check = (id: string) => get<HTMLInputElement>(id);
  function choose(i: number, rows: ReturnType<typeof acquire>) {
    selected = i;
    get("Plot")
      .querySelectorAll("button")
      .forEach((button, j) =>
        button.setAttribute("aria-pressed", String(i === j)),
      );
    const { n, q, mid, direct, inverse, flag, error, pulse } = rows[i];
    const entries: [string, number, number][] = [
      ["I · " + t("мА", "mA"), 1000 * direct.current, 1000 * inverse.current],
      ["ΔU · " + t("мВ", "mV"), 1000 * direct.voltage, 1000 * inverse.voltage],
      ["R · " + ohm, direct.r, inverse.r],
      ["ρₐ · " + unit, direct.apparent, inverse.apparent],
    ];
    get("Pair").innerHTML =
      `<h3>№ ${i + 1} · x = ${mid} ${metres} · n = ${n} · K = ${fmt(direct.factor, 2)} ${metres}</h3>
   <p>A ${q.A} · B ${q.B} · M ${q.M} · N ${q.N} (${metres})</p>
   <table><thead><tr><th>${t("Величина", "Quantity")}</th><th>${reading}</th><th>${reciprocal}</th></tr></thead><tbody>${entries.map(([name, a, b], j) => `<tr><th scope="row">${name}</th><td>${fmt(a, j ? 3 : 0)}</td><td>${fmt(b, j ? 3 : 0)}</td></tr>`).join("")}</tbody></table>
   <p><strong>D = ${error === null ? "—" : fmt(error, 2) + " %"} · ${flag ? t("Проверить", "Review") : t("В пределах порога", "Within threshold")}</strong></p>
   <p>${pulse ? t("Одиночный импульс. Повторите оба измерения без импульса и сравните с записью.", "Isolated pulse. Repeat both readings without the pulse and compare.") : direct.loaded || inverse.loaded ? t("Источник достиг предела напряжения. При малом токе та же добавка к напряжению сильнее меняет R.", "The transmitter reached its voltage limit. With lower current the same voltage offset has more effect on R.") : t("Обе пары дали полный ток. Проверьте, насколько велик сигнал по сравнению с помехой.", "Both pairs carried the full current. Compare signal magnitude with the offset.")}</p>`;
  }
  function draw() {
    const rows = acquire(settings);
    get("Count").textContent =
      `${rows.filter((d) => d.flag).length} / ${rows.length}`;
    get("Plot").innerHTML = rows
      .map(({ n, mid, error, flag }, i) => {
        const label = `№ ${i + 1} · ${mid} ${metres} · n ${n} · D ${error === null ? "—" : fmt(error, 2) + " %"} · ${flag ? t("Проверить", "Review") : t("В пределах порога", "Within threshold")}`;
        return `<button data-qc="${i}" data-flag="${flag}" aria-label="${label}" title="${label}" style="grid-row:${n};grid-column:${mid / 5 - 2} / span 2">${flag ? "!" : "✓"}</button>`;
      })
      .join("");
    get("Plot")
      .querySelectorAll("button")
      .forEach(
        (b, i) =>
          (b.onclick = () => {
            choose(i, rows);
            persist();
          }),
      );
    choose(selected, rows);
  }
  function update() {
    select.value = settings.array;
    rho.value = String(settings.rho);
    check("Poor").checked = settings.poor;
    check("Noise").checked = settings.noise;
    check("Spike").checked = settings.spike;
    get("Survey").hidden = prediction !== "R";
    get("Hint").textContent =
      prediction === "R"
        ? t(
            "Верно. Ток растёт в 20 раз, а вместе с ним растёт идеальное напряжение. Сравните отношения ΔU/I, затем включите помеху.",
            "Correct. Ideal voltage scales with the twentyfold current increase. Compare ΔU/I, then enable the offset.",
          )
        : prediction === "U"
          ? t(
              "Сначала вспомните закон Ома. Что произойдёт с разностью потенциалов при увеличении тока? Попробуйте снова.",
              "Recall Ohm’s law. What happens to the potential difference when current increases? Try again.",
            )
          : "";
    if (prediction === "R") draw();
  }
  get("GuessU").onclick = () => {
    prediction = "U";
    update();
    persist();
  };
  get("GuessR").onclick = () => {
    prediction = "R";
    update();
    persist();
  };
  get("Reset").onclick = () => {
    prediction = "";
    settings = { ...initial };
    selected = 4;
    update();
    persist();
  };
  get("Survey").onchange = () => {
    if (select.value !== settings.array) selected = 4;
    settings = {
      array: select.value as ArrayName,
      rho: Number(rho.value),
      poor: check("Poor").checked,
      noise: check("Noise").checked,
      spike: check("Spike").checked,
    };
    draw();
    persist();
  };
  update();
}
