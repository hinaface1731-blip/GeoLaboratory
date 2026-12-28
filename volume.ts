import { editModal, modalDensity } from "./modalDensity";
import { collection } from "./atlas";
import {
  recipeContrast,
  parseRecipe,
  savedRecipe,
  recipeKey,
  takeDensity,
} from "./mineralPhysics";
import { deepPanel } from "./deepPanel";
import { aquifer } from "./aquifer";
import { seismicPanel } from "./seismicPanel";
import { velocities, parseAcoustic } from "./acoustic";
import { base, bounds, parseBasin, type Parameter } from "./basin";
import {
  ranges,
  initialVolume,
  parseWorld,
  readWorld,
  fieldSolver,
  borehole,
  survey,
  worldFormat,
  Revisions,
  type World,
  type SpatialKey,
} from "./spatial";
import { drawBlock, camera, pigments } from "./block";
import { renderMap, fmt } from "./potentialMap";
import "./volume.css";
type Key = Parameter | SpatialKey;
type Translator = (ru: string, en: string) => string;
export function volumePage(root: HTMLElement, t: Translator) {
  let w = readWorld(),
    reference: World | null = null,
    grad = false;
  let acoustic = { ...velocities };
  try {
    acoustic = parseAcoustic(
      JSON.parse(localStorage.getItem("geolab-acoustic/1") ?? "null"),
    );
  } catch {
    /* defaults */
  }
  try {
    const raw = localStorage.getItem(worldFormat + "-reference");
    if (raw && raw !== "null") reference = parseWorld(JSON.parse(raw));
  } catch {
    /* ignore invalid comparison */
  }
  let recipe = savedRecipe(w.volume.contrast);
  const namesByKey = new Map(collection(t).map((s) => [s.key, s.name]));
  const state = () => ({ w, reference, acoustic, recipe });
  const history = new Revisions(state()),
    cam = { ...camera };
  const m = t("м", "m"),
    density = t("кг/м³", "kg/m³"),
    nT = t("нТл", "nT"),
    gal = t("мГал", "mGal");
  const names = [
    t("Гравий", "Gravel"),
    t("Песчаник", "Sandstone"),
    t("Гранит", "Granite"),
    t("Тело", "Source"),
  ];
  const labels: Record<Key, string> = {
    seal: t("Экв. длина барьера", "Barrier length"),
    station: t("Скважина E", "Well E"),
    line: t("Сечение N", "Section N"),
    relief: t("Рельеф", "Relief"),
    plunge: t("Погружение к северу", "Northward drop"),
    east: t("Центр E", "Centre E"),
    north: t("Центр N", "Centre N"),
    depth: t("Глубина от нуля", "Depth below datum"),
    radius: t("Радиус", "Radius"),
    bodyRho: t("Тело · Ω·м", "Source · Ω·m"),
    contrast: "Δρ · " + density,
    susceptibility: "χ · 10⁻³ SI",
    field: "F · " + nT,
    inclination: "I · °",
    declination: "D · °",
    remanence: "Mᵣ · 10⁻² A/m",
    remDip: "Iᵣ · °",
    remAzimuth: "Dᵣ · °",
    altitude: t("Высота датчика", "Sensor height"),
    separation: t("База градиента", "Sensor spacing"),
    thickness: t("Мощность до эрозии", "Original thickness"),
    fold: t("Складка", "Fold"),
    offset: t("Сброс", "Throw"),
    erosion: t("Срез", "Erosion"),
    cement: t("Цемент · %", "Cement · %"),
    brine: t("Доля рассола · %", "Brine · %"),
    reaction: t("Растворение · 0,1 моль/м³", "Dissolution · 0.1 mol/m³"),
    gradient: t("Градиент · ‰", "Gradient · ‰"),
  };
  const limits = { ...bounds, ...ranges };
  const control = (k: Key) => {
    const [min, max, step] = limits[k],
      attr = 'min="' + min + '" max="' + max + '" step="' + step + '"',
      title = labels[k] + (labels[k].includes("·") ? "" : " · " + m);
    return `<div class="vParam" id="row-${k}"><label for="num-${k}">${title}</label><input id="num-${k}" type="number" required ${attr}><input type="range" id="rng-${k}" aria-label="${title}" ${attr}></div>`;
  };
  const groups: Key[][] = [
    [
      "east",
      "north",
      "depth",
      "radius",
      "contrast",
      "susceptibility",
      "bodyRho",
    ],
    ["relief", "plunge", "thickness", "fold", "offset", "erosion"],
    [
      "field",
      "inclination",
      "declination",
      "remanence",
      "remDip",
      "remAzimuth",
      "altitude",
      "separation",
    ],
    ["cement", "brine", "reaction", "gradient", "seal"],
  ];
  const titles = [
    names[3],
    t("Слои", "Layers"),
    t("Съёмка", "Survey"),
    t("Вода", "Water"),
  ];
  const views = [
    t("Азимут камеры", "Orbit"),
    t("Наклон", "Tilt"),
    t("Масштаб", "Zoom"),
    t("Непрозрачность", "Opacity"),
  ];
  const lens = ["yaw", "pitch", "zoom", "opacity"] as const;
  root.innerHTML = `<section class="wrap earth volume">
 <div class="earthHead"><div><a href="#earth">← ${t("Осадочный бассейн", "Sedimentary basin")}</a><h1>${t("Объёмная модель", "3D basin model")}</h1></div>
 <div class="earthActions"><button id="vUndo">↶ ${t("Отменить", "Undo")}</button><button id="vRedo">↷ ${t("Вернуть", "Redo")}</button><button id="vReset">${t("Сбросить всё", "Reset all")}</button></div></div>
 <div class="vLayout"><div class="vPlate">
 <div class="vToolbar"><label><input id="cut" type="checkbox" checked> ${t("Сечение", "Section")}</label><span id="coords"></span><button id="vHome">${t("Исходный вид", "Reset view")}</button></div>
 <div class="vToolbar vViews">
 <select id="vPreset" aria-label="${t("Вид камеры","Camera view")}">${[t("Свободный вид","Orbit"), t("Сверху","Top"), t("Спереди","Front"), t("Вдоль профиля","Along profile"), t("Изометрия","Isometric")].map((s,i)=>`<option value="${i}">${s}</option>`).join("")}</select>
 <label>Z × <select id="vExaggeration"><option>1</option><option>1.5</option><option>2</option></select></label>
 <label><input id="vShow" type="checkbox" checked> ${t("Тело","Body")}</label>
 <label><input id="vLight" type="checkbox"> ${t("Лёгкий режим","Low detail")}</label></div>
 <canvas width="1800" height="1200" id="block" role="img" aria-label="${t("Геологический блок. Описание интервалов ниже.", "Geological block. Interval log below.")}"></canvas>
 <div class="vKey">${names.map((a, i) => '<span><i style="background:' + pigments[i] + '"></i>' + a + "</span>").join("")}</div>
 <div class="vCam">${lens.map((k, i) => `<label>${views[i]}<input id="${k}" type="range" min="${[-180, 0, 65, 0][i]}" max="${[180, 90, 180, 100][i]}"></label>`).join("")}</div>
 </div><div class="vTools"><div class="vPair">${control("station")}${control("line")}</div>
 <div class="vTabs">${titles.map((a, i) => `<button data-vtab="${i}" aria-pressed="${!i}">${a}</button>`).join("")}</div>
 ${groups.map((keys, i) => `<div id="tab${i}" ${i ? "hidden" : ""}>${i === 0 ? `<select id="shape" aria-label="${t("Форма", "Shape")}"><option value="sphere">${t("Сфера", "Sphere")}</option><option value="cylinder">${t("Бесконечный цилиндр N–S", "Infinite N–S cylinder")}</option></select>` : ""}${keys.map(control).join("")}</div>`).join("")}
 <div id="waterSummary"></div></div></div>
 <a id="vRecipe" href="#atlas-mix"></a><div class="earthActions vFiles"><button id="vSave">↓ JSON</button><button id="vOpen">↑ JSON</button><input type="file" id="vFile" hidden accept=".json"><button id="vPng">↓ 3D PNG</button><button id="vCsv">↓ ${t("Сетка", "Grid")} CSV</button><button id="vProfile">↓ ${t("Профиль", "Line")} CSV</button></div><div role="status" id="vStatus"></div>
 <div class="earthHead"><h2>${t("Поля источника", "Source fields")}</h2><div class="earthActions"><button id="vPin">${t("Запомнить профиль", "Pin profile")}</button><button hidden id="vClear">${t("Убрать сравнение", "Clear reference")}</button></div></div>
 <p>${t("Перетащите точку на карте или задайте координаты выше. На профиле под картой показан тот же ряд наблюдений с запада на восток.", "Drag on a map or enter coordinates above. Each profile follows the same survey line from west to east.")}</p>
 <div class="vToolbar"><select id="move" aria-label="${t("Двигать", "Move")}"><option>● ${t("Скважина", "Well")}</option><option>■ ${t("Источник", "Source")}</option></select><label><input type="checkbox" id="grad"> ${t("Градиенты вниз", "Downward gradients")}</label><span>800 × 400 ${m}</span></div>
 <div class="vMaps">${[t("Магнитное поле", "Magnetics"), t("Сила тяжести", "Gravity")].map((a, i) => `<article><h3>${a} <output id="reading${i}"></output></h3><canvas width="1280" height="1170" id="map${i}" role="img" aria-label="${a}"></canvas><div id="extreme${i}"></div><button id="mapSave${i}">↓ PNG</button></article>`).join("")}</div>
 <div id="comparison"></div>
 <section id="deepDC"></section><h2>${t("Скважина", "Well log")}</h2><p id="vWell"></p><div class="earthScroll"><table><thead><tr><th>${t("Порода", "Material")}</th><th>${t("От устья", "From collar")} · ${m}</th><th>${density}</th><th>Ω·m</th></tr></thead><tbody id="vLog"></tbody></table></div>
 <div class="earthHead"><h2>${t("Поток через разлом", "Flow across the fault")}</h2><button id="waterCsv">↓ ${t("Напор", "Head")} CSV</button></div>
 <div id="hydrograph"></div>
 <p>${t("В разделе «Вода» измените эквивалентную длину барьера. Она задаёт сопротивление разлома через длину песчаника с тем же сопротивлением потоку. На E = 400 м показаны обе стороны разлома. Скважина на границе принадлежит восточному блоку.", "Change the equivalent barrier length in Water. It is the length of sandstone with the same resistance to flow as the fault. Both sides appear at E = 400 m. A well on the boundary belongs to the eastern block.")}</p>
 <details><summary>${t("Условия фильтрации", "Flow assumptions")}</summary><p>${t("Напор справа равен нулю, слева задан средним градиентом на 800 м. В стационарной напорной модели расход сохраняется, локальная скорость меняется с мощностью. K = 10⁻⁵ м/с. Время переноса рассчитано по объёму пор при полной связности без дисперсии и сорбции. Концентрация хлорида однородна. Влияние плотности раствора на течение исключено.", "East head is zero, west head follows from mean gradient over 800 m. Steady confined flow conserves discharge. Local velocity varies with thickness. K = 10⁻⁵ m/s. Travel time uses connected pore volume without dispersion or sorption. Chloride concentration is uniform. Fluid density effects on flow are ignored.")}</p></details>
 <section id="acoustic"></section><h2>${t("Одна масса, два радиуса", "One mass, two radii")}</h2>
 <p>${t("Две сферы на одной глубине имеют одинаковую избыточную массу. Сравните их гравитационные профили и длину пересечения скважиной. Затем обнулите χ и остаточную намагниченность. Можно ли различить сферы по полям?", "Two spheres at the same depth have equal excess mass. Compare their gravity curves and drilling intercepts. Then set susceptibility and remanence to zero. Can the fields distinguish them?")}</p>
 <button id="equivalent">${t("Сравнить сферы 50 и 75 м", "Compare 50 and 75 m spheres")}</button>
 <button id="quietPair">${t("Обе сферы без намагниченности", "Both spheres unmagnetised")}</button><p id="answer"></p>
 <details open><summary>${t("Геометрия и границы расчёта", "Geometry and scope")}</summary>
 <p>${t("E на восток, N на север, глубина вниз от нулевой отметки. Поворот мышью меняет сторону отсечения. Центральное сечение N = 200 м совпадает с полигоном. Смещение слоёв к северной границе задано относительно центра. Вне центра рельеф меняет мощность покрова и отметку датчика.", "E east, N north, depth positive down from datum. Drag to orbit and change the cut side. N = 200 m reproduces the basin. Northward drop is measured from the centre to the north edge. Relief changes cover thickness and sensor elevation.")}</p>
 <p>${t("Карты показывают только вклад однородного тела в граните. Фоновые слои и притяжение рельефа исключены. I положительно вниз, D по часовой стрелке от севера. Учитывается размагничивание. ΔT = |F + B| − |F|. Градиент равен разности нижнего и верхнего показаний, делённой на базу. Пик поля может быть смещён от центра.", "Maps isolate the homogeneous source in granite. Background layers and terrain attraction are excluded. I is positive down, D clockwise from north. Demagnetisation is included. ΔT = |F + B| − |F|. Gradients use lower minus upper readings divided by spacing. Peaks can be displaced from the source.")}</p>
 <p>${t("Электрические расчёты на странице бассейна используют исходный разрез без глубинного тела. Здесь длинный профиль ЭРТ учитывает цилиндр на центральной линии. Вода меняет свойства песчаника. Сравнение профилей не выполняет совместную инверсию.", "Electrical solvers on the basin page use the original section without the deep source. Here the long ERT profile includes the cylinder on the central section. Water affects sandstone properties. Profile comparison performs no joint inversion.")}</p></details>
 </section>`;
  const get = <T extends HTMLElement = HTMLInputElement>(id: string) =>
    root.querySelector<T>("#" + id)!;
  const canvas = (id: string) => get<HTMLCanvasElement>(id);
  const shape = get<HTMLSelectElement>("shape"),
    status = get("vStatus");
  const scene = () => {
    const el=canvas("block"), width=cam.light?900:1800
    if(el.width!==width){el.width=width;el.height=width*2/3}
    drawBlock(el,w,cam,m)
  };
  const preset=get<HTMLSelectElement>("vPreset")
  preset.onchange=()=>{
    const [yaw,pitch]=[[camera.yaw,camera.pitch],[0,90],[0,0],[-90,0],[-45,35.26439]][preset.selectedIndex]
    Object.assign(cam,{yaw,pitch,zoom:100,cut:preset.selectedIndex===2})
    refresh()
  }
  get("vExaggeration").onchange=()=>{cam.vertical=Number(get("vExaggeration").value);scene()}
  get("vLight").onchange=()=>{cam.light=get("vLight").checked;scene()}
  get("vShow").onchange=()=>{cam.showBody=get("vShow").checked;scene()}
  let cacheKey = JSON.stringify(w.volume),
    grid = survey(w.volume),
    saved = reference ? survey(reference.volume) : undefined;
  const traces = seismicPanel(get("acoustic"), t, names, (a) => {
    acoustic = a;
    commit();
  });
  const updateDC = deepPanel(get("deepDC"), t, () => {
    w.volume.shape = "cylinder";
    w.volume.line = 200;
    commit();
  });
  let lastTrace = "";
  function refresh() {
    const modal = recipe && "kind" in recipe ? recipe : null;
    const link = get<HTMLAnchorElement>("vRecipe");
    link.href = modal ? "#atlas-rocks" : "#atlas-mix";
    link.onclick = () => {
      if (modal) editModal(modal);
    };
    link.textContent =
      recipe && recipeContrast(recipe) === w.volume.contrast
        ? "kind" in recipe
          ? "QAPF · " +
            modalDensity(recipe).ids.join(" / ") +
            " · φ " +
            recipe.porePercent +
            "% · " +
            t("Изменить состав", "Edit composition") +
            " →"
          : namesByKey.get(recipe.a) +
            " " +
            recipe.solidPercent +
            "% + " +
            namesByKey.get(recipe.b) +
            " " +
            (100 - recipe.solidPercent) +
            "% · φ " +
            recipe.porePercent +
            "% · " +
            t("Изменить состав", "Edit composition") +
            " →"
        : t(
            "Рассчитать плотность по минералам",
            "Calculate density from minerals",
          ) + " →";
    updateDC(w);
    get("answer").textContent = "";
    const {
      line,
      relief,
      plunge,
      shape: geometry,
      east,
      north,
      depth,
      radius,
      contrast,
    } = w.volume;
    const traceKey = JSON.stringify([
      acoustic,
      w.basin,
      line,
      relief,
      plunge,
      geometry,
      east,
      north,
      depth,
      radius,
      contrast,
    ]);
    if (traceKey !== lastTrace) {
      traces(w, acoustic);
      lastTrace = traceKey;
    }
    const { basin: b, volume: v } = w;
    const x = b.station,
      y = v.line;
    for (const k of Object.keys(limits) as Key[]) {
      for (const prefix of ["num-", "rng-"]) {
        const input = get(prefix + k);
        if (document.activeElement !== input || input.type === "range")
          input.value = String({ ...b, ...v }[k]);
      }
    }
    shape.value = v.shape;
    get("row-north").hidden = v.shape === "cylinder";
    get("coords").textContent = "E " + x + " · N " + y + " " + m;
    get("vUndo").disabled = !history.canUndo;
    get("vRedo").disabled = !history.canRedo;
    get("vClear").hidden = !reference;
    for (const key of lens) get(key).value = String(cam[key]);
    get("cut").checked = cam.cut;
    scene();
    const log = borehole(w),
      point = fieldSolver(v).sample(x, y);
    const flow = aquifer(w);
    const head = flow.profile[x / 5 + (x >= 400 ? 1 : 0)].head;
    const scale = flow.drop || 1;
    const path = flow.profile
      .map((e) => [42 + e.x * 0.6, 146 - (e.head / scale) * 115].join(","))
      .join(" ");
    const year = t("лет", "yr");
    get("hydrograph").innerHTML =
      `<svg role="img" aria-label="${t("Напор вдоль разреза", "Head along section")}" viewBox="0 0 560 184">
    <path d="M42 31H522M42 88H522M42 146H522" stroke="#bccbc4" fill="none"/>
    <path d="M282 18V146" stroke="#a34427" stroke-dasharray="4 4"/>
    <polyline points="${path}" fill="none" stroke="#205f53" stroke-width="3"/>
    <circle cx="${42 + x * 0.6}" cy="${146 - (head / scale) * 115}" r="5" fill="#222e2b"/>
    <g fill="#183c32" font-size="16"><text x="0" y="16">H, ${m}</text><text x="0" y="37">${fmt(scale)}</text><text x="9" y="150">0</text><text x="42" y="168">0</text><text x="266" y="168">400</text><text x="480" y="168">800 E</text></g></svg>
    <div><h3>${t("Напор у скважины", "Head at well")} · ${fmt(head)} ${m}</h3>
    <p>${t("Перекрытие пластов", "Overlap")} ${fmt(flow.overlap)} ${m} · ΔH ${fmt(flow.jump)} ${m}</p>
    <p>${t("Расход через полосу шириной 1 м", "Flow through a 1 m strip")} · ${fmt(flow.discharge * 86400)} ${t("м³/сут", "m³/day")}</p>
    <p>Cl⁻ · ${fmt(flow.chloride * 86400)} ${t("кг/сут", "kg/day")} · 800 ${m} → ${isFinite(flow.travel) ? fmt(flow.travel / 31557600) + " " + year : t("нет потока", "no flow")}</p></div>`;
    get("waterCsv").onclick = () =>
      download(
        "heads.csv",
        new Blob(
          [
            [
              "east_m,head_m,travel_s,Q_m3_per_s,chloride_kg_per_s",
              ...flow.profile.map((e) =>
                [
                  e.x,
                  e.head,
                  Number.isFinite(e.time) ? e.time : "",
                  flow.discharge,
                  flow.chloride,
                ].join(","),
              ),
            ].join("\n"),
          ],
          { type: "text/csv" },
        ),
      );
    get("vWell").textContent =
      "E " +
      x +
      " · N " +
      y +
      " · " +
      t("Отметка устья ", "Collar elevation ") +
      fmt(-log.surface) +
      " " +
      m +
      " · " +
      (log.hit
        ? t("Пересечение ", "Intercept ") +
          fmt(log.hit.bed - log.hit.top) +
          " " +
          m
        : t("Вне тела", "No intercept"));
    get("waterSummary").textContent =
      names[1] +
      " · φ " +
      fmt(log.sand.phi * 100) +
      "% · " +
      fmt(log.sand.rho) +
      " Ω·m · K i " +
      fmt(log.sand.q * 86400) +
      " " +
      t("м/сут", "m/day");
    get("vLog").innerHTML = log.intervals
      .map(
        (a) =>
          `<tr><td>${names[a.kind]}</td><td>${a.from.toFixed(2)} – ${a.to.toFixed(2)}</td><td>${fmt(a.density)}</td><td>${a.rho === null ? "—" : fmt(a.rho)}</td></tr>`,
      )
      .join("");
    if (cacheKey !== JSON.stringify(v)) {
      cacheKey = JSON.stringify(v);
      grid = survey(v);
    }
    const diff: string[] = [];
    const keys = grad
      ? (["gradT", "gradG"] as const)
      : (["delta", "g"] as const);
    keys.forEach((key, i) => {
      const unit = grad ? (i ? "E" : nT + "/" + m) : i ? gal : nT;
      const label = grad ? (i ? "∂g/∂z" : "∂T/∂z") : i ? "Δg" : "ΔT";
      renderMap(
        canvas("map" + i),
        w,
        grid,
        key,
        unit,
        label,
        point[key],
        saved,
      );
      get("reading" + i).textContent =
        t("У скважины ", "At well ") + fmt(point[key]) + " " + unit;
      const points = grid.map.flat();
      const peak = points.reduce((a, b) =>
        Math.abs(a[key]) >= Math.abs(b[key]) ? a : b,
      );
      get("extreme" + i).textContent =
        peak[key] === 0
          ? t("Нулевой сигнал", "Zero signal")
          : t("Сетка 10 м · max |", "10 m grid · max |") +
            label +
            "| = " +
            fmt(Math.abs(peak[key])) +
            " " +
            unit +
            " · E " +
            peak.x +
            " · N " +
            peak.y;
      if (saved) {
        const ref = saved;
        diff.push(
          label +
            " RMS " +
            fmt(
              Math.sqrt(
                grid.line.reduce(
                  (sum, a, j) => sum + (a[key] - ref.line[j][key]) ** 2,
                  0,
                ) / 81,
              ),
            ) +
            " " +
            unit,
        );
      }
    });
    get("comparison").textContent = reference
      ? t("Пунктир — исходный профиль", "Dashed reference") +
        " · N " +
        reference.volume.line +
        " · " +
        diff.join(" · ")
      : "";
  }
  function persist() {
    try {
      localStorage.setItem(recipeKey, JSON.stringify(recipe));
      localStorage.setItem("geolab-basin/1", JSON.stringify(w.basin));
      localStorage.setItem("geolab-acoustic/1", JSON.stringify(acoustic));
      localStorage.setItem(worldFormat, JSON.stringify(w.volume));
      localStorage.setItem(
        worldFormat + "-reference",
        JSON.stringify(reference),
      );
    } catch {
      status.textContent = t(
        "Автосохранение недоступно. Скачайте JSON.",
        "Autosave unavailable. Download JSON.",
      );
    }
  }
  function commit() {
    w = parseWorld(w);
    if (recipe && recipeContrast(recipe) !== w.volume.contrast) recipe = null;
    history.save(state());
    refresh();
    persist();
  }
  for (const k of Object.keys(limits) as Key[]) {
    for (const prefix of ["num-", "rng-"]) {
      const input = get(prefix + k);
      input.oninput = () => {
        if (!input.validity.valid) return;
        if (k in bounds) w.basin[k as Parameter] = input.valueAsNumber;
        else w.volume[k as SpatialKey] = input.valueAsNumber;
        refresh();
      };
      input.onchange = () => {
        if (!input.validity.valid)
          input.value = String({ ...w.basin, ...w.volume }[k]);
        commit();
      };
      input.onblur = () => {
        input.value = String({ ...w.basin, ...w.volume }[k]);
      };
    }
  }
  shape.onchange = () => {
    w.volume.shape = shape.value === "sphere" ? "sphere" : "cylinder";
    commit();
  };
  root.querySelectorAll<HTMLButtonElement>("[data-vtab]").forEach(
    (btn, i, all) =>
      (btn.onclick = () =>
        all.forEach((a, j) => {
          a.setAttribute("aria-pressed", String(i === j));
          get("tab" + j).hidden = i !== j;
        })),
  );
  for (const key of lens)
    get(key).oninput = () => {
      preset.selectedIndex=0;
      cam[key] = get(key).valueAsNumber;
      scene();
    };
  get("cut").onchange = () => {
    cam.cut = get("cut").checked;
    scene();
  };
  get("vHome").onclick = () => {
    preset.selectedIndex=0;
    Object.assign(cam, camera);
    get("vLight").checked=false;
    get("vShow").checked=true;
    get("vExaggeration").value="1";
    refresh();
  };
  get("vUndo").onclick = () => {
    ({ w, reference, acoustic, recipe } = history.undo());
    saved = reference ? survey(reference.volume) : undefined;
    refresh();
    persist();
  };
  get("vRedo").onclick = () => {
    ({ w, reference, acoustic, recipe } = history.redo());
    saved = reference ? survey(reference.volume) : undefined;
    refresh();
    persist();
  };
  get("vReset").onclick = () => {
    w = { volume: { ...initialVolume }, basin: { ...base } };
    acoustic = { ...velocities };
    recipe = null;
    pin(null);
    commit();
  };
  get("grad").onchange = () => {
    grad = get("grad").checked;
    refresh();
  };
  function pin(model: World | null) {
    reference = structuredClone(model);
    saved = model ? survey(model.volume) : undefined;
    refresh();
  }
  get("vPin").onclick = () => {
    pin(w);
    commit();
  };
  get("vClear").onclick = () => {
    pin(null);
    commit();
  };
  get("equivalent").onclick = () => pair(false);
  get("quietPair").onclick = () => pair(true);
  function pair(quiet: boolean) {
    recipe = null;
    w.basin.station = 495;
    w.volume = {
      ...initialVolume,
      ...(quiet ? { remanence: 0, susceptibility: 0 } : {}),
      radius: 50,
      contrast: 1350,
    };
    pin(w);
    w.volume = { ...w.volume, radius: 75, contrast: 400 };
    get("grad").checked = grad = false;
    commit();
    get("answer").textContent = t(
      "Исходная сфера дала 100 м керна, вторая даёт 150 м. Сравните RMS под картами. Сопротивление и плотность — разные свойства.",
      "Reference core length is 100 m, the new one is 150 m. Check RMS below the maps. Resistivity and density are distinct properties.",
    );
    get("comparison").scrollIntoView({ block: "center" });
  }
  const block = canvas("block");
  function drag(
    node: HTMLCanvasElement,
    start: (e: PointerEvent) => (e: PointerEvent) => void,
    finish: () => void,
  ) {
    node.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      node.setPointerCapture(e.pointerId);
      const move = start(e);
      node.onpointermove = (a) => {
        if (a.pointerId === e.pointerId) move(a);
      };
      node.onlostpointercapture = () => {
        node.onpointermove = null;
        finish();
      };
    };
  }
  drag(
    block,
    (e) => {
      const { yaw, pitch } = cam;
      return (a) => {
        preset.selectedIndex=0;
        cam.yaw = Math.round(
          ((yaw + (a.clientX - e.clientX) * 0.45 + 540) % 360) - 180,
        );
        cam.pitch = Math.round(
          Math.max(0, Math.min(90, pitch + (a.clientY - e.clientY) * 0.35)),
        );
        get("yaw").value = String(cam.yaw);
        get("pitch").value = String(cam.pitch);
        scene();
      };
    },
    () => {},
  );
  for (const i of [0, 1]) {
    const el = canvas("map" + i);
    drag(
      el,
      (e) => {
        const rect = el.getBoundingClientRect();
        const move = (a: PointerEvent) => {
          const px = ((a.clientX - rect.left) * 640) / rect.width,
            py = ((a.clientY - rect.top) * 585) / rect.height;
          if (px < 54 || px > 606 || py < 24 || py > 304) return;
          const x = Math.min(800, Math.max(0, 5 * Math.round((px - 58) / 3.4))),
            y = Math.min(400, Math.max(0, 5 * Math.round((300 - py) / 3.4)));
          if (get<HTMLSelectElement>("move").selectedIndex === 0) {
            w.basin.station = x;
            w.volume.line = y;
          } else {
            w.volume.east = Math.min(720, Math.max(80, x));
            if (w.volume.shape === "sphere")
              w.volume.north = Math.min(320, Math.max(80, y));
          }
          refresh();
        };
        move(e);
        return move;
      },
      commit,
    );
  }
  function download(name: string, blob: Blob) {
    const a = document.createElement("a");
    a.download = name;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  for (const [button, id] of [
    ["vPng", "block"],
    ["mapSave0", "map0"],
    ["mapSave1", "map1"],
  ])
    get(button).onclick = () => {
      const a = document.createElement("a");
      a.href = canvas(id).toDataURL();
      a.download = id + ".png";
      a.click();
    };
  for (const line of [true, false])
    get(line ? "vProfile" : "vCsv").onclick = () =>
      download(
        line ? "line.csv" : "survey.csv",
        new Blob(
          [
            [
              "east_m,north_m,elevation_sensor_m,g_mGal,B_E_nT,B_N_nT,B_down_nT,deltaT_nT,linear_nT,gradG_E,gradT_nT_per_m",
              ...(line ? grid.line : grid.map.flat()).map((a) =>
                [
                  a.x,
                  a.y,
                  a.h,
                  a.g,
                  ...a.B,
                  a.delta,
                  a.linear,
                  a.gradG,
                  a.gradT,
                ].join(","),
              ),
            ].join("\n"),
          ],
          { type: "text/csv" },
        ),
      );
  get("vSave").onclick = () =>
    download(
      "basin-3d.json",
      new Blob(
        [
          JSON.stringify(
            { format: worldFormat, ...w, reference, acoustic, recipe },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
  get("vOpen").onclick = () => get("vFile").click();
  get("vFile").onchange = async () => {
    const input = get("vFile"),
      file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      if (file.size > 16384 || !file.name.toLowerCase().endsWith(".json"))
        throw Error();
      const data = JSON.parse(await file.text());
      const legacy = data.format === "geolab-basin/1";
      if (!legacy && data.format !== worldFormat) throw Error();
      const next = legacy
        ? { basin: parseBasin(data.model), volume: { ...initialVolume } }
        : parseWorld(data);
      const ref = legacy
        ? data.snapshot == null
          ? null
          : { basin: parseBasin(data.snapshot), volume: { ...initialVolume } }
        : data.reference == null
          ? null
          : parseWorld(data.reference);
      const newRecipe = legacy
        ? null
        : parseRecipe(data.recipe, next.volume.contrast);
      if (!root.contains(input)) return;
      acoustic =
        legacy || data.acoustic === undefined
          ? { ...velocities }
          : parseAcoustic(data.acoustic);
      recipe = newRecipe;
      w = next;
      pin(ref);
      commit();
      status.textContent = t("Модель открыта", "Model loaded");
    } catch {
      status.textContent = t(
        "Ошибка JSON. Модель сохранена без изменений.",
        "Invalid JSON. Model unchanged.",
      );
    }
  };
  const densityChange = takeDensity();
  if (densityChange === undefined) refresh();
  else {
    recipe = densityChange;
    w.volume.contrast = recipeContrast(recipe);
    commit();
  }
}
