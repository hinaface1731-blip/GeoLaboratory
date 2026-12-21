import { archie, plug, laminate } from "./specimen";
import { readWorld } from "./spatial";
import { rock } from "./basin";
import "./specimen.css";
export type Translate = (ru: string, en: string) => string;
const f = (n: number) => Number(n.toPrecision(4)).toString();
export function circuit(u: number, r: number, t: Translate) {
  const volt = t("В", "V"),
    amp = t("А", "A"),
    i = u / r;
  return `<svg class="ohmWire" viewBox="0 0 352 176" role="img" aria-label="${t("Амперметр включён последовательно, вольтметр параллельно сопротивлению", "Ammeter in series, voltmeter across the resistance")}">
 <g stroke="#235b50" stroke-width="2.4" fill="none"><path d="M37 78V38H320V150H37V94M177 38V106H295V38"/><path d="M17 78H57M26 94H48" stroke-width="4"/><g fill="#fff"><circle cx="103" cy="38" r="20"/><circle cx="236" cy="106" r="20"/></g><rect x="198" y="24" width="76" height="28" fill="#efd5ad" stroke="#98512d"/></g>
 <path d="M135 31l14 7-14 7z" fill="#a34427"/>
 <g fill="#193e36" font-family="IBM Plex Mono, monospace" font-size="15" text-anchor="middle">
 <text x="103" y="43">A</text><text x="236" y="111">V</text><text x="236" y="43">${f(r)} Ω</text><text x="103" y="81">${f(i)} ${amp}</text><text x="236" y="143">${u} ${volt}</text><text x="13" y="71">+</text><text x="13" y="104">−</text><text x="75" y="126">${u} ${volt}</text></g>
 <g fill="#193e36"><circle cx="177" cy="38" r="4"/><circle cx="295" cy="38" r="4"/></g></svg>`;
}
function section(length: number, area: number, wet: number, t: Translate) {
  const L = length * 9,
    r = Math.sqrt(area / Math.PI) * 16,
    x = 212 - L / 2,
    end = x + L;
  return `<svg viewBox="0 0 424 264" role="img" aria-label="${t("Цилиндрический образец между контактами. Размеры в сантиметрах.", "Cylindrical sample between electrodes. Dimensions in cm.")}">
 <defs>
 <linearGradient id="lith" x2="0" y2="1"><stop stop-color="#f9d5a5"/><stop offset=".32" stop-color="#e7ae70"/><stop offset=".8" stop-color="#b9703d"/><stop offset="1" stop-color="#845030"/></linearGradient>
 <pattern id="sand" width="37" height="29" patternUnits="userSpaceOnUse"><path d="M0 4L37 1M0 19L37 16" stroke="#804525" opacity=".27"/><path d="M2 8l6 1M23 23l4 2M29 9l4 1M13 16h4" stroke="#673b2c" opacity=".5" stroke-width="1.7"/><path d="M17 4l4 1M7 23l4 1M29 16l4-1" stroke="#fff4d8" stroke-width="2.7"/></pattern>
 </defs>
 <path d="M14 137H410" stroke="#184c41" stroke-width="4"/>
 <path d="M${x} 60V29H${end}V60" fill="none" stroke="#57756a" stroke-dasharray="3 2"/>
 <g font-size="16" text-anchor="middle" fill="#1b433d" font-family="IBM Plex Mono,monospace">
 <text x="212" y="20">L = ${length} ${t("см", "cm")}</text>
 <text x="212" y="252">S = ${area} ${t("см²", "cm²")}</text></g>
 <g transform="translate(0 137)">
 <ellipse cx="${x - 6}" rx="${0.32 * r}" ry="${r + 2}" fill="#536866"/>
 ${["url(#lith)", "url(#sand)"].map((fill) => `<path fill="${fill}" d="M${x} ${-r}h${L}v${2 * r}h${-L}a${r * 0.32} ${r} 0 0 1 0 ${-2 * r}"/>`).join("")}
 <ellipse cx="${end + 6}" rx="${0.32 * r}" ry="${r + 2}" fill="#536866"/>
 <ellipse cx="${end}" rx="${0.32 * r}" ry="${r}" fill="#f3c383" stroke="#9e542d"/>
 <ellipse cx="${end}" rx="${0.32 * r}" ry="${r}" fill="url(#sand)"/>
 <ellipse cx="${end}" rx="${0.32 * r}" ry="${r}" fill="#197b99" opacity="${0.36 * wet}"/>
 <path d="M${end} 0H411" stroke="#184c41" stroke-width="4"/>
 <path fill="#9e4523" d="M29 -8l16 8-16 8zM380 -8l16 8-16 8z"/>
 </g></svg>`;
}
export function specimenPage(root: HTMLElement, t: Translate) {
  const photos = [
    {
      src: "/sandstone/outcrop.jpg",
      file: "Logan_Formation_Cross_Bedding_Scour.jpg",
      label: t("Обнажение", "Outcrop"),
      title: t("Где оборвались слои?", "Where do the beds end?"),
      place: t("Формация Логан · Огайо, США", "Logan Formation · Ohio, USA"),
      alt: t(
        "Молоток у наклонных слойков песчаника над неровным контактом",
        "Rock hammer beside inclined sandstone laminae and a wavy contact",
      ),
      note: t(
        "Начните у нижнего конца рукоятки. Проследите тонкие тёмные полоски вправо. Часть из них обрывается у неровной границы.",
        "Start below the hammer handle. Follow the fine dark bands to the right. Some terminate at an irregular surface.",
      ),
      why: t(
        "Поток размыл старые отложения. Следующая порция осадка заполнила углубление. Наклон отдельных слойков может возникнуть при осаждении песка, без наклона всей толщи.",
        "Flow scoured older sediment. Later sediment filled the hollow. Inclined laminae can form as sand is deposited, without tilting the entire succession.",
      ),
      mark: "M278 368 Q350 361 426 349 M302 428 Q386 421 486 407",
      box: "0 0 640 505",
    },
    {
      src: "/sandstone/grains.jpg",
      file: "CoralPinkSandDunesSand.JPG",
      label: t("Зёрна", "Grains"),
      title: t(
        "Сколько зёрен в миллиметре?",
        "How many grains fit in a millimetre?",
      ),
      place: t(
        "Дюны Корал-Пинк · Юта, США",
        "Coral Pink Sand Dunes · Utah, USA",
      ),
      alt: t(
        "Увеличенные оранжевые песчинки с линейкой 1 мм",
        "Orange sand grains with a 1 mm scale bar",
      ),
      note: t(
        "Сравните ширину нескольких песчинок с линейкой справа внизу. Укажите диапазон размеров, который видите.",
        "Compare several grain widths with the scale at lower right. Estimate a range rather than a single diameter.",
      ),
      why: t(
        "Между зёрнами остаётся пространство. Если поры связаны и заполнены электролитом, ионы могут переносить ток через породу. По одному виду поверхности нельзя установить объёмную пористость.",
        "Connected pores filled with electrolyte can conduct current through the rock. A surface view alone cannot establish bulk porosity.",
      ),
      mark: "M412 425H604V476H412Z",
      box: "0 0 640 480",
    },
    {
      src: "/sandstone/slab.jpg",
      file: "USDA_Mineral_Sandstone_93c3955.jpg",
      label: t("Срез", "Slab"),
      title: t("По какой оси измерять?", "Which direction to measure?"),
      place: t("Песчаник · коллекция USDA", "Sandstone · USDA collection"),
      alt: t(
        "Круглый срез песчаника с полосами разных оттенков",
        "Circular sandstone slab with bands of different colours",
      ),
      note: t(
        "Сравните направление полос в верхней и средней части среза. Представьте два керна, отобранных вдоль и поперёк слоёв.",
        "Compare the bands at the top and centre. Imagine plugs cut parallel and perpendicular to the beds.",
      ),
      why: t(
        "При токе вдоль слоёв проводящие прослои дают параллельные пути. Поперёк слоёв ток пересекает их последовательно. Разницу можно проверить на двух ориентированных образцах. Цвет не даёт значения сопротивления.",
        "For current parallel to bedding the layers provide parallel paths. Across bedding the current passes through them in series. Test this on two oriented plugs. Colour alone cannot determine resistivity.",
      ),
      mark: "M215 205H463M340 136V304",
      box: "0 0 640 436",
    },
  ];
  const sand = rock(readWorld().basin);
  const params = [
    ["len", t("Длина", "Length") + " L", 5, 30, 10, t("см", "cm")],
    ["area", t("Площадь", "Area") + " S", 5, 60, 20, t("см²", "cm²")],
    ["volts", t("Напряжение", "Voltage") + " U", 1, 48, 24, t("В", "V")],
    [
      "rho",
      t("Удельное сопротивление", "Resistivity") + " ρ",
      1,
      500,
      100,
      "Ω·m",
    ],
    [
      "sat",
      t("Водонасыщенность", "Water saturation") + " Sw",
      20,
      100,
      100,
      "%",
    ],
  ] as const;
  root.innerHTML = `<article class="wrap coreStudy earth"><a href="#lab0">← ${t("Закон Ома", "Ohm’s law")}</a>
 <h1>${t("От обнажения до керна", "From outcrop to core")}</h1>
 <div class="scales"><figure id="scalePhoto"></figure>
 <div class="scaleCopy"><div class="scaleTabs">${photos.map((item, k) => `<button data-scale="${k}">${item.label}</button>`).join("")}</div>
 <div id="look"></div><button id="mark"></button><p id="why"></p></div></div>
 <p class="scaleNote">${t("Три фотографии показывают разные объекты. Числа ниже относятся к модельному цилиндру.", "The three photographs show different objects. Values below describe a model cylinder.")}</p>
 <div class="earthHead"><h2>${t("Что меняет сопротивление?", "What changes resistance?")}</h2><button id="plugReset">${t("Сбросить опыт", "Reset experiment")}</button></div>
 <div class="plugBench"><div class="plugControls">
 <label>${t("Материал", "Material")}<select id="material"><option>${t("Однородный образец", "Uniform sample")}</option><option>${t("Песчаник полигона", "Basin sandstone")}</option></select></label>
 ${params.map(([id, name, min, max, value, unit]) => `<label id="label-${id}">${name}<output id="out-${id}"></output><input type="range" min="${min}" max="${max}" value="${value}" id="${id}" aria-label="${name}, ${unit}"></label>`).join("")}
 <div id="rockProps"></div></div>
 <div class="plugFigure"><div id="plugArt"></div><div class="plugValues" aria-live="polite"></div></div></div>
 <p id="calculation"></p>
 <p>${t("Однородный изотропный цилиндр. Ток направлен по оси, электроды полностью закрывают торцы, контакты идеальны. Синяя заливка торца условно показывает насыщение. Нагрев и поляризация исключены.", "Uniform isotropic cylinder. Axial current, full-face electrodes and ideal contacts. Blue tint indicates saturation schematically. Heating and polarisation are omitted.")}</p>
 <div class="earthActions"><button id="fixPlug">${t("Записать измерение", "Record reading")}</button><button id="plugCSV" disabled>↓ CSV</button><button id="clearPlug" disabled>${t("Очистить журнал", "Clear log")}</button></div>
 <div class="earthScroll"><table id="readings"><thead><tr><th>L, cm</th><th>S, cm²</th><th>ρ, Ω·m</th><th>U, V</th><th>R, Ω</th><th>I, mA</th><th>P, mW</th></tr></thead><tbody></tbody></table></div>
 <h2>${t("Проверьте на двух образцах", "Test two samples")}</h2>
 <p>${t("Запишите исходное измерение. Удвойте длину до 20 см, затем площадь до 40 см². Какой параметр остался постоянным во всех трёх опытах при 24 В?", "Record the initial measurement. Double length to 20 cm, then area to 40 cm². Which property stayed constant throughout at 24 V?")}</p>
 <div class="earthActions">${["R", "ρ", "I"].map((k) => `<button data-plug="${k}">${k}</button>`).join("")}</div><p role="status" id="plugAnswer"></p>
 <h2>${t("Вдоль или поперёк слоёв?", "Along or across bedding?")}</h2>
 <p>${t("На срезе видны полосы. Проверим, как направление тока влияет на результат в идеальной пачке тонких слоёв. Зададим двум породам 100 и 400 Ом·м.", "The slab shows distinct bands. Test current direction in an ideal stack of thin beds. Assign the two rocks resistivities of 100 and 400 Ω·m.")}</p>
 <div class="laminate"><div id="laminateSketch"></div><div>
 <label>${t("Доля слоёв 100 Ом·м", "Fraction at 100 Ω·m")}<output id="part"></output><input id="layerFraction" type="range" min="0" max="100" value="50"></label>
 <div id="layerRead" aria-live="polite"></div><p>ρ∥ = 1 / (f / ρ₁ + (1 − f) / ρ₂)<br>ρ⊥ = fρ₁ + (1 − f)ρ₂<br>λ = √(ρ⊥ / ρ∥)</p></div></div>
 <p>${t("При равной мощности слоёв вдоль напластования получаем 160 Ом·м, поперёк — 250 Ом·м. Уберите один тип слоёв. Почему коэффициент анизотропии стал равен единице?", "For equal thicknesses the parallel value is 160 Ω·m and the normal value is 250 Ω·m. Remove one rock type. Why does the anisotropy coefficient become one?")}</p>
 <div class="earthHead"><a href="#atlas-water">${t("Кальцит и вода","Calcite and water")} →</a><a href="#earth">${t("Изменить состав воды на полигоне", "Adjust basin water chemistry")} →</a><a href="#array">${t("Перейти к электродам", "Explore electrodes")} →</a></div>
 </article>`;
  const get = <T extends HTMLElement = HTMLInputElement>(id: string) =>
    root.querySelector<T>("#" + id)!;
  let index = 0,
    marked = false;
  const buttons = root.querySelectorAll<HTMLButtonElement>("[data-scale]");
  function show() {
    const item = photos[index];
    buttons.forEach((b, k) =>
      b.setAttribute("aria-pressed", String(index === k)),
    );
    get("scalePhoto").innerHTML =
      `<div><img src="${item.src}" alt="${item.alt}"><svg aria-hidden="true" viewBox="${item.box}" preserveAspectRatio="none"><path d="${item.mark}" fill="none" stroke="#18342e" stroke-width="7"/><path d="${item.mark}" fill="none" stroke="#fff5a6" stroke-dasharray="12 5" stroke-width="4"/></svg></div>
 <figcaption>${item.place}<a href="https://commons.wikimedia.org/wiki/File:${item.file}">${index === 2 ? "Ken Hammond / USDA" : "Mark A. Wilson"} · PD ↗</a></figcaption>`;
    get("look").innerHTML =
      `<small>0${index + 1} / 03</small><h2>${item.title}</h2><p>${item.note}</p>`;
    get("why").textContent = item.why;
    marked = false;
    toggle();
  }
  function toggle() {
    get("scalePhoto").classList.toggle("marked", marked);
    get("why").hidden = !marked;
    get("mark").setAttribute("aria-expanded", String(marked));
    get("mark").textContent = marked
      ? t("Убрать разметку", "Hide overlay")
      : t("Показать разбор", "Show interpretation");
  }
  buttons.forEach(
    (b, k) =>
      (b.onclick = () => {
        index = k;
        show();
      }),
  );
  get("mark").onclick = () => {
    marked = !marked;
    toggle();
  };
  show();
  const mode = get<HTMLSelectElement>("material");
  let row: number[] = [],
    history: number[][] = [];
  function draw() {
    const [l, s, u, r, sw] = params.map(([id, , , , , unit]) => {
      const val = get(id).valueAsNumber;
      get("out-" + id).textContent = val + " " + unit;
      return val;
    });
    const wet = mode.selectedIndex === 1;
    get("label-sat").hidden = !wet;
    get("label-rho").hidden = wet;
    const rho = wet ? archie(1 / sand.conductivity, sand.phi, sw / 100) : r;
    get("rockProps").innerHTML = wet
      ? `φ = ${f(100 * sand.phi)}% · ρw = ${f(1 / sand.conductivity)} Ω·m<p>${t("Арчи для чистого песчаника. a = 1, m = n = 2. Состав воды и пористость взяты с полигона. Насыщение меняется только здесь. Глины и проводящие минералы ограничивают применимость.", "Archie for clean sandstone. a = 1, m = n = 2. Water and porosity come from the basin. Saturation is local. Clays and conductive minerals limit applicability.")}</p>`
      : "";
    const a = plug(u, l, s, rho);
    get("plugArt").innerHTML = section(l, s, wet ? sw / 100 : 0, t);
    row = [l, s, rho, u, a.resistance, a.i * 1000, a.p * 1000];
    root.querySelector(".plugValues")!.innerHTML = ["R", "I", "P"]
      .map(
        (key, i) =>
          `<div>${key} · ${["Ω", "mA", "mW"][i]}<strong>${f(row[4 + i])}</strong></div>`,
      )
      .join("");
    get("calculation").textContent =
      (wet ? "ρ = ρw / (φ² Sw²) = " + f(rho) + " Ω·m. " : "") +
      "R = ρL / S = " +
      f(rho) +
      " × " +
      f(a.length) +
      " / " +
      f(a.area) +
      " ≈ " +
      f(a.resistance) +
      " Ω. I = U / R. P = UI.";
  }
  params.forEach(([id]) => (get(id).oninput = draw));
  mode.onchange = draw;
  get("plugReset").onclick = () => {
    mode.selectedIndex = 0;
    params.forEach(([id, , , , v]) => (get(id).value = String(v)));
    get("plugAnswer").textContent = "";
    draw();
  };
  function log() {
    root.querySelector("#readings tbody")!.innerHTML = history
      .map(
        (r) =>
          "<tr>" + r.map((n) => "<td>" + f(n) + "</td>").join("") + "</tr>",
      )
      .join("");
    get("plugCSV").disabled = get("clearPlug").disabled = !history.length;
    get("readings").hidden = !history.length;
  }
  get("fixPlug").onclick = () => {
    history.push(row);
    log();
  };
  get("clearPlug").onclick = () => {
    history = [];
    log();
  };
  get("plugCSV").onclick = () => {
    const link = document.createElement("a");
    link.download = "plug.csv";
    link.href = URL.createObjectURL(
      new Blob(
        [
          [
            "length_cm,area_cm2,resistivity_ohm_m,U_V,R_ohm,I_mA,P_mW",
            ...history.map((a) => a.join(",")),
          ].join("\n"),
        ],
        { type: "text/csv" },
      ),
    );
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  };
  root
    .querySelectorAll<HTMLButtonElement>("[data-plug]")
    .forEach(
      (btn) =>
        (btn.onclick = () =>
          (get("plugAnswer").textContent =
            btn.dataset.plug === "ρ"
              ? t(
                  "Верно. ρ = 100 Ом·м во всех трёх опытах. R меняется от 5 до 10 кОм и обратно.",
                  "Correct. ρ is 100 Ω·m throughout. R goes from 5 to 10 kΩ and back.",
                )
              : t(
                  "Сравните первый и второй опыты. Удвоение длины удваивает R и вдвое уменьшает I.",
                  "Compare trials one and two. Doubling length doubles R and halves I.",
                ))),
    );
  function layers() {
    const fraction = get("layerFraction").valueAsNumber / 100;
    const a = laminate(100, 400, fraction);
    get("part").textContent = get("layerFraction").value + "%";
    get("layerRead").textContent =
      "ρ∥ = " +
      f(a.parallel) +
      " Ω·m · ρ⊥ = " +
      f(a.normal) +
      " Ω·m · λ = " +
      f(a.anisotropy);
    const caption = t(
      "Направление тока вдоль и поперёк напластования",
      "Current along and across bedding",
    );
    get("laminateSketch").innerHTML =
      `<svg viewBox="0 0 400 193" role="img" aria-label="${caption}">
 <defs><pattern id="bands" width="160" height="24" patternUnits="userSpaceOnUse"><rect width="160" height="24" fill="#cd8954"/><rect width="160" height="${fraction * 24}" fill="#f2dbae"/></pattern></defs>
 <g fill="url(#bands)"><rect x="15" y="24" width="160" height="120"/><rect x="225" y="24" width="160" height="120"/></g>
 <path stroke="#124b40" stroke-width="5" d="M29 84H157M305 35V127"/>
 <path fill="#124b40" d="M147 74l18 10-18 10ZM295 116l10 19 10-19Z"/>
 <g font-size="16" fill="#183c35" text-anchor="middle"><text x="95" y="171">∥ ${f(a.parallel)} Ω·m</text><text x="305" y="171">⊥ ${f(a.normal)} Ω·m</text></g></svg>`;
  }
  get("layerFraction").oninput = layers;
  layers();
  draw();
  log();
}
