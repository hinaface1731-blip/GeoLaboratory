import { bounds, column, type Basin } from "./basin";
import { readWorld } from "./spatial";
import { budget, duration, restore, timelineCSV, type Order } from "./history";
import { patterns, download } from "./earth";
import { playSweep } from "./basicView";
import "./history.css";
type T = (ru: string, en: string) => string;
const exaggeration = 1.6;
const z = (v: number) => +(v * exaggeration).toFixed(2);
const opposite = (o: Order) => (o === "fold" ? "fault" : "fold");
const sequence = (o: Order) =>
  ["start", "sand", o, opposite(o), "erosion", "cover"] as const;
type Phase = ReturnType<typeof sequence>[number];
type Probe = ReturnType<typeof restore>;

// Separate paths avoid interpolating across the discontinuity at E400.
function transect(
  b: Basin,
  time: number,
  order: Order,
  caption: string,
  unit: string,
) {
  const well = restore(b, b.station, time, order);
  const half = (left: number) => {
    const points = Array.from({ length: 101 }, (_, i) => {
      const x = left + i * 4;
      const probe = !left && x === 400 ? 400 - 1e-8 : x;
      return { x, ...restore(b, probe, time, order) };
    });
    type Depth = (s: Probe) => number;
    const trace = (fn: Depth) => points.map((s) => s.x + "," + z(fn(s)));
    const fill = (a: Depth, c: Depth, texture: string) =>
      `<path d="M${trace(a).join("L")}L${trace(c).reverse().join("L")}Z" fill="url(#${texture})"/>`;
    const line = (fn: Depth, color: string, w = 1, dash = "") =>
      `<path fill="none" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash}" d="M${trace(fn).join("L")}"/>`;
    const bed: Depth = (s) => s.bed,
      top: Depth = (s) => s.top;
    return (
      fill(bed, () => 180, "granite") +
      fill(top, bed, "sand") +
      `<clipPath id="strata${left}"><path d="M${trace(top).join("L")}L${trace(bed).reverse().join("L")}Z"/></clipPath>
 <g clip-path="url(#strata${left})">${[1, 2, 3, 4, 6].map((i) => line((s) => s.bed - (i * b.thickness) / 7, "#428278")).join("")}
 ${line((s) => s.marker, "#fff8df", 6)}${line((s) => s.marker, "#933718", 3.4)}</g>` +
      (time > 4 ? fill((s) => s.surface, top, "gravel") : "") +
      line(bed, "#183c36", 2) +
      line(top, "#365449", 1.7) +
      (time > 3 && time <= 4
        ? line((s) => s.roof, "#ad4927", 2.5, "7 6")
        : "") +
      (time > 4 ? line((s) => s.surface, "#785839", 1.6) : "")
    );
  };
  const fault = restore(b, 400 - 1e-8, time, order);
  return `<svg role="img" aria-label="${caption}" viewBox="-61 -34 891 364">${patterns}
 <rect width="800" height="288" fill="#eef4ed"/>
 ${[0, 60, 120, 180].map((v) => `<path d="M-6 ${z(v)}H800" stroke="#bccbc4" stroke-dasharray="6 4"/><text x="-12" y="${z(v) + 6}" text-anchor="end">${v}</text>`).join("")}
 ${half(0)}${half(400)}
 ${well.throwNow ? `<path d="M400 ${z(fault.top)}V288" stroke="#fff3d4" stroke-width="7"/><path d="M400 ${z(fault.top)}V288" stroke="#983721" stroke-width="3"/><path d="M382 263v-34l-7 9m7-9 7 9m29-9v34l-7-9m7 9 7-9" stroke="#fff9df" fill="none" stroke-width="3"/>` : ""}
 <g transform="translate(${b.station},0)"><path d="M0 -6V288" stroke="white" stroke-width="6"/><path d="M0 -6V288" stroke="#102b26" stroke-width="2.6" stroke-dasharray="7 4"/><path d="M-10 -22H10L0 -5Z" fill="#173f39" />
 ${well.state === "present" ? `<circle cy="${z(well.marker)}" r="6" fill="#933718" stroke="#fff" stroke-width="3"/>` : ""}</g>
 ${[0, 200, 400, 600, 800].map((v) => `<text x="${v}" y="317" text-anchor="middle">${v}</text>`).join("")}
 <text x="-59" y="-16">z ↓ ${unit}</text><text x="-59" y="317">E →</text></svg>`;
}

function comparison(b: Basin, time: number, t: T) {
  const label = t("Глубина подошвы, м", "Base depth, m");
  const path = (order: Order) => {
    const pts = [0, 400]
      .map((left) =>
        Array.from({ length: 81 }, (_, i) => {
          const x = left + i * 5;
          const depth = restore(
            b,
            x === 400 && !left ? 400 - 1e-8 : x,
            time,
            order,
          ).bed;
          return x / 2 + "," + depth.toFixed(2);
        }).join("L"),
      )
      .join("L");
    return `<path d="M${pts}" fill="none" stroke="${order === "fold" ? "#205f53" : "#ae4020"}" stroke-width="${order === "fold" ? 4 : 2.5}" stroke-dasharray="${order === "fold" ? "" : "6 6"}"/>`;
  };
  return `<svg viewBox="-42 28 474 192" role="img" aria-label="${label}"><rect width="400" y="40" height="140" fill="#f3f5ef"/>
 ${[40, 110, 180].map((v) => `<text x="-6" y="${v + 5}" text-anchor="end">${v}</text><path d="M0 ${v}h400" stroke="#adbbb4"/>`).join("")}
 ${[0, 400, 800].map((v) => `<text x="${v / 2}" y="202" text-anchor="middle">${v}</text>`).join("")}
 <text x="-40" y="202">E</text>
 <path d="M${b.station / 2} 40V180" stroke="#153c31" stroke-dasharray="4 4"/>
 ${path("fold")}${path("fault")}</svg>`;
}

export function historyPage(root: HTMLElement, t: T) {
  const b = readWorld().basin;
  const initial = { ...b };
  const m = t("м", "m"),
    title = t("История разреза", "Basin history");
  document.title = title + " · GeoLab";
  const nf = new Intl.NumberFormat(t("ru", "en"), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const fmt = (v: number) => nf.format(v);
  let order: Order = "fold";
  const names: Record<Phase, string> = {
    start: t("Основание", "Basement"),
    sand: t("Осаждение", "Deposition"),
    fold: t("Складка", "Folding"),
    fault: t("Разлом", "Faulting"),
    erosion: t("Размыв", "Erosion"),
    cover: t("Покров", "Cover"),
  };
  const notes: Record<Phase, string> = {
    start: t(
      "Гранит уже существовал, когда на нём начал накапливаться песок. Нулевая отметка соответствует современной поверхности.",
      "Granite predates the sand. Zero marks the present surface throughout the sequence.",
    ),
    sand: t(
      "Следите за тонким красным прослоем. Это один и тот же горизонт во всех скважинах. Ниже лежат более древние осадки.",
      "Trace the red marker bed across the wells. The undisturbed sediment beneath it is older.",
    ),
    fold: t(
      "Сравните изгибы кровли и подошвы. Обе границы сдвигаются по вертикали одинаково, поэтому вертикальная мощность сохраняется.",
      "Compare the bends in the roof and base. Both move vertically together, preserving vertical thickness.",
    ),
    fault: t(
      "Восточный блок опускается. Сравните глубину одного прослоя по обе стороны разлома при E = 400 м.",
      "The east block drops. Compare the same marker on either side of the fault at E = 400 m.",
    ),
    erosion: t(
      "Пунктир восстанавливает прежнюю кровлю. Там, где размыв дошёл ниже красной линии, в скважине больше нет маркера.",
      "The dashed line restores the old roof. Wherever erosion cut below the red line, the well lost its marker.",
    ),
    cover: t(
      "Гравий перекрывает песчаник. Найдите места, где красный прослой обрывается у подошвы гравия. Проверьте смещение у разлома.",
      "Gravel buries the sandstone. Check for marker truncation under the gravel and displacement across the fault.",
    ),
  };
  const params = {
    station: t("Скважина E", "Well E"),
    thickness: t("Слой до деформации", "Initial sand thickness"),
    fold: t("Амплитуда складки", "Fold amplitude"),
    offset: t("Смещение блока", "Downthrow"),
    erosion: t("Глубина вреза", "Incision depth"),
  };
  type Key = keyof typeof params;
  const fields = Object.keys(params) as Key[];
  root.innerHTML = `<article class="wrap earth hist">
 <div class="earthHead"><div><small><i></i>${t("Полигон · Стратиграфия", "Basin · Stratigraphy")}</small><h1>${title}</h1></div>
 <div class="earthActions"><a href="#earth">← ${t("Бассейн", "Basin")}</a><a href="#volume">${t("3D и карты", "3D and maps")} →</a><button id="histCSV">↓ CSV</button></div></div>
 <div class="histBoard"><div class="histView">
 <div class="histHeader"><h2 id="histName"></h2><span>${t("По вертикали", "Vertical scale")} ×1.6</span></div>
 <div class="histPlot" id="histPlot" role="region" aria-label="${t("Профиль с прокруткой", "Scrollable profile")}" tabindex="0"></div>
 <div class="histScale"><span>${t("Нажмите на разрез, чтобы перенести скважину.", "Tap the section to move the well.")}</span><button id="histZoom" aria-pressed="false">${t("Увеличить", "Zoom in")}</button></div>
 <div class="histLegend">${[t("Гранит", "Granite"), t("Песчаник", "Sandstone"), t("Гравий", "Gravel"), t("Маркер", "Marker")].map((s) => `<span>${s}</span>`).join("")}</div>
 <div class="histTime"><button id="histPlay"></button><input id="histTime" type="range" min="0" max="${duration * 100}" value="500" aria-label="${t("Последовательность событий", "Event sequence")}"></div>
 <div class="histStops">${sequence(order)
   .map((_, i) => `<button data-event="${i}"></button>`)
   .join("")}</div>
 <p id="histNote"></p>
 </div>
 <aside class="histSettings"><h3>${t("Общая модель", "Shared model")}</h3>
 ${fields.map((k) => `<label for="hist-${k}">${params[k]}<output id="hv-${k}"></output></label><input id="hist-${k}" type="range" min="${bounds[k][0]}" max="${bounds[k][1]}" step="${bounds[k][2]}" value="${b[k]}">`).join("")}
 <button id="histUndo">${t("Вернуть исходные значения", "Restore initial values")}</button>
 <p id="histSave" role="status">${t("Изменения переходят в бассейн и 3D.", "Edits carry over to the basin and 3D.")}</p></aside></div>
 <div class="histStats" id="histStats"></div>
 <div class="histPair"><section>
 <small>${t("01 · Сравнение историй", "01 · Comparing histories")}</small>
 <h2>${t("Что произошло раньше?", "Which came first?")}</h2>
 <p>${t("Выберите первое событие после осаждения. Переключите порядок, затем сравните оба разреза на последнем этапе.", "Select the first event after deposition. Switch the order, then compare both sections at the last stage.")}</p>
 <div class="histChoice"><button data-order="fold"></button><button data-order="fault"></button><button id="histEnd">${t("К финалу", "Final stage")} →</button></div>
 <div class="histCaption">${t("Глубина подошвы, м", "Base depth, m")}<span>${t("Сначала складка", "Fold first")}</span><span>${t("Сначала разлом", "Fault first")}</span></div>
 <div id="histOverlay"></div><p id="histCompare"></p>
 <details><summary>${t("Почему так получается", "Why this works")}</summary><p>${t("Мы прибавляем к исходной глубине два вертикальных смещения. Их сумма одинакова в обоих порядках. В природе помогают слои, отложенные между событиями, и деформация самой плоскости разлома.", "Here two vertical displacements add in either order. In the field, look for beds deposited between the events or a folded fault plane.")}</p></details>
 </section><section>
 <small>${t("02 · Баланс разреза", "02 · Section budget")}</small>
 <h2>${t("Сколько песка исчезло?", "How much sand was lost?")}</h2>
 <div id="histBudget"></div>
 <p>${t("Профиль имеет длину 800 м. Умножьте площадь на 1 м вдоль простирания, чтобы получить объём в м³. Уплотнение не учитываем.", "Areas span the 800 m section. For one metre along strike these numbers give volumes in m³. Compaction is ignored.")}</p>
 <h3>${t("Можно ли судить по одной скважине?", "Can one well represent the section?")}</h3>
 <div id="histLocal"></div><p>${t("Сравните долю размытого слоя в двух точках. Перенос скважины не меняет общий баланс.", "Compare the fraction lost at two wells. Moving the well leaves the section budget unchanged.")}</p>
 <div class="histChoice"><button data-well="275">E 275 ${m}</button><button data-well="500">E 500 ${m}</button></div></section></div>
 <section class="histToday"><h2>${t("Скважина сегодня", "Present well")}</h2><p id="histToday"></p>
 <div class="earthActions"><a href="#atlas-water">${t("Вода и кальцит", "Water and calcite")} →</a><a href="#ves-basin">${t("Зондирование колонки", "Sound this column")} →</a></div></section>
 <section class="histTasks"><small>${t("Практикум · Три улики", "Practice · Three clues")}</small><h2>${t("Прочитайте разрез", "Read the section")}</h2><div id="histQuestions"></div><p role="status" id="histScore"></p></section>
 <details><summary>${t("Модель, ограничения и учебники", "Model, limits and textbooks")}</summary>
 <p>${t("Этапы показывают порядок событий. Их продолжительность условна. Глубина z направлена вниз. Расстояния по горизонтали даны в метрах. Вертикальная мощность на наклонном участке отличается от истинной. Маркер задан на 5/7 исходной мощности от подошвы.", "Stages show relative order with arbitrary durations. Depth z increases down. Horizontal distances are in metres. In dipping beds, vertical thickness differs from true thickness. The marker lies 5/7 of the initial thickness above the base.")}</p>
 <p>${t("Размыв срезает всё выше уровня 22 м с местным врезом у E = 305 м. Даже при нулевом врезе свод складки может быть срезан. Форма слоёв задана кинематически. Здесь нет расчёта напряжений, уплотнения и возраста. Для 3D добавляются рельеф и погружение на север.", "Erosion planes off material above 22 m with local incision near E = 305 m. Even with zero incision the fold crest can be truncated. Geometry is kinematic. Stress, compaction and ages are unspecified. The 3D model adds topography and northward plunge.")}</p>
 <p><a href="#basic-erosion">${t("Основы размыва", "Erosion basics")}</a> · <a href="https://opentextbc.ca/physicalgeology2ed/chapter/8-2-relative-dating-methods/">Earle §8.2</a> · <a href="https://pressbooks.openeducationalberta.ca/introductorystructuralgeology/">Waldron &amp; Snyder · Unconformities</a></p></details></article>`;
  const el = (id: string) => root.querySelector<HTMLElement>("#" + id)!;
  const input = (id: string) => el(id) as HTMLInputElement;
  const stops = root.querySelectorAll<HTMLButtonElement>("[data-event]");
  const orders = root.querySelectorAll<HTMLButtonElement>("[data-order]");
  const slider = input("histTime");
  const stop = playSweep(el("histPlay"), slider, draw, t, 18000);
  function draw() {
    const time = slider.valueAsNumber / 100;
    const current = Math.ceil(time);
    const phases = sequence(order);
    const phase = phases[current];
    const s = restore(b, b.station, time, order);
    const marker =
      s.state === "present"
        ? fmt(s.marker) + " " + m
        : s.state === "lost"
          ? t("Размыт", "Eroded")
          : t("Ещё нет", "Pending");
    const label = current + " / 5 · " + names[phase];
    const skip =
      (phase === "fold" && !b.fold) || (phase === "fault" && !b.offset);
    el("histName").textContent = label;
    el("histNote").textContent = skip
      ? t(
          "Амплитуда равна нулю. Увеличьте её, чтобы увидеть деформацию.",
          "Zero amplitude. Increase the value to see deformation.",
        )
      : notes[phase];
    slider.setAttribute(
      "aria-valuetext",
      current === 0
        ? label
        : label + " · " + Math.round((time - current + 1) * 100) + "%",
    );
    stops.forEach((v, i) => {
      v.textContent = names[phases[i]];
      v.setAttribute("aria-pressed", String(i === current));
    });
    el("histPlot").innerHTML = transect(
      b,
      time,
      order,
      label +
        ". E " +
        b.station +
        " " +
        m +
        ", " +
        t("маркер", "marker") +
        " " +
        marker,
      m,
    );
    const stats = [
      [t("Скважина", "Well"), "E " + b.station + " " + m],
      [t("Кровля", "Roof"), s.deposited ? fmt(s.top) + " " + m : "—"],
      [t("Подошва", "Base"), s.deposited ? fmt(s.bed) + " " + m : "—"],
      [t("Сохранилось", "Retained"), fmt(s.retained) + " " + m],
      [t("Размыто", "Removed"), fmt(s.removed) + " " + m],
      [t("Маркер", "Marker"), marker],
    ];
    el("histStats").innerHTML = stats
      .map(([name, value]) => `<div>${name}<b>${value}</b></div>`)
      .join("");
    const area = budget(b, time);
    const pct = area.deposited ? (100 * area.removed) / area.deposited : 0;
    el("histBudget").innerHTML =
      `<strong>${fmt(area.removed)} ${m}² · ${area.deposited ? fmt(pct) + " %" : "—"}</strong><div><i style="width:${pct}%"></i></div>${t("Осталось", "Remaining")} ${fmt(area.retained)} ${t("из", "of")} ${fmt(area.deposited)} ${m}²`;
    const lost = s.deposited ? (s.removed / s.deposited) * 100 : 0;
    el("histLocal").innerHTML =
      `E ${b.station} ${m} · ${fmt(s.removed)} ${m} · ${s.deposited ? fmt(lost) + " %" : "—"}<div><i style="width:${lost}%"></i></div>`;
    const alt = restore(b, b.station, time, opposite(order));
    const diff = Math.abs(alt.bed - s.bed);
    el("histOverlay").innerHTML = comparison(b, time, t);
    el("histCompare").textContent =
      t(
        "Разница глубин подошвы в скважине между двумя историями",
        "Difference in basal depth between the two histories at the well",
      ) +
      " · " +
      fmt(diff) +
      " " +
      m +
      ". " +
      (time >= 3
        ? t(
            "После обеих деформаций совпадает весь профиль.",
            "After both deformations the entire profiles coincide.",
          )
        : t(
            "Для сравнения попробуйте E = 500 м.",
            "Try E = 500 m for comparison.",
          ));
  }
  const jump = (n: number) => {
    stop();
    slider.valueAsNumber = n * 100;
    draw();
  };
  stops.forEach((v, i) => (v.onclick = () => jump(i)));
  orders.forEach(
    (v) =>
      (v.onclick = () => {
        order = v.dataset.order === "fold" ? "fold" : "fault";
        refresh();
        jump(2);
      }),
  );
  el("histEnd").onclick = () => jump(duration);
  slider.oninput = draw;
  function refresh() {
    fields.forEach((k) => {
      input("hist-" + k).valueAsNumber = b[k];
      el("hv-" + k).textContent = b[k] + " " + m;
    });
    orders.forEach((v, i) => {
      v.textContent =
        names[i ? "fault" : "fold"] + " → " + names[i ? "fold" : "fault"];
      v.setAttribute("aria-pressed", String(v.dataset.order === order));
    });
    const col = column(b);
    const water = col.water;
    el("histToday").textContent = t(
      `При E = ${b.station} м сохранилось ${fmt(col.layers.h)} м песчаника. При пористости ${fmt(100 * col.sand.phi)} % и полном насыщении в порах содержится ${fmt(water)} м³ воды на 1 м². Удельное сопротивление песчаника по закону Арчи составляет ${fmt(col.sand.rho)} Ом·м. Объём воды в порах не определяет дебит скважины.`,
      `At E = ${b.station} m, ${fmt(col.layers.h)} m of sandstone remain. With ${fmt(100 * col.sand.phi)}% porosity and full saturation, the pores hold ${fmt(water)} m³ of water per m². Archie’s law gives a sandstone resistivity of ${fmt(col.sand.rho)} Ω·m. Pore volume alone cannot predict well yield.`,
    );
  }
  function change() {
    stop();
    try {
      localStorage.setItem("geolab-basin/1", JSON.stringify(b));
    } catch {
      el("histSave").textContent = t(
        "Хранилище недоступно. Изменения останутся на этом экране.",
        "Storage unavailable. Edits are limited to this screen.",
      );
    }
    refresh();
    draw();
    const plot = el("histPlot");
    if (plot.classList.contains("enlarged"))
      plot.scrollLeft =
        ((b.station + 61) * plot.scrollWidth) / 891 - plot.clientWidth / 2;
  }
  fields.forEach(
    (k) =>
      (input("hist-" + k).oninput = () => {
        b[k] = input("hist-" + k).valueAsNumber;
        change();
      }),
  );
  root.querySelectorAll<HTMLButtonElement>("[data-well]").forEach(
    (v) =>
      (v.onclick = () => {
        b.station = Number(v.dataset.well);
        slider.valueAsNumber = duration * 100;
        change();
      }),
  );
  const zoom = el("histZoom");
  zoom.onclick = () => {
    const plot = el("histPlot");
    const on = plot.classList.toggle("enlarged");
    zoom.textContent = on
      ? t("Весь разрез", "Fit section")
      : t("Увеличить", "Zoom in");
    zoom.setAttribute("aria-pressed", String(on));
    plot.scrollLeft = on
      ? ((b.station + 61) * plot.scrollWidth) / 891 - plot.clientWidth / 2
      : 0;
  };
  el("histPlot").onclick = (e) => {
    const box = el("histPlot").querySelector("svg")!.getBoundingClientRect();
    b.station = Math.min(
      800,
      Math.max(
        0,
        5 * Math.round((((e.clientX - box.left) * 891) / box.width - 61) / 5),
      ),
    );
    change();
  };
  el("histUndo").onclick = () => {
    Object.assign(b, initial);
    change();
  };
  el("histCSV").onclick = () =>
    download(
      "GeoLab-history-" + order + ".csv",
      timelineCSV(b, order),
      "text/csv",
    );
  refresh();
  draw();
  practice(root, t, stop);
}
function practice(root: HTMLElement, t: T, stop: () => void) {
  const tasks = [
    {
      q: t(
        "Прослой смещён по разлому. Что старше?",
        "A fault offsets the marker. Which is older?",
      ),
      options: [t("Разлом", "Fault movement"), t("Прослой", "Marker bed")],
      right: 1,
      why: t(
        "Чтобы сместить прослой, он уже должен существовать. Это принцип пересечения.",
        "The bed had to exist before it could be displaced. This is cross-cutting.",
      ),
    },
    {
      q: t(
        "В двух скважинах маркер есть, а между ними его срезает подошва гравия. Почему?",
        "The marker ends against the gravel base on both sides of the channel. What explains this here?",
      ),
      options: [
        t("Размыв", "Erosion"),
        t("Перерыв до осаждения", "An earlier hiatus"),
      ],
      right: 0,
      why: t(
        "Маркер был непрерывен до вреза. В природе проверяют и первичное выклинивание слоя.",
        "The marker was initially continuous. In nature, also test for original pinch-out.",
      ),
    },
    {
      q: t(
        "Исчезло 20 м песчаника. Сколько длился перерыв?",
        "20 m of sandstone were removed. How long was the hiatus?",
      ),
      options: [t("2 млн лет", "2 Myr"), t("Данных мало", "Insufficient data")],
      right: 1,
      why: t(
        "Потеря мощности не задаёт скорость размыва или время без осаждения. Нужны независимые датировки.",
        "Missing thickness gives neither erosion rate nor time without deposition. Seek independent ages.",
      ),
    },
  ];
  const target = root.querySelector<HTMLElement>("#histQuestions")!;
  const passed = new Set<number>();
  const store = "geolab-history-clues/1";
  try {
    const data = JSON.parse(localStorage.getItem(store) ?? "[]");
    if (Array.isArray(data))
      tasks.forEach((_, i) => {
        if (data.includes(i)) passed.add(i);
      });
  } catch {
    /* untrusted or blocked storage */
  }
  const score = () => {
    root.querySelector("#histScore")!.textContent =
      t("Решено", "Solved") + " · " + passed.size + " / " + tasks.length;
  };
  score();
  target.innerHTML = tasks
    .map(
      (v, i) =>
        `<section><h3>${i + 1}. ${v.q}</h3><div>${v.options.map((s) => `<button>${s}</button>`).join("")}</div><p role="status"></p></section>`,
    )
    .join("");
  target.querySelectorAll("section").forEach((panel, i) => {
    const buttons = panel.querySelectorAll("button");
    buttons.forEach(
      (button, j) =>
        (button.onclick = () => {
          stop();
          const right = j === tasks[i].right;
          if (right) {
            passed.add(i);
            try {
              localStorage.setItem(store, JSON.stringify([...passed]));
            } catch {
              /* in-memory progress */
            }
          }
          buttons.forEach((btn) =>
            btn.setAttribute("aria-pressed", String(btn === button)),
          );
          panel.querySelector("p")!.textContent =
            (right
              ? t("Верно. ", "Correct. ")
              : t("Проверьте ещё раз. ", "Try again. ")) + tasks[i].why;
          score();
        }),
    );
  });
}
