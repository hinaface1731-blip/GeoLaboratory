import type { T } from "./types.ts";
import { valley, equipment, aquifer } from "./field.ts";
import { art } from "./planetArt.ts";
import { planArt, profile } from "./model.ts";
import { levels, resumeLink } from "./path.ts";

const plate = "/academy.webp";
function landmarks(t: T) {
  return [
    [
      t("Речная долина", "River valley"),
      t(
        "Вода уносит обломки породы и постепенно углубляет русло.",
        "Flowing water carries rock fragments away and slowly cuts a channel.",
      ),
      "river",
      "49%",
      "31%",
    ],
    [
      t("Складка", "Fold"),
      t(
        "Изогнутые полосы показывают, как слои породы смялись при сжатии.",
        "The curved bands show how compression bent layers of rock.",
      ),
      "deformation",
      "32%",
      "63%",
    ],
    [
      t("Разлом", "Fault"),
      t(
        "Проследите светлый слой. По разные стороны разлома он оказался на разной высоте.",
        "Trace a pale bed. It sits at different heights across the fault.",
      ),
      "sequence",
      "64%",
      "69%",
    ],
  ];
}
function landscape(t: T) {
  return `<figure class="acLand"><div><img src="${plate}" alt="${t("Горная долина и разрез со складками и разломом. Художественная схема", "Illustrative mountain valley cutaway with folded and faulted beds")}">${landmarks(
    t,
  )
    .map(
      ([name, , , x, y], i) =>
        `<button class="acPin" data-pin="${i}" style="left:${x};top:${y}" aria-label="${i + 1} · ${name}" aria-pressed="${i === 0}">${i + 1}</button>`,
    )
    .join("")}</div>
 <figcaption id="acCaption" aria-live="polite"></figcaption></figure>`;
}
export function homePlate(t: T, legacy: string) {
  const link = resumeLink(t, legacy);
  return `<section class="acFront"><div class="acWrap acSpread"><div class="acLead">
 <div class="acLabel"><span></span>${t("Академия наук о Земле", "Earth science academy")}</div>
 <h1>${t("Познай Землю", "Explore Earth")}</h1>
 <p class="acSub">${t("От минералов до глубинных недр", "From minerals to the deep interior")}</p>
 <p>${t("Изучайте геологию и геофизику на опытах. Выясните, как растут горы, где искать воду и как увидеть скрытые под землёй породы.", "Learn geology and geophysics through experiments. Discover how mountains grow, where to find water and how to see rocks hidden underground.")}</p>
 <div class="acActions"><a class="geoGo" href="${link || "#lesson-river"}">${link ? t("Продолжить обучение", "Resume learning") : t("Начать обучение", "Start learning")} <i data-lucide="arrow-right"></i></a><a href="#lab" class="acSecondary">${t("Открыть GeoLab", "Open GeoLab")}</a></div>
 </div>${landscape(t)}</div></section>
 <div class="acWrap"><section class="acScience"><div><span class="acLabel">${t("Первый опыт", "First experiment")}</span><h2>${t("Как река прорезает горы?", "How do rivers carve mountains?")}</h2><p>${t("Геолог изучает, из чего состоит Земля и как она меняется. Передвиньте ползунок времени и понаблюдайте за слоями, которые открывает река.", "Geologists study what Earth is made of and how it changes. Move the time slider to see which layers the river exposes.")}</p><a href="#lesson-river">${t("Разобраться в первом уроке", "Investigate in lesson one")} →</a></div>
 <div class="acFigure"><div id="valleySketch"></div><label for="riverTime">${t("Ход времени", "Passage of time")} <output id="riverStage"></output></label><input id="riverTime" type="range" min="0" max="3" value="0"></div></section>
 <section class="acIntroPath"><div class="acTop"><h2>${t("Путь исследователя", "The explorer’s path")}</h2><a href="#learn">${t("Вся программа", "Full programme")} →</a></div>
 <div>${levels(t)
   .map(
     ([name], j) =>
       `<a href="#level-${j + 1}"><span>0${j + 1}</span>${name}</a>`,
   )
   .join("")}</div></section>
 <section class="acScience acSurvey"><div><span class="acLabel">${t("Экспедиции", "Expeditions")}</span><h2>${t("Где искать руду?", "Where is the ore?")}</h2>
 <p>${t("Геофизик исследует недра по измерениям на поверхности. Выберите приборы, проведите съёмку и решите, где бурить. Бюджета хватит только на одну скважину.", "Geophysicists probe underground with surface readings. Choose instruments, survey the area and decide where to drill. The budget allows just one borehole.")}</p><a href="#expeditions">${t("Выбрать экспедицию", "Choose an expedition")} →</a></div>${equipment(t)}</section></div>`;
}
export function bindPlate(root: HTMLElement, t: T) {
  const pins = landmarks(t);
  const show = (i: number) => {
    root
      .querySelectorAll<HTMLButtonElement>("[data-pin]")
      .forEach((el, k) => el.setAttribute("aria-pressed", String(i === k)));
    const [name, desc, slug] = pins[i];
    root.querySelector("#acCaption")!.innerHTML =
      `<a href="#lesson-${slug}">0${i + 1} · ${name} →</a><span>${desc}</span>`;
  };
  root
    .querySelectorAll<HTMLButtonElement>("[data-pin]")
    .forEach((el, k) => (el.onclick = () => show(k)));
  show(0);
  const slider = root.querySelector<HTMLInputElement>("#riverTime");
  if (!slider) return;
  const draw = () => {
    const i = +slider.value;
    root.querySelector("#valleySketch")!.innerHTML = valley(t, i);
    const label = t(
      `Глубина долины ${18 + i * 39} м`,
      `Valley depth ${18 + i * 39} m`,
    );
    root.querySelector("#riverStage")!.textContent = label;
    slider.setAttribute("aria-valuetext", label);
  };
  slider.oninput = draw;
  draw();
}
export function atlasBar(t: T) {
  return `<div class="acBreadcrumb"><a href="#atlas">${t("Минералы", "Minerals")}</a><a href="#atlas-rocks">${t("Горные породы", "Rocks")}</a><a href="#atlas-objects">${t("Геологические объекты", "Geological features")}</a><a href="#level-3">${t("Уроки минералогии", "Mineralogy lessons")} →</a></div>`;
}
export function objects(root: HTMLElement, t: T) {
  const a = art(t);
  const entries = [
    [
      t("Речная долина", "River valley"),
      t(
        "Вытянутое понижение рельефа с руслом. Врезание реки вскрывает породы на бортах.",
        "An elongated lowland with a channel. Incision exposes rocks along the valley walls.",
      ),
      valley(t, 2),
      "river",
    ],
    [
      t("Водоносный горизонт", "Aquifer"),
      t(
        "Порода, которая запасает воду и способна отдавать её скважине. Здесь насыщенный песок показан голубым.",
        "Rock that stores and delivers water to wells. Blue marks saturated sand.",
      ),
      aquifer(t, 1),
      "targets",
    ],
    [
      t("Складка", "Fold"),
      t(
        "Изгиб слоёв без разрыва. Отыщите свод и оба крыла.",
        "A continuous bend in layers. Identify the crest and both limbs.",
      ),
      a.deformation(1),
      "deformation",
    ],
    [
      t("Разлом", "Fault"),
      t(
        "Разрыв со смещением блоков. Светлый слой справа опущен.",
        "A fracture with slip. The light bed drops on the right.",
      ),
      a.deformation(2),
      "sequence",
    ],
    [
      t("Зона субдукции", "Subduction zone"),
      t(
        "Одна плита погружается под другую. Рядом формируются глубоководные желоба и вулканические дуги.",
        "One plate descends beneath another. Trenches and volcanic arcs can form nearby.",
      ),
      a.subduction(2),
      "subduction",
    ],
    [
      t("Карстовая полость", "Karst cavity"),
      t(
        "Пустота в растворимой породе. График показывает ослабление притяжения над условной полостью.",
        "A void in soluble rock. The curve shows reduced gravity over an idealized cavity.",
      ),
      profile(t, "void", 0),
      "karst",
    ],
  ];
  document.title =
    t("Геологические объекты", "Geological features") + " · GeoLab";
  root.innerHTML =
    atlasBar(t) +
    `<div class="acWrap acObjects"><h1>${t("Геологические объекты", "Geological features")}</h1><p>${t("Выберите метку на иллюстрации или изучите схемы ниже. Масштаб условный.", "Select a point or study the diagrams below. Not to scale.")}</p>${landscape(t)}
 <div class="acIndex">${entries.map(([name, desc, scene, slug]) => `<section>${scene}<h2>${name}</h2><p>${desc}</p><a href="#lesson-${slug}">${t("Открыть опыт", "Experiment")} →</a></section>`).join("")}</div><a href="#library">Physical Geology · ${t("Источники", "Sources")} →</a></div>`;
  bindPlate(root, t);
}
export function expeditions(root: HTMLElement, t: T) {
  const list = [
    [
      "expedition",
      t("Руда на глубине", "Deep ore"),
      t(
        "Где заложить единственную скважину? Проверьте два поля, сравните шесть гипотез и сдайте отчёт.",
        "Where should the only well go? Check two fields, compare six hypotheses and submit a report.",
      ),
      planArt(t, 1),
      "planning",
    ],
    [
      "mission-water",
      t("Вода для посёлка", "Village water"),
      t(
        "Выберите участок с водоносным песчаником. Сравните электрические и гравитационные измерения.",
        "Choose a site with water-bearing sandstone. Compare electrical and gravity readings.",
      ),
      aquifer(t, 0),
      "aquifers",
    ],
    [
      "mission-void",
      t("Карст под дорогой", "Karst under the road"),
      t(
        "Изучите дефицит массы. Проверьте, можно ли различить две полости гравиметром.",
        "Investigate missing mass. Can a gravimeter distinguish two cavities?",
      ),
      profile(t, "void", 0),
      "karst",
    ],
    [
      "mission-ore",
      t("Самостоятельная съёмка", "Independent survey"),
      t(
        "Проверьте свой план на другом рудном участке без сопровождения.",
        "Test your plan independently on a new ore target.",
      ),
      profile(t, "ore", 0),
      "report",
    ],
  ];
  root.innerHTML = `<div class="acWrap acContracts"><span class="acLabel">${t("Учебный полигон", "Training site")}</span><h1>${t("Экспедиции", "Expeditions")}</h1><p>${t("На профиле семь станций. Из 24 единиц бюджета оставьте 6 на бурение. Можно отложить решение, если данных мало. Все участки вымышлены.", "Seven stations along one line. Keep 6 of 24 credits for drilling. Defer a decision if evidence is weak. Sites are fictional.")}</p>
 ${list.map(([route, name, desc, scene, slug], j) => `<section class="acScience"><div><span class="acLabel">${t("Контракт", "Contract")} 0${j + 1}</span><h2>${name}</h2><p>${desc}</p><div class="acActions"><a class="acButton" href="#${route}">${t("К заданию", "Open mission")} →</a><a href="#lesson-${slug}">${t("Подготовка", "Prepare")} →</a></div></div><div>${scene}<p class="acNote">${t("Пример модели до выезда", "Example model before fieldwork")}</p></div></section>`).join("")}
 ${equipment(t)}</div>`;
}
