// Each example is a dimensioned one-variable slice. All other inputs are
// fixed explicitly in the lesson. The slider and exercises use the same law.
const geology = "https://opentextbc.ca/physicalgeology2ed/";
const gpg = "https://gpg.geosci.xyz/content/";
export const sources = {
  elastic: [
    "GeoSci · Elastic properties",
    gpg + "seismic/elastic_properties.html",
  ],
  variogram: [
    "Deutsch · Experimental variogram",
    "https://geostatisticslessons.com/lessons/variogramparameters",
  ],
  kriging: [
    "Markvoort & Deutsch · Kriging weights",
    "https://geostatisticslessons.com/lessons/krigingweights",
  ],
  geo: ["S. Earle · Physical Geology, 2e", geology],
  time: [
    "Physical Geology · 8.4",
    geology + "chapter/8-4-isotopic-dating-methods/",
  ],
  mineral: [
    "Physical Geology · 2.6",
    geology + "chapter/2-6-mineral-properties/",
  ],
  map: ["Penn State · GEOG 160", "https://courses.ems.psu.edu/geog160/"],
  math: [
    "OpenStax · Calculus",
    "https://openstax.org/details/books/calculus-volume-1",
  ],
  stat: [
    "NIST · Engineering Statistics",
    "https://www.itl.nist.gov/div898/handbook/",
  ],
  physics: [
    "OpenStax · University Physics",
    "https://openstax.org/details/books/university-physics-volume-1",
  ],
  hydro: [
    "The Groundwater Project",
    "https://books.gw-project.org/hydrogeologic-properties-of-earth-materials-and-principles-of-groundwater-flow/",
  ],
  ions: ["aqion · Ionic conductivities", "https://www.aqion.de/site/194"],
  dc: [
    "GeoSci · Resistivity",
    gpg + "DC_resistivity/DC_physical_properties.html",
  ],
  seis: ["GeoSci · Seismic", gpg + "seismic/index.html"],
  grav: ["GeoSci · Gravity", gpg + "gravity/gravity_basics.html"],
  mag: [
    "GeoSci · Magnetics",
    gpg + "magnetics/magnetics_basic_principles.html",
  ],
  em: ["EM GeoSci", "https://em.geosci.xyz/"],
  inv: [
    "EM GeoSci · Inversion",
    "https://em.geosci.xyz/content/inversion/index.html",
  ],
  ip: [
    "GeoSci · IP",
    gpg + "induced_polarization/induced_polarization_physical_properties.html",
  ],
};
export const chapters = [
  "Измерения и карта|Measurements and maps",
  "История земной коры|History of the crust",
  "Минералы, вода и поры|Minerals, water and pores",
  "Волны и скважины|Waves and boreholes",
  "Поля и разведка|Fields and exploration",
  "От данных к решению|From data to decisions",
  "Уравнения и дискретизация|Equations and discretization",
  "Оценивание и разрешение|Estimation and resolution",
];
export type Topic = {
  id: string;
  source: keyof typeof sources;
  title: string;
  intro: string;
  x: string;
  y: string;
  lo: number;
  hi: number;
  formula: string;
  calc: (x: number) => number;
  why: string;
  limit: string;
};
export const topics: Topic[] = [];
function add(
  id: string,
  source: Topic["source"],
  title: string,
  intro: string,
  x: string,
  y: string,
  lo: number,
  hi: number,
  formula: string,
  calc: Topic["calc"],
  why: string,
  limit: string,
) {
  topics.push({
    id,
    source,
    title,
    intro,
    x,
    y,
    lo,
    hi,
    formula,
    calc,
    why,
    limit,
  });
}
const rad = Math.PI / 180;
add(
  "scale",
  "map",
  "Масштаб и единицы|Map scale and units",
  "На карте 1 к 25 000 нужно выбрать длину профиля. Один сантиметр на бумаге соответствует 25 000 см на местности. Сколько метров пройдёт бригада?|Plan a traverse on a 1 in 25,000 map. A centimetre on paper represents 25,000 cm on the ground. How far will the crew travel?",
  "L · см на карте|L · cm on map",
  "D · м|D · m",
  1,
  20,
  "D = 25 000 L / 100",
  (x) => 250 * x,
  "В метре 100 см. Сначала умножьте длину на знаменатель масштаба, затем разделите на 100. Проверьте порядок величины по километровой сетке.|There are 100 cm in a metre. Multiply the paper length by the scale denominator, then divide by 100. Check against the kilometre grid.",
  "После изменения размера изображения используйте линейную шкалу. Расстояние по склону больше горизонтального.|After resizing an image use a scale bar. A sloping traverse is longer than its horizontal projection.",
);
add(
  "slope",
  "map",
  "Уклон и цифровой рельеф|Slope from elevation data",
  "Две точки профиля разделены 200 м по горизонтали. Первая лежит на высоте 100 м. Как по высоте второй точки определить угол подъёма?|Two profile points are 200 m apart horizontally. The first elevation is 100 m. Find the angle of ascent from the second elevation.",
  "H₂ · м|H₂ · m",
  "α · °",
  110,
  300,
  "α = atan((H₂ − 100) / 200) × 180 / π",
  (x) => Math.atan((x - 100) / 200) / rad,
  "Тангенс угла равен отношению превышения к горизонтальному проложению. При равенстве катетов уклон 100 % соответствует 45°. В калькуляторе проверьте режим градусов.|The tangent is rise divided by horizontal run. Equal legs give a 100% slope, or 45°. Check the angle mode on your calculator.",
  "Согласуйте вертикальный датум и проекцию. Градусы долготы нельзя подставлять как метры. Две точки дают средний уклон вдоль линии.|Match vertical datum and map projection. Longitude degrees cannot stand in for metres. This is a two-point mean along a line.",
);
add(
  "logs",
  "math",
  "Логарифм и порядок величины|Logarithms and decades",
  "Ось сопротивления идёт от 1 до 10 000 Ом·м. На каком делении окажется образец? Отсчитайте от 1 число десятикратных увеличений.|A resistivity axis runs from 1 to 10,000 Ω·m. Where will a sample plot? Count factors of ten starting at 1.",
  "ρ · Ом·м|ρ · Ω·m",
  "log₁₀(ρ / ρ₀)",
  10,
  1000,
  "u = log₁₀(ρ / ρ₀), ρ₀ = 1 Ω·m",
  Math.log10,
  "Логарифм возвращает показатель степени. Между 10 и 100 середина на такой оси равна √1000 ≈ 31,62. Одинаковый шаг означает одинаковое отношение.|A logarithm returns an exponent. Halfway from 10 to 100 on this axis lies √1000 ≈ 31.62. Equal steps encode equal ratios.",
  "Аргумент безразмерен и положителен. Для знакопеременной аномалии нужен другой масштаб.|The argument must be positive and dimensionless. Signed anomalies need a different axis.",
);
add(
  "sampling",
  "stat",
  "Повторы и случайная ошибка|Repeats and random error",
  "У одиночного гравиметрического отсчёта стандартное отклонение 12 мкГал. Оцените стандартную ошибку среднего из n независимых повторов.|One gravity reading has a standard deviation of 12 µGal. Estimate the standard error of the mean of n independent readings.",
  "n · повторы|n · repeats",
  "SE · мкГал|SE · µGal",
  1,
  100,
  "SE = 12 / √n",
  (x) => 12 / Math.sqrt(x),
  "Дисперсии независимых отсчётов складываются. У суммы дисперсия nσ², у среднего она делится ещё на n². Чтобы вдвое уменьшить ошибку, нужно вчетверо больше повторов.|Independent variances add. The sum has variance nσ² and averaging divides it by n². Halving the standard error takes four times as many readings.",
  "Общий дрейф прибора сохраняется при усреднении. Замыкайте маршрут на опорной точке.|A common instrument drift survives averaging. Reoccupy a base station.",
);
add(
  "stress",
  "physics",
  "Вес пород и давление|Overburden pressure",
  "Верхние породы передают свой вес вниз. Оцените вертикальное полное напряжение под однородной толщей плотностью 2500 кг/м³ при g = 9,81 м/с².|Overlying rocks load the crust. Estimate total vertical stress below uniform rock of density 2500 kg/m³ with g = 9.81 m/s².",
  "z · м|z · m",
  "σᵥ · МПа|σᵥ · MPa",
  100,
  3000,
  "σᵥ = 2500 × 9.81 × z / 10⁶",
  (x) => 0.024525 * x,
  "Масса столба с площадью A равна ρAz. Разделите вес на площадь и переведите паскали в мегапаскали. При переменной плотности суммируйте вклады слоёв.|Mass over area A is ρAz. Divide weight by area, then convert pascals to megapascals. For variable density sum layer contributions.",
  "Сжатие положительно. Чтобы оценить эффективное напряжение, учтите поровое давление и коэффициент Био.|Compression is positive. Effective stress also requires pore pressure and a Biot coefficient.",
);
add(
  "heat",
  "physics",
  "Тепло из глубины|Conductive heat flow",
  "В равновесной скважине температура увеличивается с глубиной. При теплопроводности 2,5 Вт/(м·К) найдите модуль восходящего потока тепла.|Temperature rises with depth in an equilibrated borehole. For conductivity 2.5 W/(m·K) find the magnitude of upward heat flux.",
  "G · К/км|G · K/km",
  "q · мВт/м²|q · mW/m²",
  10,
  60,
  "abs(q) = 2.5 G",
  (x) => 2.5 * x,
  "Закон Фурье даёт qz = −k dT/dz. При оси вниз знак отрицательный. Деление на 1000 для метров компенсируется умножением на 1000 для милливатт.|Fourier’s law gives qz = −k dT/dz. For depth positive down the sign is negative. Converting kilometres to metres cancels the watt to milliwatt factor.",
  "Движущаяся вода переносит тепло. Сразу после бурения температурный профиль нарушен.|Flowing water also carries heat. Drilling disturbs the temperature profile.",
);
add(
  "plates",
  "geo",
  "Расхождение плит|Plate divergence",
  "Полосы одинакового возраста по обе стороны хребта расходятся. Полная скорость раскрытия 40 мм/год. Как далеко от оси окажется одна полоса?|Equal-age stripes move apart on either side of a ridge. Full spreading rate is 40 mm/year. Find the distance of one stripe from the axis.",
  "t · млн лет|t · Myr",
  "d · км|d · km",
  1,
  50,
  "d = (40 / 2) t",
  (x) => 20 * x,
  "При симметричном спрединге каждая плита проходит половину суммарного расстояния. Один миллиметр в год за миллион лет даёт километр. Сопоставьте возраст и положение магнитной полосы.|Symmetric spreading assigns half the separation to each plate. A millimetre per year gives a kilometre per million years. Compare stripe position with age.",
  "Скорость и положение оси могут меняться. Расстояние измеряют вдоль траектории движения.|Rates and ridge position may change. Measure along the motion path.",
);
add(
  "age",
  "time",
  "Часы в минерале|A clock in a mineral",
  "После закрытия системы нестабильные ядра распадаются. Какой процент родительского изотопа сохранится через t млн лет при условном периоде полураспада 100 млн лет?|Unstable nuclei decay after system closure. What percentage of parent isotope remains after t Myr for an illustrative half-life of 100 Myr?",
  "t · млн лет|t · Myr",
  "N / N₀ · %",
  10,
  500,
  "100 N/N₀ = 100 × 2^(−t/100)",
  (x) => 100 * 2 ** (-x / 100),
  "За каждый период исчезает половина оставшихся ядер. Из dN/dt = −λN следует экспонента, где λ = ln(2)/100. Два периода оставят четверть.|Each half-life removes half the remaining nuclei. Integrating dN/dt = −λN gives exponential decay with λ = ln(2)/100. Two half-lives leave one quarter.",
  "В реальной датировке проверяют начальный дочерний компонент и потерю вещества. Возраст закрытия может отличаться от возраста осадка.|Real dating checks initial daughter abundance and material loss. Closure age can differ from depositional age.",
);
add(
  "beds",
  "geo",
  "Скорость осадконакопления|Sediment accumulation",
  "Два датированных пепловых слоя разделяют 2 млн лет. Измерьте между ними истинную мощность осадков и оцените среднюю скорость их сохранения.|Two dated ash beds are 2 Myr apart. Use the true intervening thickness to estimate mean preserved accumulation.",
  "H · м|H · m",
  "v · мм/тыс. лет|v · mm/kyr",
  10,
  400,
  "v = H / 2",
  (x) => x / 2,
  "Стратиграфия восстанавливает последовательность событий. В нормальном разрезе нижний слой древнее. Разделите мощность на разность возрастов. Метр за миллион лет равен миллиметру за тысячу лет.|Stratigraphy reconstructs event order. In an upright succession older beds lie below younger beds. Divide thickness by age difference. One metre per Myr equals one mm per kyr.",
  "Уплотнение уменьшает мощность, а несогласие скрывает перерыв. Восстановите эрозию на полигоне.|Compaction reduces thickness and an unconformity hides a hiatus. Inspect erosion in the basin.",
);
add(
  "erosion",
  "geo",
  "Эрозия и несогласие|Erosion and unconformity",
  "На соседнем блоке сохранились все 80 м пласта. В скважине осталась лишь часть. Какую долю исходной мощности мог удалить размыв?|An adjacent block preserves all 80 m of a bed. A borehole intersects only a remnant. What percentage may erosion have removed?",
  "h · м|h · m",
  "Размыто · %|Removed · %",
  4,
  80,
  "E = 100 (80 − h) / 80",
  (x) => (100 * (80 - x)) / 80,
  "Сопоставьте подошву по маркирующему горизонту. Вычтите сохранившуюся мощность из исходной и нормируйте на исходную. Несогласие разделяет разновозрастные комплексы.|Correlate the basal marker. Subtract remaining thickness from original thickness and divide by the original. An unconformity separates packages across a time gap.",
  "Первичное выклинивание и разная степень уплотнения могут дать похожую картину.|Depositional pinch-out and differential compaction can mimic erosion.",
);
add(
  "dip",
  "geo",
  "Падение и мощность пласта|Dip and true thickness",
  "Вертикальная скважина вскрыла 60 м наклонного пласта. Угол падения измеряют от горизонтали. Каково кратчайшее расстояние между кровлей и подошвой?|A vertical hole cuts 60 m of inclined beds. Dip is measured from horizontal. Find the shortest distance from top to base.",
  "δ · °",
  "h · м|h · m",
  0,
  80,
  "h = 60 cos δ",
  (x) => 60 * Math.cos(rad * x),
  "Нормаль к пласту отклонена от вертикали на угол падения. Проекция вертикального интервала на нормаль даёт истинную мощность. При 60° она вдвое меньше видимой.|The bed normal tilts from vertical by the dip angle. Project the vertical interval onto that normal. At 60° the true thickness is half the intercept.",
  "Границы должны быть параллельны. В наклонной скважине нужен угол между стволом и нормалью.|Contacts must be parallel. A deviated hole requires the angle between its axis and the bed normal.",
);
add(
  "fault",
  "geo",
  "Кинематика разлома|Fault kinematics",
  "Горизонтальный маркер смещён сбросом. Скольжение 100 м направлено прямо вниз по плоскости разлома. Найдите вертикальную составляющую.|A normal fault displaces a horizontal marker. Slip is 100 m directly down the fault plane. Find the vertical component.",
  "δ · °",
  "Смещение · м|Throw · m",
  5,
  85,
  "T = 100 sin δ",
  (x) => 100 * Math.sin(rad * x),
  "Разложите вектор скольжения на вертикальную и горизонтальную компоненты. Вертикальная лежит напротив угла падения. Горизонтальная равна 100 cos δ. Их квадраты в сумме дают 10 000 м².|Resolve slip into vertical and horizontal components. Throw lies opposite the dip angle. Heave is 100 cos δ. Their squared sum is 10,000 m².",
  "При косом скольжении нужна ещё компонента вдоль простирания. Разрыв на полигоне упрощён до вертикальной ступени.|Oblique slip also has a strike component. The basin uses a simplified vertical step.",
);
add(
  "grains",
  "mineral",
  "Плотность минеральной смеси|Mineral mixture density",
  "Образец без пор состоит из кварца и магнетита. Оцените плотность по объёмной доле магнетита f. Примите плотности 2650 и 5200 кг/м³.|A pore-free sample contains quartz and magnetite. Estimate density from magnetite volume fraction f using 2650 and 5200 kg/m³.",
  "f · %",
  "ρ · кг/м³|ρ · kg/m³",
  0,
  100,
  "ρ = 2650 + (5200 − 2650) f / 100",
  (x) => 2650 + 25.5 * x,
  "Возьмите один кубометр. Масса каждого минерала равна плотности, умноженной на занятый объём. Сложите массы. Проверьте магнитные свойства в атласе.|Take one cubic metre. Each mineral contributes its density times occupied volume. Add the masses. Check magnetic properties in the atlas.",
  "Массовые доли требуют пересчёта в объёмные. Плотность сама по себе не определяет минерал.|Mass fractions must be converted to volume fractions. Density alone cannot identify a mineral.",
);
add(
  "pores",
  "hydro",
  "Пористость по шлифу|Porosity from a thin section",
  "В шлифе поры окрашены синей смолой. Из 400 равномерно распределённых точек n попали в поры. Оцените пористость.|Blue resin marks pores in a thin section. Of 400 uniformly distributed points, n fall on pores. Estimate porosity.",
  "n · точки|n · points",
  "φ · %",
  4,
  160,
  "φ = 100 n / 400",
  (x) => x / 4,
  "Пористость есть доля пустот в объёме. На представительных срезах средняя доля площади оценивает объёмную. Повторите подсчёт на нескольких полях зрения.|Porosity is the void fraction by volume. Mean area fraction on representative sections estimates volume fraction. Repeat across several fields of view.",
  "Изолированные поры могут не заполниться смолой. Мелкие поры теряются ниже разрешения оптики.|Isolated pores may exclude resin. Sub-resolution pores are missed.",
);
add(
  "salt",
  "ions",
  "Ионы и проводимость|Ions and conductivity",
  "При 25 °C в воде растворён NaCl. При полной диссоциации на каждый Na⁺ приходится один Cl⁻. Найдите проводимость разбавленного раствора.|Water at 25 °C contains NaCl. Complete dissociation yields one Cl⁻ per Na⁺. Find dilute solution conductivity.",
  "c · ммоль/л|c · mmol/L",
  "σ · См/м|σ · S/m",
  1,
  25,
  "σ = (50.0 + 76.2) c × 10⁻⁴",
  (x) => 0.01262 * x,
  "Вклады ионов складываются. Один ммоль/л равен одному моль/м³. Множитель 10⁻⁴ переводит см² в м² для предельных молярных проводимостей.|Ionic contributions add. One mmol/L equals one mol/m³. The factor 10⁻⁴ converts cm² to m² for limiting molar conductivities.",
  "При росте концентрации взаимодействия ионов усиливаются. Состав природной воды сложнее.|Ion interactions increase with concentration. Natural waters contain other ions.",
);
add(
  "calcite",
  "geo",
  "Растворение кальцита|Calcite dissolution",
  "В литре воды с избытком CO₂ растворяется кальцит. Сколько гидрокарбоната образуется при заданном количестве растворённого минерала?|Calcite dissolves in a litre of water with excess CO₂. How much bicarbonate forms for a specified amount dissolved?",
  "CaCO₃ · ммоль|CaCO₃ · mmol",
  "HCO₃⁻ · ммоль|HCO₃⁻ · mmol",
  1,
  20,
  "n(HCO₃⁻) = 2 n(CaCO₃)",
  (x) => 2 * x,
  "CaCO₃ + CO₂ + H₂O → Ca²⁺ + 2HCO₃⁻. Второй атом углерода приходит из CO₂. Два однозарядных аниона уравновешивают заряд иона кальция.|CaCO₃ + CO₂ + H₂O → Ca²⁺ + 2HCO₃⁻. CO₂ supplies the second carbon atom. Two monovalent anions balance the calcium charge.",
  "Баланс реакции даёт количество продукта при заданном превращении. Для равновесия потребуются активности, pH и парциальное давление газа.|Stoichiometry gives product amount at prescribed conversion. Equilibrium requires activities, pH and gas partial pressure.",
);
add(
  "darcy",
  "hydro",
  "Фильтрация по Дарси|Darcy flow",
  "В двух пьезометрах на расстоянии 100 м измерили разность напоров. Найдите расход через 50 м² песка при коэффициенте фильтрации 10⁻⁵ м/с.|Two piezometers 100 m apart record a head drop. Find discharge across 50 m² of sand with hydraulic conductivity 10⁻⁵ m/s.",
  "Δh · м|Δh · m",
  "Q · м³/сут|Q · m³/d",
  1,
  20,
  "Q = 10⁻⁵ × 50 × Δh / 100 × 86400",
  (x) => 0.432 * x,
  "Напор включает высоту и давление в единицах водяного столба. Поток идёт от большего напора к меньшему. Умножьте градиент на проводимость, площадь и число секунд в сутках.|Head combines elevation and pressure head. Water moves from high to low head. Multiply gradient by conductivity, area and seconds per day.",
  "Для средней скорости в порах разделите расход на площадь и эффективную пористость. Здесь поток одномерен и ламинарен.|For mean pore velocity divide discharge by area and effective porosity. Flow here is one-dimensional and laminar.",
);
add(
  "archie",
  "dc",
  "Цементация и закон Арчи|Cementation and Archie’s law",
  "Поры чистого песчаника насыщены водой с сопротивлением 10 Ом·м. Оцените сопротивление породы при показателе цементации 2 и коэффициенте 1.|Clean sandstone is saturated with 10 Ω·m water. Estimate rock resistivity for cementation exponent 2 and coefficient 1.",
  "φ · %",
  "ρ · Ом·м|ρ · Ω·m",
  10,
  40,
  "ρ = 10 / (φ / 100)²",
  (x) => 10 / (x / 100) ** 2,
  "Связанные поры проводят ток. Отношение сопротивления породы к сопротивлению воды называют параметром пористости. При уменьшении пористости вдвое оно возрастает вчетверо.|Connected pores carry current. Rock resistivity divided by water resistivity is the formation factor. Halving porosity quadruples it here.",
  "Глины добавляют поверхностную проводимость. На полигоне измените солёность и попробуйте компенсировать цементацию.|Clays add surface conduction. In the basin vary salinity to compensate for cementation.",
);
add(
  "waves",
  "physics",
  "Частота и длина волны|Frequency and wavelength",
  "Скорость продольной волны в породе 2400 м/с. Как далеко переместится гребень за один период?|A compressional wave travels at 2400 m/s. How far does a crest move in one period?",
  "f · Гц|f · Hz",
  "λ · м|λ · m",
  10,
  120,
  "λ = 2400 / f",
  (x) => 2400 / x,
  "Частота показывает число циклов в секунду. Длительность цикла T = 1/f. Умножьте скорость на T. Оценка четверти длины волны даёт ориентир для разрешения тонкого слоя.|Frequency counts cycles per second. One cycle lasts T = 1/f. Multiply velocity by T. A quarter wavelength gives a rough thin-bed resolution scale.",
  "Реальный импульс содержит полосу частот. Высокие частоты быстрее затухают во многих породах.|Real pulses span a frequency band. High frequencies often attenuate faster.",
);
add(
  "echo",
  "seis",
  "Глубина отражателя|Reflector depth",
  "Источник и приёмник совпадают на поверхности. Время прихода отражения измерено в миллисекундах. Скорость в покрове 2000 м/с.|Source and receiver coincide at the surface. Reflection arrival time is measured in milliseconds. Cover velocity is 2000 m/s.",
  "t · мс|t · ms",
  "z · м|z · m",
  20,
  600,
  "z = 2000 t / (2 × 1000)",
  (x) => x,
  "Импульс проходит путь до горизонтальной границы и обратно. Переведите время в секунды, затем разделите полный путь пополам. Отражение возникает на контрасте акустических импедансов ρv.|The pulse travels to a horizontal boundary and back. Convert time to seconds and halve the total distance. Reflection arises from an acoustic impedance contrast in ρv.",
  "Ошибку скорости глубина наследует пропорционально. Для наклонной границы нужна геометрическая коррекция.|Relative velocity error propagates directly to depth. Dipping reflectors require geometric correction.",
);
add(
  "moveout",
  "seis",
  "Годограф и нормальное приращение|Moveout and the reflection hyperbola",
  "На удалённых приёмниках отражение приходит позже. При нулевом удалении t₀ = 0,4 с. Найдите время при разносе x для скорости 2000 м/с.|Far receivers see a later reflection. Zero-offset time is 0.4 s. Predict arrival time at offset x for a velocity of 2000 m/s.",
  "x · м|x · m",
  "t · с|t · s",
  0,
  1600,
  "t = √(0.4² + (x / 2000)²)",
  (x) => Math.hypot(0.4, x / 2000),
  "Отразите источник относительно границы. По Пифагору длина луча равна √((2z)²+x²). Разделите на скорость. Поправка NMO убирает задержку t−t₀ перед суммированием трасс.|Mirror the source across the interface. Pythagoras gives path length √((2z)²+x²). Divide by velocity. NMO removes delay t−t₀ before stacking traces.",
  "Одна горизонтальная граница и постоянная скорость. В слоистой среде гипербола обычно приближённая.|One horizontal interface and constant velocity. In layered media the hyperbola is generally approximate.",
);
add(
  "density-log",
  "hydro",
  "Плотностной каротаж|Density log porosity",
  "Гамма-гамма каротаж после калибровки даёт объёмную плотность. Матрица имеет плотность 2650, вода 1000 кг/м³. Восстановите пористость.|A calibrated gamma-gamma log gives bulk density. Matrix density is 2650 and water density is 1000 kg/m³. Recover porosity.",
  "ρ · кг/м³|ρ · kg/m³",
  "φ · %",
  2000,
  2600,
  "φ = 100 (2650 − ρ) / 1650",
  (x) => (100 * (2650 - x)) / 1650,
  "Запишите баланс массы в единичном объёме. Замещение каждого кубометра матрицы водой уменьшает массу на 1650 кг. Разделите наблюдаемый дефицит на эту разность.|Balance mass in a unit volume. Replacing a cubic metre of matrix with water removes 1650 kg. Divide the observed deficit by that difference.",
  "Газ, каверны и глинистая корка меняют показание. Сверьте диаметр ствола и керн.|Gas, washouts and mudcake bias readings. Check caliper and core.",
);
add(
  "sonic",
  "seis",
  "Акустический каротаж|Sonic transit time",
  "Два приёмника на расстоянии 1 м регистрируют одну волну. Какая скорость соответствует разности времён первых вступлений?|Two receivers a metre apart record the same wave. Which velocity corresponds to their first-arrival time difference?",
  "Δt · мкс|Δt · µs",
  "v · м/с|v · m/s",
  150,
  600,
  "v = 10⁶ / Δt",
  (x) => 1e6 / x,
  "Интервальное время на единицу пути есть медленность. Обратите её и приведите микросекунды к секундам. Для связи с сейсмикой интегрируйте медленность по глубине.|Travel time per length is slowness. Invert it and convert microseconds to seconds. Integrate slowness over depth for a seismic tie.",
  "Нужно проследить одну фазу вдоль ствола. Пропуск цикла даёт ложное падение скорости.|Track the same phase along the hole. Cycle skipping produces spurious low velocity.",
);
add(
  "radar",
  "em",
  "Георадар и диэлектрики|Radar and dielectrics",
  "Отражение пришло через 100 нс. Как меняется оценка глубины с относительной диэлектрической проницаемостью εᵣ при c ≈ 0,30 м/нс?|An echo returns after 100 ns. How does estimated depth depend on relative permittivity εᵣ with c ≈ 0.30 m/ns?",
  "εᵣ",
  "z · м|z · m",
  2,
  36,
  "z = 0.30 × 100 / (2 √εᵣ)",
  (x) => 15 / Math.sqrt(x),
  "В слабопроводящей немагнитной среде скорость близка к c/√εᵣ. Вода повышает эффективную проницаемость и замедляет волну. Учтите двойной путь.|In a low-loss nonmagnetic medium velocity approaches c/√εᵣ. Water increases effective permittivity and slows the wave. Account for two-way travel.",
  "В электропроводящих глинах сигнал может затухнуть раньше отражения.|Conductive clays can attenuate the signal before a return is detected.",
);
add(
  "sphere",
  "grav",
  "Гравитация погребённой сферы|Gravity of a buried sphere",
  "Центр сферы радиусом 20 м лежит на глубине 60 м. Контраст плотности +500 кг/м³. Определите вертикальную аномалию на удалении x.|A sphere of radius 20 m is centred at 60 m depth. Density contrast is +500 kg/m³. Find the vertical anomaly at offset x.",
  "x · м|x · m",
  "Δg · мГал|Δg · mGal",
  0,
  150,
  "Δg = 6.67430 × 10⁻⁶ × (4π × 20³ / 3) × 500 × 60 / (x² + 60²)^(3/2)",
  (x) =>
    (((6.6743e-6 * 4 * Math.PI * 20 ** 3) / 3) * 500 * 60) /
    Math.hypot(x, 60) ** 3,
  "Внешнее поле однородной сферы совпадает с полем точечной массы в центре. Умножьте объём на контраст плотности. Спроецируйте GM/r² вниз через 60/r и переведите м/с² в мГал.|Outside a uniform sphere the field equals that of a point mass at its centre. Multiply volume by density contrast. Project GM/r² down by 60/r and convert m/s² to mGal.",
  "Внешнее поле определяет избыточную массу. Более крупная сфера с меньшим контрастом может дать тот же профиль.|Exterior data constrain excess mass. A larger sphere with smaller contrast can produce the same profile.",
);
add(
  "bouguer",
  "grav",
  "Слой Буге|Bouguer slab",
  "Станция расположена над уровнем приведения. Найдите модуль притяжения промежуточного слоя плотностью 2670 кг/м³.|A station lies above the reduction datum. Find the attraction magnitude of the intervening slab of density 2670 kg/m³.",
  "h · м|h · m",
  "g · мГал|g · mGal",
  10,
  500,
  "g = 2π × 6.67430 × 10⁻⁶ × 2670 h",
  (x) => 2 * Math.PI * 6.6743e-6 * 2670 * x,
  "Бесконечная плита создаёт постоянное внешнее поле, пропорциональное массе на единицу площади. В простой аномалии Буге этот положительный вклад вычитают из аномалии в свободном воздухе.|An infinite slab produces a constant exterior field proportional to mass per area. In a simple Bouguer anomaly subtract this positive term from the free-air anomaly.",
  "Рельеф требует дополнительной поправки. Знак зависит от положения станции относительно принятого уровня.|Terrain needs a separate correction. Sign depends on station position relative to datum.",
);
add(
  "induction",
  "mag",
  "Индуцированная намагниченность|Induced magnetization",
  "Образцы помещены в поле H = 40 А/м. Найдите намагниченность по объёмной восприимчивости, указанной в тысячных долях СИ.|Samples sit in a field H = 40 A/m. Compute magnetization from volume susceptibility given in thousandths of SI.",
  "χ · 10⁻³ SI",
  "M · А/м|M · A/m",
  1,
  50,
  "M = 40 χ / 1000",
  (x) => 0.04 * x,
  "В линейной изотропной среде индуцированный момент единицы объёма параллелен полю для положительной χ. Переведите тысячные доли в безразмерную величину.|In a linear isotropic medium with positive χ the induced moment per volume aligns with the field. Convert thousandths to a dimensionless ratio.",
  "Остаточная намагниченность складывается векторно. Игнорируются размагничивающее поле и насыщение.|Remanence adds as a vector. Demagnetizing fields and saturation are ignored.",
);
add(
  "dipole",
  "mag",
  "Осевое поле диполя|Axial dipole field",
  "Датчик находится на оси компактного источника с моментом 10⁵ А·м². Найдите модуль магнитной индукции на расстоянии r.|A sensor lies on the axis of a compact source with moment 10⁵ A·m². Find magnetic flux density magnitude at range r.",
  "r · м|r · m",
  "B · нТл|B · nT",
  20,
  120,
  "B = 2 × 10⁻⁷ × 10⁵ × 10⁹ / r³",
  (x) => 2e7 / x ** 3,
  "В осевой формуле μ₀m/(2πr³) примите μ₀ ≈ 4π·10⁻⁷ Гн/м. Удвоение расстояния уменьшает поле в восемь раз. Высота полёта подавляет мелкие аномалии.|Use μ₀ ≈ 4π·10⁻⁷ H/m in μ₀m/(2πr³). Doubling distance reduces field eightfold. Flight altitude suppresses small anomalies.",
  "Точечная модель годится вдали от тела. Магнитометр полного поля измеряет модуль суммарного вектора.|The point approximation is for distant sources. A total-field magnetometer measures the magnitude of the combined vector.",
);
add(
  "ip",
  "ip",
  "Спад вызванной поляризации|Induced polarization decay",
  "После выключения тока остаётся вторичное напряжение 20 мВ. В модели с одним временем релаксации 100 мс оцените поздний сигнал.|A 20 mV secondary voltage remains at shutoff. Predict the late signal for a single 100 ms relaxation time.",
  "t · мс|t · ms",
  "U · мВ|U · mV",
  0,
  400,
  "U = 20 exp(−t / 100)",
  (x) => 20 * Math.exp(-x / 100),
  "Скорость разрядки пропорциональна оставшемуся сигналу. За время релаксации напряжение падает в e раз. Сравните ранний и поздний отсчёты.|Discharge rate is proportional to remaining signal. Voltage drops by a factor e in one relaxation time. Compare early and late readings.",
  "Реальный спектр времён шире. Оконная поляризуемость требует интегрирования и нормировки на первичное напряжение.|Real relaxation spectra are broader. Gate chargeability requires integration and normalization by primary voltage.",
);
add(
  "tem",
  "em",
  "Диффузия поля после выключения|Field diffusion after shutoff",
  "При переходном зондировании токи распространяются в проводящей среде. Оцените масштаб √(2Dt) при ρ = 10 Ом·м и μ = μ₀.|In transient EM, currents diffuse in a conductor. Estimate the scale √(2Dt) for ρ = 10 Ω·m and μ = μ₀.",
  "t · мс|t · ms",
  "ℓ · м|ℓ · m",
  1,
  40,
  "ℓ = √(2 × 10 × t / (1000 × 4π × 10⁻⁷))",
  (x) => Math.sqrt((0.02 * x) / (4 * Math.PI * 1e-7)),
  "Без тока смещения из уравнений Максвелла следует диффузия с D = ρ/μ. Для удвоения масштаба нужно дождаться четырёхкратного времени.|Neglect displacement current in Maxwell’s equations to obtain diffusion with D = ρ/μ. Doubling the scale takes four times as long.",
  "Масштаб диффузии не даёт глубину обнаружения. Отклик петли зависит от формы импульса, геометрии и шума.|Diffusion scale does not determine detection depth. Loop response depends on waveform, geometry and noise.",
);
add(
  "grade",
  "geo",
  "Содержание и масса металла|Grade and contained metal",
  "В блоке 10 000 м³ руды плотностью 2,8 т/м³. Сколько тонн металла заключено в блоке при массовом содержании c?|An ore block has volume 10,000 m³ and density 2.8 t/m³. Find tonnes of contained metal at mass grade c.",
  "c · %",
  "M · т|M · t",
  1,
  15,
  "M = 10 000 × 2.8 × c / 100",
  (x) => 280 * x,
  "Сначала определите массу сухой руды. Долю металла переводите из процентов делением на 100. При объединении блоков усредняйте содержание с весами по массе.|Compute dry ore mass first. Divide percent grade by 100. Combine blocks using mass-weighted grades.",
  "Геологическое содержание не гарантирует извлекаемость. Оценка запасов требует данных о потерях, разубоживании и экономике.|Geological content does not imply recovery. Reserves require loss, dilution and economic constraints.",
);
add(
  "recovery",
  "geo",
  "Извлечение и потери|Recovery and losses",
  "Питание фабрики содержит 560 т металла. Оцените, сколько металла уйдёт в хвосты при извлечении R процентов в концентрат.|Plant feed contains 560 t of metal. Estimate metal lost to tailings when R percent reports to concentrate.",
  "R · %",
  "Потери · т|Loss · t",
  50,
  98,
  "L = 560 (1 − R / 100)",
  (x) => 560 * (1 - x / 100),
  "Сохранение массы связывает питание, концентрат и хвосты. Доля в хвостах дополняет извлечение до единицы. Извлечение отличается от содержания металла в продукте.|Conservation links feed, concentrate and tailings. Tailings fraction complements recovery to one. Recovery differs from concentrate grade.",
  "Приняты два выхода без накопления. Пробы должны представлять один и тот же период работы.|Two outputs and no accumulation are assumed. Sample the same operating period.",
);
add(
  "jacobian",
  "inv",
  "Чувствительность и Якобиан|Sensitivity and Jacobian",
  "В модели Арчи ρ = 10/p² для пористости p в долях. Найдите модуль производной сопротивления по одному процентному пункту пористости.|Archie’s model is ρ = 10/p² for fractional porosity p. Find the magnitude of its derivative per percentage point of porosity.",
  "φ · %",
  "abs(J) · Ом·м/п.п.|abs(J) · Ω·m/pp",
  10,
  40,
  "abs(J) = 0.2 / (φ / 100)³",
  (x) => 0.2 / (x / 100) ** 3,
  "Якобиан содержит производные каждого наблюдения по каждому параметру. Здесь dρ/dp = −20/p³. Умножьте на 0,01 для перехода к одному процентному пункту и возьмите модуль.|The Jacobian holds each datum’s derivative with respect to each parameter. Here dρ/dp = −20/p³. Multiply by 0.01 per percentage point and take magnitude.",
  "Производная линейно предсказывает только малые изменения. Для большого шага пересчитайте прямую задачу.|The derivative predicts small changes locally. Recompute the forward response for a large step.",
);
add(
  "misfit",
  "inv",
  "Вес измерения и невязка|Weighting a residual",
  "Измерено 110 Ом·м, модель даёт 100 Ом·м. Каков вклад точки в сумму квадратов нормированных невязок при известном стандартном отклонении σ?|A measurement is 110 Ω·m and the model predicts 100 Ω·m. Find its contribution to the sum of squared normalized residuals for standard deviation σ.",
  "σ · Ом·м|σ · Ω·m",
  "χ²",
  1,
  20,
  "χ² = ((110 − 100) / σ)²",
  (x) => (10 / x) ** 2,
  "Разделите отклонение на масштаб шума. При независимых гауссовых ошибках половина суммы квадратов входит в отрицательный логарифм правдоподобия при заданных дисперсиях.|Divide deviation by noise scale. For independent Gaussian errors with fixed variances, half the sum enters the negative log likelihood.",
  "При связанных ошибках используйте полную ковариацию. Завышение σ уменьшает невязку без улучшения модели.|Correlated errors require full covariance. Inflating σ lowers misfit without improving predictions.",
);
add(
  "regularization",
  "inv",
  "Регуляризация Тихонова|Tikhonov regularization",
  "Данные указывают глубину 80 м, геологическая оценка даёт 40 м. Минимизируйте (z−80)² + λ(z−40)² при заданном весе априорной модели.|Data favour 80 m and a geological estimate favours 40 m. Minimize (z−80)² + λ(z−40)² for a chosen prior weight.",
  "λ",
  "z · м|z · m",
  0,
  20,
  "z = (80 + 40 λ) / (1 + λ)",
  (x) => (80 + 40 * x) / (1 + x),
  "Приравняйте производную 2(z−80)+2λ(z−40) к нулю. Вторая производная положительна. Рост λ смещает минимум к опорному значению. Сравните с подбором в ВЭЗ.|Set derivative 2(z−80)+2λ(z−40) to zero. The second derivative is positive. Larger λ pulls the minimum toward the reference. Compare with VES fitting.",
  "В многомерной задаче штраф может ограничивать шероховатость. Старт итераций и априорная модель играют разные роли.|In multiple dimensions a penalty may constrain roughness. Iteration start and reference model have distinct roles.",
);
add(
  "bayes",
  "stat",
  "Вероятность гипотезы после съёмки|Updating a target probability",
  "Метод даёт аномалию на 90 % рудных и 20 % пустых участков. При исходной доле рудных участков p найдите вероятность руды после аномалии.|A survey flags 90% of mineralized sites and 20% of barren sites. For prior prevalence p find the chance of mineralization after a flag.",
  "p · %",
  "P · %",
  1,
  90,
  "P = 100 × 0.9 p / (0.9 p + 0.2 (100 − p))",
  (x) => (90 * x) / (0.9 * x + 0.2 * (100 - x)),
  "Рассмотрите 100 участков. Из них 0,9p дадут истинный сигнал, а 0,2(100−p) ложный. Доля истинных сигналов среди всех срабатываний даёт формулу Байеса.|Consider 100 sites. Expect 0.9p true flags and 0.2(100−p) false flags. The fraction of true flags among all flags gives Bayes’ rule.",
  "Вероятности условные и учебные. Два метода с общей причиной ошибки нельзя считать независимыми без проверки.|These rates are illustrative. Methods sharing a source of error cannot be assumed independent.",
);

export function exercise(d: Topic, seed: number) {
  const n = d.hi - d.lo;
  const at = (f: number) => d.lo + Math.round(n * f);
  const example = at(0.2),
    target = at(0.8);
  const choices = Array.from({ length: n - 1 }, (_, i) => d.lo + 1 + i).filter(
    (x) => x !== example && x !== target,
  );
  const index = topics.indexOf(d);
  const task = choices[(seed + index * 7) % choices.length];
  return {
    example,
    target,
    task,
    answer: d.calc(task),
    rising: d.calc(target) > d.calc(example),
  };
}
export function assess(value: string, answer: number) {
  const v = value.trim().replace(",", ".");
  if (
    !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v) ||
    !Number.isFinite(Number(v))
  )
    return "invalid";
  const delta = Number(v) - answer;
  return Math.abs(delta) <= Math.max(1e-10, Math.abs(answer) * 0.005)
    ? "correct"
    : delta < 0
      ? "low"
      : "high";
}
add(
  "gradient",
  "math",
  "Градиент потенциала|Potential gradient",
  "Два измерительных электрода разнесены на 4 м вдоль x. Левый показывает 50 мВ, правый U₂. Оцените компоненту поля в середине отрезка.|Two potential electrodes are spaced 4 m along x. The left reads 50 mV, the right U₂. Estimate the field component at their midpoint.",
  "U₂ · мВ|U₂ · mV",
  "Eₓ · мВ/м|Eₓ · mV/m",
  1,
  45,
  "Eₓ ≈ −(U₂ − 50)/4",
  (x) => (50 - x) / 4,
  "В электростатике E = −grad U. Разложите потенциал в ряд Тейлора в обе стороны от середины. Чётные степени сократятся при вычитании. После деления на расстояние ведущая ошибка пропорциональна квадрату шага для гладкого поля. Знак показывает, куда движется положительный пробный заряд из состояния покоя.|In electrostatics E = −grad U. Expand potential on both sides of the midpoint in Taylor series. Subtraction cancels even powers. After division by separation the leading error scales as step squared for a smooth field. The sign gives the initial motion of a positive test charge.",
  "Сокращение базы уменьшает ошибку аппроксимации, но усиливает влияние шума напряжения. Измеряется только проекция поля.|Shortening the baseline reduces truncation error but amplifies voltage noise. Only a field projection is measured.",
);
add(
  "flux",
  "dc",
  "Ток через грань ячейки|Current through a cell face",
  "В сетке ЭРТ две соседние ячейки имеют общую грань площадью 4 м². От каждого центра до грани 1 м. Удельные сопротивления 100 и ρ₂ Ом·м, разность потенциалов 1 В. Найдите нормальный ток.|Two ERT cells share a 4 m² face. Both centres lie 1 m from the face. Resistivities are 100 and ρ₂ Ω·m, potential drop is 1 V. Find normal current.",
  "ρ₂ · Ом·м|ρ₂ · Ω·m",
  "I · мА|I · mA",
  10,
  300,
  "I = 4000 / (100 + ρ₂)",
  (x) => 4000 / (100 + x),
  "Участки соединены последовательно. Их сопротивления ρL/A складываются. Один и тот же ток выходит из первой ячейки и входит во вторую. Так возникает гармоническое среднее проводимостей по нормали. Сумма выходящих токов в ячейке без источника равна нулю, что соответствует div J = 0.|The two segments are in series, so their ρL/A resistances add. Current leaving one cell enters the next. This yields harmonic averaging of normal conductivities. Net outward current in a source-free cell vanishes, corresponding to div J = 0.",
  "Это одномерная связь через грань. В 2,5D лаборатории дополнительно интегрируются поперечные пространственные частоты.|This is a one-dimensional face connection. The 2.5D lab also integrates transverse spatial frequencies.",
);
add(
  "elastic",
  "elastic",
  "Упругость и поперечные волны|Elasticity and shear waves",
  "В изотропной среде плотностью 2500 кг/м³ меняется модуль сдвига G. Оцените скорость S-волны и укажите, что произойдёт при исчезновении сопротивления сдвигу.|An isotropic medium has density 2500 kg/m³ and variable shear modulus G. Estimate S-wave speed and consider what happens as shear rigidity vanishes.",
  "G · ГПа|G · GPa",
  "Vₛ · м/с|Vₛ · m/s",
  1,
  60,
  "Vₛ = √(10⁹ G / 2500)",
  (x) => Math.sqrt(4e5 * x),
  "Баланс сил для смещения u даёт ρ ∂²u/∂t² = G ∂²u/∂x². Подстановка плоской волны приводит к ω² = Gk²/ρ. У продольной волны вместо G стоит K + 4G/3, где K характеризует объёмное сжатие. Жидкость при G = 0 сохраняет продольную волну.|Force balance for displacement u gives ρ ∂²u/∂t² = G ∂²u/∂x². A plane wave yields ω² = Gk²/ρ. For compressional waves use K + 4G/3, where K measures bulk stiffness. A fluid with G = 0 still transmits compression.",
  "Линейная упругость предполагает малые деформации. В трещиноватой среде скорость зависит от направления.|Linear elasticity assumes small strains. Fractured rocks can have direction-dependent velocities.",
);
add(
  "snell",
  "seis",
  "Преломление и критический угол|Refraction and critical angle",
  "Верхняя среда передаёт P-волну со скоростью 1500 м/с. При какой величине угла падения от нормали преломлённый луч идёт вдоль более быстрого нижнего слоя?|Upper-layer P-wave speed is 1500 m/s. At what incidence angle from the normal does the transmitted ray travel along a faster lower layer?",
  "V₂ · м/с|V₂ · m/s",
  "i · °",
  1800,
  4500,
  "i = asin(1500 / V₂) × 180 / π",
  (x) => Math.asin(1500 / x) / rad,
  "Согласование фаз вдоль границы сохраняет горизонтальную медленность sin i / V₁ = sin r / V₂. При r = 90° получаем критический угол. Для кровли на глубине h минимальный разнос головной волны составляет 2h tan i. Обгон прямой волны наступает дальше.|Phase continuity along the interface conserves horizontal slowness sin i / V₁ = sin r / V₂. Set r = 90° for critical incidence. For interface depth h the head wave first exists at offset 2h tan i. The crossover with the direct arrival occurs farther out.",
  "Понижение скорости с глубиной исключает такую головную волну. Некоторые слои могут не выйти на первые вступления.|A velocity decrease with depth precludes this head wave. Some layers never contribute first arrivals.",
);
add(
  "fourier",
  "math",
  "Дискретизация и спектр|Sampling and spectra",
  "Сейсмограф отсчитывает сигнал через Δt миллисекунд. Определите частоту Найквиста для равномерной записи.|A seismograph samples every Δt milliseconds. Find the Nyquist frequency for regular sampling.",
  "Δt · мс|Δt · ms",
  "fₙ · Гц|fₙ · Hz",
  1,
  25,
  "fₙ = 1000 / (2 Δt)",
  (x) => 500 / x,
  "Комплексные гармоники с частотами f и f+kfₛ дают одинаковые отсчёты, поскольку exp(2πikn) = 1. У вещественного сигнала отрицательные частоты зеркальны. Спектр ограничивают ниже fₛ/2 до оцифровки. Шаг частот дискретного преобразования Фурье равен 1/T для окна T.|Complex harmonics at f and f+kfₛ yield identical samples because exp(2πikn) = 1. Negative frequencies mirror positive ones for real signals. Band-limit below fₛ/2 before sampling. The discrete Fourier bin width is 1/T for record duration T.",
  "После наложения спектров удалить ложную частоту однозначно нельзя. Дополнение нулями сгущает отсчёты спектра без удлинения наблюдения.|Aliasing cannot be uniquely undone after sampling. Zero padding densifies spectral samples without extending observation time.",
);
add(
  "maxwell",
  "em",
  "От Максвелла к диффузии|From Maxwell to diffusion",
  "В среде σ = 0,01 См/м, εᵣ = 10. Вычислите отношение амплитуд тока смещения и тока проводимости при частоте f в мегагерцах. Примите ε₀ = 8,854·10⁻¹² Ф/м.|For σ = 0.01 S/m and εᵣ = 10 calculate the ratio of displacement to conduction current amplitudes at f in MHz. Use ε₀ = 8.854·10⁻¹² F/m.",
  "f · МГц|f · MHz",
  "ωε / σ",
  1,
  100,
  "R = 2π f × 10⁶ × 10 × 8.854 × 10⁻¹² / 0.01",
  (x) => 2 * Math.PI * x * 0.008854,
  "В соглашении exp(iωt) ротор H равен (σ+iωε)E вдали от источника. При R ≪ 1 вклад смещения мал. В однородной среде, используя rot E = −∂B/∂t и div B = 0, получаем ∂B/∂t = ∇²B/(μσ). Это связывает гармонические и переходные опыты.|With exp(iωt), curl H is (σ+iωε)E away from sources. For R ≪ 1 displacement is small. In a homogeneous medium use curl E = −∂B/∂t and div B = 0 to obtain ∂B/∂t = ∇²B/(μσ). This connects harmonic and transient experiments.",
  "При R порядка единицы диффузионное приближение ненадёжно. Частотно-зависимая проводимость требует отдельной модели.|At R near unity diffusion is unreliable. Frequency-dependent conductivity needs its own model.",
);
add(
  "variogram",
  "variogram",
  "Вариограмма и пространственная связь|Variograms and spatial dependence",
  "Стационарное поле имеет дисперсию 4 и экспоненциальную ковариацию C(h) = 4 exp(−h/50). Найдите теоретическую полувариограмму для лага h.|A stationary field has variance 4 and exponential covariance C(h) = 4 exp(−h/50). Find the theoretical semivariogram for lag h.",
  "h · м|h · m",
  "γ(h)",
  1,
  200,
  "γ(h) = 4 (1 − exp(−h / 50))",
  (x) => -4 * Math.expm1(-x / 50),
  "Раскройте половину среднего квадрата разности значений в двух точках. При постоянном среднем и дисперсии получится C(0)−C(h). Для данных усредняют по парам в интервале расстояний и направлений. Около 95 % плато достигается при h ≈ 150 м.|Expand half the mean squared difference between two locations. Constant mean and variance give C(0)−C(h). In data, average pairs within distance and direction bins. About 95% of the sill is reached near h = 150 m.",
  "Тренд и анизотропия искажают оценку. Проверьте число пар и повторите расчёт по направлениям.|Trend and anisotropy distort estimates. Check pair counts and recompute by direction.",
);
add(
  "kriging",
  "kriging",
  "Обыкновенный кригинг|Ordinary kriging",
  "Скважины на отметках 0 и 100 м дали содержания 2 и 6 г/т. Для неизвестного постоянного среднего и линейной вариограммы γ(h) = a h, a > 0, оцените содержание между ними.|Holes at 0 and 100 m returned 2 and 6 g/t. For an unknown constant mean and linear variogram γ(h) = a h with a > 0 estimate the grade between them.",
  "x · м|x · m",
  "Z · г/т|Z · g/t",
  0,
  100,
  "Z = 2 (1 − x/100) + 6 x/100",
  (x) => 2 + 0.04 * x,
  "Несмещённость требует w₁+w₂ = 1. Уравнения кригинга дают 100aw₂+ν = ax и 100aw₁+ν = a(100−x), где ν — множитель Лагранжа. Вычитание и условие суммы дают w₂ = x/100. Для этой геометрии получается линейная интерполяция.|Unbiasedness imposes w₁+w₂ = 1. The kriging equations are 100aw₂+ν = ax and 100aw₁+ν = a(100−x), with Lagrange multiplier ν. Subtraction and the sum constraint give w₂ = x/100. For this geometry the estimate is linear interpolation.",
  "Изменение вариограммы, эффект самородка и соседние пробы меняют веса. Проверяйте прогноз по исключённым скважинам.|A different variogram, nugget or adjacent samples change the weights. Validate by withholding holes.",
);
add(
  "gauss-newton",
  "inv",
  "Шаг Гаусса — Ньютона|A Gauss–Newton step",
  "Восстановите параметр m по нелинейной модели F(m) = m² и наблюдению d = 100. Найдите поправку Δm к положительной стартовой оценке.|Recover m from nonlinear F(m) = m² and datum d = 100. Find the update Δm from a positive initial estimate.",
  "m",
  "Δm",
  1,
  9,
  "Δm = (100 − m²) / (2m)",
  (x) => (100 - x * x) / (2 * x),
  "Линеаризация F(m+Δm) ≈ F(m)+JΔm с J = 2m сводит шаг к минимуму квадрата линейной невязки. В многомерном случае решают JᵀJΔm = Jᵀ(d−F). При m = 1 полный шаг резко повышает ошибку. Уменьшайте длину шага до снижения функционала.|Linearizing F(m+Δm) ≈ F(m)+JΔm with J = 2m reduces the step to linear least squares. In multiple dimensions solve JᵀJΔm = Jᵀ(d−F). At m = 1 the full step sharply increases error. Shorten the step until the objective falls.",
  "При m = 0 производная исчезает. Два знака m дают одинаковые данные. Проверяйте ограничения и обусловленность.|At m = 0 the derivative vanishes. Opposite signs of m give identical data. Check constraints and conditioning.",
);
add(
  "svd",
  "inv",
  "Сингулярные числа и разрешение|Singular values and resolution",
  "После нормировки на шум матрица чувствительности имеет сингулярное число s. При квадратичном штрафе 25‖m‖² найдите долю восстановленной амплитуды этой компоненты без шума.|A noise-whitened sensitivity matrix has singular value s. With penalty 25‖m‖² find the recovered fraction of a noise-free component.",
  "s",
  "R",
  1,
  30,
  "R = s² / (s² + 25)",
  (x) => (x * x) / (x * x + 25),
  "Разложение J = UΣVᵀ переводит задачу в независимые направления. Минимум (sm−d)² + 25m² даёт m̂ = sd/(s²+25). Подставьте d = sm и получите фильтр разрешения. При s = 5 сохраняется половина амплитуды.|The decomposition J = UΣVᵀ separates directions. Minimizing (sm−d)² + 25m² gives m̂ = sd/(s²+25). Substitute d = sm for the resolution filter. At s = 5 half the amplitude survives.",
  "Слабые направления подавляются. Разрешение параметра в физических координатах зависит также от сингулярных векторов.|Weak directions are suppressed. Physical parameter resolution also depends on singular vectors.",
);
add(
  "joint",
  "inv",
  "Совместная оценка глубины|Joint depth estimate",
  "Два независимых метода измеряют одну глубину. Первый дал 40 ± 5 м, второй 70 ± σ₂ м. Найдите оценку максимального правдоподобия при гауссовых ошибках.|Two independent methods observe one depth. The first gives 40 ± 5 m and the second 70 ± σ₂ m. Find the maximum likelihood estimate for Gaussian errors.",
  "σ₂ · м|σ₂ · m",
  "z · м|z · m",
  1,
  30,
  "z = (40 / 25 + 70 / σ₂²) / (1 / 25 + 1 / σ₂²)",
  (x) => (40 / 25 + 70 / x ** 2) / (1 / 25 + 1 / x ** 2),
  "Запишите общий функционал (z−40)²/25 + (z−70)²/σ₂². Его производная обнуляется во взвешенном среднем с весами обратных дисперсий. При σ₂ = 5 м минимум χ² равен 18 при одной степени свободы. Даже оптимальный общий ответ плохо согласуется с данными.|Form (z−40)²/25 + (z−70)²/σ₂². Its derivative vanishes at the inverse-variance weighted mean. For σ₂ = 5 m minimum χ² is 18 with one degree of freedom. Even the best shared answer fits poorly.",
  "Сначала проверьте, что оба метода видят одну границу. Общая систематика требует недиагональной ковариации.|First check both methods see the same interface. Shared systematics require off-diagonal covariance.",
);
add(
  "posterior",
  "stat",
  "Апостериорная неопределённость|Posterior uncertainty",
  "До бурения глубина описывается нормальным распределением со стандартным отклонением 12 м. Независимый несмещённый замер имеет гауссов шум σ. Какова новая стандартная неопределённость?|Before drilling, depth has a normal prior with standard deviation 12 m. An independent unbiased reading has Gaussian noise σ. Find the posterior standard deviation.",
  "σ · м|σ · m",
  "σₚ · м|σₚ · m",
  1,
  40,
  "σₚ = 1 / √(1/144 + 1/σ²)",
  (x) => 1 / Math.sqrt(1 / 144 + 1 / x ** 2),
  "Умножение нормальной плотности на правдоподобие складывает показатели экспонент. Коэффициент квадратичного члена равен сумме точностей, то есть обратных дисперсий. Обратите сумму и извлеките корень. При очень шумном измерении остаётся исходная неопределённость.|Multiplying normal prior and likelihood adds their exponents. The quadratic coefficient combines precisions, or inverse variances. Invert their sum and take its square root. A very noisy measurement leaves nearly the prior uncertainty.",
  "Повторное использование одних данных в априорной модели и правдоподобии приведёт к завышенной уверенности. Проверьте происхождение каждого ограничения.|Reusing data in both prior and likelihood leads to overconfidence. Audit the origin of each constraint.",
);
