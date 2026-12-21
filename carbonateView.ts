import { carbonate, solution, submitReaction } from "./carbonate";
import { readWorld } from "./spatial";
import { column } from "./basin";
import refs from "./benchmarks/carbonate.json";
import "./micro.css";
type T = (ru: string, en: string) => string;
export function waterPage(root: HTMLElement, t: T) {
  const b = readWorld().basin;
  const title = t("Кальцит и вода", "Calcite and water");
  document.title = title + " · GeoLab";
  const unit = t("ммоль/л", "mmol/L"),
    meter = t("м", "m"),
    ohm = t("Ом·м", "Ω·m");
  root.innerHTML = `<article class="wrap atlas petro">
<div class="atlasHead"><div><small><i></i>${t("Геохимия", "Geochemistry")} · 25 °C</small><h1>${title}</h1></div><a href="#earth">← ${t("Полигон", "Basin")}</a></div>
<p class="microLead">${t("Если в почвенном воздухе станет больше CO₂, сколько кальцитового цемента сможет растворить вода? Сравните равновесие с пробой из скважины.", "How much calcite cement can the water dissolve as soil CO₂ rises? Compare equilibrium with the water at your borehole.")}</p>
<div class="petroGrid">
<section class="waterPlot"><h2>${t("Общий кальций", "Total calcium")} · ${unit}</h2><div id="coPlot"></div>
<div class="coLegend"><span>━━ ${t("Дэвис", "Davies")}</span><span>┄┄ ${t("Идеальный раствор", "Ideal solution")}</span><span>◇ PHREEQC</span></div>
<p class="credits" id="coBench"></p></section>
<section class="coControls"><h2>${t("Условия опыта", "Conditions")}</h2>
<label for="coPressure">log₁₀(pCO₂ / atm) <output id="coLog"></output></label><input id="coPressure" type="range" min="-400" max="-150" step="1" value="-338">
<div class="petroActions"><button id="coAir">${t("Воздух", "Air")} · 417 ppm</button><button id="coSoil">${t("Почва", "Soil")} · 1%</button></div>
<label for="coSalt">NaCl · ${unit} <output id="coSaltVal"></output></label><input type="range" id="coSalt" min="0" max="100" step="1" value="${b.brine}">
<label class="coCheck"><input id="coIdeal" type="checkbox">${t("Принять коэффициенты активности равными 1", "Set activity coefficients to 1")}</label>
<div class="petroActions"><button id="coReset">${t("Сбросить", "Reset")}</button><button id="coCSV">↓ CSV</button></div></section></div>
<div id="coValues" class="coValues" aria-live="polite"></div><p id="coFractions"></p>
<section class="coBasin"><h2>${t("Прогноз для скважины", "Borehole prediction")} · E ${b.station} ${meter}</h2><div id="coState"></div><button id="coApply" class="primary"></button>
<p class="credits">${t("Перенос меняет смесь NaCl и степень растворения во всём слое песчаника. На полигоне шаг 0,1 ммоль/л исходной воды, проводимость рассчитывается по упрощённому ионному балансу. Сохранённое сравнение останется на месте.", "Apply changes the NaCl mix and dissolution throughout the sandstone. The survey uses steps of 0.1 mmol/L of initial water and a simplified ion balance for conductivity. Your pinned reference is retained.")}</p></section>
<details class="atlasNotes"><summary>${t("Реакция, баланс зарядов и ограничения", "Reaction, charge balance and limits")}</summary><p>CaCO₃ + CO₂ + H₂O ⇌ Ca²⁺ + 2HCO₃⁻</p><p>${t("Газ поддерживает заданное парциальное давление. При 25 °C активность CO₂ задаёт закон Генри. По двум константам диссоциации находим гидрокарбонат и карбонат. Для насыщения произведение активностей Ca²⁺ и CO₃²⁻ равно 10⁻⁸·⁴⁸. Подбираем pH по электронейтральности и пересчитываем ионную силу до сходимости.", "A gas reservoir maintains partial pressure. At 25 °C Henry’s law sets CO₂ activity. Two dissociation constants determine bicarbonate and carbonate. Saturation requires a Ca²⁺ and CO₃²⁻ activity product of 10⁻⁸·⁴⁸. Solve pH by charge balance and iterate ionic strength to convergence.")}</p>
<p>${t("SI — десятичный логарифм отношения ионного произведения к константе растворимости. При SI < 0 растворение термодинамически возможно. При SI > 0 возможно осаждение. Учтены комплексы CaHCO₃⁺, CaCO₃⁰, NaHCO₃⁰ и NaCO₃⁻. Скорость реакции и время контакта не моделируются. Начальная вода содержит NaCl без кальция. На графике сравниваем общий кальций двух моделей, принимая 1 кг воды за 1 л.", "SI is the base-ten logarithm of the activity product divided by the solubility product. Negative values favour dissolution and positive values favour precipitation. CaHCO₃⁺, CaCO₃⁰, NaHCO₃⁰ and NaCO₃⁻ are included. Kinetics and contact time are omitted. Initial NaCl water is calcium-free. We compare total calcium with PHREEQC assuming 1 kg water per litre.")}</p><a href="https://raw.githubusercontent.com/usgs-coupled/phreeqc3/v3.7.3/database/phreeqc.dat">USGS · phreeqc.dat 3.7.3 ↗</a></details>
<div class="petroActions"><a href="#atlas-calcite">${t("Кальцит в атласе", "Calcite in the atlas")} →</a><a href="#atlas-thin">${t("Изучить шлифы", "Study thin sections")} →</a><a href="#specimen">${t("Керн и сопротивление", "Core and resistivity")} →</a></div></article>`;
  const get = (id: string) => root.querySelector<HTMLInputElement>("#co" + id)!;
  const pressure = get("Pressure"),
    salt = get("Salt"),
    ideal = get("Ideal");
  const storage = "geolab-carbonate/1";
  try {
    const value = JSON.parse(localStorage.getItem(storage) ?? "null");
    if (
      Number.isInteger(value?.pressure) &&
      value.pressure >= -400 &&
      value.pressure <= -150 &&
      typeof value.ideal === "boolean"
    ) {
      pressure.value = value.pressure;
      ideal.checked = value.ideal;
    }
  } catch {
    /* use defaults */
  }
  const X = (x: number) => 47 + (x + 4) * 181,
    Y = (y: number) => 252 - y * 74;
  const points = Array.from({ length: 51 }, (_, i) => (-400 + 5 * i) / 100);
  let lastSalt = NaN,
    series: ReturnType<typeof carbonate>[][] = [];
  function update() {
    const draft = { ...b, brine: salt.valueAsNumber },
      logp = pressure.valueAsNumber / 100;
    const { eq, now, extent, initial, proposed, after, dissolved } = solution(
      draft,
      logp,
      ideal.checked,
    );
    try {
      localStorage.setItem(
        storage,
        JSON.stringify({
          pressure: pressure.valueAsNumber,
          ideal: ideal.checked,
        }),
      );
    } catch {
      /* session only */
    }
    get("Log").textContent = logp.toFixed(2);
    get("SaltVal").textContent = eq.salt.toFixed(1);
    salt.setAttribute("aria-valuetext", eq.salt.toFixed(1) + " " + unit);
    pressure.setAttribute("aria-valuetext", logp.toFixed(2));
    if (eq.salt !== lastSalt) {
      series = [false, true].map((mode) =>
        points.map((x) => carbonate(x, eq.salt, mode)),
      );
      lastSalt = eq.salt;
    }
    const bench = refs.filter((row) => row.salt === eq.salt);
    const path = (i: number) =>
      series[i]
        .map((s, k) => (k ? "L" : "M") + X(s.logp) + " " + Y(s.calcium))
        .join(" ");
    get("Plot").innerHTML =
      `<svg viewBox="0 0 530 308" role="img" aria-label="${t("При росте давления CO₂ равновесное содержание кальция увеличивается", "Calcium concentration rises with CO₂ pressure")}">
${[0, 1, 2, 3].map((y) => `<path d="M47 ${Y(y)}H500" stroke="#cad6cf"/><text x="20" y="${Y(y) + 5}">${y}</text>`).join("")}
${points
  .filter((_, i) => !(i % 10))
  .map((x) => `<text x="${X(x)}" y="274" text-anchor="middle">${x}</text>`)
  .join("")}
<text x="270" y="302" text-anchor="middle">log₁₀(pCO₂ / atm)</text>
<path d="${path(0)}" stroke="#186052" stroke-width="3.5" fill="none"/><path d="${path(1)}" stroke="#a34427" stroke-width="3" stroke-dasharray="7 6" fill="none"/>
${bench.map((r) => `<path d="M${X(r.logp)} ${Y(r.totalCa) - 5}l5 5 -5 5 -5 -5Z" fill="white" stroke="#142925" stroke-width="2"/>`).join("")}
<path d="M${X(logp)} 14V252" stroke="#536860" stroke-dasharray="3 5"/><circle cx="${X(logp)}" cy="${Y(eq.calcium)}" r="6" stroke="white" stroke-width="2" fill="${ideal.checked ? "#a34427" : "#186052"}"/></svg>`;
    const nearest = bench.find((row) => Math.abs(row.logp - logp) < 1e-8);
    get("Bench").textContent = nearest
      ? `PHREEQC · ${nearest.totalCa.toFixed(3)} ${unit} · Δ ${(100 * (eq.calcium / nearest.totalCa - 1)).toFixed(2)}%`
      : t(
          "Эталоны доступны при NaCl 5, 10 и 25 ммоль/л. Выберите воздух или почву для численного сравнения.",
          "Reference points are available at NaCl 5, 10 and 25 mmol/L. Choose air or soil for a numerical comparison.",
        );
    get("Values").innerHTML = [
      ["pH", eq.pH.toFixed(3)],
      ["ΣCa · " + unit, eq.calcium.toFixed(3)],
      ["HCO₃⁻ · " + unit, eq.bicarbonate.toFixed(3)],
      ["CO₃²⁻ · " + unit, eq.carbonate.toFixed(4)],
    ]
      .map(([label, value]) => `<div>${label}<strong>${value}</strong></div>`)
      .join("");
    get("Fractions").textContent =
      `${t("Формы кальция", "Calcium species")} · Ca²⁺ ${eq.freeCa.toFixed(4)} · CaHCO₃⁺ ${eq.CaHCO3.toFixed(4)} · CaCO₃⁰ ${eq.CaCO3.toFixed(4)} ${unit}`;
    const prior = column(b).sand,
      si = now.si;
    get("State").innerHTML =
      `<p>${t("При текущей дозе растворения и выбранной солёности", "At the current dissolution dose and selected salinity")} · SI = ${si === null ? "−∞" : si.toFixed(3)} · ${si === null || si < -0.005 ? t("вода недонасыщена", "undersaturated") : si > 0.005 ? t("вода пересыщена", "supersaturated") : t("близко к насыщению", "near saturation")}</p>
<p>${t("От исходной воды до равновесия", "From initial water to equilibrium")} · ${extent.toFixed(3)} ${unit} · ${dissolved.toFixed(3)} ${t("кг CaCO₃ на м² при мощности", "kg CaCO₃ per m² over")} ${initial.layers.h.toFixed(1)} ${meter}.</p>
${after ? `<p><b>ρ · ${prior.rho.toFixed(2)} → ${after.rho.toFixed(2)} ${ohm} &nbsp; φ · ${(100 * prior.phi).toFixed(4)} → ${(100 * after.phi).toFixed(4)}%</b></p>` : ""}`;
    const send = get("Apply");
    send.disabled = !proposed;
    send.textContent = proposed
      ? t("Применить на полигоне", "Apply to basin") +
        " · " +
        (proposed.reaction / 10).toFixed(1) +
        " " +
        unit +
        " →"
      : t("Выше предела полигона 2 ммоль/л", "Above basin limit of 2 mmol/L");
    send.onclick = () => {
      if (proposed) {
        submitReaction(proposed);
        location.hash = "earth";
      }
    };
    get("CSV").onclick = () => {
      const rows = [
        "log10_pCO2_atm,NaCl_mmol_L,model,pH,totalCa_mmol_L,freeCa_mmol_L,CaHCO3_mmol_L,CaCO3aq_mmol_L,NaHCO3_mmol_L,NaCO3_mmol_L,freeNa_mmol_L,HCO3_mmol_L,CO3_mmol_L,ionic_mol_L,charge_eq_L,PHREEQC_totalCa_mmol_kg",
      ];
      for (const [i, set] of series.entries())
        for (const s of [...set, carbonate(logp, eq.salt, i === 1)]
          .filter((s, j) => j < set.length || !points.includes(s.logp))
          .sort((a, b) => a.logp - b.logp)) {
          rows.push(
            [
              s.logp,
              s.salt,
              i ? "ideal" : "davies",
              s.pH,
              s.calcium,
              s.freeCa,
              s.CaHCO3,
              s.CaCO3,
              s.NaHCO3,
              s.NaCO3,
              s.freeNa,
              s.bicarbonate,
              s.carbonate,
              s.ionic,
              s.charge,
              bench.find((r) => r.logp === s.logp)?.totalCa ?? "",
            ].join(","),
          );
        }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([rows.join("\n")], { type: "text/csv" }),
      );
      a.download = "calcite.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  }
  const chart = get("Plot");
  function probe(e: PointerEvent) {
    const matrix = chart.querySelector("svg")?.getScreenCTM();
    if (!matrix) return;
    const { x } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    pressure.value = String(Math.round(((x - 47) / 181 - 4) * 100));
    update();
  }
  chart.onpointerdown = (e) => {
    chart.setPointerCapture(e.pointerId);
    probe(e);
  };
  chart.onpointermove = (e) => {
    if (chart.hasPointerCapture(e.pointerId)) probe(e);
  };
  pressure.oninput = salt.oninput = ideal.onchange = update;
  get("Air").onclick = () => {
    pressure.value = "-338";
    update();
  };
  get("Soil").onclick = () => {
    pressure.value = "-200";
    update();
  };
  get("Reset").onclick = () => {
    pressure.value = "-338";
    salt.value = String(b.brine);
    ideal.checked = false;
    update();
  };
  update();
}
