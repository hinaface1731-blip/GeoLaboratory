import { takeReaction } from "./carbonate";
import { stopTraverse, drawTraverse } from "./profileWidget";
import {
  base,
  bounds,
  column,
  frequencies,
  gravity,
  horizons,
  parseBasin,
  matchWater,
  response,
  stations,
  type Basin,
  type Parameter,
} from "./basin";
import { spacings } from "./sounding";
import "./earth.css";

type T = (ru: string, en: string) => string;
const fmt = (n: number) => Number(n.toPrecision(4)).toString();
const fileType = "geolab-basin/1";
function pinned(): Basin | null {
  try {
    return parseBasin(
      JSON.parse(localStorage.getItem(fileType + "-reference") || "null"),
    );
  } catch {
    return null;
  }
}
function read() {
  try {
    return parseBasin(JSON.parse(localStorage.getItem(fileType) || "null"));
  } catch {
    return { ...base };
  }
}
export function download(name: string, contents: string, type: string) {
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(new Blob([contents], { type }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export const patterns = `<defs>
<pattern id="gravel" width="31" height="13" patternUnits="userSpaceOnUse"><rect width="31" height="13" fill="#d7b180"/><g stroke="#846343" stroke-width=".8" fill="#efcfa2"><ellipse cx="5" cy="4" rx="4" ry="1.9"/><ellipse cx="19" cy="9" rx="6" ry="2.4"/><path d="M24 2h5M1 10h7"/></g></pattern>
<pattern id="sand" width="15" height="11" patternUnits="userSpaceOnUse"><rect width="15" height="11" fill="#9ac9bb"/><path d="M1 3h2m6 4h1m-6 2h1m6-8h1" stroke="#397a70" stroke-width="1.5"/></pattern>
<pattern id="granite" width="34" height="24" patternUnits="userSpaceOnUse"><rect width="34" height="24" fill="#365853"/><path d="M5 3v9M1 7h8m9 8v7m-4-4h8M28 2l4 6m-5 1 6-5M8 18h2m16 1h3" stroke="#72948a" stroke-width="1.25"/></pattern>
</defs>`;
const path = (pts: number[][]) =>
  "M" + pts.map(([x, z]) => x + "," + z.toFixed(3)).join("L");
function geometry(b: Basin, stage: number) {
  return [0, 400]
    .map((left) => {
      const line = Array.from({ length: 101 }, (_, i) => {
        const x = left + 4 * i;
        const h = horizons(b, !left && x === 400 ? 399.999999 : x);
        const roof = stage === 0 ? 22 : h.roof;
        const top = stage < 2 ? roof : h.top;
        return { x, roof, top, bed: roof + b.thickness };
      });
      const band = (a: number[], c: number[]) =>
        path([
          ...line.map(({ x }, i) => [x, a[i]]),
          ...line.map(({ x }, i) => [x, c[i]]).reverse(),
        ]) + "Z";
      const bed = line.map((h) => h.bed),
        top = line.map((h) => h.top);
      const strata = Array.from({ length: 6 }, (_, i) =>
        line.map((p) => [p.x, p.roof + (b.thickness * (i + 1)) / 7]),
      );
      return `<clipPath id="edge${left}"><path d="${band(top, bed)}"/></clipPath>
 <path d="${band(
   bed,
   line.map(() => 180),
 )}" fill="url(#granite)"/>
 <path d="${band(top, bed)}" fill="url(#sand)" stroke="#25473f"/>
 <g clip-path="url(#edge${left})">${strata.map((points) => `<path d="${path(points)}" stroke="#2a6861" fill="none" opacity=".55"/>`).join("")}</g>
 ${
   stage === 3
     ? `<path d="${band(
         line.map(() => 0),
         top,
       )}" fill="url(#gravel)" stroke="#674933"/>`
     : ""
 }
 ${stage === 2 ? `<path d="${path(line.map((h) => [h.x, h.roof]))}" stroke="#a64d2c" fill="none" stroke-width="2" stroke-dasharray="5 4"/>` : ""}`;
    })
    .join("");
}
function scene(
  b: Basin,
  stage: number,
  g: number[],
  ref: number[] | null,
  t: T,
) {
  const x = b.station,
    at = horizons(b, x),
    m = t("м", "m");
  const start =
    stage === 3 ? 0 : stage === 0 ? 22 : stage === 1 ? at.roof : at.top;
  const traceTop =
    stage === 3
      ? horizons(b, 399.999999).top
      : stage === 2
        ? horizons(b, 399.999999).top
        : horizons(b, 399.999999).roof;
  const y0 = stage === 3 ? 272 : 0;
  const span = Math.max(0.01, ...g.map(Math.abs), ...(ref || []).map(Math.abs));
  const y = (v: number) => y0 + 60 - (v * 54) / span;
  const trace = (values: number[]) =>
    path(values.map((v, i) => [stations[i], y(v)]));
  const ticks = [0, 200, 400, 600, 800];
  const caption = t(
    "Профиль запад — восток, вертикальный масштаб 1:1",
    "West–east profile, vertical scale 1:1",
  );
  return `<svg class="basinMap" viewBox="-112 -46 966 ${stage === 3 ? 482 : 280}" role="img" aria-label="${caption}">${patterns}
 <rect width="800" height="180" fill="#f4f2eb"/>
 ${geometry(b, stage)}
 ${
   stage > 0 && b.offset > 0
     ? `<path d="M400 ${traceTop} V180" stroke="#f6e6d3" stroke-width="6"/><path d="M400 ${traceTop} V180" stroke="#8e351d" stroke-width="3"/>
 <path d="M386 145v-28l-6 8m6-8 6 8m22-8v28l-6-8m6 8 6-8" fill="none" stroke="#ffefd3" stroke-width="2.6"/>`
     : ""
 }
 ${[0, 60, 120, 180].map((v) => `<text x="-10" y="${v + 5}" text-anchor="end">${v}</text><path d="M-6 ${v}H0" stroke="#557168"/>`).join("")}
 <text x="-106" y="-17">z ↓ ${m}</text>
 <text x="0" y="-16">W</text><text x="800" y="-16" text-anchor="end">E</text>
 ${ticks.map((v) => `<text x="${v}" y="207" text-anchor="middle">${v}</text><path d="M${v} 180v7" stroke="#324942"/>`).join("")}
 <text x="832" y="207">${m}</text>
 <path d="M${x} ${start}V180" stroke="#fff" stroke-width="6"/><path d="M${x} ${start}V180" stroke="#122823" stroke-width="2.6" stroke-dasharray="8 3"/>
 <path d="M${x - 10} ${start - 12}h20l-10 14Z" fill="#ad4726" stroke="white"/>
 ${
   stage === 3
     ? `<text x="0" y="253" font-weight="600">${t("Аномалия силы тяжести", "Gravity anomaly")} · Δg↓ (mGal)</text>
 ${[span, 0, -span].map((v) => `<path d="M0 ${y(v)}H800" stroke="${v ? "#d2dcd7" : "#82968e"}"/><text x="-9" y="${y(v) + 5}" text-anchor="end">${v === 0 ? "0" : v.toFixed(2)}</text>`).join("")}
 ${ref ? `<path d="${trace(ref)}" fill="none" stroke="#a94a2d" stroke-width="3" stroke-dasharray="7 5"/>` : ""}
 <path d="${trace(g)}" stroke="#176259" stroke-width="3" fill="none"/>
 <path d="M${x} 272V392" stroke="#2e4a43" stroke-dasharray="5 4"/><circle cx="${x}" cy="${y(g[x / 5])}" r="6" fill="#b84d2c" stroke="#fff" stroke-width="2"/>
 ${ticks.map((v) => `<text x="${v}" y="414" text-anchor="middle">${v}</text>`).join("")}<text x="832" y="414">${m}</text>`
     : ""
 }
 </svg>`;
}
function plot(
  name: string,
  values: number[],
  ref: number[] | undefined,
  abscissa: number[],
  axis: string,
  phase = false,
) {
  const points = values.concat(ref || []);
  const lo = phase ? 0 : Math.floor(Math.log10(Math.min(...points)) - 0.01);
  const hi = phase ? 90 : Math.ceil(Math.log10(Math.max(...points)) + 0.01);
  const y = (v: number) =>
    153 - (132 * ((phase ? v : Math.log10(v)) - lo)) / (hi - lo);
  const x = (i: number) => 48 + i * 12;
  const ticks = phase
    ? [0, 45, 90]
    : Array.from({ length: hi - lo + 1 }, (_, i) => 10 ** (lo + i));
  const line = (v: number[]) => path(v.map((n, i) => [x(i), y(n)]));
  return `<figure><figcaption>${name}</figcaption><svg viewBox="0 0 368 210" role="img" aria-label="${name}">
 ${ticks.map((v) => `<path d="M48 ${y(v)}H336" stroke="#dce2dc"/><text x="40" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("")}
 ${[0, 8, 16, 24].map((i) => `<text x="${x(i)}" y="175" text-anchor="middle">${abscissa[i]}</text>`).join("")}
 ${ref ? `<path d="${line(ref)}" fill="none" stroke="#ae4e2b" stroke-dasharray="6 4" stroke-width="2.5"/>` : ""}
 <path d="${line(values)}" fill="none" stroke="#186457" stroke-width="2.6"/><circle cx="${x(16)}" cy="${y(values[16])}" r="4" fill="#182f2a"/>
 <text x="192" y="202" text-anchor="middle">${axis} · log</text></svg></figure>`;
}

export function earth(root: HTMLElement, t: T) {
  const previous = read(),
    applied = takeReaction();
  let b = applied
      ? { ...previous, brine: applied.brine, reaction: applied.reaction }
      : previous,
    snapshot: Basin | null = pinned(),
    stage = 3;
  let g = gravity(b),
    reference: number[] | null = snapshot ? gravity(snapshot) : null;
  const m = t("м", "m"),
    ohm = t("Ом·м", "Ω·m"),
    hz = t("Гц", "Hz");
  const get = (sel: string) => root.querySelector<HTMLElement>(sel)!;
  const fields: Record<Parameter, [string, string]> = {
    station: [t("Скважина", "Borehole") + " · x", m],
    thickness: [t("Исходная мощность песка", "Original sand thickness"), m],
    fold: [t("Амплитуда складки", "Fold amplitude"), m],
    offset: [t("Смещение правого блока", "Right block downthrow"), m],
    erosion: [t("Врез эрозии", "Erosional incision"), m],
    cement: [t("Кальцитовый цемент", "Calcite cement"), "%"],
    brine: [t("Доля NaCl 25 ммоль/л", "25 mmol/L NaCl fraction"), "%"],
    reaction: [
      t("Растворение CaCO₃", "CaCO₃ dissolved"),
      t("ммоль/л", "mmol/L"),
    ],
    gradient: [t("Гидравлический градиент", "Hydraulic gradient"), "‰"],
  };
  const steps = [
    t("Осаждение", "Deposition"),
    t("Деформация", "Deformation"),
    t("Эрозия", "Erosion"),
    t("Покров", "Cover"),
  ];
  const notes = [
    t(
      "На основании накопился кварцевый песок. Шкала глубин отсчитывается от современной поверхности.",
      "Quartz sand accumulated on basement. Depths use today’s surface as datum.",
    ),
    t(
      "Пласты изогнулись, восточный блок опустился. Вертикальная граница блоков условна.",
      "Beds folded and the eastern block dropped. The vertical fault is schematic.",
    ),
    t(
      "Эрозия срезала приподнятые участки. Пунктир показывает прежнюю кровлю песчаника.",
      "Erosion removed uplifted beds. Dashes show the former sandstone roof.",
    ),
    t(
      "Молодой покров заполнил неровности. Выберите скважину на профиле, чтобы исследовать колонку.",
      "Younger deposits filled the relief. Pick a borehole on the profile to explore the column.",
    ),
  ];
  const field = (k: Parameter) =>
    `<label>${fields[k][0]} <output id="out-${k}"></output><input type="range" data-param="${k}" min="${bounds[k][0]}" max="${bounds[k][1]}" step="${bounds[k][2]}" value="${b[k]}"></label>`;
  const group = (keys: Parameter[]) => keys.map(field).join("");
  root.innerHTML = `<section class="wrap earth"><div class="earthHead"><div><small><i></i>${t("Синтетический полигон", "Synthetic field site")}</small><h1>${t("Осадочный бассейн", "Sedimentary basin")}</h1></div>
 <div class="earthActions"><a href="#history">${t("История разреза", "Basin history")} →</a><a href="#volume">${t("3D и карты", "3D and maps")} →</a><button id="pin">${t("Зафиксировать модель", "Pin model")}</button><button id="resetEarth">${t("Сбросить", "Reset")}</button></div></div>
 <div id="coReceipt" class="petroActions" hidden><span></span><button id="undoChem">${t("Вернуть состав воды", "Restore water composition")}</button></div>
 <div id="pinned"></div>
 <div class="earthGrid"><section class="mapPanel"><div class="stages">${steps.map((n, i) => `<button data-stage="${i}">${i + 1} · ${n}</button>`).join("")}</div>
 <p id="stageNote"></p><div id="basinScene"></div>
 <div class="rockKey"><span>${t("Гравий", "Gravel")}</span><span>${t("Песчаник", "Sandstone")}</span><span>${t("Гранит", "Granite")}</span><span>1:1</span></div>
 <div class="boreControl">${field("station")}</div>
 <div id="log"></div></section>
 <div class="earthControls"><h3>${t("Стратиграфия и тектоника", "Stratigraphy and tectonics")}</h3>
 ${group(["thickness", "fold", "offset", "erosion"])}
 <h3>${t("Порода и вода", "Rock and water")}</h3><a class="openCrystal" href="#atlas-water">${t("Равновесие кальцита", "Calcite equilibrium")} →</a>
 ${group(["cement", "brine", "reaction", "gradient"])}
 <section class="mixLab"><h3>${t("Можно ли скрыть цемент?", "Can water mask cement?")}</h3>
 <p>${t("Зафиксируйте модель и увеличьте долю цемента. Подберите смесь, которая приблизит сопротивление песчаника к эталону. Что покажет гравиметр?", "Pin a model and increase cement content. Find a mix that brings sandstone resistivity close to the reference. What will gravity show?")}</p>
 <button id="mixWater">${t("Подобрать смесь", "Match water mix")}</button>
 <p id="mixStatus" role="status"></p></section></div></div>
 <div id="derived"></div>
 <details class="worldNotes"><summary>${t("Модель, допущения и источники", "Model, assumptions and sources")}</summary>
 <p>${t("Синтетический профиль 800 м. Складка задана косинусом, восточный блок смещён вниз без моделирования напряжений. Глубина среза задаётся гауссовой ложбиной. В точке 400 м принята восточная сторона. Возраст относительный.", "Synthetic 800 m profile. Prescribed cosine fold, east-side downthrow without a stress solver, Gaussian erosion surface. At 400 m the eastern side is sampled. Ages are relative.")}</p>
 <p>${t("Исходная пористость 34%. Цемент занимает долю объёма породы. Смешиваются растворы NaCl 5 и 25 ммоль/л при 25 °C. Расход кальцита задан на литр исходной поровой воды, CO₂ в избытке. Освободившийся объём заполнен чистой водой. Равновесие, перенос и кинетика не решаются. Проводимость оценена по предельным значениям для разбавленных растворов.", "Initial porosity 34%. Cement takes up bulk volume. NaCl endmembers of 5 and 25 mmol/L mix at 25 °C. Calcite dissolution is prescribed per litre of initial pore water with excess CO₂. Pure water fills released volume. No equilibrium, transport or kinetic solver. Conductivity uses dilute-limit values.")}</p>
 <p>${t("Песчаник полностью насыщен, глины отсутствуют. Закон Арчи при a = 1 и m = 2. Плотности кварца, кальцита и воды 2650, 2710 и 1000 кг/м³. Влияние соли на плотность не учтено. Местный расход по Дарси Q/b = Khi при заданном K = 10⁻⁵ м/с. Напоры и переток через разлом не рассчитываются.", "Fully saturated clean sand. Archie with a = 1 and m = 2. Quartz, calcite and water densities of 2650, 2710 and 1000 kg/m³. Salinity effects on density ignored. Local Darcy discharge Q/b = Khi at prescribed K = 10⁻⁵ m/s. No head solution or fault leakage.")}</p>
 <p>${t("Δg на поверхности относительно горизонтального разреза с границами 22 и 86 м и плотностями 2100, 2250 и 2700 кг/м³. Модель состоит из 200 вертикальных столбцов, бесконечных вдоль простирания. За пределами профиля контраст нулевой. Значения на краях зависят от этого допущения.", "Surface Δg relative to flat interfaces at 22 and 86 m with densities 2100, 2250 and 2700 kg/m³. 200 vertical columns of infinite strike, zero contrast outside the profile. End effects depend on this assumption.")}</p>
 <a href="https://www.aqion.de/site/194">aqion ↗</a> · <a href="https://www.pygimli.org/_modules/pygimli/physics/petro/resistivity/">Archie ↗</a> · <a href="https://gpg.geosci.xyz/content/gravity/gravity_basics.html">GeoSci ↗</a> · <a href="https://opentextbc.ca/physicalgeology2ed/chapter/8-2-relative-dating-methods/">Physical Geology ↗</a></details>
 <div class="earthActions"><button id="saveBasin">↓ ${t("Модель JSON", "Model JSON")}</button><button id="loadBasin">↑ ${t("Открыть JSON", "Open JSON")}</button><input type="file" hidden id="basinFile" accept=".json"><button id="surveyCSV">↓ ${t("Профиль CSV", "Profile CSV")}</button><button id="curveCSV">↓ ${t("ВЭЗ и МТ · CSV", "VES & MT · CSV")}</button></div><p id="basinStatus" role="status"></p></section>`;
  const controls = root.querySelectorAll<HTMLInputElement>("[data-param]");
  const buttons = root.querySelectorAll<HTMLButtonElement>("[data-stage]");
  let linked = false;
  function redraw() {
    stopTraverse();
    if (
      applied &&
      (applied.brine !== b.brine || applied.reaction !== b.reaction)
    )
      get("#coReceipt").hidden = true;
    try {
      localStorage.setItem(fileType, JSON.stringify(b));
      localStorage.setItem(fileType + "-reference", JSON.stringify(snapshot));
    } catch {
      get("#basinStatus").textContent = t(
        "Автосохранение недоступно. Скачайте JSON.",
        "Autosave unavailable. Download JSON.",
      );
    }
    get(".rockKey span").hidden = stage !== 3;
    const mixButton = get("#mixWater") as HTMLButtonElement;
    mixButton.disabled = !snapshot;
    get("#mixStatus").textContent = "";
    if (snapshot) {
      const fit = matchWater(b, snapshot);
      if (b.brine === fit.brine) {
        get("#mixStatus").textContent =
          (fit.reachable
            ? t("Лучшее совпадение с шагом 1%.", "Best match on a 1% grid.")
            : t(
                "Эталон за пределами доступных смесей.",
                "Reference outside mixing range.",
              )) +
          " " +
          t("Расхождение по ρ", "Relative ρ error") +
          " = " +
          fmt(fit.error * 100) +
          "%.";
      }
    }
    const expanded =
      root.querySelector<HTMLDetailsElement>(".soundings details")?.open;

    for (const input of controls) {
      const key = input.dataset.param as Parameter;
      input.value = String(b[key]);
      const value =
        (key === "reaction" ? b[key] / 10 : b[key]) + " " + fields[key][1];
      get("#out-" + key).textContent = value;
      input.setAttribute("aria-valuetext", value);
    }
    buttons.forEach((el, i) =>
      el.setAttribute("aria-pressed", String(i === stage)),
    );
    get("#stageNote").textContent =
      stage === 1 && !b.offset
        ? t(
            "Смещение отключено. Измените амплитуду складки или опустите восточный блок.",
            "No throw. Adjust fold amplitude or lower the eastern block.",
          )
        : notes[stage];
    get("#basinScene").innerHTML = scene(b, stage, g, reference, t);
    const x = b.station,
      now = response(b),
      { layers: l, sand: r } = now;
    const prior = snapshot ? response(snapshot) : undefined;
    const at = x / 5;
    get("#pinned").innerHTML = snapshot
      ? `<div class="pinnedKey"><span>━ ${t("Текущая", "Current")} · x = ${x} ${m}</span><span>┄ ${t("Эталон сравнения", "Pinned")} · x = ${snapshot.station} ${m}</span><button id="undoPin">${t("Вернуть модель", "Restore")}</button><button id="unpin">${t("Убрать сравнение", "Unpin")}</button></div>`
      : "";
    if (snapshot) {
      get("#undoPin").onclick = () => {
        b = { ...snapshot! };
        refresh();
      };
      get("#unpin").onclick = () => {
        snapshot = null;
        reference = null;
        redraw();
      };
    }
    const rockNames = [
      t("Гравий", "Gravel"),
      t("Песчаник", "Sandstone"),
      t("Гранит", "Granite"),
    ];
    const table = (labels: string[], rows: string[][]) =>
      `<div class="earthScroll"><table><thead><tr>${labels.map((n) => `<th>${n}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    const summary = (pairs: [string, string][]) =>
      `<dl class="worldData">${pairs.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
    const depth = (v: number) => fmt(v) + " " + m;
    const layerTop = stage === 0 ? 22 : stage === 1 ? l.roof : l.top;
    get("#log").innerHTML =
      stage < 3
        ? summary([
            [t("Кровля песка", "Sand roof"), depth(layerTop)],
            [t("Мощность", "Thickness"), depth(stage < 2 ? b.thickness : l.h)],
            [t("Размыто", "Removed"), depth(stage < 2 ? 0 : l.removed)],
          ])
        : `<div class="logHeader"><h3>${t("Скважина", "Borehole")} · ${x} ${m}</h3><b id="gravityAt">Δg = ${g[at].toFixed(4)} mGal</b></div>` +
          table(
            [
              t("Порода", "Unit"),
              "z · " + m,
              "ρ · " + ohm,
              t("кг/м³", "kg/m³"),
            ],
            rockNames.map((n, i) => [
              n,
              [
                "0–" + fmt(l.top),
                fmt(l.top) + "–" + fmt(l.bed),
                fmt(l.bed) + "–∞",
              ][i],
              fmt(now.electric[i]),
              fmt([2100, r.density, 2700][i]),
            ]),
          );
    if (stage === 3 && snapshot && prior && reference) {
      const rows: [string, number, number][] = [
        [
          t("Цемент до реакции, %", "Initial cement, %"),
          b.cement,
          snapshot.cement,
        ],
        [
          t("Раствор 25 ммоль/л, %", "25 mmol/L mix, %"),
          b.brine,
          snapshot.brine,
        ],
        [t("Песчаник, м", "Sandstone, m"), l.h, prior.layers.h],
        [t("Пористость, %", "Porosity, %"), 100 * r.phi, 100 * prior.sand.phi],
        ["σw · " + t("См/м", "S/m"), r.conductivity, prior.sand.conductivity],
        ["ρ · " + ohm, r.rho, prior.sand.rho],
        [
          t("Плотность, кг/м³", "Density, kg/m³"),
          r.density,
          prior.sand.density,
        ],
        ["Q/b · " + t("м²/сут", "m²/d"), now.discharge, prior.discharge],
        ["Δg · mGal", g[at], reference[snapshot.station / 5]],
        ["DC 100 " + m + " · " + ohm, now.ves[16], prior.ves[16]],
        ["MT 100 " + hz + " · " + ohm, now.mt[16].rho, prior.mt[16].rho],
      ];
      get("#log").insertAdjacentHTML(
        "beforeend",
        `<div class="logHeader"><h3>${t("Изменения относительно эталона", "Changes from reference")}</h3></div>` +
          table(
            [
              t("Параметр", "Property"),
              t("Эталон", "Pinned"),
              t("Сейчас", "Now"),
              t("Δ (для % в п.п.)", "Δ (pp for %)"),
            ],
            rows.map(([n, v, u]) => [
              n,
              Number(u.toPrecision(6)).toString(),
              Number(v.toPrecision(6)).toString(),
              (v > u ? "+" : "") + fmt(v - u),
            ]),
          ),
      );
    }
    get("#derived").innerHTML =
      stage === 3
        ? `<section class="linksEarth"><div><small><i></i>${t("Петрофизика", "Petrophysics")}</small><h2>${t("Песчаник", "Sandstone")}</h2>
 <p>${t("Кальцит заполняет промежутки между зёрнами кварца. Чем меньше связанных пор, тем труднее току пройти через воду.", "Calcite fills pores between quartz grains. Fewer connected pores make electrical conduction through water harder.")}</p>
 ${summary([
   [t("Сохранилось", "Thickness"), depth(l.h)],
   [t("Размыто", "Removed"), depth(l.removed)],
   [t("Пористость", "Porosity"), fmt(r.phi * 100) + "%"],
   [t("Кальцит", "Calcite"), fmt(now.calcite / 1000) + t(" т/м²", " t/m²")],
   [t("Поровая вода", "Water volume"), fmt(now.water) + t(" м³/м²", " m³/m²")],
   [
     t("Расход на метр", "Flow per metre"),
     fmt(now.discharge) + t(" м²/сут", " m²/d"),
   ],
 ])}
 <a href="#atlas-quartz">${t("Кварц", "Quartz")} →</a> · <a href="#atlas-calcite">${t("Кальцит", "Calcite")} →</a></div>
 <div><small><i></i>${t("Геохимия", "Geochemistry")}</small><h2>${t("Поровый раствор", "Pore fluid")}</h2>
 <p>CaCO₃ + CO₂ + H₂O → Ca²⁺ + 2HCO₃⁻</p>
 <p>${t("Концентрации в ммоль/л. При растворении кальцита к исходной смеси добавляются кальций и гидрокарбонат.", "Concentrations in mmol/L. Dissolution adds calcium and bicarbonate to the initial mixture.")}</p>
 ${summary([
   ["Na⁺", fmt(r.ions.sodium)],
   ["Cl⁻", fmt(r.ions.chloride)],
   ["Ca²⁺", fmt(r.ions.calcium)],
   ["HCO₃⁻", fmt(r.ions.bicarbonate)],
   ["σw", fmt(r.conductivity) + t(" См/м", " S/m")],
   ["ρ = 1 / (σw φ²)", fmt(r.rho) + " " + ohm],
 ])}</div></section>
 <section class="soundings"><div class="earthHead"><h2>${t("Отклик колонки", "Column response")} · x = ${x} ${m}</h2><a id="openVES" href="#ves-basin">${t("Исследовать в ВЭЗ", "Explore in VES")} →</a></div>
 <p class="warning1d">${t("Расчёт 1D. Слои скважины мысленно продолжаются горизонтально. ", "1D approximation. Borehole layers extend horizontally. ")}${b.offset ? t("До разлома", "Distance to fault") + " " + depth(Math.abs(x - 400)) + "." : ""} ${t("Вблизи разлома и при больших разносах боковые изменения могут существенно повлиять на реальные данные.", "Near the fault or at long spacings lateral changes can substantially affect actual data.")}</p>
 <div class="linkedPlots">${plot(t("Веннер", "Wenner") + " · ρₐ (" + ohm + ", log)", now.ves, prior?.ves, spacings, "a · " + m)}${plot(
   t("МТ", "MT") + " · ρₐ (" + ohm + ", log)",
   now.mt.map((z) => z.rho),
   prior?.mt.map((z) => z.rho),
   frequencies,
   "f · " + hz,
 )}${plot(
   t("Фаза МТ", "MT phase") + " · φ (°)",
   now.mt.map((z) => z.phase),
   prior?.mt.map((z) => z.phase),
   frequencies,
   "f · " + hz,
 )}</div>
 ${table(
   [
     t("Модель", "Model"),
     "a = 100 " + m + " · " + ohm,
     "f = 100 " + hz + " · " + ohm,
     "φ · °",
   ],
   [now, ...(prior ? [prior] : [])].map((v, i) => [
     i ? t("Эталон сравнения", "Pinned") : t("Текущая", "Current"),
     fmt(v.ves[16]),
     fmt(v.mt[16].rho),
     fmt(v.mt[16].phase),
   ]),
 )}
 <details><summary>${t("Все значения ВЭЗ и МТ", "All VES and MT values")}</summary>${table(
   ["a · " + m, "ρₐ DC · " + ohm, "f · " + hz, "ρₐ MT · " + ohm, "φ · °"],
   spacings.map((p, i) =>
     [p, now.ves[i], frequencies[i], now.mt[i].rho, now.mt[i].phase].map(fmt),
   ),
 )}</details></section>
 <section class="ertLink"><h2>${t("Что меняет разлом?", "What changes at the fault?")}</h2><p>${t("Сопоставьте 2,5D электротомографию с локальными колонками. Окно длиной 120 м следует за скважиной. Для профиля через разлом перенесите скважину на 400 м.", "Compare 2.5D tomography with local columns. A 120 m window follows the borehole. Move to 400 m to straddle the fault.")}</p>
 <div class="earthActions"><button id="compareDC" aria-pressed="${linked}">${linked ? t("Отключить ЭРТ", "Turn off ERT") : t("Рассчитать ЭРТ", "Compute ERT")}</button><button id="atFault">x = 400 ${m}</button><a href="#ert">${t("Инверсия на примере блока", "Block inversion lab")} →</a></div><div id="compareResult"></div></section>`
        : `<button class="primary" id="present">${t("К современной модели и измерениям", "Present-day model and surveys")} →</button>`;
    if (stage === 3) {
      get("#compareDC").onclick = () => {
        linked = !linked;
        redraw();
        get("#compareDC").focus({ preventScroll: true });
      };
      get("#atFault").onclick = () => {
        linked = true;
        if (b.station === 400) redraw();
        else update("station", 400);
        get("#atFault").focus({ preventScroll: true });
      };
      if (linked) drawTraverse(get("#compareResult"), b, t);
    }
    if (expanded && stage === 3)
      (get(".soundings details") as HTMLDetailsElement).open = true;
    if (stage < 3)
      get("#present").onclick = () => {
        stage = 3;
        redraw();
        buttons[3].focus();
      };
    for (const sel of ["#surveyCSV", "#curveCSV"])
      (get(sel) as HTMLButtonElement).disabled = stage !== 3;
  }
  function refresh() {
    stage = 3;
    g = gravity(b);
    reference = snapshot ? gravity(snapshot) : null;
    redraw();
  }
  function update(key: Parameter, value: number) {
    if (value === b[key]) return;
    b[key] = value;
    if (!["station", "gradient", "brine"].includes(key)) g = gravity(b);
    if (["gradient", "brine", "reaction", "cement"].includes(key)) stage = 3;
    if (key === "erosion" && stage < 2) stage = 2;
    if (["offset", "fold"].includes(key) && stage === 0) stage = 1;
    redraw();
  }
  controls.forEach(
    (el) =>
      (el.oninput = () =>
        update(el.dataset.param as Parameter, el.valueAsNumber)),
  );
  buttons.forEach(
    (el, i) =>
      (el.onclick = () => {
        stage = i;
        redraw();
      }),
  );
  const panel = get("#basinScene");
  function move(e: PointerEvent) {
    const matrix = panel.querySelector("svg")?.getScreenCTM();
    if (!matrix) return;
    const { x } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    update("station", Math.max(0, Math.min(800, 5 * Math.round(x / 5))));
  }
  panel.onpointerdown = (e) => {
    panel.setPointerCapture(e.pointerId);
    move(e);
  };
  panel.onpointermove = (e) => {
    if (panel.hasPointerCapture(e.pointerId)) move(e);
  };
  get("#mixWater").onclick = () => {
    if (snapshot) {
      stage = 3;
      b.brine = matchWater(b, snapshot).brine;
      redraw();
    }
  };
  get("#pin").onclick = () => {
    snapshot = { ...b };
    reference = g.slice();
    stage = 3;
    redraw();
  };
  get("#resetEarth").onclick = () => {
    b = { ...base };
    snapshot = null;
    refresh();
  };
  get("#saveBasin").onclick = () =>
    download(
      "GeoLab-basin.json",
      JSON.stringify({ format: fileType, model: b, snapshot }, null, 2),
      "application/json",
    );
  const file = get("#basinFile") as HTMLInputElement;
  get("#loadBasin").onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files?.[0];
    if (!f) return;
    try {
      if (f.size > 8192 || !f.name.toLowerCase().endsWith(".json"))
        throw RangeError();
      const obj = JSON.parse(await f.text());
      if (!file.isConnected) return;
      if (obj.format !== fileType) throw RangeError();
      const checked = parseBasin(obj.model),
        ref = obj.snapshot === null ? null : parseBasin(obj.snapshot);
      b = checked;
      snapshot = ref;
      refresh();
      get("#basinStatus").textContent = t("Модель загружена", "Model loaded");
    } catch {
      if (file.isConnected)
        get("#basinStatus").textContent = t(
          "Нужен корректный проект geolab-basin/1 до 8 КиБ",
          "Expected a valid geolab-basin/1 file up to 8 KiB",
        );
    }
    file.value = "";
  };
  get("#surveyCSV").onclick = () =>
    download(
      "GeoLab-profile.csv",
      "x_m,top_m,base_m,h_sand_m,rho_sand_ohm_m,bulk_kg_m3,water_m3_m2,dg_mGal\n" +
        stations
          .map((x, i) => {
            const c = column(b, x);
            return [
              x,
              c.layers.top,
              c.layers.bed,
              c.layers.h,
              c.sand.rho,
              c.sand.density,
              c.water,
              g[i],
            ].join(",");
          })
          .join("\n"),
      "text/csv",
    );
  get("#curveCSV").onclick = () => {
    const c = response(b);
    download(
      "GeoLab-column.csv",
      "x_m,a_m,DC_ohm_m,f_Hz,MT_ohm_m,phase_deg\n" +
        spacings
          .map((v, i) =>
            [
              b.station,
              v,
              c.ves[i],
              frequencies[i],
              c.mt[i].rho,
              c.mt[i].phase,
            ].join(","),
          )
          .join("\n"),
      "text/csv",
    );
  };
  if (applied) {
    get("#coReceipt").hidden = false;
    get("#coReceipt span").textContent =
      t("Применён расчёт кальцита", "Calcite model applied") +
      " · " +
      b.reaction / 10 +
      " " +
      fields.reaction[1];
    get("#undoChem").onclick = () => {
      b.reaction = previous.reaction;
      b.brine = previous.brine;
      get("#coReceipt").hidden = true;
      refresh();
    };
  }
  redraw();
}

export function basinStation() {
  const b = read();
  return { x: b.station, model: column(b).electric };
}
