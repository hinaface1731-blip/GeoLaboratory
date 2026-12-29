import TerrainWorker from "../visualization/terrain.worker?worker&inline";
import {
  elevation,
  intersection,
  borehole,
  fieldSolver,
  readWorld,
  type World,
} from "../../spatial";
import {
  outcrop,
  colour,
  identify,
  tilt,
  stretch,
  X,
  Y,
  width,
  height,
  type Property,
} from "../visualization/outcrop";
let terrainWorker: Worker | undefined;
export function stopTerrain() {
  terrainWorker?.terminate();
  terrainWorker = undefined;
}
function paintSection(
  canvas: HTMLCanvasElement,
  world: World,
  key: Property,
  show: boolean,
) {
  stopTerrain();
  const fallback = () => {
    stopTerrain();
    outcrop(canvas, world, key, show);
    canvas.dataset.render = "complete";
  };
  if (typeof OffscreenCanvas === "undefined" || typeof Worker === "undefined")
    return fallback();
  try {
    canvas.dataset.render = "preview";
    outcrop(canvas, world, key, show, true);
    const worker = (terrainWorker = new TerrainWorker());
    worker.onmessage = ({ data }: { data: { frame: ImageBitmap } }) => {
      try {
        if (terrainWorker !== worker || !canvas.isConnected) return;
        const ctx = canvas.getContext("2d")!;
        ctx.resetTransform();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(data.frame, 0, 0);
        canvas.dataset.render = "complete";
        stopTerrain();
      } finally {
        data.frame.close();
      }
    };
    worker.onerror = (event) => {
      event.preventDefault();
      if (terrainWorker === worker) fallback();
    };
    worker.postMessage({
      world,
      key,
      show,
      width: canvas.width,
      height: canvas.height,
    });
  } catch {
    fallback();
  }
}
type T = (ru: string, en: string) => string;
const $ = <E extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<E>(s)!;
export function sectionMarkup(t: T, w: World) {
  return `<div class="geoPlate">
 <div class="geoTools">
 <select id="geoProperty" aria-label="${t("Свойство пород", "Rock property")}"><option value="rock">${t("Породы", "Rocks")}</option><option value="density">${t("Плотность", "Density")}</option><option value="rho">${t("Сопротивление", "Resistivity")}</option></select>
 <select id="geoField" aria-label="${t("Поле тела", "Source field")}"><option value="none">${t("Без поля", "No field")}</option><option value="g">${t("Гравитация", "Gravity")}</option><option value="delta">${t("Магнитное поле", "Magnetics")}</option></select>
 <a href="#volume" aria-label="${t("Открыть 3D-полигон", "Open 3D basin")}">3D <i data-lucide="layers"></i></a></div>
 <div id="geoGraph" hidden><svg viewBox="0 0 1024 134" role="img" aria-label="${t("Поле вдоль разреза, от 0 до 800 м", "Field along section, 0 to 800 m")}"><g id="geoCurve"></g><g id="geoMarker"></g><g id="traceHover"></g></svg><output id="traceReading" hidden></output></div>
 <div id="geoScene">
 <canvas width="1536" height="1032" aria-hidden="true"></canvas>
 <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${t("Геологический разрез", "Geological section")}">
 <g id="traceDepth"></g><g id="geoPin"></g>
 <g fill="#203e37" font-size="21" font-family="IBM Plex Mono,monospace">
 ${[0, 200, 400, 600, 800].map((x) => `<text x="${X + x}" y="${Y + tilt * x + stretch * 440 + 32}" text-anchor="middle">${x}${x === 800 ? t(" м", " m") : ""}</text>`).join("")}
 <g font-size="22" text-anchor="end">
 ${[0, 200, 400].map((z) => `<path d="M46 ${Y + stretch * z}h8" stroke="currentColor" stroke-width="2"/><text x="44" y="${Y + stretch * z + 7}" ${z ? 'textLength="41" lengthAdjust="spacingAndGlyphs"' : ""}>${z}</text>`).join("")}
 </g>
 <path fill="#143f35" d="M898 98l62 -42 -30 38 1 -16Z"/><text x="965" y="55">N</text>
 </g></svg>
 <div id="geoTip" hidden></div></div>
 <div id="geoLegend"></div>
 <div class="geoScale">N ${w.volume.line} ${t("м · косая проекция · Z от нулевого уровня, м · 0,88×", "m · oblique projection · Z below datum, m · 0.88×")}</div>
 </div>`;
}
export function wellMarkup(t: T, w: World) {
  return `<div class="geoWell"><label for="wellX">${t("Скважина", "Borehole")} <span>E</span> <input id="wellX" type="number" step="5" min="0" max="800" value="${w.basin.station}"> ${t("м", "m")}</label>
 <button id="geoReset" title="${t("Исходное положение", "Initial position")}" aria-label="${t("Вернуть скважину", "Reset borehole")}"><i data-lucide="rotate-ccw"></i></button>
 <input aria-label="${t("Координата скважины, м", "Borehole position, m")}" type="range" min="0" max="800" step="5" id="wellRange" value="${w.basin.station}">
 <div role="status" id="geoResult"></div></div>`;
}
export function bindSection(t: T, w: World, save = true) {
  const v = w.volume,
    n = v.line,
    scene = $("#geoScene"),
    field = $<HTMLSelectElement>("#geoField"),
    prop = $<HTMLSelectElement>("#geoProperty"),
    canvas = $<HTMLCanvasElement>("#geoScene canvas");
  const initial = w.basin.station,
    number = $<HTMLInputElement>("#wellX"),
    range = $<HTMLInputElement>("#wellRange");
  const m = t(" м", " m"),
    names = [
      t("Покров", "Cover"),
      t("Песчаник", "Sandstone"),
      t("Гранит", "Granite"),
      t("Тело", "Body"),
    ];
  let visible = true;
  let trace: number[] = [];
  const cutsBody = !!intersection(v, v.east, n);
  function pin(x: number, store = true) {
    x = Math.max(0, Math.min(800, Math.round(x / 5) * 5));
    w.basin.station = x;
    number.value = range.value = String(x);
    const { intervals, hit, surface } = borehole(w),
      data = fieldSolver(v).sample(x, n);
    const z = Y + tilt * x + stretch * surface,
      bottom = stretch * (440 - surface);
    $("#geoPin").innerHTML = `<g transform="translate(${X + x},${z})">
   <path d="M0 0V${bottom}" stroke="#fff9db" stroke-width="8"/><path d="M0 0V${bottom}" stroke="#132c29" stroke-width="4" stroke-dasharray="11 6"/>
   <g stroke="#fffae9" stroke-width="8" fill="none"><path id="geoRig" d="M-23 0H23M-17 0L-4 -65H4L17 0M-13 -17L10 -34H-10L13 -17ZM-10 -34L6 -50H-6L10 -34M-8 -66H8"/></g>
   <use href="#geoRig" stroke="#a63b16" stroke-width="4" fill="none"/><circle r="8" fill="#d55c24" stroke="white" stroke-width="3"/>
   <path d="M-33 -35h-24l8 -8m-8 8 8 8M33 -35h24l-8 -8m8 8-8 8" fill="none" id="geoArrow" stroke="#194d43" stroke-width="3"/>

   </g>`;
    $("#geoMarker").innerHTML = trace.length
      ? `<path d="M${X + x} 10V124" stroke="#163f38" stroke-width="2" stroke-dasharray="6 4"/><circle cx="${X + x}" cy="${trace[x / 5]}" r="8" stroke="white" stroke-width="3" fill="#143f35"/>`
      : "";
    const a = intervals[1];
    $("#geoResult").innerHTML =
      `<span>${t("Песчаник от устья", "Sandstone from collar")}</span><b>${a.from.toFixed(1)}–${a.to.toFixed(1)}${m}</b>
  ${visible ? `<span>${t("Интервал тела", "Body interval")}</span><b>${hit ? intervals[3].from.toFixed(1) + "–" + intervals[3].to.toFixed(1) + m : t("Нет", "None")}</b>` : ""}
  ${field.value === "none" ? "" : `<span>${field.value === "g" ? "Δg" : "ΔT"}</span><b>${field.value === "g" ? data.g.toFixed(5) + t(" мГал", " mGal") : data.delta.toFixed(2) + t(" нТл", " nT")}</b>`}`;
    if (store && save)
      try {
        localStorage.setItem("geolab-basin/1", JSON.stringify(w.basin));
      } catch {
        $("#geoResult").append(t("Не сохранено", "Unsaved"));
      }
  }
  function curve() {
    const key =
      field.value === "none" ? null : field.value === "g" ? "g" : "delta";
    let line = "";
    clearTrace();
    trace = [];
    $("#geoGraph").hidden = !key;
    if (key) {
      const solver = fieldSolver(v),
        points = Array.from(
          { length: 161 },
          (_, i) => solver.sample(i * 5, n)[key],
        );
      const max = Math.max(...points),
        min = Math.min(...points);
      trace = points.map((a) =>
        max === min ? 67 : 18 + (98 * (max - a)) / (max - min),
      );
      line = `<path d="M${X} 18H854M${X} 116H854" stroke="#789087" stroke-dasharray="6 4"/>
    <path d="M${trace.map((y, i) => [X + i * 5, y].join(" ")).join("L")}" fill="none" stroke="#9e4125" stroke-width="4"/>
    <g fill="#1c4439" font-size="25"><text x="879" y="30">${max.toPrecision(3)}</text><text x="879" y="124">${min.toPrecision(3)}</text>
    <text x="879" y="76">${key === "g" ? t("Δg, мГал", "Δg, mGal") : t("ΔT, нТл", "ΔT, nT")}</text></g>`;
    }
    $("#geoCurve").innerHTML = line;
    pin(w.basin.station, false);
  }
  function draw(show = true) {
    visible = show;
    const description = [
      t(
        "Разрез · покров, песчаник, гранит",
        "Section · cover, sandstone, granite",
      ),
      "N " + n + m,
      w.basin.offset ? t("разлом на E 400 м", "fault at E 400 m") : "",
      show && cutsBody
        ? t("тело с центром на E ", "source centred at E ") + v.east + m
        : "",
    ];
    $("#geoScene svg").setAttribute(
      "aria-label",
      description.filter(Boolean).join(" · "),
    );
    const key = prop.value as Property;
    paintSection(canvas, w, key, show);
    $("#geoLegend").innerHTML = names
      .slice(0, show && cutsBody ? 4 : 3)
      .map(
        (name, k) =>
          `<span><i style="background:${colour(w, key, k)}"></i>${name}</span>`,
      )
      .join("");
    if (show && !cutsBody)
      $("#geoLegend").insertAdjacentHTML(
        "beforeend",
        `<span>${t("Тело вне разреза. Измените N в 3D.", "Body outside section. Change N in 3D.")}</span>`,
      );
    if (key !== "rock")
      $("#geoLegend").insertAdjacentHTML(
        "beforeend",
        `<span>${key === "density" ? t("300–4500 кг/м³", "300–4500 kg/m³") : t("10–5000 Ом·м (log)", "10–5000 Ω·m (log)")}</span>`,
      );
    curve();
  }
  function pointer(e: PointerEvent, move: boolean) {
    const r = scene.getBoundingClientRect();
    const x = Math.max(
        0,
        Math.min(800, ((e.clientX - r.left) * width) / r.width - X),
      ),
      y = ((e.clientY - r.top) * height) / r.height;
    const key = identify(w, x, y),
      tip = $("#geoTip");
    tip.hidden = true;
    if (move) {
      pin(x);
      return;
    }
    if (key === null || (key === 3 && !visible)) return;
    const a = borehole({ ...w, basin: { ...w.basin, station: x } }).intervals[
      key
    ];
    tip.textContent =
      names[key] +
      " · " +
      a.density.toFixed(0) +
      t(" кг/м³", " kg/m³") +
      " · " +
      a.rho.toFixed(1) +
      t(" Ом·м", " Ω·m");
    tip.hidden = false;
    tip.style.left =
      Math.max(
        0,
        Math.min(
          r.width - tip.offsetWidth,
          e.clientX - r.left - tip.offsetWidth / 2,
        ),
      ) + "px";
    tip.style.top =
      Math.max(0, e.clientY - r.top - tip.offsetHeight - 12) + "px";
  }
  const graph = $("#geoGraph");
  function clearTrace() {
    $("#traceHover").replaceChildren();
    $("#traceDepth").replaceChildren();
    $("#traceReading").hidden = true;
  }
  function track(e: PointerEvent) {
    const box = graph.getBoundingClientRect();
    const index = Math.round(
      (((e.clientX - box.left) * width) / box.width - X) / 5,
    );
    if (!Number.isFinite(trace[index])) {
      clearTrace();
      return;
    }
    const x = index * 5,
      u = X + x;
    const z = Y + tilt * x;
    const f = fieldSolver(v).sample(x, n);
    const val =
      field.value === "g"
        ? f.g.toFixed(5) + t(" мГал", " mGal")
        : f.delta.toFixed(2) + t(" нТл", " nT");
    $("#traceHover").innerHTML =
      `<circle cx="${u}" cy="${trace[index]}" r="10" fill="#99451e" stroke="white" stroke-width="3"/>`;
    const path = `M${u} ${z - stretch * elevation(v, x, n)} V${z + stretch * 440}`;
    $("#traceDepth").innerHTML =
      `<path d="${path}" stroke="white" stroke-width="6"/><path d="${path}" stroke="#80350d" stroke-dasharray="6 4" stroke-width="3"/>`;
    const read = $("#traceReading");
    read.hidden = false;
    read.textContent = "E " + x + m + " · " + val;
    if (e.button === 0 && e.type === "pointerdown") pin(x);
  }
  graph.onpointermove = graph.onpointerdown = track;
  graph.onpointerleave = clearTrace;
  graph.onpointercancel = clearTrace;
  scene.onpointerdown = (e) => {
    if (e.button === 0) {
      scene.setPointerCapture(e.pointerId);
      pointer(e, true);
    }
  };
  scene.onpointermove = (e) => pointer(e, scene.hasPointerCapture(e.pointerId));
  scene.onpointerleave = () => {
    $("#geoTip").hidden = true;
  };
  number.onchange = () =>
    pin(number.value === "" ? w.basin.station : +number.value);
  range.oninput = () => pin(+range.value);
  $("#geoReset").onclick = () => pin(initial);
  prop.onchange = () => draw(visible);
  field.onchange = curve;
  if (save) draw();
  return { pin, draw };
}
export function start(t: T, resume: string) {
  const w = readWorld();
  return `<section class="cover geoStart"><div class="geoSpread">
 <div class="geoIntro"><small><i></i>${t("Интерактивная геология", "Interactive geology")}</small>
 <h1>${t("Что скрыто<br>под землёй?", "What lies<br>underground?")}</h1>
 <p>${t("Передвиньте скважину на разрезе. Где она пересечёт рудное тело и где залегает водоносный песчаник?", "Move the borehole on the section. Where will it strike the ore body, and how deep is the aquifer?")}</p></div>
 ${sectionMarkup(t, w)}
 <div class="geoControls">${wellMarkup(t, w)}
 <div class="geoActions"><a class="geoGo" href="${resume || "#learn"}">${resume ? t("Продолжить занятие", "Resume lesson") : t("Начать обучение", "Start learning")} <i data-lucide="arrow-right"></i></a>
 <a class="primary" href="#home">${t("Мой прогресс", "My progress")}</a></div></div>
 </div></section>
 <div class="geoPaths">${[
   [
     "lab",
     t("Открыть лабораторию", "Open laboratory"),
     t("ВЭЗ, МТЗ и другие методы", "VES, MT and more"),
   ],
   [
     "expedition",
     t("Отправиться в экспедицию", "Start expedition"),
     t("Поиск руды с ограниченным бюджетом", "Explore for ore on a budget"),
   ],
   [
     "projects",
     t("Мои проекты", "My projects"),
     t("Снимки модели, данные и отчёты", "Model snapshots, data and reports"),
   ],
 ]
   .map(
     ([url, name, hint]) =>
       `<a href="#${url}"><strong>${name} <i data-lucide="arrow-right"></i></strong><span>${hint}</span></a>`,
   )
   .join("")}</div>`;
}
