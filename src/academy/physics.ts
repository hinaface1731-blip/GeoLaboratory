import type { Lesson, T, Prompt } from "./types.ts";
import { translator, diagram, echo, gpg, book, seq } from "./field.ts";
import { ohm } from "../../core.ts";
import { bodies, sphereField } from "../../expeditions.ts";

export function lessonFactory(t: T) {
  const { tr } = translator(t);
  return function create(
    id: string,
    title: string,
    concept: string,
    question: string,
    intro: string,
    instruction: string,
    predict: Prompt,
    stops: string[],
    scene: Lesson["scene"],
    observe: Lesson["observe"],
    why: string,
    check: Prompt,
    apply: string,
    takeaway: string,
    route: string,
    label: string,
    source: Lesson["source"] = gpg,
  ): Lesson {
    return {
      id,
      title: tr(title),
      concept: tr(concept),
      question: tr(question),
      intro: tr(intro),
      instruction: tr(instruction),
      predict,
      stops: stops.map(tr),
      scene,
      observe,
      why: tr(why),
      check,
      apply: tr(apply),
      takeaway: tr(takeaway),
      link: [route, tr(label)],
      source,
    };
  };
}
export function sphereArt(
  t: T,
  density: number,
  mag: number,
  field: "g" | "b",
  radius = 35,
) {
  const s = { ...bodies("ore")[2], contrast: density, mag, radius },
    peak = sphereField(s, 400)[field];
  const unit = field === "g" ? t("мГал", "mGal") : t("нТл", "nT");
  return diagram(
    t(
      "Аномалия над сферой, глубина центра 95 м",
      "Anomaly above sphere, centre depth 95 m",
    ),
    `<path fill="#d8bd94" d="M0 113H500V260H0Z"/>
 ${seq(15, (j) => `<path d="M0 ${120 + 9 * j}l500 20" stroke="#805735" opacity=".3"/>`)}
 <circle cx="250" cy="208" r="${radius}" fill="${density < 0 ? "#ebf3ee" : "#864738"}" stroke="#50352c" stroke-width="2"/>
 <path d="M0 113H500M250 114v94" stroke="#22473c" stroke-width="2" stroke-dasharray="4 4"/>
 <text x="260" y="146">95 ${t("м", "m")}</text>
 <text x="18" y="25">${field === "g" ? "Δg" : "ΔBz"} · ${peak.toFixed(field === "g" ? 3 : 1)} ${unit}</text>
 <path d="M0 83H500" stroke="#688679"/>
 <path fill="none" stroke="#134b40" stroke-width="3" d="M${seq(101, (k) => `${k * 5} ${83 - sphereField(s, 150 + k * 5)[field] * (field === "g" ? 390 : 1)} `)}"/>`,
  );
}
export function physics(t: T): Lesson[] {
  const { ask } = translator(t),
    lesson = lessonFactory(t),
    kg = t(" кг/м³", " kg/m³");
  const r = [100, 50, 25],
    speed = [1000, 2000, 4000];
  return [
    lesson(
      "mass",
      "Вес горы|Weight of a mountain",
      "Плотность и гравитация|Density and gravity",
      "Почувствует ли прибор тяжёлую руду?|Can an instrument sense heavy ore?",
      "В одинаковом объёме может быть разная масса. Чем больше масса, тем выше плотность. Плотная порода чуть сильнее притягивает прибор на поверхности.|Equal volumes can have different masses. More mass means higher density. Dense rock pulls a surface instrument a little harder.",
      "Увеличьте избыток плотности шара относительно окружения. Следите за пиком над его центром.|Increase the excess density of the sphere over its surroundings. Watch the peak above its centre.",
      ask(
        "Что произойдёт с пиком?|What happens to the peak?",
        "Вырастет|It grows",
        "Сместится вправо|It moves right",
        0,
        "Центр остался на месте.|The centre stays put.",
      ),
      [0, 450, 900].map((d) => d + kg),
      (i) => sphereArt(t, 450 * i, 0, "g"),
      (i) =>
        t(
          `Избыток массы в каждом кубометре — ${i * 450} кг.`,
          `Each cubic metre has ${i * 450} kg of excess mass.`,
        ),
      "Плотность равна массе, делённой на объём. При неизменных размере и положении удвоение избытка плотности удваивает добавочное ускорение Δg.|Density is mass divided by volume. With fixed size and location, doubling excess density doubles the additional acceleration Δg.",
      ask(
        "Какой шар не даёт гравитационной аномалии?|Which sphere has no gravity anomaly?",
        "Самый плотный|The densest",
        "С плотностью окружения|One matching the host density",
        1,
        "Прибор реагирует на разницу.|The difference matters.",
      ),
      "Гравиметр помогает найти плотный массив. Масса и глубина могут компенсировать друг друга.|A gravimeter helps locate dense rock. Mass and depth can trade off.",
      "Вы можете связать разность плотностей с притяжением.|You can relate density contrast to gravitational attraction.",
      "#basic-sphere",
      "Поле сферы|Sphere field",
    ),
    lesson(
      "porosity",
      "Вода в камне|Water in stone",
      "Пористость|Porosity",
      "Сколько воды войдёт в литр породы?|How much water fits in a litre of rock?",
      "Между зёрнами есть пустоты — поры. Представьте литр породы как сто равных по объёму частей. Голубые части заполнены водой.|Voids between grains are pores. Imagine one litre of rock divided into a hundred equal parts. Blue parts hold water.",
      "Сравните три полностью насыщенных образца одинакового размера.|Compare three fully saturated samples of the same size.",
      ask(
        "Где окажется больше воды?|Which holds more water?",
        "В образце с 10 порами из 100|10 pore cells in 100",
        "С 30 порами из 100|30 pore cells in 100",
        1,
        "Каждая ячейка одного объёма.|Each cell has equal volume.",
      ),
      ["10 %", "20 %", "30 %"],
      (i) =>
        diagram(
          t("Сто ячеек породы и пор", "One hundred rock and pore cells"),
          seq(
            100,
            (k) =>
              `<rect x="${45 + (k % 10) * 22}" y="${20 + Math.floor(k / 10) * 22}" width="20" height="20" rx="4" fill="${(k * 37) % 100 < 10 * (i + 1) ? "#23778e" : "#c39669"}"/>`,
          ) + `<text x="315" y="125">${100 * (1 + i)} ${t("мл", "mL")}</text>`,
        ),
      (i) =>
        t(
          `Поры занимают ${10 * (1 + i)} частей. В них ${100 * (1 + i)} мл воды.`,
          `Pores occupy ${10 * (1 + i)} cells and contain ${100 * (1 + i)} mL of water.`,
        ),
      "Пористость — доля объёма пор во всём объёме образца. Вода из изолированных пор не сможет вытечь.|Porosity is pore volume divided by total volume. Water in isolated pores cannot flow out.",
      ask(
        "Что ещё нужно для хорошего притока?|What else helps water flow?",
        "Связанные поры с широкими каналами|Connected pores with wide passages",
        "Только большой объём пор|Pore volume alone",
        0,
        "Проследите путь воды между порами.|Trace a path between pores.",
      ),
      "Для выбора водозабора проверяют проницаемость, то есть способность породы пропускать жидкость.|Assess permeability, the ability to transmit fluid, before siting a well.",
      "Вы различаете запас воды в порах и способность пропускать воду.|You can separate storage from flow.",
      "#basic-darcy",
      "Фильтрация воды|Groundwater flow",
      book,
    ),
    lesson(
      "current",
      "Ток через образец|Current through a sample",
      "Сопротивление и проводимость|Resistance and conductivity",
      "Как соль влияет на ток в песчанике?|How does salt affect current in sandstone?",
      "Заряженные частицы в воде переносят ток. В чистом кварцевом песчанике ток идёт главным образом через воду в связанных порах.|Ions in water carry current. In clean quartz sandstone most current travels through connected water-filled pores.",
      "Увеличьте минерализацию воды. Напряжение равно 1 В, размер образца не меняется.|Increase salinity at 1 V with fixed sample geometry.",
      ask(
        "Как изменится сила тока?|What happens to current?",
        "Вырастет|It increases",
        "Упадёт|It decreases",
        0,
        "Появится больше носителей заряда.|More charge carriers are available.",
      ),
      ["Мало соли|Low salt", "Больше|More", "Много|High salt"],
      (i) =>
        diagram(
          t("Образец между электродами", "Sample between electrodes"),
          `<rect x="84" y="62" width="332" height="130" fill="#b9dbe1"/>${seq(18, (k) => `<circle cx="${115 + (k % 6) * 53}" cy="${84 + Math.floor(k / 6) * 43}" r="19" fill="#b89061"/>`)}${seq(4 * 2 ** i, (k) => `<text x="${99 + ((k * 71) % 300)}" y="${111 + 43 * (k % 2)}" font-weight="600">${k % 2 ? "+" : "−"}</text>`)}
 <path stroke="#304842" stroke-width="9" d="M84 55V200M416 55V200"/><text x="250" y="35" text-anchor="middle">1 ${t("В", "V")}</text><text x="250" y="235" text-anchor="middle">${r[i]} ${t("Ом", "Ω")} · ${ohm(1, r[i]).i * 1000} ${t("мА", "mA")}</text>`,
        ),
      (i) =>
        t(
          `При сопротивлении ${r[i]} Ом ток равен ${ohm(1, r[i]).i * 1000} мА.`,
          `At ${r[i]} Ω the current is ${ohm(1, r[i]).i * 1000} mA.`,
        ),
      "Ток равен напряжению, делённому на сопротивление. Здесь значения сопротивления заданы для примера. Удельная проводимость материала обратна удельному сопротивлению.|Current is voltage divided by resistance. Resistances here are illustrative. Material conductivity is the reciprocal of resistivity.",
      ask(
        "Что будет с током, если сопротивление удвоить при том же напряжении?|Double resistance at fixed voltage. What happens to current?",
        "Удвоится|Doubles",
        "Уменьшится вдвое|Halves",
        1,
        "Сравните первый и второй отсчёты в обратном порядке.|Compare the first two readings in reverse.",
      ),
      "В электроразведке учитывают форму токовых путей. Глины тоже могут хорошо проводить ток.|Field resistivity surveys account for current geometry. Clay can also conduct well.",
      "Вы связываете свойства воды с измеренным током.|You can link pore water properties to current.",
      "#lab0",
      "Цепь и образец|Sample circuit",
    ),
    lesson(
      "magnets",
      "Магнитные минералы|Magnetic minerals",
      "Намагниченность|Magnetization",
      "Всегда ли тяжёлое тело магнитное?|Is a dense body always magnetic?",
      "Магнетит может заметно изменить поле Земли. Намагниченность описывает магнитный момент единицы объёма. Здесь она направлена вниз.|Magnetite can alter Earth’s field. Magnetization is magnetic moment per unit volume. Here it points down.",
      "Увеличьте намагниченность шара, сохраняя его плотность.|Raise magnetization at fixed density.",
      ask(
        "Что изменится?|What changes?",
        "Магнитное поле|Magnetic field",
        "Сила тяжести|Gravity",
        0,
        "Масса постоянна.|Mass is fixed.",
      ),
      [0, 0.75, 1.5].map((x) => x + t(" А/м", " A/m")),
      (i) => sphereArt(t, 900, i * 0.75, "b"),
      (i) =>
        t(
          `Над центром добавка к вертикальному полю ${sphereField({ ...bodies("ore")[2], mag: 0.75 * i }, 400).b.toFixed(1)} нТл.`,
          `Vertical anomaly at the centre is ${sphereField({ ...bodies("ore")[2], mag: 0.75 * i }, 400).b.toFixed(1)} nT.`,
        ),
      "Магнитный сигнал зависит от величины и направления намагниченности. Состав и история породы важны даже при одинаковой плотности.|Magnetic response depends on magnetization strength and direction. Composition and rock history matter even for equal density.",
      ask(
        "Каким прибором различить эти шары?|Which instrument distinguishes these spheres?",
        "Гравиметром|Gravimeter",
        "Магнитометром|Magnetometer",
        1,
        "Сравните изменяемое свойство.|Which property changed?",
      ),
      "Магнитная съёмка помогает картировать породы с магнетитом. Для оценки содержания металла нужны пробы.|Magnetic surveys map magnetite-bearing rocks. Metal grade requires sampling.",
      "Вы можете разделить источники гравитационного и магнитного сигналов.|You can separate magnetic and gravity sources.",
      "#atlas-magnetite",
      "Свойства магнетита|Explore magnetite",
    ),
    lesson(
      "elasticity",
      "Удар и отклик|Impact and response",
      "Упругие волны|Elastic waves",
      "Почему эхо приходит в разное время с одной глубины?|Why can one depth give two echo times?",
      "После слабого удара частицы смещаются и возвращаются назад. Возмущение передаётся соседям. При равной плотности более жёсткая среда передаёт продольную волну быстрее.|A small impact displaces particles which spring back, disturbing neighbours. At equal density a higher longitudinal stiffness transmits a compressional wave faster.",
      "Сравните скорости на пути до границы в 100 м и обратно.|Compare speeds on a return trip to a 100 m boundary.",
      ask(
        "Скорость удвоилась. Как изменится время?|Double the speed. What happens to time?",
        "Удвоится|Doubles",
        "Сократится вдвое|Halves",
        1,
        "Длина пути постоянна.|Path length stays fixed.",
      ),
      speed.map((v) => v + t(" м/с", " m/s")),
      (i) => echo(t, 1, speed[i]),
      (i) =>
        t(
          `Путь в 200 м занял ${200000 / speed[i]} мс.`,
          `The 200 m trip took ${200000 / speed[i]} ms.`,
        ),
      "При вертикальном отражении время равно удвоенной глубине, делённой на скорость. Скорость зависит и от упругих свойств, и от плотности.|Vertical reflection time equals twice depth divided by speed. Speed depends on elastic properties and density.",
      ask(
        "Можно ли узнать глубину только по времени?|Can time alone give depth?",
        "Нужна ещё скорость|Speed is also needed",
        "Да, всегда|Always",
        0,
        "Сравните три времени для одной глубины.|Compare all three times at one depth.",
      ),
      "Скважинные измерения скорости помогают перевести времена отражений в глубины.|Borehole velocity measurements help convert times to depth.",
      "Вы умеете учитывать двойной путь отражённой волны.|You can account for two-way travel.",
      "#basic-waves",
      "Скорость в породе|Wave speed",
    ),
    lesson(
      "temperature",
      "Тепло недр|Heat below",
      "Геотермический градиент|Geothermal gradient",
      "На какой глубине вода нагреется до 70 °C?|At what depth could water reach 70 °C?",
      "В верхней части коры температура часто растёт с глубиной. В модели поверхность имеет температуру 10 °C, а каждый километр добавляет 30 °C.|Temperature often rises with depth in the upper crust. Our surface is at 10 °C and each kilometre adds 30 °C.",
      "Опустите термометр по скважине.|Lower a thermometer down the well.",
      ask(
        "Достаточно ли одного километра?|Is one kilometre enough?",
        "Нет|No",
        "Да|Yes",
        0,
        "Прибавьте один шаг к 10 °C.|Add one step to 10 °C.",
      ),
      [0, 1, 2, 3].map((d) => d + t(" км", " km")),
      (i) =>
        diagram(
          t("Термометр в скважине", "Downhole thermometer"),
          seq(
            4,
            (k) =>
              `<rect x="50" y="${24 + 53 * k}" width="400" height="53" fill="${["#b8d2c3", "#e5c290", "#cf9262", "#a85835"][k]}"/><text x="80" y="${55 + 53 * k}" fill="${k === 3 ? "white" : "#152b25"}">${k} ${t("км", "km")}</text>`,
          ) +
            `<path d="M200 6V${50 + 53 * i}" stroke="#244239" stroke-width="5"/><circle cx="200" cy="${50 + 53 * i}" r="13" fill="#a4331a" stroke="white" stroke-width="3"/><rect x="260" y="${32 + i * 53}" width="125" height="36" rx="4" fill="white"/><text x="320" y="${56 + i * 53}" text-anchor="middle">${10 + 30 * i} °C</text>`,
        ),
      (i) =>
        t(
          `Глубина ${i} км, температура ${10 + 30 * i} °C.`,
          `At ${i} km temperature is ${10 + 30 * i} °C.`,
        ),
      "Прирост температуры на единицу глубины называют градиентом. Здесь он постоянен. Тепло передаётся через породу и переносится движущейся водой.|The increase per unit depth is a gradient. Here it is constant. Heat conducts through rock and can be transported by flowing water.",
      ask(
        "Что изменится при большем градиенте и той же температуре поверхности?|With a steeper gradient and the same surface temperature…",
        "До 70 °C бурить глубже|Drill deeper for 70 °C",
        "70 °C встретятся ближе к поверхности|70 °C occurs shallower",
        1,
        "На каждом километре температура растёт сильнее.|Each kilometre adds more degrees.",
      ),
      "В геотермальной разведке проверяют приток и химический состав горячей воды. Постоянный градиент нельзя переносить до ядра.|Geothermal exploration tests fluid flow and chemistry. Do not extrapolate a constant gradient to the core.",
      "Вы умеете читать температурный профиль.|You can read a temperature profile.",
      "#basic-heat",
      "Тепловой поток|Heat flow",
      book,
    ),
  ];
}
