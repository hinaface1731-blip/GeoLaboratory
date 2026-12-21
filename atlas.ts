import { rocksView } from "./rocksView";
import { waterPage } from "./carbonateView";
import { thinPage } from "./thinView";
import { families } from "./crystal";
import { displayMask } from "./mineralDisplay";
import { additions, properties } from "./mineralData";
import { mineralLab } from "./mineralLab";
import "./atlas.css";
type Translate = (a: string, b: string) => string;
export function collection(t: Translate) {
  return [
    {
      key: "magnetite",
      file: "Magnetite-118736.jpg",
      src: "/minerals/Magnetite-118736.jpg",
      name: t("Магнетит", "Magnetite"),
      formula: "Fe₃O₄",
      group: t("Оксиды", "Oxides"),
      hardness: "5.5–6.5",
      streak: t("Чёрная", "Black"),
      size: "6 × 5.8 × 2.6",
      place: t("Серро-Уаньякино, Боливия", "Cerro Huañaquino, Bolivia"),
      alt: t(
        "Сросток чёрных блестящих октаэдров",
        "Cluster of glossy black octahedra",
      ),
      observe: t(
        "Найдите треугольные грани. У хорошо развитого октаэдра их восемь. Здесь одни кристаллы частично скрыты другими.",
        "Look for triangular faces. A complete octahedron has eight. In this cluster some crystals partly hide others.",
      ),
      clue: t(
        "Сильное притяжение к магниту и чёрная черта.",
        "Strong attraction to a magnet and a black streak.",
      ),
      note: t(
        "Даже небольшая доля магнетита может заметно повысить магнитную восприимчивость породы. Для прогноза аномалии нужны ещё форма тела и направление намагниченности.",
        "Even a small fraction may increase a rock’s magnetic susceptibility. Predicting an anomaly also requires the geometry and direction of magnetization.",
      ),
    },
    {
      key: "hematite",
      file: "Hematite-254990.jpg",
      src: "/minerals/Hematite-254990.jpg",
      name: t("Гематит", "Hematite"),
      formula: "Fe₂O₃",
      group: t("Оксиды", "Oxides"),
      hardness: "5–6",
      streak: t("Вишнёвая или красно-бурая", "Cherry red to reddish brown"),
      size: "7.2 × 6.4 × 5.8",
      place: t("Нову-Оризонти, Бразилия", "Novo Horizonte, Brazil"),
      alt: t(
        "Параллельные металлически блестящие пластинки",
        "Parallel blades with metallic reflections",
      ),
      observe: t(
        "Посмотрите на край сростка. Тонкие пластинки собраны почти параллельно. Блеск поверхности скрывает цвет порошка.",
        "Look along the edge. The thin blades are nearly parallel. Their surface lustre conceals the colour of the powder.",
      ),
      clue: t(
        "Красно-бурая черта даже у стально-серого образца.",
        "A reddish brown streak even on a steel-grey specimen.",
      ),
      note: t(
        "Гематит может сохранять остаточную намагниченность. Доля железа сама по себе не определяет магнитный отклик руды.",
        "Hematite can carry remanent magnetization. Iron content alone cannot predict the magnetic response of an ore.",
      ),
    },
    {
      key: "pyrite",
      file: "Pyrite-200582.jpg",
      src: "/minerals/Pyrite-200582.jpg",
      name: t("Пирит", "Pyrite"),
      formula: "FeS₂",
      group: t("Сульфиды", "Sulfides"),
      hardness: "6–6.5",
      streak: t(
        "Зеленовато-чёрная до буро-чёрной",
        "Greenish black to brownish black",
      ),
      size: "10.6 × 9.6 × 0.3",
      place: t("Спарта, Иллинойс, США", "Sparta, Illinois, USA"),
      alt: t(
        "Плоский золотистый диск с радиальными штрихами",
        "Flat golden disc with radial striations",
      ),
      observe: t(
        "Проследите штрихи от центра к краям. Этот тонкий диск называют пиритовым солнцем. Толщина образца всего 3 мм.",
        "Trace the ridges from centre to rim. This thin disc is called a pyrite sun. It is just 3 mm thick.",
      ),
      clue: t(
        "Латунный блеск, высокая твёрдость и тёмная зеленоватая черта.",
        "Brassy lustre, high hardness and a dark greenish streak.",
      ),
      note: t(
        "Вкраплённый пирит может проявляться в вызванной поляризации. На отклик влияют размер зёрен и контакт с поровой жидкостью.",
        "Disseminated pyrite can produce an induced polarization response. Grain size and contact with pore fluid matter.",
      ),
    },
    {
      key: "graphite",
      file: "Graphite-233436.jpg",
      src: "/minerals/Graphite-233436.jpg",
      name: t("Графит", "Graphite"),
      formula: "C",
      group: t("Самородные элементы", "Native elements"),
      hardness: "1–2",
      streak: t("Чёрная до стально-серой", "Black to steel grey"),
      size: "5.6 × 3.8 × 1.8",
      place: t("Марлборо, Нью-Гэмпшир, США", "Marlborough, New Hampshire, USA"),
      alt: t(
        "Тёмный чешуйчатый образец со стальным блеском",
        "Dark flaky specimen with a steel-grey sheen",
      ),
      observe: t(
        "Рассмотрите тонкие листочки вдоль края. Между слоями атомов углерода связи слабее, чем внутри слоя.",
        "Look for thin sheets at the edge. Bonds between sheets of carbon atoms are weaker than bonds within each sheet.",
      ),
      clue: t(
        "Очень мягкий, распадается на листочки и оставляет тёмный след.",
        "Very soft, splits into sheets and leaves a dark mark.",
      ),
      note: t(
        "Связанные прослои графита могут создавать проводящую зону. При интерпретации ВЭЗ низкое сопротивление само по себе не доказывает наличие воды.",
        "Connected graphite sheets can form a conductor. Low resistivity in VES alone does not prove that groundwater is present.",
      ),
    },
    {
      key: "quartz",
      file: "Quartz-221141.jpg",
      src: "/minerals/Quartz-221141.jpg",
      name: t("Кварц", "Quartz"),
      formula: "SiO₂",
      group: t("Каркасные силикаты", "Framework silicates"),
      hardness: "7",
      streak: t("Белая", "White"),
      size: "7.1 × 6.4 × 5.7",
      place: t("Рудник Айдарадо, США", "Idarado Mine, USA"),
      alt: t(
        "Молочно-белые полупрозрачные кристаллы кварца",
        "Translucent milky quartz crystals",
      ),
      observe: t(
        "Сравните плоские грани призмы с заострёнными окончаниями. Молочно-белый цвет не позволяет уверенно отличить кварц от кальцита.",
        "Compare the flat prism faces with their pointed terminations. Milky colour alone cannot reliably distinguish quartz from calcite.",
      ),
      clue: t(
        "Твёрдость 7 и отсутствие хорошо выраженной спайности.",
        "Hardness 7 and no conspicuous cleavage.",
      ),
      note: t(
        "Зёрна кварца плохо проводят ток. В кварцевом песке важны связность пор и минерализация заполняющей их воды.",
        "Quartz grains conduct poorly. In quartz sand the connectivity of pores and the salinity of their water matter.",
      ),
    },
    {
      key: "calcite",
      file: "Calcite-114508.jpg",
      src: "/minerals/Calcite-114508.jpg",
      name: t("Кальцит", "Calcite"),
      formula: "CaCO₃",
      group: t("Карбонаты", "Carbonates"),
      hardness: "3",
      streak: t("Белая", "White"),
      size: "15.7 × 14.4 × 12.7",
      place: t("Ратлснейк-Бьютт, США", "Rattlesnake Butte, USA"),
      alt: t(
        "Бежевый сросток песчанистого кальцита",
        "Beige cluster of sand-bearing calcite",
      ),
      observe: t(
        "В этом образце много включений песка. Шероховатая поверхность маскирует привычный стеклянный блеск кальцита.",
        "This specimen contains abundant sand inclusions. Its rough surface masks the familiar glassy lustre of calcite.",
      ),
      clue: t(
        "Твёрдость 3 и совершенная спайность в трёх направлениях по ромбоэдру.",
        "Hardness 3 with perfect rhombohedral cleavage in three directions.",
      ),
      note: t(
        "Кальцитовый цемент может заполнять поры песчаника. Растворение кальцита может вновь открыть пути для движения воды.",
        "Calcite cement may fill pores in sandstone. Dissolution can reopen pathways for water.",
      ),
    },
    ...additions(t),
  ].map((item) => ({ ...item, ...properties(item.key, t) }));
}
export type Specimen = ReturnType<typeof collection>[number];
const source = (s: Specimen) =>
  "https://commons.wikimedia.org/wiki/File:" + s.file;
const credit = (s: Specimen) =>
  `<a href="${source(s)}">Rob Lavinsky, iRocks.com ↗</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>`;
const picture = (s: Specimen) =>
  `<img ${displayMask(s.key)} src="${s.src}" alt="${s.alt}" decoding="async">`;
export function gallery(t: Translate) {
  return `<section class="wrap gallery"><div class="heading"><h2>${t("Атлас минералов", "Mineral atlas")}</h2><a href="#atlas">${t("Открыть атлас", "Open atlas")} →</a></div><div class="specimenStrip">${collection(
    t,
  )
    .slice(0, 6)
    .map(
      (s) =>
        `<a href="#atlas-${s.key}">${picture(s)}<strong>${s.name}</strong><span>${s.formula}</span></a>`,
    )
    .join(
      "",
    )}</div><p class="credits">${t("Фотографии", "Photography")} © Rob Lavinsky, iRocks.com · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · <a href="#atlas">${t("Источники в атласе", "Sources in atlas")}</a></p></section>`;
}
export function atlas(root: HTMLElement, t: Translate, key: string) {
  const items = collection(t);
  if (key === "rocks") return rocksView(root, t);
  if (key === "thin") return thinPage(root, t);
  if (key === "water") return waterPage(root, t);
  if (key === "lab" || key === "mix" || key.startsWith("crystal-"))
    return mineralLab(root, t, items, key);
  const current = items.find((s) => s.key === key) ?? items[0];
  const pos = items.indexOf(current);
  document.title =
    current.name + " · " + t("Атлас минералов", "Mineral atlas") + " · GeoLab";
  const propertyPage =
    pos === 0
      ? "physical_properties/magnetics_susceptibility_duplicate"
      : pos === 1
        ? "magnetics/magnetics_basic_principles"
        : pos === 2
          ? "induced_polarization/induced_polarization_physical_properties"
          : "DC_resistivity/DC_physical_properties";
  const cm = t("см", "cm");
  const facts = [
    t("Формула", "Formula"),
    t("Твёрдость по Моосу", "Mohs hardness"),
    t("Цвет черты", "Streak"),
    t("Группа", "Group"),
    t("Сингония", "Crystal system"),
    t("Спайность / отдельность", "Cleavage / parting"),
    t("Плотность ≈ кг/м³", "Density ≈ kg/m³"),
    t("Оптика", "Optics"),
  ];
  const values = (s: Specimen) => [
    s.formula,
    s.hardness,
    s.streak,
    s.group,
    s.system,
    s.cleavage,
    s.density,
    s.optics,
  ];
  const factsheet = (s: Specimen) =>
    `<a href="https://www.handbookofmineralogy.org/pdfs/${s.key}.pdf">Handbook of Mineralogy · ${s.name} ↗</a>`;
  root.innerHTML = `<article class="wrap atlas">
 <div class="atlasHead"><div><small><i></i>${t("Минералогия", "Mineralogy")}</small><h1>${t("Атлас минералов", "Mineral atlas")}</h1></div><div class="atlasActions"><a class="toMinerals" href="#atlas-rocks">${t("Породы","Rocks")} · QAPF →</a><a class="toMinerals" href="#atlas-lab">${t("Практикум и каталог", "Lab and catalogue")} →</a><a href="#specimen">${t("Песчаник под лупой", "Explore sandstone")} →</a><button id="identify">${t("Проверить себя", "Test yourself")}</button><button id="contrast">${t("Сравнить образцы", "Compare specimens")} ⇄</button></div></div>
 <div class="mineralTabs">${items.map((s) => `<a href="#atlas-${s.key}" ${s === current ? 'aria-current="page"' : ""}>${s.name}</a>`).join("")}</div>
 <section class="specimen">
 <figure><button class="photo" aria-label="${t("Увеличить", "Enlarge")} · ${current.name}">${picture(current)}<span>＋</span></button><figcaption><b>${current.place}</b><span>${current.size} ${cm}</span></figcaption><div class="credits">${credit(current)} · ${t("Контур для показа. Оригинал доступен при увеличении.", "Display mask. Open the viewer for the original.")}</div></figure>
 <div class="specText"><small>${current.group}</small><h2>${current.name} <span>${current.formula}</span></h2><p>${current.observe}</p>
 <dl>${[1, 2, 4, 5, 6, 7].map((i) => `<div><dt>${facts[i]}</dt><dd>${values(current)[i]}</dd></div>`).join("")}</dl>
 ${Object.hasOwn(families, current.key) ? `<a class="openCrystal" href="#atlas-crystal-${current.key}">${t("Вращать модель спайности", "Rotate cleavage model")} →</a>` : ""}
 ${current.key === "calcite" ? `<a class="openCrystal" href="#atlas-water">${t("Растворение кальцита", "Calcite dissolution")} →</a>` : ""}
 <h3>${t("Как распознать", "Identification")}</h3><p>${current.clue}</p>
 <h3>${t("В горной породе", "In a rock")}</h3><p>${current.note}</p>
 <div class="credits">${factsheet(current)} · <a href="https://gpg.geosci.xyz/content/${propertyPage}.html">GeoSci ↗</a></div></div></section>
 <div class="atlasFoot"><a href="#atlas-${items[(pos + items.length - 1) % items.length].key}">← ${items[(pos + items.length - 1) % items.length].name}</a><span>${pos + 1} / ${items.length}</span><a href="#atlas-${items[(pos + 1) % items.length].key}">${items[(pos + 1) % items.length].name} →</a></div>
 <details class="atlasNotes"><summary>${t("Что можно определить по фотографии?", "What can a photograph tell us?")}</summary><p>${t("Фотография показывает форму и блеск. Твёрдость и черта (цвет порошка) приведены по справочнику для минерала. Эти свойства на образцах не измерялись. Размеры взяты из описаний фотографий. Изображения показаны в разном масштабе.", "The photos show form and lustre. Hardness and streak (powder colour) are species reference values, not measurements of the pictured specimens. Dimensions come from the image descriptions. Photos have different scales.")}</p><a href="https://opentextbc.ca/physicalgeology2ed/chapter/2-6-mineral-properties/">Physical Geology · 2.6 ↗</a></details>
 <dialog id="viewer" aria-labelledby="viewerName"><div class="viewerHead"><h3 id="viewerName"></h3><form method="dialog"><button aria-label="${t("Закрыть", "Close")}">×</button></form></div><div class="contents"></div></dialog></article>`;
  const dialog = root.querySelector("dialog")!;
  const box = dialog.querySelector<HTMLElement>(".contents")!;
  const heading = dialog.querySelector("h3")!;
  root.querySelector<HTMLButtonElement>(".photo")!.onclick = () => {
    heading.textContent = current.name;
    box.innerHTML = `<div class="enlarged"><div class="minScene" data-back="0">${picture(current)}</div><div class="minBack">${[t("Светлый", "Light"), t("Тёмный", "Dark"), t("Оригинал", "Original")].map((name, i) => `<button aria-pressed="${i === 0}">${name}</button>`).join("")}</div><div class="credits">${credit(current)}</div></div>`;
    const modes = box.querySelectorAll<HTMLButtonElement>(".minBack button");
    modes.forEach(
      (b, i) =>
        (b.onclick = () => {
          box.querySelector<HTMLElement>(".minScene")!.dataset.back = String(i);
          modes.forEach((mode, j) =>
            mode.setAttribute("aria-pressed", String(i === j)),
          );
        }),
    );
    dialog.showModal();
  };
  root.querySelector<HTMLButtonElement>("#identify")!.onclick = () => {
    const order = [...items];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    order.length = 6;
    let index = 0,
      first = 0;
    function question() {
      const s = order[index];
      let clean = true;
      heading.textContent =
        t("Узнайте минерал", "Identify the mineral") +
        " · " +
        (index + 1) +
        " / " +
        order.length;
      box.innerHTML = `<section class="identify"><h2 tabindex="-1">${s.clue}</h2>
 <div class="answers">${items
   .filter((item) => order.includes(item))
   .map((item) => `<button data-answer-key="${item.key}">${item.name}</button>`)
   .join("")}</div>
 <p role="status"></p><details><summary>${t("Подсказка", "Hint")}</summary>${s.group} · ${s.formula}</details>
 <div id="discovery"></div></section>`;
      const status = box.querySelector<HTMLElement>("[role=status]")!;
      box.querySelector("details")!.ontoggle = (e) => {
        if ((e.target as HTMLDetailsElement).open) clean = false;
      };
      box.querySelectorAll<HTMLButtonElement>("[data-answer-key]").forEach(
        (button) =>
          (button.onclick = () => {
            const choice = items.find(
              (x) => x.key === button.dataset.answerKey,
            )!;
            if (choice !== s) {
              clean = false;
              button.disabled = true;
              status.textContent =
                t(
                  "У этого минерала другие признаки. ",
                  "Check these distinguishing properties. ",
                ) +
                choice.name +
                " — " +
                choice.clue.toLowerCase() +
                " " +
                t("Попробуйте ещё раз.", "Try again.");
              return;
            }
            if (clean && !box.querySelector("details")!.open) first++;
            status.textContent =
              t("Верно! ", "Correct! ") + s.name + " · " + s.formula;
            box
              .querySelectorAll<HTMLButtonElement>("[data-answer-key]")
              .forEach((el) => (el.disabled = true));
            box.querySelector("details")!.hidden = true;
            box.querySelector("#discovery")!.innerHTML =
              `<div class="identified">${picture(s)}<div>${s.observe}<div class="credits">${credit(s)}</div></div></div><button class="primary" id="nextRock">${index === 5 ? t("Итог", "Results") : t("Дальше", "Next")} →</button>`;
            const next = box.querySelector<HTMLButtonElement>("#nextRock")!;
            next.onclick = () => {
              index++;
              if (index < 6) {
                question();
                return;
              }
              heading.textContent = t("Результат", "Results");
              box.innerHTML = `<section class="identify"><h2 tabindex="-1">${first} / 6 ${t("с первой попытки без подсказки", "on the first try without hints")}</h2><p>${t("Повторите отличительные признаки.", "Review the identifying clues.")}</p>${order.map((item) => `<p><b>${item.name}.</b> ${item.clue}</p>`).join("")}</section>`;
              box.querySelector("h2")!.focus();
            };
            next.focus();
          }),
      );
      if (dialog.open) box.querySelector("h2")!.focus();
    }
    question();
    dialog.showModal();
  };
  root.querySelector<HTMLButtonElement>("#contrast")!.onclick = () => {
    heading.textContent = t("Сравнение минералов", "Mineral comparison");
    box.innerHTML = `<div class="paired"><strong>${current.name}</strong><select aria-label="${t("Второй минерал", "Second mineral")}">${items
      .filter((s) => s !== current)
      .map(
        (s) =>
          `<option value="${s.key}" ${items[pos ^ 1] === s ? "selected" : ""}>${s.name}</option>`,
      )
      .join("")}</select></div><div class="comparisonFacts"></div>`;
    const select = box.querySelector("select")!;
    const update = () => {
      const other = items.find((s) => s.key === select.value)!;
      box.querySelector(".comparisonFacts")!.innerHTML =
        `<div class="paired">${picture(current)}${picture(other)}</div>${facts.map((n, i) => `<div class="fact"><b>${n}</b><div class="paired"><span>${values(current)[i]}</span><span>${values(other)[i]}</span></div></div>`).join("")}<div class="fact"><b>${t("Как распознать", "Identification")}</b><div class="paired"><span>${current.clue}</span><span>${other.clue}</span></div></div><p>${t("Масштаб фотографий различается.", "Image scales differ.")}</p><div class="paired credits"><div>${credit(current)}</div><div>${credit(other)}</div></div>`;
    };
    select.onchange = update;
    update();
    dialog.showModal();
  };
}
