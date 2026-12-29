import type { Lesson, T } from "./types";
import { topics, sources } from "../../curriculum.ts";
import { electrodes } from "../../specimen.ts";
import {
  anomalyArt,
  gravityArt,
  magneticArt,
  electricArt,
  echoArt,
  logArt,
  radiationArt,
} from "./methodsArt.ts";

const model = (id: string) => topics.find((topic) => topic.id === id)!.calc;
const sphere = model("sphere"),
  magnetic = model("dipole"),
  echo = model("echo"),
  pores = model("density-log"),
  radar = model("radar");
const background = [49980, 50000, 50020, 50040],
  offsets = [0, 30, 60, 90, 120],
  ranges = [40, 50, 60, 70, 80],
  spacings = [5, 7.5, 10, 12.5, 15],
  times = [20, 40, 60, 80],
  densities = [2485, 2320, 2155],
  durations = [1, 2, 4, 9],
  permittivity = [4, 9, 16, 25];
const voltage = (a: number) =>
  electrodes({ A: 0, M: a, N: 2 * a, B: 3 * a }, 100, 0.01).delta * 1000;
const reference = (key: keyof typeof sources): [string, string] => [
  sources[key][1],
  sources[key][0],
];

export function methods(t: T): Lesson[] {
  const n = (v: number, precision?: number) =>
    (precision === undefined ? String(v) : v.toFixed(precision)).replace(
      ".",
      t(",", "."),
    );
  const units = (values: number[], unit: string) =>
    values.map((v) => n(v) + " " + unit);
  const m = t("м", "m"),
    nt = t("нТл", "nT");
  return [
    {
      id: "anomaly",
      title: t("Что такое аномалия?", "What is an anomaly?"),
      concept: t("Поле и фон", "Field and background"),
      question: t(
        "Как одно показание может дать и плюс, и минус?",
        "How can one reading give both a positive and a negative result?",
      ),
      intro: t(
        "Геофизик проходит маршрут с магнитометром. Зелёная линия соединяет значения магнитного поля в нанотеслах. Пунктир показывает фон — поле, которое мы ожидали бы здесь без местного источника.",
        "A geophysicist walks a line with a magnetometer. Green connects magnetic field readings in nanoteslas. The dashed line marks the background expected without a local source.",
      ),
      predict: {
        question: t(
          "На станции 7 измерено 50 020 нТл. Какой будет аномалия при таком же фоне?",
          "Station 7 reads 50,020 nT. What anomaly would an equal background give?",
        ),
        choices: [
          t("Положительной", "Positive"),
          t("Нулевой", "Zero"),
          t("Отрицательной", "Negative"),
        ],
        correct: 1,
        hint: t(
          "Сравните высоту точки и пунктира.",
          "Compare the point with the dashed line.",
        ),
      },
      instruction: t(
        "Поднимайте фон, пока пунктир не окажется выше станции 7.",
        "Raise the background until the dashed line sits above station 7.",
      ),
      stops: units(background, nt),
      scene: (i) => anomalyArt(t, background[i]),
      observe: (i) =>
        t("Станция 7", "Station 7") +
        " · 50 020 − " +
        background[i] +
        " = " +
        (background[i] < 50020 ? "+" : "") +
        (50020 - background[i]) +
        " " +
        nt,
      why: t(
        "Аномалию получают, вычитая фон из измерения. Меняя фон, вы сдвинули ноль для всех станций. Сам пик остался на месте.",
        "Subtract the background from the measurement to get the anomaly. Changing the background shifts zero for every station. The peak stays put.",
      ),
      check: {
        question: t(
          "Что произойдёт при увеличении постоянного фона на 10 нТл?",
          "What if the constant background increases by 10 nT?",
        ),
        choices: [
          t(
            "Все аномалии уменьшатся на 10 нТл",
            "All anomalies decrease by 10 nT",
          ),
          t("Сместится пик", "The peak moves"),
          t("Изменятся показания прибора", "The readings change"),
        ],
        correct: 0,
        hint: t(
          "Во всех точках вычитаем больше.",
          "You subtract more at each station.",
        ),
      },
      apply: t(
        "На карте аномалий ищут границы пород. Фон обосновывают по региональным данным. Повторный проход помогает отличить устойчивый пик от случайной помехи.",
        "Anomaly maps help trace rock contacts. Regional data guide the choice of background. A repeat traverse helps distinguish persistent peaks from random noise.",
      ),
      takeaway: t(
        "Знак аномалии зависит от выбранного фона.",
        "The sign of an anomaly depends on the background.",
      ),
      link: ["#volume", t("Сравнить поля на карте", "Compare field maps")],
      source: reference("mag"),
    },
    {
      id: "gravity",
      title: t("Гравиразведка", "Gravity surveys"),
      concept: t("Контраст плотности", "Density contrast"),
      question: t(
        "Можно ли заметить тяжёлую породу с поверхности?",
        "Can we detect dense rock from the surface?",
      ),
      intro: t(
        "На каждой станции ставят гравиметр на устойчивое основание и измеряют малые изменения силы тяжести. Под маршрутом лежит шар радиусом 20 м. Каждый его кубометр на 500 кг тяжелее окружающей породы.",
        "At each station a crew levels a gravimeter on a stable base to measure tiny changes in gravity. A sphere of radius 20 m lies below. Each cubic metre weighs 500 kg more than the surrounding rock.",
      ),
      predict: {
        question: t(
          "Где добавочное притяжение вниз сильнее?",
          "Where is the extra downward pull stronger?",
        ),
        choices: [
          t("В 120 м от центра по горизонтали", "120 m to the side"),
          t("Одинаково везде", "Equal everywhere"),
          t("Прямо над центром", "Directly above the centre"),
        ],
        correct: 2,
        hint: t(
          "Подумайте, где до центра ближе всего.",
          "Find the station nearest the centre.",
        ),
      },
      instruction: t(
        "Отойдите от центра на 60 м, затем на 120 м. Сравните высоту точек на профиле.",
        "Move 60 m, then 120 m away. Compare the heights of the points on the profile.",
      ),
      stops: units(offsets, m),
      scene: (i) => gravityArt(t, offsets[i], sphere),
      observe: (i) =>
        t("Добавочное ускорение вниз", "Extra downward acceleration") +
        " · +" +
        n(sphere(offsets[i]), 4) +
        t(" мГал", " mGal"),
      why: t(
        "В стороне от центра расстояние до шара больше, а тяга направлена под углом. Поэтому вертикальная часть ускорения убывает особенно быстро. Её выражают в миллигалах.",
        "Off centre the sphere is farther away and pulls at an angle. The vertical component of acceleration falls especially quickly. We express it in milligals.",
      ),
      check: {
        question: t(
          "Что даст шар той же плотности, что и окружение?",
          "What if the sphere matches the density of its surroundings?",
        ),
        choices: [
          t("Более высокий пик", "A higher peak"),
          t("Нулевую аномалию", "Zero anomaly"),
          t("Провал", "A trough"),
        ],
        correct: 1,
        hint: t(
          "Сколько добавочной массы останется?",
          "How much excess mass remains?",
        ),
      },
      apply: t(
        "После поправок за высоту и рельеф на карте выделяют зоны плотных пород. Крупное тело с малым контрастом может дать такой же профиль, как маленькое с большим.",
        "After elevation and terrain corrections, maps can reveal dense rock zones. A large body with a small contrast can match the profile of a smaller, denser body.",
      ),
      takeaway: t(
        "Гравитационная аномалия отражает избыток или дефицит массы.",
        "A gravity anomaly reflects excess or missing mass.",
      ),
      link: [
        "#study-sphere",
        t("Рассчитать профиль над шаром", "Calculate the sphere response"),
      ],
      source: reference("grav"),
    },
    {
      id: "magnetic",
      title: t("Магниторазведка", "Magnetic surveys"),
      concept: t("Высота съёмки", "Survey height"),
      question: t(
        "Почему при низком пролёте заметнее небольшие объекты?",
        "Why are small targets easier to spot on a low flight?",
      ),
      intro: t(
        "Магнитометр на дроне записывает общее магнитное поле вдоль параллельных маршрутов. Здесь мы выделили вклад одного небольшого намагниченного тела и летим прямо над ним вдоль его магнитной оси.",
        "A drone carries a magnetometer along parallel lines to record the total magnetic field. Here we isolate the contribution of one small magnetized body and move vertically along its magnetic axis.",
      ),
      predict: {
        question: t(
          "Если удвоить расстояние до тела, его поле…",
          "Double the distance to the body. Its field will…",
        ),
        choices: [
          t("Ослабеет", "Weaken"),
          t("Усилится", "Grow"),
          t("Сменит знак", "Reverse"),
        ],
        correct: 0,
        hint: t(
          "Сравните расстояние от датчика до источника.",
          "Consider how far the sensor is from the source.",
        ),
      },
      instruction: t(
        "Поднимите датчик с 40 до 80 м от центра тела. Во сколько раз ослаб сигнал?",
        "Raise the sensor from 40 to 80 m from the source centre. By what factor does the signal fall?",
      ),
      stops: units(ranges, m),
      scene: (i) => magneticArt(t, ranges[i]),
      observe: (i) =>
        t("Поле тела на оси", "Axial field of the body") +
        " · " +
        n(magnetic(ranges[i]), 1) +
        " " +
        nt,
      why: t(
        "Издали тело похоже на маленький магнит с двумя полюсами — диполь. На оси его поле убывает как единица, делённая на куб расстояния. Удвоили расстояние — получили восьмую часть сигнала.",
        "At a distance the body resembles a small two-pole magnet, a dipole. Its axial field falls with the inverse cube of distance. Twice as far away, the signal is one eighth as strong.",
      ),
      check: {
        question: t(
          "Как сравнить два соседних маршрута над ровной площадкой?",
          "How should two adjacent lines over flat terrain be compared?",
        ),
        choices: [
          t("Удвоить высоту второго", "Double the second flight height"),
          t("Выдержать одну высоту", "Maintain a common height"),
        ],
        correct: 1,
        hint: t(
          "Высота сама меняет амплитуду.",
          "Height alone affects amplitude.",
        ),
      },
      apply: t(
        "По полосам аномалий на карте прослеживают породы с магнетитом. Металлический забор тоже создаёт поле. Из-за направления намагниченности пик может оказаться в стороне от тела.",
        "Bands of anomalies can trace magnetite-bearing rock. A metal fence also produces a signal. Magnetization direction can shift a peak away from the body.",
      ),
      takeaway: t(
        "Высота съёмки влияет на видимость компактных источников.",
        "Survey height controls how strongly compact sources appear.",
      ),
      link: [
        "#study-dipole",
        t("Исследовать поле диполя", "Explore a dipole field"),
      ],
      source: reference("mag"),
    },
    {
      id: "electric",
      title: t("Электроразведка", "Electrical surveys"),
      concept: t("Шаг электродов", "Electrode spacing"),
      question: t(
        "Почему при тех же породах меняется напряжение?",
        "Why does voltage change over the same rock?",
      ),
      intro: t(
        "В землю ставят четыре электрода. Генератор пропускает ток 10 мА между A и B. Вольтметр измеряет разность потенциалов между M и N. Все три промежутка равны — это установка Веннера.",
        "A crew plants four electrodes. A transmitter drives 10 mA between A and B. A voltmeter reads the potential difference between M and N. Equal gaps make this a Wenner array.",
      ),
      predict: {
        question: t(
          "Удвоим шаг на однородном грунте. Что покажет вольтметр?",
          "Double the spacing on uniform ground. What will the voltmeter read?",
        ),
        choices: [
          t("Больше", "More"),
          t("Столько же", "The same"),
          t("Меньше", "Less"),
        ],
        correct: 2,
        hint: t(
          "Измерительные электроды удаляются от источников тока.",
          "The measuring electrodes move farther from the current electrodes.",
        ),
      },
      instruction: t(
        "Раздвиньте электроды с шага 5 м до 10 м. Сравните напряжение и удельное сопротивление.",
        "Increase spacing from 5 to 10 m. Compare voltage and resistivity.",
      ),
      stops: units(spacings, m),
      scene: (i) => electricArt(t, spacings[i]),
      observe: (i) =>
        n(voltage(spacings[i]), 2) + t(" мВ при 100 Ом·м", " mV at 100 Ω·m"),
      why: t(
        "Ток растекается в объёме грунта. При удвоении шага напряжение здесь падает вдвое. Учитывая ток и расстояния, получаем одно и то же удельное сопротивление — меру того, как порода мешает току.",
        "Current spreads through the ground. Doubling spacing halves the voltage here. Accounting for current and geometry gives the same resistivity, a measure of how strongly rock opposes current.",
      ),
      check: {
        question: t(
          "Какие данные нужны вместе с напряжением?",
          "What data do we need alongside voltage?",
        ),
        choices: [
          t("Ток и положение электродов", "Current and electrode positions"),
          t("Только длина маршрута", "Only the line length"),
        ],
        correct: 0,
        hint: t(
          "Вспомните, что меняли и что удерживали постоянным.",
          "Recall what varied and what stayed fixed.",
        ),
      },
      apply: t(
        "Измерения с разными шагами помогают построить разрез сопротивлений и искать водоносные зоны. Низкое сопротивление также дают глины и солёная вода.",
        "Several spacings help build a resistivity section to explore for aquifers. Clay and saline water can also give low resistivity.",
      ),
      takeaway: t(
        "Геометрия установки влияет на измеренное напряжение.",
        "Array geometry affects measured voltage.",
      ),
      link: ["#array", t("Расставить электроды", "Position the electrodes")],
      source: [
        "https://gpg.geosci.xyz/content/DC_resistivity/DC_basic_principles_current_voltage_halfspace.html",
        "GeoSci · DC resistivity",
      ],
    },
    {
      id: "seismic",
      title: t("Сейсморазведка", "Seismic surveys"),
      concept: t("Время двойного пробега", "Two-way travel time"),
      question: t(
        "Как удар по плите помогает найти кровлю скалы?",
        "How can a hammer blow locate bedrock?",
      ),
      intro: t(
        "Удар возбуждает упругую волну. На границе пород часть энергии возвращается. Геофон записывает колебания грунта. Здесь он у источника, время на записи растёт вниз, скорость волны 2000 м/с.",
        "A hammer strike launches an elastic wave. Some energy returns from a rock boundary. A geophone records ground motion. Here it sits at the source, time increases downward on the trace and speed is 2,000 m/s.",
      ),
      predict: {
        question: t(
          "Если граница глубже, когда придёт отражение?",
          "When will the echo arrive from a deeper boundary?",
        ),
        choices: [
          t("Раньше", "Sooner"),
          t("Позже", "Later"),
          t("В то же время", "At the same time"),
        ],
        correct: 1,
        hint: t(
          "Проследите путь вниз и обратно.",
          "Follow the path down and back.",
        ),
      },
      instruction: t(
        "Выберите отражение на 40 мс, затем на 80 мс. Сравните глубины.",
        "Select the 40 ms echo and then the 80 ms echo. Compare depths.",
      ),
      stops: units(times, t("мс", "ms")),
      scene: (i) => echoArt(t, echo(times[i])),
      observe: (i) =>
        t("Полный путь", "Round trip") +
        " " +
        2 * echo(times[i]) +
        " " +
        m +
        t(", глубина ", ", depth ") +
        echo(times[i]) +
        " " +
        m,
      why: t(
        "За 40 миллисекунд волна проходит 80 м. Половина пути приходится на возвращение. Поэтому до горизонтальной границы всего 40 м.",
        "In 40 milliseconds the wave travels 80 m. Half of that is the return trip. The horizontal boundary is only 40 m deep.",
      ),
      check: {
        question: t(
          "Эхо пришло через 60 мс при той же скорости. Какова глубина?",
          "At the same speed an echo takes 60 ms. What is the depth?",
        ),
        choices: ["120 " + m, "30 " + m, "60 " + m],
        correct: 2,
        hint: t(
          "Разделите полный путь 120 м пополам.",
          "Halve the full 120 m path.",
        ),
      },
      apply: t(
        "Из записей вдоль профиля строят сейсмический разрез и прослеживают границы пластов и разломы. Ошибка в скорости меняет оценку глубины.",
        "Traces collected along a line form a seismic section that helps map layers and faults. Speed errors bias depth estimates.",
      ),
      takeaway: t(
        "Для оценки глубины нужны скорость и время туда и обратно.",
        "Depth estimates need speed and two-way time.",
      ),
      link: [
        "#seismic",
        t("Открыть сейсмическую лабораторию", "Open the seismic lab"),
      ],
      source: reference("seis"),
    },
    {
      id: "logging",
      title: t("Скважинная геофизика", "Borehole logging"),
      concept: t("Плотностной каротаж", "Density logging"),
      question: t(
        "Как узнать, сколько места между зёрнами породы?",
        "How much space lies between rock grains?",
      ),
      intro: t(
        "В скважину опускают зонд на кабеле. Детектор регистрирует рассеянные гамма-кванты от источника в зонде. После калибровки получают кривую плотности по глубине. Такую запись называют каротажем.",
        "A crew lowers a probe on a cable. Its detector counts scattered gamma rays from a source in the probe. Calibration yields a curve of density against depth, called a density log.",
      ),
      predict: {
        question: t(
          "Вода легче зёрен. Если в порах больше места для воды, плотность породы…",
          "Water is less dense than grains. More water-filled pore space means bulk density will…",
        ),
        choices: [t("Уменьшится", "Fall"), t("Вырастет", "Rise")],
        correct: 0,
        hint: t(
          "В том же объёме часть зёрен заменяет вода.",
          "Water replaces some solid grains in the same volume.",
        ),
      },
      instruction: t(
        "Опускайте зонд и следите, куда отклоняется кривая в более пористом слое.",
        "Lower the probe and follow the curve into the more porous layer.",
      ),
      stops: units([10, 30, 50], m),
      scene: (i) => logArt(t, i),
      observe: (i) =>
        densities[i] +
        t(" кг/м³ · пористость ", " kg/m³ · porosity ") +
        n(pores(densities[i])) +
        " %",
      why: t(
        "В модели зёрна имеют плотность 2650 кг/м³, вода — 1000 кг/м³. Чем ближе средняя плотность к плотности воды, тем большую долю объёма занимают поры.",
        "Grains have a density of 2,650 kg/m³ and water 1,000 kg/m³. The closer the average is to water density, the greater the fraction occupied by pores.",
      ),
      check: {
        question: t(
          "Что означает пористость 20 % в кубометре породы?",
          "What does 20% porosity mean in one cubic metre of rock?",
        ),
        choices: [
          t("20 л пор", "20 L of pores"),
          t("200 л пор", "200 L of pores"),
          t("800 л пор", "800 L of pores"),
        ],
        correct: 1,
        hint: t(
          "В кубометре 1000 литров.",
          "One cubic metre holds 1,000 litres.",
        ),
      },
      apply: t(
        "На каротажной диаграмме выделяют пористые интервалы. Расширение ствола и газ искажают оценку. Чтобы судить о притоке воды, проверяют связь пор и проводят откачку.",
        "Logs highlight porous intervals. Washouts and gas can bias the estimate. Assessing water yield requires testing pore connectivity and pumping the well.",
      ),
      takeaway: t(
        "Оценка пористости зависит от состава зёрен и заполнения пор.",
        "Porosity estimates depend on grain composition and pore fluid.",
      ),
      link: [
        "#study-density-log",
        t("Оценить пористость", "Estimate porosity"),
      ],
      source: [
        "https://www.epa.gov/environmental-geophysics/gamma-gamma-density-logging",
        "US EPA · Gamma-Gamma Density Logging",
      ],
    },
    {
      id: "radiometry",
      title: t("Радиометрия", "Radiometry"),
      concept: t("Случайные колебания счёта", "Counting fluctuations"),
      question: t(
        "Почему на одной точке прибор каждый раз показывает немного разное?",
        "Why do readings vary at the very same spot?",
      ),
      intro: t(
        "Радиометр регистрирует отдельные импульсы естественного гамма-излучения. На маршруте детектор держат на одинаковой высоте. Представим участок, где в среднем приходит 100 импульсов за секунду.",
        "A radiometer detects individual pulses of natural gamma radiation. A crew holds the detector at a consistent height along a traverse. Imagine a site averaging 100 counts per second.",
      ),
      predict: {
        question: t(
          "Как получить более точную оценку средней скорости счёта?",
          "How can we estimate the mean count rate more precisely?",
        ),
        choices: [
          t("Считать меньше времени", "Count for less time"),
          t("Поднять прибор", "Raise the instrument"),
          t("Считать дольше на месте", "Count longer at the same spot"),
        ],
        correct: 2,
        hint: t(
          "Когда отдельный случайный импульс меньше влияет на среднее?",
          "When does one extra pulse matter less to the average?",
        ),
      },
      instruction: t(
        "Увеличьте время с 1 до 4 секунд. Сравните относительный разброс.",
        "Increase counting time from 1 to 4 seconds. Compare relative scatter.",
      ),
      stops: units(durations, t("с", "s")),
      scene: (i) => radiationArt(t, durations[i]),
      observe: (i) =>
        t("Ожидаем ", "Expected ") +
        100 * durations[i] +
        t(" импульсов · разброс ≈ ", " counts · scatter ≈ ") +
        n(10 / Math.sqrt(durations[i]), 1) +
        " %",
      why: t(
        "Распады случайны. Для независимых событий типичный разброс числа импульсов равен корню из ожидаемого числа. При 400 импульсах это 20, или 5 % вместо 10 % при 100.",
        "Decays are random. For independent events the standard deviation is the square root of the expected count. At 400 counts that is 20, or 5% compared with 10% at 100.",
      ),
      check: {
        question: t(
          "Что изменится при переходе от 1 к 9 секундам на том же месте?",
          "What changes from 1 to 9 seconds at the same spot?",
        ),
        choices: [
          t(
            "Относительный разброс уменьшится втрое",
            "Relative scatter falls threefold",
          ),
          t("Средняя скорость возрастёт в 9 раз", "Mean rate rises ninefold"),
        ],
        correct: 0,
        hint: t(
          "Квадратный корень из девяти равен трём.",
          "The square root of nine is three.",
        ),
      },
      apply: t(
        "Карты естественного излучения помогают различить породы у поверхности. Влажная почва ослабляет сигнал. Разделить вклад калия, урана и тория помогает спектрометр, измеряющий энергию гамма-квантов.",
        "Natural radiation maps help distinguish near-surface rocks. Wet soil weakens the signal. A spectrometer measures gamma energies to separate contributions from potassium, uranium and thorium.",
      ),
      takeaway: t(
        "Долгое измерение уменьшает относительный разброс счёта.",
        "Longer measurements reduce relative counting scatter.",
      ),
      link: [
        "#study-sampling",
        t("Оценить пользу повторов", "Explore repeated measurements"),
      ],
      source: [
        "https://www-pub.iaea.org/MTCD/Publications/PDF/te_1363_web.pdf",
        "IAEA · TECDOC-1363",
      ],
    },
    {
      id: "radar",
      title: t("Георадар", "Ground-penetrating radar"),
      concept: t("Скорость радиоволны", "Radio-wave speed"),
      question: t(
        "Отражение от трубы пришло через 100 наносекунд. Как глубоко копать?",
        "A pipe echo takes 100 nanoseconds. How deep is the pipe?",
      ),
      intro: t(
        "Оператор ведёт антенну по поверхности. Георадар посылает короткие радиоволны и записывает отражения. Влажность грунта влияет на его диэлектрическую проницаемость — свойство, от которого зависит скорость волны.",
        "An operator moves an antenna along the surface. Radar sends short radio pulses and records echoes. Soil moisture affects permittivity, a property that controls wave speed.",
      ),
      predict: {
        question: t(
          "Время то же, но скорость ниже. Как изменится оценка глубины?",
          "What if speed is lower for the same echo time?",
        ),
        choices: [
          t("Увеличится", "Depth increases"),
          t("Уменьшится", "Depth decreases"),
          t("Не изменится", "Depth stays the same"),
        ],
        correct: 1,
        hint: t(
          "Сколько успеет пройти более медленная волна?",
          "How far can a slower wave travel?",
        ),
      },
      instruction: t(
        "Повышайте относительную проницаемость εᵣ. Сравните положение трубы и отметку времени.",
        "Increase relative permittivity εᵣ. Compare pipe position and echo time.",
      ),
      stops: permittivity.map((v) => "εᵣ = " + v),
      scene: (i) => echoArt(t, radar(permittivity[i]), true),
      observe: (i) =>
        n(radar(permittivity[i]) / 50, 3) +
        t(" м/нс · до верха трубы ", " m/ns · pipe top at ") +
        n(radar(permittivity[i])) +
        " " +
        m,
      why: t(
        "В слабопроводящем немагнитном грунте радиоволна идёт медленнее при большей проницаемости. При скорости 0,10 м/нс за 100 нс она проходит 10 м — по 5 м туда и обратно.",
        "In low-loss nonmagnetic ground, higher permittivity slows the pulse. At 0.10 m/ns it travels 10 m in 100 ns, 5 m each way.",
      ),
      check: {
        question: t(
          "Что уточнит глубину по той же записи?",
          "What improves depth estimates from this trace?",
        ),
        choices: [
          t("Цвет трубы", "Pipe colour"),
          t("Длина кабеля", "Cable length"),
          t(
            "Скорость по объекту известной глубины",
            "Speed calibrated at a known depth",
          ),
        ],
        correct: 2,
        hint: t(
          "Нужно перевести наносекунды в метры.",
          "You need to convert nanoseconds to metres.",
        ),
      },
      apply: t(
        "На радарограмме над трубой часто видна дуга. Её вершина помогает наметить трассу. В проводящей глине сигнал быстро гаснет. Перед раскопками положение коммуникаций проверяют независимо.",
        "A radar section often shows an arch above a pipe. Its apex helps trace the route. Conductive clay rapidly attenuates pulses. Verify utilities independently before digging.",
      ),
      takeaway: t(
        "Одно время отражения допускает разные глубины.",
        "One echo time can fit several depths.",
      ),
      link: [
        "#study-radar",
        t("Рассчитать глубину отражения", "Calculate reflector depth"),
      ],
      source: [
        "https://www.epa.gov/environmental-geophysics/ground-penetrating-radar-gpr",
        "US EPA · Ground-Penetrating Radar",
      ],
    },
  ];
}
