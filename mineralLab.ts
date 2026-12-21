import {apatite} from "./thinView"
import { crystalView } from "./crystalView";
import { displayMask } from "./mineralDisplay";
import type { Specimen } from "./atlas";
import { scratch, mix, applyDensity, savedRecipe } from "./mineralPhysics";
import { readWorld, fieldSolver } from "./spatial";
import { rock } from "./basin";
import "./mineralLab.css";
type T = (ru: string, en: string) => string;
export function mineralLab(
  root: HTMLElement,
  t: T,
  items: Specimen[],
  route = "lab",
) {
  const title = t("Минералогия", "Mineralogy");
  document.title = title + " · GeoLab";
  const modes = [
    t("Коллекция", "Collection"),
    t("Твёрдость", "Hardness"),
    t("Шлиф", "Thin section"),
    t("Состав породы", "Rock composition"),
    t("Кристаллы", "Crystals"),
  ];
  const options = (key: string) =>
    items
      .map(
        (s) =>
          `<option value="${s.key}" ${key === s.key ? "selected" : ""}>${s.name}</option>`,
      )
      .join("");
  const find = (key: string) => items.find((s) => s.key === key)!;
  const get = (id: string) => root.querySelector<HTMLInputElement>("#" + id)!;
  const panel = (i: number) => get("minPanel" + i);
  const credits = `<p class="credits">© Rob Lavinsky, iRocks.com · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · ${t("Источники и размеры указаны на страницах образцов. Масштаб снимков различается.", "See individual specimens for sources and dimensions. Image scales differ.")}</p>`;
  root.innerHTML = `<article class="wrap atlas mineralLab">
<div class="atlasHead"><div><small><i></i>GeoLab · ${t("Практикум", "Practical")}</small><h1>${title}</h1></div><a href="#atlas">← ${t("Атлас и самопроверка", "Atlas and quiz")}</a></div>
<div class="minModes">${modes.map((name, i) => `<button aria-pressed="${i === 0}" aria-controls="minPanel${i}">${name}</button>`).join("")}</div>
${modes.map((name, i) => `<section aria-label="${name}" id="minPanel${i}" ${i ? "hidden" : ""}></section>`).join("")}</article>`;
  const buttons = root.querySelectorAll<HTMLButtonElement>(".minModes button");
  buttons.forEach(
    (b, i) =>
      (b.onclick = () =>
        buttons.forEach((btn, j) => {
          btn.setAttribute("aria-pressed", String(i === j));
          panel(j).hidden = i !== j;
        })),
  );
  panel(0).innerHTML =
    `<div class="minFilters"><input id="minSearch" type="search" aria-label="${t("Поиск минерала", "Find mineral")}" placeholder="${t("Название или формула, например FeS2", "Name or formula, e.g. FeS2")}"><select id="minGroup" aria-label="${t("Группа", "Group")}"><option value="">${t("Все группы", "All groups")}</option>${[...new Set(items.map((s) => s.group))].map((group) => `<option>${group}</option>`).join("")}</select><span id="minCount" role="status"></span><button id="minReset">${t("Сбросить", "Reset")}</button></div><div class="minGrid"></div>${credits}`;
  const normalize = (s: string) =>
    s.normalize("NFKC").toLowerCase().replace(/\s/g, "");
  function filter() {
    const q = normalize(get("minSearch").value),
      group = get("minGroup").value;
    const results = items.filter(
      (s) =>
        (!group || group === s.group) &&
        [s.key, s.name, s.formula, s.place].some((v) =>
          normalize(v).includes(q),
        ),
    );
    get("minCount").textContent = results.length + " / " + items.length;
    root.querySelector(".minGrid")!.innerHTML =
      results
        .map(
          (s) =>
            `<a href="#atlas-${s.key}"><img ${displayMask(s.key)} alt="" src="${s.src}"><div><span>${s.group}</span><strong>${s.name}</strong><b>${s.formula}</b></div></a>`,
        )
        .join("") ||
      `<p>${t("Нет совпадений. Попробуйте убрать фильтр группы.", "No matches. Try clearing the group filter.")}</p>`;
  }
  get("minSearch").oninput = get("minGroup").onchange = filter;
  get("minReset").onclick = () => {
    get("minGroup").value = get("minSearch").value = "";
    filter();
    get("minSearch").focus();
  };
  filter();
  const pair = (id: string, a: string, b: string) =>
    `<div class="minPair">${[a, b].map((k, i) => `<div><label for="${id + i}">${t("Минерал", "Mineral")} ${i ? "B" : "A"}</label><select aria-label="${t("Минерал", "Mineral")} ${i ? "B" : "A"}" id="${id + i}">${options(k)}</select><div id="${id}Photo${i}"></div></div>`).join("")}</div>`;
  function selection(id: string) {
    return [0, 1].map((i) => {
      const s = find(get(id + i).value);
      get(id + "Photo" + i).innerHTML =
        `<a href="#atlas-${s.key}"><img ${displayMask((s as Specimen).key)} alt="${s.name}" src="${s.src}">${s.density + " " + t("кг/м³", "kg/m³")} ↗</a>`;
      return s;
    });
  }
  const mohs = [
    "talc",
    "gypsum",
    "calcite",
    "fluorite",
    "fluorapatite",
    "orthoclase",
    "quartz",
    "topaz",
    "corundum",
    "diamond",
  ];
  const extra: Record<string, string> = {
    fluorapatite: t("Фторапатит", "Fluorapatite"),
    corundum: t("Корунд", "Corundum"),
    diamond: t("Алмаз", "Diamond"),
  };
  panel(1).innerHTML =
    `<h2>${t("Кто оставит царапину?", "Which will leave a scratch?")}</h2><p>${t("Выберите эталон Мооса и сравните его с образцом B. Шкала задаёт порядок. Алмаз не вдвое твёрже апатита по определению шкалы.", "Pick a Mohs reference and compare it with B. This is a ranking. A score of 10 does not mean twice the hardness of 5.")}</p>
<div class="minScale">${mohs.map((key, i) => `<button aria-pressed="false" data-ref="${key}"><strong>${i + 1}</strong>${extra[key] ?? find(key).name}</button>`).join("")}</div>
<div class="minBench">${pair("scratch", "pyrite", "chalcopyrite")}<div><h3>${t("Твёрдость и цвет черты", "Hardness and streak")}</h3><div id="scratchOut" role="status"></div><p>${t("Борозда остаётся после удаления порошка. Черта — цвет порошка. Твёрдые зёрна могут поцарапать сам фарфор. Используйте виртуальную пробу.", "A groove remains after loose powder is removed. Streak is the powder colour. Hard grains may scratch the porcelain itself. Use the virtual test.")}</p><p>${t("Грань формируется при росте. Спайность проявляется при расколе по слабым плоскостям структуры. У флюорита кубические кристаллы могут давать октаэдрические обломки. Отдельность связана с дефектами, например с двойникованием.", "Faces form during growth. Cleavage follows weak planes in the structure. Cubic fluorite can yield octahedral fragments. Parting follows defects such as twin planes.")}</p></div></div>${credits}`;
  const aSelect = root.querySelector<HTMLSelectElement>("#scratch0")!;
  for (const [k, name] of Object.entries(extra))
    aSelect.add(new Option(name, k));
  const refs = root.querySelectorAll<HTMLButtonElement>("[data-ref]");
  function compare() {
    const key = aSelect.value,
      ref = mohs.indexOf(key) + 1;
    refs.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.ref === key)),
    );
    const b = find(get("scratch1").value);
    const a = extra[key]
      ? { name: extra[key], hardness: String(ref) }
      : find(key);
    for (const [i, s] of [a, b].entries()) {
      get("scratchPhoto" + i).innerHTML =
        "src" in s
          ? `<a href="#atlas-${(s as Specimen).key}"><img ${displayMask((s as Specimen).key)} alt="${s.name}" src="${s.src}">${s.hardness} · ${(s as Specimen).streak} ↗</a>`
          : `<a href="https://www.handbookofmineralogy.org/pdfs/${key}.pdf"><strong>${ref}</strong>Handbook ↗</a>`;
    }
    const winner = scratch(a.hardness, b.hardness);
    get("scratchOut").textContent = winner
      ? t("Ожидается борозда на образце ", "Expect a groove on specimen ") +
        (winner > 0 ? "B" : "A") +
        " · " +
        (winner > 0 ? b : a).name
      : t(
          "Диапазоны перекрываются. По твёрдости выбрать нельзя. Сравните спайность и черту.",
          "Ranges overlap. Hardness alone is inconclusive. Compare cleavage and streak.",
        );
  }
  refs.forEach(
    (b) =>
      (b.onclick = () => {
        aSelect.value = b.dataset.ref!;
        compare();
      }),
  );
  aSelect.onchange = get("scratch1").onchange = compare;
  compare();
  panel(2).innerHTML =
    `<h2>${t("Одно зерно, два режима", "One grain, two views")}</h2><p>${t("Сийлинъярви, Финляндия · Найдите крупное вытянутое зерно в центре обоих кадров. Проследите одну и ту же трещину.", "Siilinjärvi, Finland · Locate the large elongated grain in the centre of each frame. Trace the same fracture.")}</p><div class="petroActions"><a href="#atlas-rocks">${t("Породы","Rocks")} · QAPF →</a> <a href="#atlas-thin">${t("Пять шлифов и точечный подсчёт","Five slides and point counting")} →</a><a href="#atlas-water">${t("Кальцит и вода","Calcite and water")} →</a></div><figure class="thinPair"><div><img src="${apatite}" alt="${t("Зерно фторапатита в карбонатной массе, в XPL серо-голубое, в PPL почти бесцветное. Линейка 1 мм.", "Fluorapatite in carbonate, grey-blue in XPL and nearly colourless in PPL. Scale bar 1 mm.")}"></div><figcaption><b>XPL · ${t("Скрещенные поляризаторы", "Crossed polars")}</b><b>PPL · ${t("Один поляризатор", "Plane polarised")}</b></figcaption></figure>
<p class="credits"><a href="https://commons.wikimedia.org/wiki/File:Thin_section_microscopy_Siilinj%C3%A4rvi_R301_6170_apatite.jpg">© kallerna</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · ${t("Уменьшено", "Resized")} · <a href="https://www.handbookofmineralogy.org/pdfs/fluorapatite.pdf">Ca₅(PO₄)₃F ↗</a></p>
<details class="atlasNotes"><summary>${t("Почему зерно меняет цвет?", "Why does the colour change?")}</summary><p>${t("В режиме PPL оцените рельеф и собственную окраску фторапатита. В XPL анализатор выявляет интерференцию. Разность хода δ = d · Δn зависит от толщины шлифа и двупреломления в данном сечении. При d = 30 мкм и Δn = 0,004 получаем 120 нм. Это пример расчёта. Толщина данного шлифа неизвестна.", "In PPL assess relief and body colour in transmitted light. In XPL the analyser reveals interference. Retardation δ = d · Δn depends on thickness and effective birefringence. For d = 30 μm and Δn = 0.004 the result is 120 nm. This is an example. The actual section thickness is unknown.")}</p><p>${t("Изотропное зерно обычно остаётся тёмным при вращении под скрещенными поляризаторами. Анизотропное тоже может погаснуть при определённой ориентации. Одного кадра для диагностики недостаточно.", "An isotropic grain normally stays dark during rotation under crossed polars. An anisotropic grain can also go extinct at certain orientations. One frame is insufficient for identification.")}</p></details>`;
  const thin = root.querySelector(".thinPair")!;
  const view = thin.querySelector("div")!.cloneNode(true) as HTMLElement;
  view.setAttribute("aria-hidden", "true");
  thin.append(view);
  const world = readWorld(),
    v = world.volume;
  const kg = t(" кг/м³", " kg/m³");
  panel(3).innerHTML =
    `<h2>${t("От зерна к гравитационной аномалии", "From grains to gravity")}</h2><p>${t("Смешайте два минерала и заполните поры пресной водой. Попробуйте сменить магнетит на галит. Как изменится знак аномалии?", "Mix two minerals and fill the pores with fresh water. Replace magnetite with halite. What happens to the anomaly sign?")}</p>
<div class="minBench"><div>${pair("mix", "magnetite", "quartz")}
<label for="fraction">${t("Доля A в объёме зёрен", "Volume fraction of A in solids")} <output id="part"></output></label><input id="fraction" type="range" value="25">
<label for="porosity">${t("Пористость", "Porosity")} φ <output id="voids"></output></label><input id="porosity" type="range" value="10" max="60" step="0.1">
<button id="usePhi">${t("Взять φ песчаника с полигона", "Use survey sandstone φ")}</button></div>
<div><div id="mixOut" role="status"></div><button id="toVolume"></button>
<p>${t("На полигоне изменится только контраст плотности тела с шагом 10 кг/м³. Геометрия, намагниченность и сопротивление сохранятся. Доступна отмена.", "Only the source density contrast changes, in 10 kg/m³ steps. Geometry, magnetisation and resistivity stay fixed. Undo is available.")}</p></div></div>
<details class="atlasNotes"><summary>${t("Формула и допущения", "Equation and assumptions")}</summary><p>ρ = (1 − φ) [xρA + (1 − x)ρB] + φ · 1000</p><p>${t("x — объёмная доля A в твёрдой части. Массовая доля A в ней равна xρA / [xρA + (1 − x)ρB]. Вмещающая порода имеет плотность 2700 кг/м³. Плотности минералов справочные. Объёмы складываются, реакции не учитываются. Галит в пресной воде растворялся бы.", "x is the volume fraction of A among solids. Its solid mass fraction is xρA / [xρA + (1 − x)ρB]. Host density is 2700 kg/m³. Representative densities and additive volumes are assumed. Reactions are omitted. Halite would dissolve in fresh water.")}</p></details>${credits}`;
  const [first, second] = [get("fraction"), get("porosity")];
  const recipe = savedRecipe(v.contrast);
  if (recipe && !("kind" in recipe)) {
    get("mix0").value = recipe.a;
    get("mix1").value = recipe.b;
    first.value = String(recipe.solidPercent);
    second.value = String(recipe.porePercent);
  }
  crystalView(panel(4), t, items, route.slice(8));
  if (route.startsWith("crystal-")) buttons[4].click();
  if (route === "mix") buttons[3].click();
  function calculate() {
    const [a, b] = selection("mix");
    const r = mix(
      a.density,
      b.density,
      first.valueAsNumber / 100,
      second.valueAsNumber / 100,
    );
    get("part").textContent = first.value + "%";
    get("voids").textContent = second.value + "%";
    const target = r.transfer;
    const x = world.basin.station,
      y = v.line;
    const g = (contrast: number) =>
      fieldSolver({ ...v, contrast })
        .sample(x, y)
        .g.toFixed(4);
    get("mixOut").innerHTML =
      `<div class="mixStats"><span>${t("Плотность породы", "Bulk density")}<strong>${r.bulk.toFixed(1)}${kg}</strong></span><span>${t("Масса A в зёрнах", "Solid mass fraction A")}<strong>${(100 * r.mass).toFixed(1)}%</strong></span></div>Δρ = ${r.contrast.toFixed(1)}${kg}<hr>${t("Пункт", "Station")} (${x}, ${y}) ${t("м", "m")} · Δg<br><strong>${g(v.contrast)} → ${g(target ?? r.contrast)} ${t("мГал", "mGal")}</strong>`;
    const send = get("toVolume");
    send.disabled = target === null;
    send.textContent =
      target === null
        ? t(
            "За пределами полигона (−2400…1800)",
            "Outside survey range (−2400…1800)",
          )
        : t("Применить на полигоне", "Apply to survey") +
          " · " +
          target +
          kg +
          " →";
    send.onclick = () => {
      if (target !== null) {
        applyDensity({
          a: a.key,
          b: b.key,
          solidPercent: first.valueAsNumber,
          porePercent: second.valueAsNumber,
        });
        location.hash = "volume";
      }
    };
  }
  first.oninput =
    second.oninput =
    get("mix0").onchange =
    get("mix1").onchange =
      calculate;
  get("usePhi").onclick = () => {
    second.value = (100 * rock(world.basin).phi).toFixed(1);
    calculate();
  };
  calculate();
}
