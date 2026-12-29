import type { Lesson, T, Prompt } from "./types.ts";
export const book: [string, string] = [
  "https://opentextbc.ca/physicalgeology2ed/",
  "S. Earle · Physical Geology, 2e",
];
export const gpg: [string, string] = [
  "https://gpg.geosci.xyz/",
  "UBC · Geophysics for Practicing Geoscientists",
];
export const water: [string, string] = [
  "https://www.usgs.gov/special-topics/water-science-school/science/aquifers-and-groundwater",
  "USGS · Aquifers and Groundwater",
];
export function translator(t: T) {
  const tr = (s: string) => {
    const [a, b] = s.split("|");
    return b ? t(a, b) : a;
  };
  function ask(
    q: string,
    a: string,
    b: string,
    correct: number,
    h: string,
  ): Prompt {
    return { question: tr(q), choices: [tr(a), tr(b)], correct, hint: tr(h) };
  }
  return { tr, ask };
}
export const seq = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");
export function diagram(alt: string, body: string) {
  return `<svg class="acDiagram" viewBox="0 0 500 260" role="img" aria-label="${alt}" fill="#173f39" font-size="17">${body}</svg>`;
}
export function valley(t: T, i: number) {
  const depth = 18 + i * 39;
  return diagram(
    t(
      "Поперечный разрез долины. Глубина русла в метрах",
      "Valley section. River incision in metres",
    ),
    `<path fill="#d9e7de" d="M0 85L66 13 83 32 99 23 212 99H0M294 88L389 9 426 42 451 31 500 71V98H294"/>
 <path fill="#f3f5ef" d="M33 49L66 13 83 32 99 23 127 49 99 38 86 55 65 34ZM355 37L389 9 426 42 391 27 385 43 377 30Z"/>
 ${["#b37750", "#efd39e", "#bb8458", "#96705d", "#e3b377", "#84655b", "#54635e"].map((c, j) => `<path fill="${c}" stroke="#624e3b" d="M0 ${80 + j * 28}q85 -13 235 -4t265 0V260H0Z"/>`).join("")}
 ${seq(85, (j) => `<path d="M${(j * 173) % 495} ${93 + ((j * 49) % 161)}h${(j % 8) + 3}" stroke="#372f24" opacity=".37"/>`)}
 <path stroke="#4a6047" stroke-width="5" fill="#f1f5ef" d="M75 73 Q135 73 212 ${76 + depth}H288Q365 73 425 80"/>
 <path d="M205 ${71 + depth}h90l-7 9h-76Z" fill="#33819b"/>
 <path d="M250 72v${depth - 2} M75 74H425" stroke="#304842" stroke-dasharray="4 4" fill="none"/>
 <text x="250" y="58" text-anchor="middle">${depth} ${t("м", "m")}</text>
 ${[12, 34, 56, 91, 399, 422, 451, 486].map((x, j) => `<path transform="translate(${x} ${x < 200 ? 73 : 81}) scale(${0.6 + (j % 3) * 0.15})" d="M0 0v-12m-12 5 6-14h-3l9-21 9 21H6l6 14Z" fill="#305743" stroke="#385440" stroke-width="3"/>`).join("")}`,
  );
}
export function equipment(t: T) {
  return `<figure class="acEquipment"><img src="/cg.jpg" alt="${t("Полевой гравиметр CG-5", "CG-5 field gravimeter")}"><figcaption><b>${t("Гравиметр CG-5", "CG-5 gravimeter")}</b><p>${t("На каждой станции прибор выравнивают, ждут устойчивого отсчёта и записывают время. Повтор на опорной точке помогает оценить дрейф прибора.", "At each station, level the instrument, wait for a stable reading and log the time. Reoccupying a base station helps track instrument drift.")}</p><a href="https://commons.wikimedia.org/wiki/File:Autograv_CG5_P1150838.JPG">Sandeep vats</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · ${t("уменьшено", "resized")}</figcaption></figure>`;
}
export function field(t: T): Lesson[] {
  const { tr, ask } = translator(t);
  const stages = [
    tr("Начало|Start"),
    tr("Позже|Later"),
    tr("Ещё позже|Later still"),
    tr("Сегодня|Today"),
  ];
  return [
    {
      id: "river",
      title: tr("Река и время|Rivers and time"),
      concept: tr("Эрозия|Erosion"),
      question: tr(
        "Как река прорезает горы?|How does a river cut through mountains?",
      ),
      intro: tr(
        "Науки о Земле изучают, как меняется наша планета. Начнём с берега реки. Песок и камни, которые несёт вода, стачивают дно. Такой износ и вынос породы называют эрозией.|Earth scientists investigate how our planet changes. Start on a riverbank. Sand and pebbles carried by the current wear down the bed. The wearing away and removal of rock is called erosion.",
      ),
      instruction: tr(
        "Передвиньте время вперёд. Следите за дном реки относительно пунктирной линии.|Move time forward. Track the riverbed against the dashed line.",
      ),
      predict: ask(
        "Если вода уносит больше породы, чем приносит, что будет с долиной?|If the river removes more rock than it deposits, what happens to the valley?",
        "Станет глубже|It deepens",
        "Заполнится осадком|It fills up",
        0,
        "Сравните высоту двух берегов и дна.|Compare the banks and bed.",
      ),
      stops: stages,
      scene: (i) => valley(t, i),
      observe: (i) =>
        t(
          `Дно на ${18 + i * 39} м ниже исходной поверхности. ${i ? "В бортах видны новые слои." : "Виден верхний слой."}`,
          `The riverbed is ${18 + i * 39} m below the initial surface. ${i ? "More layers are exposed." : "Only the top layer is exposed."}`,
        ),
      why: tr(
        "Река выносит обломки, и на склоне открываются породы, прежде скрытые под землёй. Здесь мы ускорили время. В природе скорость зависит от потока и прочности пород.|The current carries debris away, exposing buried rocks on the slope. Time is compressed here. Real rates depend on flow and rock strength.",
      ),
      check: ask(
        "Как изучить нижние слои без бурения?|How might you see deeper layers without drilling?",
        "Исследовать только песок на отмели|Sample only sand on a bar",
        "Найти место, где река обнажила породы|Look for rock exposed in a river cut",
        1,
        "Где сохранился порядок слоёв?|Where are layers still in their original order?",
      ),
      apply: tr(
        "В Гранд-Каньоне река Колорадо вскрыла толщу пород. По стенкам каньона геологи восстанавливают давнюю историю региона.|The Colorado River exposed layers of rock in Grand Canyon. Geologists read the walls to reconstruct regional history.",
      ),
      takeaway: tr(
        "Теперь вы можете объяснить, почему в речной долине видны погребённые слои.|You can explain why buried rocks crop out along a river.",
      ),
      link: ["#basic-erosion", tr("Опыт с эрозией|Explore erosion")],
      source: [
        "https://www.nps.gov/grca/learn/nature/geologicformations.htm",
        "National Park Service · Grand Canyon",
      ],
    },
    {
      id: "traces",
      title: tr("Взгляд геолога|A geologist’s eye"),
      concept: tr("Обнажение|Outcrop"),
      question: tr("Что можно прочитать в камне?|What can you read in a rock?"),
      intro: tr(
        "Геолог изучает состав пород и их историю. В поле он описывает обнажение — место, где порода выходит на поверхность. Потом рассматривает образцы и их зёрна.|Geologists study rock composition and history. They describe outcrops where rock reaches the surface, then examine specimens and grains.",
      ),
      instruction: tr(
        "Перейдите от стенки к образцу, затем к отдельным песчинкам. Снимки из разных мест.|Move from a rock face to a hand sample and then sand grains. These photos are from different sites.",
      ),
      predict: ask(
        "Что проще различить вблизи?|What is easier to distinguish close up?",
        "Форму зёрен|Grain shape",
        "Протяжённость пласта|Extent of a bed",
        0,
        "Увеличение уменьшает поле зрения.|Magnification narrows the field of view.",
      ),
      stops: [tr("Обнажение|Outcrop"), tr("Образец|Sample"), tr("Песок|Sand")],
      scene: (i) =>
        `<img class="acPhoto" src="${["/sandstone/outcrop.jpg", "/sandstone/slab.jpg", "/sandstone/grains.jpg"][i]}" alt="${t("От слоистости до песчинок", "From bedding to sand grains")}"><div class="acCredit">${i === 1 ? "Ken Hammond · USDA" : "Mark A. Wilson"} · Public domain · <a href="#specimen">${t("Источники", "Credits")}</a></div>`,
      observe: (i) =>
        tr(
          [
            "Видны наклонные полосы внутри слоя.|Look for inclined bands within a bed.",
            "Виден цвет и характер поверхности песчаника.|See the colour and texture of sandstone.",
            "Зёрна различаются по форме и размеру.|Grains differ in shape and size.",
          ][i],
        ),
      why: tr(
        "Песчаник состоит из связанных зёрен. По форме зёрен судят о переносе, а наклонные прослои помогают установить направление древнего потока.|Sandstone contains bound grains. Grain shape offers clues about transport. Inclined laminae help recover ancient flow directions.",
      ),
      check: ask(
        "Как проверить, продолжается ли пласт за поворотом?|How can you trace a bed around a bend?",
        "Увеличить одну песчинку|Magnify one grain",
        "Сопоставить слои в соседних обнажениях|Compare layers at nearby outcrops",
        1,
        "Подберите масштаб наблюдения к размеру объекта.|Match your view to the size of the feature.",
      ),
      apply: tr(
        "Геолог-разведчик наносит точку на карту, фотографирует слой с линейкой и присваивает пробе номер. Так лабораторный результат можно связать с местом отбора.|An exploration geologist maps the site, photographs the layer with a scale and labels the sample to link a lab result back to its location.",
      ),
      takeaway: tr(
        "Вы умеете выбирать масштаб наблюдения под задачу.|You can choose an observation scale for a question.",
      ),
      link: ["#specimen", tr("Рассмотреть песчаник|Examine sandstone")],
      source: book,
    },
    {
      id: "echoes",
      title: tr("Как слышать недра|Listening underground"),
      concept: tr("Косвенное измерение|Indirect measurement"),
      question: tr("Можно ли узнать глубину по эху?|Can an echo reveal depth?"),
      intro: tr(
        "Геофизик изучает Землю через измерения физических полей и волн. От удара волна идёт вниз, отражается от границы пород и возвращается к датчику.|Geophysicists study Earth by measuring fields and waves. A pulse from an impact travels down, reflects at a rock boundary and returns to a sensor.",
      ),
      instruction: tr(
        "Опустите границу слоёв. Скорость волны остаётся прежней. Сравните время до возвращения эха.|Lower the boundary. Keep wave speed fixed and compare the return times.",
      ),
      predict: ask(
        "Когда придёт отражение от более глубокой границы?|When will the deeper echo arrive?",
        "Раньше|Earlier",
        "Позже|Later",
        1,
        "Проследите весь путь волны.|Trace the full path.",
      ),
      stops: [50, 100, 150].map((d) => d + t(" м", " m")),
      scene: (i) => echo(t, i, 2000),
      observe: (i) =>
        t(
          `Туда и обратно — ${100 * (i + 1)} м за ${50 * (i + 1)} тысячных секунды.`,
          `A round trip of ${100 * (i + 1)} m takes ${50 * (i + 1)} thousandths of a second.`,
        ),
      why: tr(
        "Скорость здесь 2 000 метров в секунду. Чем дальше до границы, тем дольше путь. Датчик измеряет время, а для расчёта глубины нужна ещё и скорость.|Speed is 2,000 metres per second here. A longer trip takes more time. The sensor measures time. Estimating depth also requires speed.",
      ),
      check: ask(
        "Что прибор зарегистрировал напрямую?|What did the instrument record directly?",
        "Приход отражённой волны|Arrival of a reflected wave",
        "Название породы|Rock name",
        0,
        "Что показывает секундомер?|What does a stopwatch measure?",
      ),
      apply: tr(
        "В проекте EarthScope сеть USArray записывала волны землетрясений. Различия времени прихода помогли изучить строение Северной Америки. В нашем опыте источник прямо над отражателем.|EarthScope’s USArray recorded earthquake waves. Differences in arrival times revealed structure beneath North America. Our experiment uses a source directly above a reflector.",
      ),
      takeaway: tr(
        "Вы можете отличить сигнал от его геологического объяснения.|You can distinguish a signal from its geological interpretation.",
      ),
      link: ["#basic-echo", tr("Путь волны|Trace an echo")],
      source: ["https://www.usarray.org/", "EarthScope · USArray"],
    },
    {
      id: "targets",
      title: tr("Профессия разведчика|Exploring for resources"),
      concept: tr("Проверка гипотезы|Testing a hypothesis"),
      question: tr("В какой точке бурить скважину?|Where would you drill?"),
      intro: tr(
        "Посёлку нужна вода. Геолог ищет слой, где вода может течь между зёрнами. Геофизик прослеживает границы слоёв между скважинами. Вместе они намечают точку проверки.|A village needs water. A geologist looks for a layer where water flows between grains. A geophysicist traces boundaries between wells. Together they select a test site.",
      ),
      instruction: tr(
        "Посмотрите, до какой породы дойдёт бур на одинаковой глубине в точках A, B и C.|Move the drill between A, B and C. Compare the rock at the same depth.",
      ),
      predict: ask(
        "Где скважина закончится в голубом слое песка?|Which well will end in the blue sand layer?",
        "B",
        "C",
        0,
        "Смотрите на глубину наконечника.|Look at the depth of the tip.",
      ),
      stops: ["A", "B", "C"],
      scene: (i) => aquifer(t, i),
      observe: (i) =>
        tr(
          [
            "A · Песок здесь выклинивается. Бур в глине.|A · Sand pinches out here. The tip is in clay.",
            "B · Бур в водонасыщенном песке.|B · The tip is in saturated sand.",
            "C · Бур остановился над песком.|C · The tip stopped above the sand.",
          ][i],
        ),
      why: tr(
        "Песок образует наклонную линзу. В середине она толще. Даже попав в насыщенный слой, нужно проверить приток и состав воды.|The sand forms a dipping lens, thickest near the middle. Even after hitting saturated sand, test yield and water quality.",
      ),
      check: ask(
        "Как проверить, хватит ли воды посёлку?|How would you assess supply?",
        "Сравнить цвет песчинок|Compare grain colours",
        "Провести пробную откачку и измерять уровень|Pump the well and monitor water levels",
        1,
        "Важен приток при работе скважины.|Consider water entering a working well.",
      ),
      apply: tr(
        "При поиске руды проверяют содержание металла в пробах. Для геотермальной станции измеряют температуру на глубине и доступный поток теплоносителя.|Ore exploration requires metal assays. A geothermal project needs downhole temperatures and an estimate of sustainable fluid flow.",
      ),
      takeaway: tr(
        "Вы умеете предложить проверку для выбранной цели разведки.|You can choose a test for an exploration target.",
      ),
      link: ["#mission-water", tr("Миссия «Вода»|Water mission")],
      source: water,
    },
  ];
}
export function aquifer(t: T, i: number) {
  const x = [80, 245, 420][i];
  return diagram(
    t(
      "Линза водонасыщенного песка в глине и три точки бурения",
      "Saturated sand lens in clay with three drill sites",
    ),
    `<path fill="#b9c9b2" d="M0 76Q162 8 324 61T500 49V100H0Z"/><path fill="#cfa67c" d="M0 80H500V260H0Z"/>
 ${seq(11, (j) => `<path fill="none" stroke="#a27e5e" d="M0 ${86 + 16 * j}l500 25"/>`)}
 <path fill="#83bdc8" stroke="#215972" stroke-width="2" d="M106 120Q275 95 490 230Q340 253 106 120Z"/>
 <path stroke="#456752" stroke-width="6" d="M0 80H500"/>
 ${[80, 245, 420].map((p, j) => `<text x="${p}" y="29" text-anchor="middle">${"ABC"[j]}</text><path d="M${p} 79V163" stroke="#613e26" stroke-dasharray="5 6"/>`).join("")}
 <path d="M${x - 13} 79l13-42 13 42M${x} 42V163" stroke="#19372f" stroke-width="5" fill="none"/><circle cx="${x}" cy="163" r="7" stroke="white" fill="#a9411e"/>`,
  );
}
export function echo(t: T, i: number, speed: number) {
  const y = 114 + 56 * i,
    ms = Math.round((100000 * (1 + i)) / speed);
  return diagram(
    t("Путь волны вниз и вверх", "Wave travelling down and back up"),
    `<path fill="#dfc29a" d="M0 52H500V260H0Z"/><path fill="#8d6853" d="M0 ${y}H500V260H0Z"/>
 <path d="M0 52H500" stroke="#42715d" stroke-width="5"/>
 <path fill="none" stroke="#18534b" stroke-width="5" d="M218 44V${y}h26V44m-10 14 10-14 10 14M208 ${y - 17}l10 14 10-14"/>
 <text x="231" y="29" text-anchor="middle">${ms} ${t("мс", "ms")}</text><text x="290" y="92">${speed} ${t("м/с", "m/s")}</text>
 <text x="31" y="${y - 12}">${50 * (1 + i)} ${t("м", "m")}</text>`,
  );
}
