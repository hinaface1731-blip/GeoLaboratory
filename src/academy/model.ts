import type { Lesson, T } from "./types.ts";
import { translator, diagram, seq, water } from "./field.ts";
import { lessonFactory } from "./physics.ts";
import { curve, presets, noisy, evaluate, type Model } from "../../sounding.ts";
import {
  bodies,
  methods,
  sphereField,
  line,
  budget,
  drilling,
} from "../../expeditions.ts";

function plot(t: T, values: number[], marks: number[]) {
  const y = (v: number) => 222 - (Math.log10(v) - 1) * 125;
  return diagram(
    t(
      "ВЭЗ, логарифмические шкалы. Линия и точки для сравнения",
      "VES, log scales. Compare line and dots",
    ),
    `<text x="54" y="23">ρₐ · ${t("Ом·м", "Ω·m")}</text>
 ${[10, 30, 100, 300].map((v) => `<path d="M56 ${y(v)}H470" stroke="#859e94" opacity=".58"/><text x="47" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join("")}
 ${seq(4, (k) => `<text x="${56 + k * 138}" y="245" text-anchor="middle">${10 ** k}</text>`)}
 <text x="342" y="246">a · ${t("м", "m")}</text>
 <path d="M${values.map((v, k) => `${56 + k * 17.25} ${y(v)}`).join(" ")}" fill="none" stroke="#145346" stroke-width="3"/>
 ${marks.map((v, k) => `<circle cx="${56 + k * 17.25}" cy="${y(v)}" r="4" stroke="#9c3d12" stroke-width="2" fill="#fffbef"/>`).join("")}`,
  );
}
const ref: [string, string] = [
  "https://em.geosci.xyz/content/inversion/index.html",
  "EM GeoSci · Inversion",
];
const depths = [10, 18, 40],
  levels = [0.01, 0.05, 0.1],
  weights = [0, 30, 100],
  beds = [6, 12, 18];
const base = curve(presets.H, "W"),
  data = noisy(base, 0.1, 27);
const forward = (i: number) => curve([100, 12, 450, depths[i], 42], "W");
const equivalent = (i: number) =>
  curve([100, beds[i], 450, 18, beds[i] * 2], "W");
const noise = (i: number) => noisy(base, levels[i], 27);
export function fit(i: number) {
  const prior: Model = [100, 12, 450, 50, 42];
  return Array.from({ length: 46 }, (_, j) =>
    evaluate([100, 12, 450, 5 + j, 42], "W", data, 0.1, prior, weights[i]),
  ).sort((a, b) => a.objective - b.objective)[0];
}
export function modelling(t: T): Lesson[] {
  const { ask } = translator(t),
    lesson = lessonFactory(t),
    unit = t(" Ом·м", " Ω·m");
  return [
    lesson(
      "response",
      "От разреза к данным|Section to data",
      "Прямая задача и чувствительность|Forward problem and sensitivity",
      "Какие измерения чувствуют глубину слоя?|Which readings sense layer depth?",
      "При вертикальном электрическом зондировании (ВЭЗ) электроды раздвигают с шагом между соседями a. Для каждого a вычислим кажущееся сопротивление ρₐ. Линия — расчёт, точки — модель с границей на 18 м.|Vertical electrical sounding (VES) uses electrodes separated by spacing a. Compute apparent resistivity ρₐ at each spacing. The line is a prediction. Dots show an 18 m reference depth.",
      "Измените толщину верхнего слоя над проводником. Сравните сдвиг кривой при a = 1 и 32 м.|Thicken the cover above a conductor. Compare shifts at 1 and 32 m spacing.",
      ask(
        "Где разница заметнее?|Which changes more?",
        "При 1 м|At 1 m",
        "Около 32 м|Near 32 m",
        1,
        "При малом шаге сильнее влияет верхний слой.|Small spacings favour the top layer.",
      ),
      depths.map((v) => v + t(" м", " m")),
      (i) => plot(t, forward(i), base),
      (i) =>
        `1 ${t("м", "m")} → ${forward(i)[0].toFixed(2)}${unit} · 31.6 ${t("м", "m")} → ${forward(i)[12].toFixed(2)}${unit}`,
      "Прямая задача даёт синтетические данные для заданного разреза. Чувствительность показывает, насколько отклик меняется при изменении параметра. Здесь установка Веннера и слои 100, 12 и 450 Ом·м. Толщина проводника 42 м.|Forward modelling generates synthetic data for a given section. Sensitivity measures response to a parameter change. This Wenner array sees 100, 12 and 450 Ω·m layers with a 42 m conductor.",
      ask(
        "Что здесь задаётся перед расчётом?|What is supplied before the forward calculation?",
        "Толщина слоя|Layer thickness",
        "Искомая кривая|Unknown curve",
        0,
        "Что вы меняли рукой?|Which quantity did you control?",
      ),
      "До выезда выбирают шаг, при котором модели различаются сильнее ожидаемого шума. Шаг не равен глубине.|Choose spacings where model differences exceed expected noise. Spacing is distinct from depth.",
      "Вы можете выбрать информативный интервал измерений.|You can select informative spacings.",
      "#ves",
      "Многослойное ВЭЗ|Layered VES",
      ref,
    ),
    lesson(
      "noise",
      "Предел различимости|What can we resolve?",
      "Шум и разрешение|Noise and resolution",
      "Когда неровность кривой обманчива?|When is a wiggle misleading?",
      "Даже на одном участке повторные отсчёты расходятся. Нанесём на гладкую кривую ВЭЗ синтетические отсчёты с известной случайной ошибкой.|Repeat readings vary at one site. Add synthetic readings with known random error to a smooth VES curve.",
      "Увеличьте разброс. Истинный разрез и последовательность случайных чисел фиксированы.|Raise the scatter with the same geology and random draws.",
      ask(
        "Изменится ли гладкая линия?|Will the smooth line change?",
        "Да|Yes",
        "Нет|No",
        1,
        "Шум добавляется только к точкам.|Only dots receive noise.",
      ),
      ["1 %", "5 %", "10 %"],
      (i) => plot(t, base, noise(i)),
      (i) =>
        t(
          `При шаге 31,6 м отсчёт ${noise(i)[12].toFixed(2)} вместо ${base[12].toFixed(2)} Ом·м.`,
          `At 31.6 m the reading is ${noise(i)[12].toFixed(2)} versus ${base[12].toFixed(2)} Ω·m.`,
        ),
      "Мы добавили нормальный шум к логарифму отклика. Проценты приблизительно задают относительный разброс. Малая деталь модели может стать неразличимой на его фоне.|Gaussian noise was added to log response. Percentages approximate relative scatter. Small model features may no longer be resolvable.",
      ask(
        "Как проверить подозрительный одиночный отсчёт?|How should you check one suspect reading?",
        "Повторить измерение|Repeat it",
        "Добавить слой без проверки|Add a layer immediately",
        0,
        "Проверьте воспроизводимость.|Check reproducibility.",
      ),
      "Систематическую ошибку прибора одними повторами не исключить. Нужна независимая проверка.|Repeats alone cannot exclude systematic bias. Use an independent check.",
      "Вы различаете отклик модели и разброс измерений.|You can distinguish model response from scatter.",
      "#ert-qc",
      "Проверить качество данных|Check data quality",
      ref,
    ),
    lesson(
      "equivalence",
      "Две похожие кривые|Two similar curves",
      "Эквивалентность|Equivalence",
      "Можно ли спутать тонкий проводник с толстым?|Can a thin conductor mimic a thick one?",
      "Пусть слой проводит ток вдоль напластования. Удвоим и толщину, и удельное сопротивление. Отношение толщины к сопротивлению останется прежним.|Consider current along a bed. Double both thickness and resistivity. Their ratio stays fixed.",
      "Сравните три слоя под покровом 18 м. Точки показывают первый вариант.|Compare three layers under 18 m of cover. Dots show the first.",
      ask(
        "Разойдутся ли кривые при шаге 100 м больше чем на 10%?|Will they differ by more than 10% at 100 m spacing?",
        "Да|Yes",
        "Нет|No",
        1,
        "Сравните значения при одном шаге.|Compare at one spacing.",
      ),
      beds.map((v) => 2 * v + t(" м", " m") + " · " + v + unit),
      (i) => plot(t, equivalent(i), equivalent(0)),
      (i) =>
        `a = 100 ${t("м", "m")} → ${equivalent(i)[16].toFixed(2)}${unit} · a = 31.6 ${t("м", "m")} → ${equivalent(i)[12].toFixed(2)}${unit}`,
      "Продольная проводимость всех трёх слоёв равна 2 См. На части кривой они дают близкий отклик. Эквивалентность приближённая и зависит от точности и диапазона данных.|Longitudinal conductance is 2 S in all three beds. Responses are close on part of the curve. Equivalence is approximate and depends on precision and coverage.",
      ask(
        "Что поможет разделить толщину и сопротивление?|What helps separate thickness from resistivity?",
        "Толщина из скважины|Thickness from a well",
        "Повтор рисунка|Redrawing the plot",
        0,
        "Нужна независимая информация.|Seek independent evidence.",
      ),
      "При оценке водоносного слоя сообщают диапазон допустимых толщин и оговаривают ограничения модели.|Report plausible aquifer thicknesses and assumptions.",
      "Вы можете объяснить, почему совпадение части кривой не гарантирует уникальность.|You can explain why a partial fit need not be unique.",
      "#ves-layers",
      "Различимость тонкого пласта|Resolve a thin bed",
      ref,
    ),
    lesson(
      "inverse",
      "От данных к модели|Data to model",
      "Инверсия и регуляризация|Inversion and regularization",
      "Что будет, если слишком доверять старой карте?|What if we trust an old map too much?",
      "Инверсия ищет модель по данным. Переберём толщины от 5 до 50 м с шагом 1 м. Остальные свойства известны. Карта предполагает 50 м, а точки получены для 18 м с шумом около 10%.|Inversion finds a model from data. Try thicknesses from 5 to 50 m in 1 m steps with all else fixed. A map suggests 50 m. The data use 18 m with about 10% noise.",
      "Повысьте вес старой оценки. Следите за лучшей толщиной и средней квадратической ошибкой в единицах шума (RMS).|Raise the map weight. Track best thickness and root mean square residual in noise units (RMS).",
      ask(
        "Куда сместится решение?|Which way will the estimate move?",
        "К 50 м|Towards 50 m",
        "К 5 м|Towards 5 m",
        0,
        "Штраф растёт при удалении от карты.|Departure from the map is penalized.",
      ),
      weights.map((v) => "λ = " + v),
      (i) => plot(t, fit(i).pred, data),
      (i) =>
        t(
          `Лучший вариант ${fit(i).model[3]} м, RMS ${fit(i).rms.toFixed(2)}.`,
          `Best fit ${fit(i).model[3]} m, RMS ${fit(i).rms.toFixed(2)}.`,
        ),
      "Регуляризация добавляет к сумме квадратов нормированных логарифмических невязок штраф λ·ln²(h/50 м). При большем весе можно получить худшее согласие с данными.|Regularization adds λ·ln²(h/50 m) to summed squared normalized log residuals. More weight can worsen data fit.",
      ask(
        "Решение на сетке единственное. Что это значит?|What does one grid minimum establish?",
        "Разрез доказан|The section is proven",
        "Найден лучший из проверенных вариантов|Best among tested options",
        1,
        "Вспомните, что мы зафиксировали.|Recall the fixed parameters.",
      ),
      "Сравните несколько опорных моделей и укажите, какие параметры остались неизвестными.|Compare alternative priors and report what remains uncertain.",
      "Вы можете отличить влияние данных от влияния исходных предположений.|You can separate data influence from prior assumptions.",
      "#mt-inversion",
      "Неоднозначность МТЗ|MT ambiguity",
      ref,
    ),
  ];
}

export function profile(t: T, kind: "ore" | "void", i: number) {
  const body = bodies(kind)[2 + (i % 2)],
    mag = kind === "ore" && i === 2;
  const factor = kind === "void" ? 400 : 590;
  const offset = kind === "void" ? 52 : 138;
  return diagram(
    t(
      "Профиль поля над сферой, горизонтальная ось в метрах",
      "Field profile over sphere, horizontal axis in metres",
    ),
    `<text x="12" y="23">${mag ? t("ΔBz · нТл", "ΔBz · nT") : t("Δg · мГал", "Δg · mGal")}</text>
 <path d="M40 ${offset}H460" stroke="#57746c" stroke-dasharray="4 4"/>
 <path fill="none" stroke="#174c40" stroke-width="3" d="M${seq(121, (n) => `${40 + 3.5 * n} ${offset - sphereField(body, 100 + n * 5)[mag ? "b" : "g"] * (mag ? 1.6 : factor)} `)}"/>
 <rect x="40" y="172" width="420" height="88" fill="#cfa87a"/>
 <circle cx="250" cy="219" r="${body.radius * 0.7}" fill="${kind === "void" ? "#f4f6ed" : "#874734"}"/>
 ${line.map((x, k) => `<text x="${40 + 70 * k}" y="163" text-anchor="middle">${x}</text>`).join("")}
 <text x="54" y="204">${t("Радиус", "Radius")} ${body.radius} ${t("м", "m")}</text>`,
  );
}

export function planArt(t: T, i: number) {
  const n = [3, 5, 7][i],
    cost = n * methods("ore").reduce((a, b) => a + b.cost, 0);
  return diagram(
    t("Сеть наблюдений и затраты", "Survey stations and spending"),
    `<path fill="#d0dfc8" d="M0 0H500V170H0Z"/>
 ${seq(10, (k) => `<path d="M0 ${k * 18} Q100 ${130 + k * 6} 222 ${20 + k * 9} T500 ${k * 20}" stroke="#88a181" fill="none"/>`)}
 <path stroke="#48869b" stroke-width="8" fill="none" d="M280 0Q365 42 310 96T355 170"/><path stroke="#173c36" d="M42 88H458"/>
 ${seq(n, (j) => `<circle cx="${250 + 65 * (j - (n - 1) / 2)}" cy="88" r="8" fill="#993c19" stroke="white" stroke-width="3"/>`)}
 <rect x="22" y="185" width="384" height="20" fill="#cfddd8"/><rect x="22" y="185" width="${cost * 16}" height="20" fill="#28594c"/><rect x="${22 + cost * 16}" y="185" width="96" height="20" fill="#ad5426"/>
 <path stroke="#1b312a" stroke-width="3" d="M406 178v35"/><text x="22" y="236">${t("Съёмка", "Survey")} ${cost} + ${t("бурение", "drilling")} 6 = ${cost + 6} / 24</text>`,
  );
}
export function application(t: T): Lesson[] {
  const { ask, tr } = translator(t),
    lesson = lessonFactory(t),
    g = t(" мГал", " mGal");
  return [
    lesson(
      "planning",
      "Сеть и бюджет|Grid and budget",
      "Планирование съёмки|Survey planning",
      "Сколько станций можно оплатить?|How many stations can we afford?",
      "У нас 24 единицы бюджета. На каждой станции измеряем гравитационное и магнитное поля за 2 и 1 единицу. На бурение нужно оставить 6.|We have 24 credits. Gravity costs 2 and magnetic measurements cost 1 per station. Reserve 6 for drilling.",
      "Расширьте сеть от центра в обе стороны. Сравните расходы с вертикальной отметкой бюджета.|Extend the line both ways. Compare costs with the vertical budget mark.",
      ask(
        "Хватит ли бюджета на семь станций и бурение?|Can we afford seven stations and drilling?",
        "Да|Yes",
        "Нет|No",
        1,
        "Сложите цены обоих методов.|Add both method costs.",
      ),
      ["3", "5", "7"],
      (i) => planArt(t, i),
      (i) =>
        t(
          `Остаток после бурения — ${budget - drilling - 3 * (3 + i * 2)} ед.`,
          `Balance after drilling is ${budget - drilling - 3 * (3 + i * 2)} credits.`,
        ),
      "После резерва остаётся 18 единиц. Этого хватает на шесть парных станций без повторов. В показанной симметричной сети из пяти точек можно повторить одну пару.|The reserve leaves 18 credits. That funds six paired stations without repeats. The symmetric five-site plan allows one paired repeat.",
      ask(
        "Зачем нужен повторный отсчёт?|Why repeat a reading?",
        "Проверить стабильность|Test stability",
        "Увеличить охват территории|Extend coverage",
        0,
        "Повтор делают в той же точке.|Repeats revisit a site.",
      ),
      "До выхода проверьте доступ к точкам, разрешения, безопасность и запас на контроль качества. Стоимости в игре условны.|Check access, permits, safety and quality control allowance. Costs are fictional.",
      "Вы можете составить план с резервом на проверку.|You can budget for a control reading.",
      "#expedition",
      "Полевая кампания|Field campaign",
    ),
    lesson(
      "aquifers",
      "Вода или рассол?|Water or brine?",
      "Минерализация воды|Groundwater salinity",
      "Стоит ли бурить там, где легче идёт ток?|Should we drill where current flows most easily?",
      "Поры чистого песка полностью насыщены. Чем больше в воде растворённых ионов, тем лучше она проводит ток. Питьевое качество нужно проверять отдельно.|Clean sand is saturated. More dissolved ions increase water conductivity. Test potability separately.",
      "Снизьте удельное сопротивление воды при неизменной пористости 25%.|Reduce water resistivity at fixed 25% porosity.",
      ask(
        "Что произойдёт с сопротивлением песка?|How does sand resistivity respond?",
        "Снизится|It falls",
        "Возрастёт|It rises",
        0,
        "Ток течёт по воде.|Current flows through water.",
      ),
      [10, 5, 1].map((x) => x + t(" Ом·м", " Ω·m")),
      (i) =>
        diagram(
          t("Сопротивление воды и песка", "Water and sand resistivity"),
          [1, 16]
            .map(
              (factor, k) =>
                `<text x="33" y="${52 + 108 * k}">${k ? t("Песок", "Sand") : t("Вода", "Water")} · ${factor * [10, 5, 1][i]} ${t("Ом·м", "Ω·m")}</text><rect x="33" y="${64 + 108 * k}" height="39" width="${2.6 * factor * [10, 5, 1][i]}" fill="${k ? "#a96941" : "#28677e"}"/>`,
            )
            .join(""),
        ),
      (i) =>
        t(
          `Сопротивление породы ${16 * [10, 5, 1][i]} Ом·м. Объём воды постоянен.`,
          `Bulk resistivity ${16 * [10, 5, 1][i]} Ω·m. Water volume is unchanged.`,
        ),
      "В этом примере по закону Арчи сопротивление породы равно сопротивлению воды, делённому на квадрат пористости. В глинах это приближение ненадёжно.|This Archie example divides water resistivity by squared porosity. It is unreliable in clay.",
      ask(
        "Как проверить пригодность воды?|How can you check water quality?",
        "Только по электропроводности|By conductivity alone",
        "Взять пробы на анализ|Sample for analysis",
        1,
        "Соль — лишь одна из причин проводимости.|Salt is only one possible cause.",
      ),
      "В заключении разделите вероятность водоносного слоя, его дебит и пригодность воды для питья.|Distinguish aquifer likelihood, well yield and drinking water quality.",
      "Вы знаете, почему проводящая зона требует проверки.|You know why conductive zones need testing.",
      "#mission-water",
      "Найти водоносный слой|Find an aquifer",
      water,
    ),
    lesson(
      "karst",
      "Под трассой|Below the road",
      "Карст и дефицит массы|Karst and missing mass",
      "Провал или рыхлый грунт под дорогой?|A cavity or loose ground below a road?",
      "Растворение известняка создаёт карстовые пустоты. Смоделируем две сферы на глубине 45 м. Маленькая пустая, крупная частично заполнена.|Dissolving limestone creates karst cavities. Compare two spheres centred at 45 m depth, a small empty one and a larger partly filled one.",
      "Смените радиус и заполнение. Сравните минимум гравитационного поля.|Change size and filling. Compare gravity minima.",
      ask(
        "Даст ли больший радиус обязательно более глубокий минимум?|Does larger always give a deeper minimum?",
        "Не обязательно|Not necessarily",
        "Да|Yes",
        0,
        "Заполнитель возвращает часть массы.|Fill adds mass back.",
      ),
      [
        "18 м · пусто|18 m · empty",
        "27 м · с заполнением|27 m · partly filled",
      ],
      (i) => profile(t, "void", i),
      (i) =>
        `Δg = ${sphereField(bodies("void")[2 + i], 400).g.toFixed(4)}${g} · Δρ ≈ ${Math.round(bodies("void")[2 + i].contrast)} ${t("кг/м³", "kg/m³")}`,
      "Дефицит массы одинаков. Внешние гравитационные поля таких однородных сфер при совпадающем центре равны.|Mass deficits are equal. Uniform spheres with the same centre and mass deficit have identical exterior gravity.",
      ask(
        "Что допустимо написать в отчёте?|Which report is justified?",
        "Радиус точно 18 м|Radius is exactly 18 m",
        "Возможны обе модели|Both models are possible",
        1,
        "Даже точные кривые совпали.|Even exact curves match.",
      ),
      "Инженеру нужны границы опасной зоны. Сопоставьте сейсмику, бурение и сведения о грунтах. Схема не оценивает безопасность дороги.|Engineers need hazard boundaries. Compare seismic, borehole and soil data. This sketch cannot assess road safety.",
      "Вы можете назвать альтернативу гипотезе пустоты.|You can give an alternative to an empty cavity.",
      "#mission-void",
      "Проверить карст|Investigate karst",
    ),
    lesson(
      "report",
      "От поля к заключению|From field to report",
      "Комплексирование методов|Joint interpretation",
      "Достаточно ли гравиметра для поиска руды?|Is gravity enough for ore exploration?",
      "Две модели одинаковой формы и плотности различаются намагниченностью. В модели A она 1,5 А/м, в B всего 0,05 А/м. Центр на 95 м.|Two bodies of equal shape and density differ in magnetization. Model A has 1.5 A/m and B has 0.05 A/m. Centre depth is 95 m.",
      "Сравните гравитацию A и B. Затем откройте магнитный профиль A.|Compare gravity for A and B. Then open the magnetic profile for A.",
      ask(
        "Чем различить эти тела?|Which survey distinguishes them?",
        "Гравитацией|Gravity",
        "Магнитным полем|Magnetics",
        1,
        "Вспомните, какое свойство различается.|Which physical property differs?",
      ),
      ["A · Δg", "B · Δg", "A · ΔBz"],
      (i) => profile(t, "ore", i),
      (i) =>
        i === 2
          ? tr(
              "Над центром A около 63 нТл, B дал бы около 2 нТл.|Above A about 63 nT, B would give about 2 nT.",
            )
          : `Δg = ${sphereField(bodies("ore")[2 + i], 400).g.toFixed(4)}${g}`,
      "Одинаковое распределение массы даёт одинаковую гравитацию. Вторая съёмка различает модели при достаточной точности.|Identical mass distributions yield identical gravity. With sufficient precision a second method resolves the ambiguity.",
      ask(
        "Получили около 63 нТл над центром. Какой вывод обоснован?|About 63 nT at the centre. Which conclusion is justified?",
        "Среди A и B лучше подходит A|Of A and B, A fits better",
        "Месторождение прибыльно|Mining will be profitable",
        0,
        "Какой параметр характеризует магнитный сигнал?|What property controls the magnetic signal?",
      ),
      "В отчёте укажите измерение, погрешность, выбранную модель, альтернативы и место проверки. Для этой модели скважина в 400 м проверит центр. Для оценки руды нужен анализ керна.|Report readings, uncertainty, preferred model, alternatives and a test site. For this model a well at 400 m tests the centre. Assay core for grade.",
      "Вы можете обосновать скважину и указать, что осталось неизвестным.|You can justify a borehole and state remaining uncertainty.",
      "#expedition",
      "Получить контракт|Accept a contract",
    ),
  ];
}
