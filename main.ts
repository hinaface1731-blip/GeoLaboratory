import { vesLayers } from "./src/vesLayers";
import { ertQC } from "./src/ertQC";
import {conference,stopConference} from "./src/app/conference"
import {projects} from "./src/projects"
import {mountTeacher} from "./src/education/teacher"
import {mountOre} from "./src/expeditions"
import {mountMT,stopMT} from "./src/mt"
import {basicPage,basicsLink} from "./basicView";
import { arrayPage } from "./arrayView";
import { specimenPage, circuit } from "./specimenView";
import { stopDeep } from "./deepPanel";
import { historyPage } from "./historyView";
import { volumePage } from "./volume";
import { notebook } from "./notebook";
import { stopTraverse } from "./profileWidget";
import { assessment, library } from "./assessment";
import { advanced, stopForward, surveyLinks } from "./advanced";
import { missions } from "./missions";
import { catalogue, resume, study } from "./course";
import { earth, basinStation } from "./earth";
import { atlas, gallery } from "./atlas";
import { fieldPlate } from "./fieldPlate";
import { studio, stopStudio } from "./vesStudio";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-serif/500.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./style.css";
import "./src/styles/shell.css";
import {start,bindSection,stopTerrain} from "./src/app/start"
import {readWorld} from "./spatial"
import {
  createIcons,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Clock3,
  BookOpen,
  RotateCcw,
  Globe,
  Monitor,
  Check,
  Download,
  Play,
  Layers,
  Search,
  Activity,
} from "lucide";
import { ohm, field, ves, skin, mt, inverse, layeredMT } from "./core";
const $ = (q: string) => document.querySelector<HTMLElement>(q)!;
const icon = (s: string) => `<i data-lucide="${s}"></i>`;
const icons = () =>
  createIcons({
    icons: {
      ArrowRight,
      ArrowLeft,
      ChevronRight,
      Clock3,
      BookOpen,
      RotateCcw,
      Globe,
      Monitor,
      Check,
      Download,
      Play,
      Layers,
      Search,
      Activity,
    },
  });
const main = $("main");
let en = localStorage.lang === "en";
const t = (a: string, b: string) => (en ? b : a);
let step = 0,
  demo = false,
  wide = false,
  reveal = false;
const done = new Set(
  [...(localStorage.completed || "")].filter((x) => /[0-5]/.test(x)),
);
const labels = () => [
  [
    t("Закон Ома", "Ohm’s law"),
    t(
      "Связь напряжения, тока и сопротивления",
      "Voltage, current and resistance",
    ),
    t(
      "Если удвоить R при том же U, что произойдёт с током?",
      "Double R at fixed voltage. What happens to current?",
    ),
    "I = U / R　 P = UI",
    t(
      "Ток обратно пропорционален R. Для однородного цилиндра R = ρL/S, поэтому сопротивление зависит и от формы образца. Контакты идеальны.",
      "Current varies inversely with R. For a uniform cylinder R = ρL/S, so geometry matters. Contacts are ideal.",
    ),
    "1",
  ],
  [
    t("Электрическое поле", "Electric field"),
    t("Потенциал и установка Веннера", "Potential and the Wenner array"),
    t(
      "Как изменится ΔU при удвоении расстояния a?",
      "Double spacing a. How does ΔU change?",
    ),
    "ΔU = ρI / (2πa)",
    t(
      "На поверхности однородного полупространства φ = ρI(1/AM − 1/BM)/(2π) в точке M. В линии A–M–N–B все шаги равны a. При расширении установки разность потенциалов падает.",
      "At M on a uniform half-space φ = ρI(1/AM − 1/BM)/(2π). A–M–N–B are equally spaced. A wider array measures a smaller voltage.",
    ),
    "1",
  ],
  [
    t(
      "Вертикальное электрическое зондирование",
      "Vertical electrical sounding",
    ),
    t("ВЭЗ в двухслойной среде", "Two-layer VES"),
    t(
      "При ρ₂ > ρ₁ как изменится ρₐ при переходе от очень малых разносов к очень большим?",
      "For ρ₂ > ρ₁, how does apparent resistivity change from very short to very long spacings?",
    ),
    "ρₐ = 2πa ΔU / I",
    t(
      "При малом шаге доминирует верхний слой. При большом ρₐ стремится к ρ₂. Разнос не равен глубине. Модель Веннера, горизонтальная граница, метод изображений.",
      "Short spacings sample mostly the top layer. At long spacings ρₐ approaches ρ₂. Spacing is not depth. Wenner array, horizontal interface, image series.",
    ),
    "0",
  ],
  [
    t("Скин-эффект", "Skin effect"),
    t("Затухание электромагнитного поля", "Electromagnetic attenuation"),
    t(
      "Как изменится δ при росте частоты?",
      "What happens to δ at higher frequencies?",
    ),
    "δ = √(ρ / πμ₀f)",
    t(
      "За δ амплитуда падает до 1/e исходной. Это масштаб затухания в однородном проводнике, а не глубина объекта или разрешение.",
      "Amplitude falls to 1/e over δ. This scale in a uniform conductor does not locate an interface or measure resolution.",
    ),
    "1",
  ],
  [
    t("МТЗ и АМТЗ", "MT and AMT"),
    t("Импеданс, фаза и частота", "Impedance, phase and frequency"),
    t(
      "Если все слои имеют одинаковое ρ, как изменится ρₐ с частотой?",
      "If all resistivities match, how does ρₐ vary with frequency?",
    ),
    "ρₐ = |Eₓ / Hᵧ|² / (2πfμ₀)",
    t(
      "Естественное поле приближаем плоской волной. В однородной Земле ρₐ постоянно, фаза 45°. Измените толщину при контрасте слоёв и найдите переход. Время exp(+iωt), z вниз.",
      "Assume a natural plane wave. Uniform ground gives constant ρₐ and 45° phase. Vary thickness at nonzero contrast and find the transition. Time exp(+iωt), z down.",
    ),
    "2",
  ],
  [
    t("Инверсия и эквивалентность", "Inversion and equivalence"),
    t("Несколько моделей для одних данных", "Multiple models for one dataset"),
    t(
      "Как изменится число допустимых моделей для seed 42 после расширения диапазона?",
      "How does widening the band change the acceptable model count for seed 42?",
    ),
    "RMS = √⟨[ln(ρₚ / ρₒ) / 0.05]²⟩",
    t(
      "Высокие частоты помогают отделить толщину от сопротивления. Минимум ошибки не доказывает истинность. Перебор 1089 пар без регуляризации, основание известно (300 Ом·м). Синтетика на той же сетке, равномерный шум в ln ρ с σ = 0,05.",
      "High frequencies help distinguish thickness from resistivity. Best fit does not prove truth. Exhaustive search over 1089 pairs, no penalty, known 300 Ω·m basement. Same-grid synthetic example with uniform log noise, σ = 0.05.",
    ),
    "1",
  ],
];
const time = [4, 5, 7, 4, 7, 8];
const unit = () => t("Ом·м", "Ω·m");
const paths = [
  "M10 30H33L38 19L46 41L54 19L62 41L70 19L75 30H100",
  "M10 12H100M22 6V18M85 6V18M22 14Q53 90 85 14M22 14Q53 60 85 14M22 14Q53 40 85 14",
  "M8 17H102M8 30H102M8 44H102M22 7V21M44 7V21M66 7V21M88 7V21M12 54L32 44M34 54L54 44M56 54L76 44M78 54L98 44",
  "M8 30Q18 -18 30 30T50 30T70 30T90 30L102 30",
  "M9 49H103M10 49V8M16 15C50 15 45 44 96 41M16 29Q56 54 96 22",
  "M9 48Q34 45 54 15T102 12M9 44Q31 51 54 22T102 16",
];
function miniature(i: number) {
  return `<svg viewBox="0 0 110 60" class="mini m${i}"><path fill="none" stroke="currentColor" stroke-width="1.8" d="${paths[i]}"/></svg>`;
}
function terrain() {
  return `<div class="terrain"><img src="/block.webp" alt="${t("Схема складчатых слоёв с электродами на поверхности", "Schematic folded strata with surface electrodes")}"><svg viewBox="0 0 1000 917"><path d="M126 407L558 594" stroke="#fff" stroke-width="4" stroke-dasharray="10 7"/>${[..."AMNB"].map((c, i) => `<g transform="translate(${126 + 144 * i},${407 + 62 * i})"><path stroke="#243531" stroke-width="5" d="M0 6V-65"/><circle cy="-65" r="12" fill="#c75a30" stroke="white" stroke-width="4"/><text y="-89" text-anchor="middle" font-size="31" font-weight="600" stroke="#f6f5ec" stroke-width="6" paint-order="stroke">${c}</text></g>`).join("")}</svg></div>`;
}
function list(lab = false) {
  return labels()
    .map(
      ([name, desc], i) =>
        `<a class="row" href="#${lab ? "lab" : "learn"}${i}" data-search="${name} ${desc} ${i === 1 || i === 2 ? "Wenner Веннер" : ""}"><span class="num ${done.has(String(i)) ? "ok" : ""}">${done.has(String(i)) ? icon("check") : "0" + (i + 1)}</span>${miniature(i)}<div><strong>${name}</strong><div class="muted">${desc}</div></div><span class="duration">${icon("clock-3")}${time[i]} ${t("мин", "min")}</span>${icon("chevron-right")}</a>`,
    )
    .join("");
}
function welcome(next: number) {
  const path = resume(t);
  const last=localStorage.getItem('geolab-last-lesson')
  const link=last&&/^(basic-[a-z0-9-]+|study-[a-z0-9-]+(~[0-9]+)?|learn[0-5])$/.test(last)?'#'+last:path.count?path.link:done.size&&next>=0?'#learn'+next:''
  main.innerHTML=start(t,link)+'<div id="fieldPlate"></div>'+gallery(t)
  bindSection(t,readWorld())
  fieldPlate($("#fieldPlate"), t);
}
function home(next: number) {
  const idx = Math.max(next, 0);
  const path = resume(t);
  main.innerHTML = `<section class="wrap home"><div class="heading"><h1>${t("Моя лаборатория", "My laboratory")}</h1><a href="#learn">${t("Программа курса", "Course outline")} ${icon("arrow-right")}</a></div>
 <div class="resume"><div><small>${t("Науки о Земле", "Earth sciences")} · ${path.count} / ${path.total}</small><h2>${path.name}</h2><p>${t("Расчётное занятие", "Calculation")} · ${path.input} → ${path.output}</p>
 <div class="progress">${t("Электроразведка", "Electrical methods")} · ${done.size} ${t("из 6", "of 6")} <progress value="${done.size}" max="6"></progress></div></div>
 ${terrain()}<a class="primary" href="${path.link}">${path.count ? t("Продолжить", "Continue") : t("Начать курс", "Start course")}${icon("arrow-right")}</a></div>
 <div class="homeLinks">${basicsLink(t)}<a href="#history">${icon("layers")} ${t("История разреза", "Basin history")}</a><a href="#volume">${icon("layers")} ${t("3D-полигон", "3D basin")}</a><a href="#learn${idx}">${icon("book-open")} ${t("Электроразведка", "Electrical methods")}</a><a href="#mission-water">${icon("activity")} ${t("Полевые задачи", "Field missions")}</a><a href="#earth">${icon("layers")} ${t("Полигон", "Basin")}</a><a href="#exam-1">${t("Итоговая работа", "Final assessment")} →</a><a href="#library">${t("Библиотека", "Library")} →</a></div>
 <div class="quick"><div><small><i></i>${t("Быстрый опыт · ВЭЗ", "Quick experiment · VES")}</small><h2>${t("Сколько метров до границы?", "How deep is the interface?")}</h2><p>${t("Сдвиньте границу между слоями. Как изменится кажущееся сопротивление, если верхний проводящий слой станет толще?", "Move the interface. How does apparent resistivity change as the conductive top layer thickens?")}</p>
 <label>${t("Толщина слоя", "Thickness")} h <output id="thickness"></output><input type="range" id="depth" min="10" max="180" step="5" value="100"></label>
 <a href="#lab2" id="transfer">${t("Открыть кривую ВЭЗ", "Open VES curve")} ${icon("arrow-right")}</a></div>
 <div class="sectionPlot"><div class="muted">${t("Веннер · шаг 100 м · схема без масштаба", "Wenner · 100 m spacing · schematic")}</div>
 <svg viewBox="0 0 450 214" role="img" aria-label="${t("Разрез двухслойной среды", "Two-layer cross-section")}"><defs><pattern id="beds" width="18" height="9" patternUnits="userSpaceOnUse"><path d="M0 8H18" stroke="#fff" opacity=".14"/></pattern></defs><rect y="37" width="450" height="177" fill="#935137"/><rect id="upper" y="37" width="450" fill="#25665c"/><rect y="37" width="450" height="177" fill="url(#beds)"/>${[..."AMNB"].map((n, i) => `<g transform="translate(${45 + 120 * i} 0)"><text y="19" text-anchor="middle">${n}</text><path stroke="#172f27" stroke-width="3" d="M0 26V53"/><circle cy="33" r="5" fill="#c95129"/></g>`).join("")}<g fill="white"><text x="18" y="64">20 ${unit()}</text><text x="18" y="200">300 ${unit()}</text></g></svg>
 <div class="readout">${t("Кажущееся сопротивление", "Apparent resistivity")} <output id="response"></output></div></div></div>
 <div class="heading"><h2>${t("Опыты по темам", "Experiments by topic")}</h2><a href="#lab">${t("Все лаборатории", "All labs")} ${icon("arrow-right")}</a></div>${list(true)}</section>`;
  const depth = $("#depth") as HTMLInputElement;
  const update = () => {
    const h = +depth.value;
    $("#thickness").textContent = h + t(" м", " m");
    $("#upper").setAttribute("height", String(32 + h * 0.57));
    $("#response").textContent = ves(100, 20, h, 300).toFixed(2) + " " + unit();
  };
  depth.oninput = update;
  update();
  $("#transfer").onclick = () => {
    sessionStorage.vesPreview = depth.value;
  };
}

function render() {
  stopMT();
  stopConference();
  stopTerrain();
  stopStudio();
  stopForward();
  stopTraverse();
  stopDeep();
  document.documentElement.lang = en ? "en" : "ru";
  const route = location.hash.slice(1),
    match = /^(learn|lab|demo)([0-5])$/.exec(route);
  if (/^(basic-[a-z0-9-]+|study-[a-z0-9-]+(~[0-9]+)?|learn[0-5])$/.test(route)) localStorage.setItem('geolab-last-lesson',route)
  demo = match?.[1] === "demo" || route==="conference";
  document.body.classList.toggle("demo", demo);
  const tabs = [
    t("Главная", "Home"),
    t("Обучение", "Learn"),
    t("Лаборатории", "Labs"),
    t("Атлас", "Atlas"),
    t("Методика", "Methods"),
    t("Полигон", "Basin"),
    t("Экспедиция","Expedition"),
  ];
  const active = ["mt-inversion","ves-layers","ert-qc"].includes(route)?"lab":route.startsWith("mission-")?"expedition":match
    ? match[1]
    : route === "library" ||
        route.startsWith("chapter-") ||
        route.startsWith("exam-") ||

        route.startsWith("basic-") || route.startsWith("study-")
      ? "learn"
      : [
            "array",
            "specimen",
            "field",
            "ves",
            "ves-basin",
            "ert",
            "tem",
            "seismic",
          ].includes(route)
        ? "lab"
        : route.startsWith("atlas")
          ? "atlas"
          : route === "volume" || route === "history"
            ? "earth"
            : route;
  const sections = ["home", "learn", "lab", "atlas", "about", "earth","expedition"];
  const title =
    route === "field"
      ? t("Электрическое поле", "Electric field")
      : route === "ves"
        ? t("Многослойное ВЭЗ", "Layered VES")
        : match
          ? labels()[Number(match[2])][0]
          : (tabs[sections.indexOf(active)] ??
            t("Науки о Земле", "Earth science"));
  document.title = title + " · GeoLab";
  $("header").innerHTML =
    `<div class="wrap bar"><a class="logo" href="#"><svg width="36" height="36" viewBox="0 0 36 36"><path fill="#194d44" d="M1 10L18 2L35 10L18 18ZM1 15L18 23L35 15V20L18 28L1 20Z"/><path fill="#b95735" d="M1 24L18 32L35 24V28L18 36L1 28Z"/></svg>GeoLab</a><nav>${[1,2,6,3,5].map(i=>sections[i]).map((v) => `<a ${active === v ? 'aria-current="page" class="active"' : ""} href="#${v}">${tabs[sections.indexOf(v)]}</a>`).join("")}</nav>${demo?'':`<details class="geoMenu"><summary>${t('Ещё','More')}</summary><div>
    <a class="mobileLink" href="#atlas">${tabs[3]}</a><a class="mobileLink" href="#earth">${tabs[5]}</a>
    <a href="#home">${t("Мой прогресс","My progress")}</a><a href="#projects">${t("Проекты","Projects")}</a>
    <a href="#teacher">${t("Преподавателю","Teacher")}</a><a href="#volume">${t("3D-полигон","3D basin")}</a><a href="#history">${t("История разреза","Basin history")}</a>
    <a href="#library">${t("Библиотека","Library")}</a><a href="#about">${tabs[4]}</a><a href="#demo0">${t("Опыты на экране","Present lessons")}</a></div></details>`}<button id="lang" aria-label="${t("RU · Переключить на английский", "EN · Switch to Russian")}">${icon("globe")}${en ? "EN" : "RU"}</button><a class="mode" href="${demo ? "#home" : "#conference"}">${icon("monitor")}${demo ? t("Выход", "Exit") : t("Демо", "Demo")}</a></div>`;
  const menu=document.querySelector<HTMLDetailsElement>(".geoMenu")
  if(menu) {
    menu.onkeydown=e=>{if(e.key==="Escape"){menu.open=false;menu.querySelector("summary")?.focus()}}
    menu.onclick=e=>{if((e.target as Element).closest("a"))menu.open=false}
    menu.addEventListener("focusout",e=>{if(!menu.contains(e.relatedTarget as Node))menu.open=false})
  }
  if (demo && document.fullscreenEnabled) {
    const full = document.createElement("button");
    full.id = "fullDemo";
    full.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M2 8V2H8M12 2H18V8M18 12V18H12M8 18H2V12"/></svg>';
    full.title = t("Полноэкранный режим", "Full screen");
    full.setAttribute("aria-label", full.title);
    full.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        full.hidden = true;
      }
    };
    $(".mode").before(full);
  }
  if (!demo && document.fullscreenElement === document.documentElement)
    void document.exitFullscreen();
  $("#lang").onclick = () => {
    en = !en;
    localStorage.lang = en ? "en" : "ru";
    render();
    $("#lang").focus({ preventScroll: true });
  };
  if (route === "ves-layers" || route === "ert-qc") {
    document.title = (route === "ves-layers" ? t("Разрез ВЭЗ", "VES section") : t("Контроль ЭРТ", "ERT quality control")) + " · GeoLab";
    (route === "ves-layers" ? vesLayers : ertQC)(main, en);
    icons();
    return;
  }
  if(route==="conference"){document.title=t("Демонстрация","Conference")+" · GeoLab";conference(main,t);icons();return}
  if(route==="projects"){document.title=t("Проекты","Projects")+" · GeoLab";projects(main,en);icons();return}
  if(route==="teacher"){document.title=t("Преподавателю","Teacher")+" · GeoLab";mountTeacher(main,en);icons();return}
  if(route==="expedition" || route==="mt-inversion") {
    document.title=(route==="expedition"?t("Экспедиция","Expedition"):t("Инверсия МТЗ","MT inversion"))+" · GeoLab";
    (route==="expedition"?mountOre:mountMT)(main,en);
    icons();
    return;
  }
  if (/^chapter-[1-8]$/.test(route)) {
    notebook(main, t, Number(route.slice(-1)) - 1);
    icons();
    return;
  }
  if (route === "library") {
    library(main, t);
    icons();
    return;
  }
  if (/^exam-\d{1,4}$/.test(route)) {
    assessment(main, t, route);
    icons();
    return;
  }
  if (route === "ert" || route === "tem" || route === "seismic") {
    advanced(main, route, t);
    icons();
    return;
  }
  if (/^mission-(water|ore|void)$/.test(route)) {
    missions(main, t, route);
    icons();
    return;
  }
  if (route.startsWith("basic-")) {basicPage(main,t,route);icons();return;}
  if (route.startsWith("study-")) {
    study(main, t, route);
    icons();
    return;
  }
  if (route === "learn") {
    catalogue(main, t, terrain(), list(), done.size);
    icons();
    return;
  }
  if (route === "atlas" || route.startsWith("atlas-")) {
    atlas(main, t, route.slice(6));
    icons();
    return;
  }
  if (route === "array") {
    arrayPage(main, t);
    document.title = t("Четыре электрода", "Four electrodes") + " · GeoLab";
    return;
  }
  if (route === "specimen") {
    specimenPage(main, t);
    document.title = t("Керн", "Core plug") + " · GeoLab";
    return;
  }
  if (route === "field") {
    main.innerHTML = '<div id="fieldPlate"></div>';
    fieldPlate($("#fieldPlate"), t);
    icons();
    return;
  }
  if (route === "history") { historyPage(main,t); icons(); return; }
  if (route === "volume") {
    volumePage(main, t);
    icons();
    return;
  }
  if (route === "earth") {
    earth(main, t);
    icons();
    return;
  }
  if (route === "ves" || route === "ves-basin") {
    studio(main, t, route === "ves-basin" ? basinStation() : undefined);
    icons();
    return;
  }
  if (match) {
    step = +match[2];
    lesson(match[1]);
    icons();
    return;
  }
  if (route === "about") {
    main.innerHTML = `<article><h1>${tabs[4]}</h1><small>GeoLab · Astra 1.10</small><p>${t("Учебная версия для самостоятельной работы. Параметры синтетических моделей и варианты заданий сохраняются в браузере. Загруженные наблюдения обрабатываются локально. Ограничения каждой модели указаны рядом с опытом.", "Teaching edition for independent study. Model parameters and assignments are stored in this browser. Imported observations are processed locally. Each experiment lists its assumptions.")}</p>
 <a href="#library">${t("Библиотека и источники", "Library and sources")} →</a>
 <h3>${t("Проверка расчётов", "Numerical validation")}</h3><p>${t("Для двух блочных моделей ЭРТ максимальное расхождение с pyGIMLi на 44 точках составило 0,184 %. На профиле базового разлома оно составило 0,216 %. Для полупространства TEM выполнено сравнение с Geoana на 39 отсчётах. Эти оценки относятся только к проверенным случаям.", "Across 44 samples for two ERT blocks, maximum relative difference from pyGIMLi was 0.184%. On the reference fault profile it was 0.216%. Half-space TEM was compared against Geoana at 39 samples. These checks apply only to the cases tested.")}</p><p>${t("Учебные расчёты в СИ. Схема горного массива на обложке иллюстративна. ВЭЗ и МТ рассчитаны для горизонтальных изотропных слоёв без рельефа, μ = μ₀. Пренебрегаем токами смещения.", "Educational SI calculations. The mountain block is illustrative. VES and MT assume horizontal isotropic layers without terrain, μ = μ₀ and negligible displacement current.")}</p>${labels()
   .map(([n, , , f, e]) => `<h3>${n}</h3><b>${f}</b><p>${e}</p>`)
   .join(
     "",
   )}<a href="https://doi.org/10.1190/1.1437915">Cagniard (1953) ↗</a> · <a href="https://em.geosci.xyz/">EM GeoSci ↗</a> · <a href="https://github.com/hinaface1731-blip/mt_inv">mt_inv ↗</a></article>`;
    icons();
    return;
  }
  const next = labels().findIndex((_, i) => !done.has(String(i)));
  if (route !== "lab") {
    if (route === "home") home(next);
    else welcome(next);
    icons();
    return;
  }
  main.innerHTML = `<section class="wrap syllabus"><div class="heading"><h2>${tabs[2]}</h2><input type="search" aria-label="${t("Поиск по темам", "Search topics")}" placeholder="${t("Поиск по темам", "Search topics")}"></div>
 <a class="row studioLink" href="#ves" data-search="ВЭЗ VES Веннер Wenner Шлюмберже Schlumberger инверсия inversion 1D"><span class="num">1D</span>${miniature(2)}<div><strong>${t("Многослойное ВЭЗ", "Layered VES")}</strong><div class="muted">${t("Три слоя, две установки и слепая инверсия", "Three layers, two arrays and blind inversion")}</div></div><span class="duration">${t("Практикум", "Studio")}</span>${icon("chevron-right")}</a>
 <a class="row" href="#mt-inversion" data-search="МТЗ АМТЗ MT AMT"><span class="num">1D</span>${miniature(4)}<div><strong>${t('Неоднозначность инверсии МТЗ','MT inversion ambiguity')}</strong><div class="muted">${t('Сравните решения по сопротивлению и фазе','Compare resistivity and phase solutions')}</div></div><span class="duration">${t("Практикум", "Studio")}</span>${icon("chevron-right")}</a>
 <a class="row" href="#ves-layers" data-search="ВЭЗ VES Schlumberger Шлюмберже"><span class="num">1D</span>${miniature(2)}<div><strong>${t("ВЭЗ · виден ли тонкий пласт?", "VES · can we see a thin bed?")}</strong><div class="muted">${t("От 1 до 12 слоёв, эквивалентность и чувствительность", "1 to 12 layers, equivalence and sensitivity")}</div></div><span class="duration">${t("Практикум", "Studio")}</span>${icon("chevron-right")}</a>
 <a class="row" href="#ert-qc" data-search="ЭРТ ERT DC"><span class="num">QC</span>${miniature(1)}<div><strong>${t("ЭРТ · можно ли доверять измерению?", "ERT · can we trust the reading?")}</strong><div class="muted">${t("Взаимность, плохой контакт и выбросы", "Reciprocity, poor contact and outliers")}</div></div><span class="duration">${t("Практикум", "Studio")}</span>${icon("chevron-right")}</a>
 ${surveyLinks(t)}${list(true)}<p hidden id="empty">${t("Нет совпадений", "No matches")}</p></section>`;
  $("input").oninput = () => {
    const value = ($("input") as HTMLInputElement).value.toLowerCase().trim();
    let count = 0;
    main.querySelectorAll<HTMLElement>(".row").forEach((el) => {
      el.hidden = !((el.textContent ?? "") + " " + el.dataset.search)
        .toLowerCase()
        .includes(value);
      if (!el.hidden) count++;
    });
    $("#empty").hidden = count > 0;
  };
  icons();
}
let three = false;
type Param = [string, number, number, number];
function fields(): Param[] {
  const m = t("м", "m"),
    rho: Param = ["ρ₁ · " + unit(), 5, 500, 20],
    layers: Param[] = [
      rho,
      ["h · " + m, 5, 500, 100],
      ["ρ₂ · " + unit(), 5, 500, 300],
    ];
  if (step === 4 && three)
    return [
      ["ρ₁ · " + unit(), 5, 1000, 100],
      ["h₁ · " + m, 5, 3000, 1000],
      ["ρ₂ · " + unit(), 5, 1000, 10],
      ["f · " + t("Гц", "Hz"), 1, 10000, 1],
      ["h₂ · " + m, 5, 3000, 2000],
      ["ρ₃ · " + unit(), 5, 2000, 1000],
    ];
  return [
    [
      ["U · " + t("В", "V"), 1, 48, 24],
      ["R · " + t("Ом", "Ω"), 1, 30, 6],
    ],
    [
      ["I · " + t("А", "A"), 1, 10, 1],
      ["ρ · " + unit(), 5, 500, 100],
      ["a · " + m, 1, 100, 10],
    ],
    layers,
    [
      ["ρ · " + unit(), 5, 500, 100],
      ["f · " + t("Гц", "Hz"), 1, 10000, 100],
    ],
    [...layers, ["f · " + t("Гц", "Hz"), 1, 10000, 100]],
    [["Seed", 42, 44, 42]],
  ][step] as Param[];
}
const fmt = (x: number) => Number(x.toPrecision(4)).toString();
let rows: number[][] = [],
  cols: string[] = [];
function plot(log: boolean, marker: number, phase = false) {
  const w = Math.max(360, Math.min(680, $("#output").clientWidth - 40)),
    H = 290;
  const tr = (v: number) => (log ? Math.log10(v) : v);
  const seriesRows = phase ? rows.map((r) => [r[0], r[2]]) : rows;
  const xv = rows.map((r) => tr(r[0])),
    yv = rows.flatMap((r) => r.slice(1, step === 5 ? 4 : 2).map(tr));
  const lo = Math.min(...xv),
    hi = Math.max(...xv),
    bottom = phase ? 0 : log ? Math.floor(Math.min(...yv) - 0.001) : 0,
    top = phase
      ? 90
      : log
        ? Math.ceil(Math.max(...yv) + 0.001)
        : Math.max(...yv);
  const x = (v: number) => 64 + ((tr(v) - lo) / (hi - lo)) * (w - 94),
    y = (v: number) =>
      244 - (((phase ? v : tr(v)) - bottom) / (top - bottom)) * 210;
  const ticks = (a: number, b: number, logarithmic = log) =>
    Array.from({ length: logarithmic ? Math.round(b - a) + 1 : 5 }, (_, i) =>
      logarithmic ? 10 ** (a + i) : a + ((b - a) * i) / 4,
    );
  return `<svg class="graph" viewBox="0 0 ${w} ${H}" role="img" aria-label="${cols.join(", ")}">${ticks(
    bottom,
    top,
    log && !phase,
  )
    .map(
      (v) =>
        `<path d="M64 ${y(v)}H${w - 30}"/><text x="56" y="${y(v) + 4}" text-anchor="end">${Number(v.toPrecision(3))}</text>`,
    )
    .join("")}${ticks(lo, hi)
    .map(
      (v) =>
        `<path d="M${x(v)} 34V244"/><text x="${x(v)}" y="268" text-anchor="middle">${Number(v.toPrecision(3))}</text>`,
    )
    .join(
      "",
    )}${(step === 5 ? [2, 3] : [1]).map((j) => `<polyline fill="none" stroke="${j === 3 ? "#ad4928" : "#24736b"}" stroke-dasharray="${j === 3 ? "6 4" : "none"}" stroke-width="3" points="${seriesRows.map((r) => x(r[0]) + "," + y(r[j])).join(" ")}"/>`).join("")}${(step === 5 ? rows : [seriesRows.reduce((p, r) => (Math.abs(r[0] - marker) < Math.abs(p[0] - marker) ? r : p))]).map((r) => `${step === 5 ? `<path style="stroke:#172c26;stroke-width:2" d="M${x(r[0])} ${y(r[1] * Math.exp(0.05))}V${y(r[1] * Math.exp(-0.05))}"/>` : ""}<circle cx="${x(r[0])}" cy="${y(r[1])}" r="4" fill="#172c26"/>`).join("")}</svg>`;
}
function compute(v: number[]) {
  const [a, b, c, d] = v,
    volt = t("В", "V"),
    amp = t("А", "A"),
    hz = t("Гц", "Hz"),
    m = t("м", "m"),
    ap = "ρₐ · " + unit();
  let result = "",
    extra = "";
  const series = (n: number, fn: (x: number) => number[]) =>
    Array.from({ length: n }, (_, i) => fn(i));
  if (step === 0) {
    const { i, p } = ohm(a, b);
    $("#wiring").innerHTML = circuit(a, b, t);
    result = `I = ${fmt(i)} ${amp} · P = ${fmt(p)} ${t("Вт", "W")}`;
    cols = ["U · " + volt, "I · " + amp];
    rows = series(5, (i) => [(a * i) / 4, (a * i) / 4 / b]);
  }
  if (step === 1) {
    result = "ΔU = " + fmt(field(c, b, a)) + " " + volt;
    cols = ["a · " + m, "ΔU · " + volt];
    rows = series(100, (i) => [i + 1, field(i + 1, b, a)]);
  }
  if (step === 2) {
    cols = ["a · " + m, ap];
    rows = series(61, (i) => [10 ** (i / 15), ves(10 ** (i / 15), a, b, c)]);
    result = "ρₐ (100 " + m + ") = " + fmt(rows[30][1]) + " " + unit();
  }
  if (step === 3) {
    cols = ["z · " + m, "|E| / |E₀|"];
    result = "δ = " + fmt(skin(b, a)) + " " + m;
    rows = series(51, (i) => [(i * skin(b, a)) / 10, Math.exp(-i / 10)]);
  }
  if (step === 4) {
    const response = (f: number) =>
      three ? layeredMT(f, [a, c, v[5]], [b, v[4]]) : mt(f, a, b, c);
    const { rho, phase } = response(d);
    result = `ρₐ = ${fmt(rho)} ${unit()} · φ = ${fmt(phase)}°`;
    cols = ["f · " + hz, ap, "φ · °"];
    rows = series(61, (i) => {
      const f = 10 ** (i / 10 - 2),
        z = response(f);
      return [f, z.rho, z.phase];
    });
    rows.push([d, rho, phase]);
    rows.sort((x, y) => x[0] - y[0]);
    rows = rows.filter((r, i) => !i || r[0] !== rows[i - 1][0]);
  }
  if (step === 5) {
    const { models, data, freqs } = inverse(wide, a);
    const valid = models.filter((m) => m.rms <= 1);
    const A = models[0],
      B = valid.reduce(
        (p, m) => (Math.abs(m.h - A.h) > Math.abs(p.h - A.h) ? m : p),
        A,
      );
    result = t("Моделей", "Models") + " (RMS ≤ 1) · " + valid.length;
    extra =
      [A, B]
        .map(
          (z, i) =>
            `<p>${i ? "┄ B" : "━ A"} · ${z.r} ${unit()} · ${z.h} ${m} · RMS ${fmt(z.rms)}</p>`,
        )
        .join("") +
      (reveal
        ? `<p>${t("Истина", "Truth")} · 20 ${unit()} · 100 ${m}</p>`
        : "");
    cols = ["f · " + hz, "● ±σ " + ap, "A", "B", "ε A", "ε B"];
    rows = freqs.map((f, i) => [
      f,
      data[i],
      A.pred[i],
      B.pred[i],
      A.residual[i],
      B.residual[i],
    ]);
  }
  const log = [1, 2, 4, 5].includes(step);
  $("#output").innerHTML =
    `<h3>${result}</h3>${extra}<div class="muted">${cols[1]} ↑ &nbsp; ${cols[0]} → &nbsp; (${log ? "log–log" : t("линейная", "linear")})</div>${plot(log, [a, c, 100, step === 3 ? skin(b, a) : 1, d, 1][step])}${step === 4 ? `<div class="muted">φ · ° ↑ &nbsp; f · ${hz} → (log)</div>${plot(true, d, true)}` : ""}<details><summary>${t("Таблица значений", "Value table")}</summary><table><thead><tr>${cols.map((s) => "<th>" + s + "</th>").join("")}</tr></thead><tbody>${rows.map((r) => "<tr>" + r.map((x) => "<td>" + fmt(x) + "</td>").join("") + "</tr>").join("")}</tbody></table></details>`;
}
function lesson(kind: string) {
  const [name, desc, q, formula, explain, key] = labels()[step],
    lab = kind === "lab";
  three = step === 4 && lab && localStorage.mtLayers === "3";
  const params = fields(),
    store = "v1-" + step + (three ? "-3" : "");
  let vals = params.map((p) => p[3]);
  try {
    const saved = JSON.parse(
      demo ? sessionStorage["demo-" + store] : localStorage[store],
    );
    if (
      vals.every(
        (_, i) =>
          Number.isInteger(saved[i]) &&
          saved[i] >= params[i][1] &&
          saved[i] <= params[i][2],
      )
    )
      vals = vals.map((_, i) => saved[i]);
  } catch {
    /* defaults */
  }
  if (kind === "lab" && step === 2 && sessionStorage.vesPreview) {
    const h = Number(sessionStorage.vesPreview);
    if (Number.isInteger(h) && h >= 10 && h <= 180) vals = [20, h, 300];
    sessionStorage.removeItem("vesPreview");
  }
  main.innerHTML = `<section class="wrap work"><a href="#${lab ? "lab" : "learn"}">${icon("arrow-left")} ${lab ? t("Лаборатории", "Labs") : t("Программа курса", "Course outline")}</a><h2>${step + 1} / 6 · ${name}</h2><p>${desc}</p>${step === 0 && !demo ? `<a class="moreVES" href="#specimen">${t("От обнажения до керна · опыт с породой", "From outcrop to core · rock experiment")} →</a>` : ""}${step === 1 ? `<a class="moreVES" href="#array">${t("Расставить электроды", "Place electrodes")} →</a> <a class="moreVES" href="#field">${t("Исследовать поле зондом", "Explore with a probe")} →</a>` : ""}${step === 2 ? `<a class="moreVES" href="#ves">${t("Перейти к трём слоям и инверсии", "Open three-layer inversion")} →</a>` : ""}<div class="bench"><aside>${step === 0 ? '<div id="wiring"></div>' : miniature(step)}<h3>${formula}</h3>${step === 4 && lab ? `<button id="layers">${three ? t("Вернуться к двум слоям", "Use two layers") : t("Добавить третий слой", "Try three layers")}</button><p class="muted">${three ? t("Три слоя · нижний бесконечен", "Three layers · infinite basement") : t("Два слоя · нижний бесконечен", "Two layers · infinite basement")}</p>` : ""}${params.map(([label, min, max], i) => `<label>${label}<output>${vals[i]}</output><input type="range" min="${min}" max="${max}" value="${vals[i]}"></label>`).join("")}${step === 5 ? `<button id="band">${wide ? t("Убрать", "Remove") : t("Добавить", "Add")} 100–10 000 ${t("Гц", "Hz")}</button><button id="truth">${reveal ? t("Скрыть", "Hide") : t("Показать", "Show")} ${t("модель", "model")}</button>` : ""}<div class="actions"><button id="reset">${icon("rotate-ccw")}${t("Сброс", "Reset")}</button><button id="csv">${icon("download")} CSV</button></div></aside><div id="output"></div></div><div class="quiz"><h3>${q}</h3>${[t("Увеличится", "Increase"), t("Уменьшится", "Decrease"), t("Не изменится", "Stay constant")].map((s, i) => `<button data-answer="${i}">${s}</button>`).join("")}<p role="status"></p><details><summary>${t("Объяснение и ограничения", "Explanation and limits")}</summary><p>${explain}</p><a href="#about">${t("Источники", "References")} ↗</a></details></div><a class="primary" href="#${step === 5 ? "home" : kind + (step + 1)}">${step === 5 ? t("На главную", "Home") : t("Далее", "Next")}${icon("arrow-right")}</a></section>`;
  if (step === 4 && lab)
    $("#layers").onclick = () => {
      localStorage.mtLayers = three ? "2" : "3";
      render();
    };
  compute(vals);
  document.querySelectorAll<HTMLInputElement>("aside input").forEach(
    (input, i) =>
      (input.oninput = () => {
        vals[i] = +input.value;
        input.previousElementSibling!.textContent = input.value;
        if (demo) sessionStorage["demo-" + store] = JSON.stringify(vals);
        else localStorage[store] = JSON.stringify(vals);
        compute(vals);
      }),
  );
  $("#reset").onclick = () => {
    if (demo) sessionStorage.removeItem("demo-" + store);
    else localStorage.removeItem(store);
    wide = reveal = false;
    render();
  };
  if (step === 5) {
    $("#band").onclick = () => {
      wide = !wide;
      render();
    };
    $("#truth").onclick = () => {
      reveal = !reveal;
      render();
    };
  }
  $("#csv").onclick = () => {
    const link = document.createElement("a");
    link.download = "geolab-" + step + ".csv";
    link.href = URL.createObjectURL(
      new Blob([[cols, ...rows].map((r) => r.join(",")).join("\n")], {
        type: "text/csv",
      }),
    );
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  document.querySelectorAll<HTMLElement>("[data-answer]").forEach(
    (el) =>
      (el.onclick = () => {
        const ok = el.dataset.answer === key;
        if (ok && !demo) {
          done.add(String(step));
          localStorage.completed = [...done].join("");
        }
        $(".quiz p").textContent =
          (ok
            ? t("Верно. ", "Correct. ")
            : t("Проверьте ещё раз. ", "Try again. ")) + explain;
      }),
  );
}
window.onhashchange = () => {
  wide = reveal = false;
  render();
  window.scrollTo(0, 0);
};
render();
