import { preparation } from "./trails.ts";
import { levels } from "./path.ts";
import { topics } from "../../curriculum";
import type { T } from "./types";
import "./labs.css";

type Steps = [string, string, string];
type Lab = {
  route: string;
  level: number;
  lesson: string;
  tags: string;
  title: string;
  goal: string;
  example: string;
  prompts: Steps;
};
function catalog(t: T) {
  function lab(
    route: string,
    level: number,
    lesson: string,
    tags: string,
    title: string,
    goal: string,
    example: string,
    ...prompts: Steps
  ): Lab {
    return { route, level, lesson, tags, title, goal, example, prompts };
  }
  return [
    {
      id: "dc",
      title: t("Электроразведка", "Electrical surveying"),
      labs: [
        lab(
          "ves",
          7,
          "regularization",
          "ВЭЗ VES Веннер Wenner Шлюмберже Schlumberger 1D инверсия inversion",
          t("Многослойное ВЭЗ", "Layered VES"),
          t(
            "Восстановите разрез из трёх слоёв по измерениям на поверхности.",
            "Recover three layers from measurements at the surface.",
          ),
          t("Поиск водоносного слоя", "Locating an aquifer"),
          t(
            "Откройте прямую задачу и рассмотрите кривую для установки Веннера.",
            "Choose forward modelling and inspect the Wenner curve.",
          ),
          t(
            "Смените установку на Шлюмберже. На каких разносах сильнее различаются кривые?",
            "Switch to Schlumberger. Where do the curves differ most?",
          ),
          t(
            "Перейдите к слепой инверсии. Запустите подбор и сравните результат с исходной моделью этой задачи.",
            "Try blind inversion. Run the fit and compare it with the true model for that survey.",
          ),
        ),
        lab(
          "ert",
          6,
          "dip",
          "ЭРТ ERT Веннер Wenner DC 2.5D",
          t("Электротомография", "Resistivity tomography"),
          t(
            "Проследите, как погребённый блок проявляется на псевдоразрезе.",
            "Trace the signature of a buried block on a pseudosection.",
          ),
          t("Границы проводящего тела", "Mapping a conductor"),
          t(
            "Уберите шум и найдите центр блока на разрезе.",
            "Set noise to zero and locate the block centre in the section.",
          ),
          t(
            "Сместите центр блока вправо. Где теперь самая заметная аномалия?",
            "Move the centre to the right. Where is the strongest anomaly now?",
          ),
          t(
            "Опустите кровлю и сравните амплитуды. Номер разноса нельзя читать как глубину.",
            "Lower the top and compare amplitudes. The spacing index does not indicate depth.",
          ),
        ),
        lab(
          "ert-qc",
          7,
          "sampling",
          "ЭРТ ERT QC DC",
          t("Контроль измерений ЭРТ", "ERT quality control"),
          t(
            "Проверьте согласие прямого и взаимного замеров.",
            "Check agreement between forward and reciprocal readings.",
          ),
          t("Выбор точек для повторной съёмки", "Planning repeat measurements"),
          t(
            "Что сравнивать при разных токах? Проверьте свой прогноз. Отношение ΔU / I учитывает силу тока.",
            "What can you compare when currents differ? Test your prediction. ΔU / I accounts for current.",
          ),
          t(
            "Включите плохой контакт и смещение. Найдите пары с невязкой выше 5 %.",
            "Enable poor contact and offset. Find pairs with errors above 5%.",
          ),
          t(
            "Уберите плохой контакт. Какие точки всё ещё стоит измерить заново?",
            "Clear poor contact. Which points still need another reading?",
          ),
        ),
        lab(
          "lab2",
          6,
          "jacobian",
          "ВЭЗ VES Веннер Wenner",
          t("ВЭЗ двух слоёв", "Two-layer VES"),
          t(
            "Свяжите форму кривой с глубиной границы пород.",
            "Relate curve shape to the depth of a rock boundary.",
          ),
          t("Оценка мощности наносов", "Estimating overburden thickness"),
          t(
            "Задайте ρ₁ = 20 и ρ₂ = 300 Ом·м. Что показывает кривая при малых разносах?",
            "Set ρ₁ to 20 and ρ₂ to 300 Ω·m. Check the curve at short spacings.",
          ),
          t(
            "Увеличьте мощность h со 100 до 200 м. Проследите за значением ρₐ на 100 м.",
            "Increase thickness h from 100 to 200 m. Track ρₐ at 100 m spacing.",
          ),
          t(
            "Уравняйте сопротивления. Можно ли теперь обнаружить границу?",
            "Match the resistivities. Can you still detect the boundary?",
          ),
        ),
        lab(
          "ves-layers",
          7,
          "jacobian",
          "ВЭЗ VES Schlumberger Шлюмберже",
          t("Тонкий пласт в разрезе", "Thin beds in a section"),
          t(
            "Сравните отклики моделей из 1–12 слоёв.",
            "Compare responses from models with 1–12 layers.",
          ),
          t("Предел разрешения ВЭЗ", "Exploring VES resolution"),
          t(
            "Загрузите пару моделей и найдите различия в их параметрах.",
            "Load a pair of models and identify how their parameters differ.",
          ),
          t(
            "Передвигайте ползунок разноса. Где кривые расходятся заметнее всего?",
            "Move the spacing slider. Where do the curves differ most?",
          ),
          t(
            "Выберите мощность в списке параметров и найдите область максимальной чувствительности.",
            "Select thickness and find the range of highest sensitivity.",
          ),
        ),
        lab(
          "array",
          6,
          "gradient",
          "ABMN DC",
          t("Четыре электрода", "Four electrodes"),
          t(
            "Исследуйте, как порядок электродов влияет на напряжение.",
            "Explore the effect of electrode order on voltage.",
          ),
          t("Проверка полярности линии", "Checking survey polarity"),
          t(
            "Заметив порядок электродов, запишите знак ΔU.",
            "Note the electrode order and record the sign of ΔU.",
          ),
          t(
            "Поменяйте местами M и N. Почему изменился знак?",
            "Swap M and N. Why did the sign change?",
          ),
          t(
            "Верните M и N на место и проверьте взаимность, поменяв пары.",
            "Restore M and N, then exchange pairs to test reciprocity.",
          ),
        ),
      ],
    },
    {
      id: "em",
      title: t("Электромагнитные методы", "Electromagnetic methods"),
      labs: [
        lab(
          "lab3",
          5,
          "maxwell",
          "MT МТЗ",
          t("Скин-эффект", "Skin depth"),
          t(
            "Измерьте глубину затухания поля в проводящей среде.",
            "Measure field attenuation depth in a conductor.",
          ),
          t("Подбор частоты зондирования", "Selecting a sounding frequency"),
          t(
            "Задайте ρ = 100 Ом·м и f = 100 Гц. Запишите глубину δ.",
            "Set ρ to 100 Ω·m and f to 100 Hz. Record depth δ.",
          ),
          t(
            "Повысьте частоту до 400 Гц. Во сколько раз изменилась δ?",
            "Increase frequency to 400 Hz. By what factor did δ change?",
          ),
          t(
            "Увеличьте ρ до 400 Ом·м. Объясните, почему δ вернулась к исходному значению.",
            "Raise ρ to 400 Ω·m. Why did δ return to its initial value?",
          ),
        ),
        lab(
          "lab4",
          6,
          "maxwell",
          "МТЗ АМТЗ MT AMT",
          t("МТЗ и АМТЗ", "MT and AMT"),
          t(
            "Сопоставьте фазу и кажущееся сопротивление на разных частотах.",
            "Compare phase and apparent resistivity across frequencies.",
          ),
          t("Поиск глубинного проводника", "Detecting a deep conductor"),
          t(
            "Выберите двухслойную модель. Установите второму слою меньшее ρ, чем первому.",
            "Choose two layers. Make the lower layer less resistive than the upper one.",
          ),
          t(
            "Уменьшите частоту до 1 Гц. Как меняются фаза и ρₐ?",
            "Lower the frequency to 1 Hz. How do phase and ρₐ change?",
          ),
          t(
            "Добавьте третий слой и измените его ρ. Где на кривой виден его вклад?",
            "Add a third layer and change its ρ. Where does its effect show up?",
          ),
        ),
        lab(
          "tem",
          6,
          "tem",
          "TEM ЗС TDEM",
          t("Переходные процессы", "Transient EM"),
          t(
            "Исследуйте спад сигнала после выключения тока в петле.",
            "Examine signal decay after loop current switches off.",
          ),
          t("Съёмка проводящих грунтов", "Surveying conductive soil"),
          t(
            "Установите шум на ноль и сравните ранние и поздние отсчёты.",
            "Set noise to zero and compare early and late readings.",
          ),
          t(
            "Увеличьте сопротивление, сохраняя радиус петли и ток. Как изменился спад?",
            "Raise resistivity at fixed loop radius and current. How did the decay change?",
          ),
          t(
            "Верните шум и проверьте, где различия ещё различимы.",
            "Restore noise. Where can you still distinguish the responses?",
          ),
        ),
      ],
    },
    {
      id: "fields",
      title: t(
        "Сейсморазведка и потенциальные поля",
        "Seismology and potential fields",
      ),
      labs: [
        lab(
          "seismic",
          6,
          "snell",
          "сейсмика seismic 2D",
          t("Сейсмические волны", "Seismic waves"),
          t(
            "Свяжите время прихода волны со скоростями в двух слоях.",
            "Relate travel times to velocities in two layers.",
          ),
          t("Глубина скального основания", "Estimating depth to bedrock"),
          t(
            "Выберите V₂ больше V₁ и найдите первые вступления на годографе.",
            "Choose V₂ greater than V₁. Find the first arrivals on the travel-time plot.",
          ),
          t(
            "Увеличьте глубину границы. Изменилось ли время прямой волны?",
            "Deepen the interface. Does the direct wave arrive later?",
          ),
          t(
            "Измените V₂ и сравните дальние отсчёты. Как поменялся наклон?",
            "Change V₂ and compare distant arrivals. How did the slope change?",
          ),
        ),
        lab(
          "volume",
          6,
          "sphere",
          "3D гравиразведка магниторазведка magnetics gravity",
          t("3D-полигон", "3D field site"),
          t(
            "Сопоставьте карты силы тяжести и магнитного поля с моделью тела.",
            "Compare gravity and magnetic maps with the source model.",
          ),
          t("Разведка рудного тела", "Prospecting for ore"),
          t(
            "Включите сечение и найдите тело под поверхностью. Изучите обе карты.",
            "Turn on the section and locate the buried body. Inspect both maps.",
          ),
          t(
            "Увеличьте контраст плотности Δρ. На какой карте изменилась амплитуда?",
            "Raise density contrast Δρ. Which map changes in amplitude?",
          ),
          t(
            "Измените восприимчивость χ и снова сравните поля. Какие свойства измеряет каждый метод?",
            "Change susceptibility χ and compare both fields again. Which properties does each method sense?",
          ),
        ),
        lab(
          "field",
          5,
          "gradient",
          "электрическое поле potential DC",
          t("Зонд в электрическом поле", "Electric field probe"),
          t(
            "Различите потенциал и напряжённость поля между электродами.",
            "Distinguish potential from field strength between electrodes.",
          ),
          t("Выбор положения датчика", "Positioning a sensor"),
          t(
            "Поставьте зонд в центр профиля. Равны ли нулю оба показания?",
            "Centre the probe. Do both readings vanish?",
          ),
          t(
            "Сместите зонд к A, затем к B на такое же расстояние от центра.",
            "Move towards A, then towards B by the same distance from the centre.",
          ),
          t(
            "Увеличьте глубину и проверьте, как меняется модуль поля.",
            "Increase depth. What happens to field strength?",
          ),
        ),
      ],
    },
    {
      id: "physics",
      title: t(
        "Электрические свойства пород",
        "Electrical properties of rocks",
      ),
      labs: [
        lab(
          "lab0",
          5,
          "flux",
          "Ohm",
          t("Закон Ома", "Ohm’s law"),
          t(
            "Проверьте связь напряжения, сопротивления и тока.",
            "Test the relation between voltage, resistance and current.",
          ),
          t("Расчёт мощности источника", "Sizing a power supply"),
          t(
            "Задайте 24 В и 6 Ом. Запишите ток и мощность.",
            "Set 24 V and 6 Ω. Note the current and power.",
          ),
          t(
            "Поднимите сопротивление до 12 Ом. Как изменился ток?",
            "Raise resistance to 12 Ω. How did current change?",
          ),
          t(
            "Поднимите напряжение до 48 В. Ток вернулся к прежнему значению. А мощность?",
            "Raise voltage to 48 V. Current is back at its initial value. What about power?",
          ),
        ),
        lab(
          "specimen",
          5,
          "archie",
          "керн core",
          t("Образец керна", "Core sample"),
          t(
            "Отделите влияние размера образца от свойств породы.",
            "Separate sample geometry from material properties.",
          ),
          t("Сравнение двух цилиндров керна", "Comparing core plugs"),
          t(
            "Выберите однородный образец длиной 10 см и площадью 20 см².",
            "Choose a uniform sample 10 cm long with a 20 cm² cross-section.",
          ),
          t(
            "Удвойте длину. Что произошло с сопротивлением R?",
            "Double the length. What happened to resistance R?",
          ),
          t(
            "Удвойте площадь. Почему R вернулось к прежнему значению?",
            "Double the area. Why did R return to its original value?",
          ),
        ),
        lab(
          "lab1",
          5,
          "gradient",
          "Веннер Wenner DC",
          t("Установка Веннера", "Wenner array"),
          t(
            "Измерьте разность потенциалов на приёмной паре.",
            "Measure the potential difference across a receiver pair.",
          ),
          t("Оценка уровня сигнала", "Estimating signal strength"),
          t(
            "Установите ток 1 А и шаг 10 м. Запишите ΔU.",
            "Set current to 1 A and spacing to 10 m. Record ΔU.",
          ),
          t(
            "Увеличьте шаг до 20 м. Во сколько раз упало напряжение?",
            "Increase spacing to 20 m. By what factor did voltage fall?",
          ),
          t(
            "Удвойте ток. Сравните результат с первым измерением.",
            "Double the current. Compare with the first reading.",
          ),
        ),
      ],
    },
    {
      id: "geology",
      title: t("Геология и геохимия", "Geology and geochemistry"),
      labs: [
        lab(
          "history",
          4,
          "fault",
          "складки разломы erosion",
          t("История разреза", "Basin history"),
          t(
            "Восстановите порядок деформаций и эрозии.",
            "Reconstruct deformation and erosion in sequence.",
          ),
          t("Определение возраста разлома", "Dating a fault"),
          t(
            "Перемотайте время в начало. Как залегают первые слои?",
            "Rewind to the start. How are the first beds oriented?",
          ),
          t(
            "Проведите ползунок до конца и проследите за смещением каждого слоя.",
            "Move the slider to the end and follow the displacement of each layer.",
          ),
          t(
            "Сравните два порядка событий. Где видны следы более позднего разлома?",
            "Compare both event orders. Which section shows evidence of later faulting?",
          ),
        ),
        lab(
          "earth",
          4,
          "dip",
          "разрез бассейн ВЭЗ VES геологический профиль",
          t("Осадочный бассейн", "Sedimentary basin"),
          t(
            "Сопоставьте разрез, скважину и кривую зондирования.",
            "Connect a cross-section to well and sounding data.",
          ),
          t("Выбор места бурения", "Selecting a drill site"),
          t(
            "Выберите скважину по одну сторону разлома. Найдите песчаник в колонке.",
            "Place a well on one side of the fault. Locate the sandstone in the log.",
          ),
          t(
            "Перенесите скважину за разлом и сравните глубину кровли.",
            "Move across the fault and compare the depth to the top of the bed.",
          ),
          t(
            "Сравните кривые ВЭЗ для обеих точек. Как сместился изгиб?",
            "Compare VES curves at the two sites. How did the bend shift?",
          ),
        ),
        lab(
          "atlas-water",
          5,
          "calcite",
          "вода calcite карст",
          t("Вода и кальцит", "Water and calcite"),
          t(
            "Проверьте влияние углекислого газа на растворение минерала.",
            "Test how carbon dioxide affects mineral dissolution.",
          ),
          t("Образование карста", "Karst formation"),
          t("Выберите «Воздух» и запишите pH.", "Choose Air and note the pH."),
          t(
            "Выберите «Почва», сохраняя солёность. Что стало с pH?",
            "Choose Soil at the same salinity. How did pH change?",
          ),
          t(
            "Сравните содержание кальция для обеих сред. Где растворилось больше кальцита?",
            "Compare calcium levels. Which setting dissolved more calcite?",
          ),
        ),
      ],
    },
    {
      id: "minerals",
      title: t("Минералогия и петрография", "Mineralogy and petrography"),
      labs: [
        lab(
          "atlas-lab",
          3,
          "grains",
          "минералы минералогия mineralogy",
          t("Твёрдость и черта", "Hardness and streak"),
          t(
            "Сравните минералы по шкале Мооса и цвету порошка.",
            "Compare Mohs hardness and powder colour.",
          ),
          t("Различение двух сульфидов", "Telling two sulphides apart"),
          t(
            "Выберите пирит и халькопирит. Сравните их цвет.",
            "Choose pyrite and chalcopyrite. Compare their colours.",
          ),
          t(
            "Сравните интервалы твёрдости. Кто оставит царапину?",
            "Compare hardness ranges. Which mineral scratches the other?",
          ),
          t(
            "Замените пирит кварцем и проверьте вывод повторно.",
            "Replace pyrite with quartz and check again.",
          ),
        ),
        lab(
          "atlas-crystal-fluorite",
          3,
          "grains",
          "кристаллы минералы 3D",
          t("Спайность кристаллов", "Crystal cleavage"),
          t(
            "Изучите геометрию раскола на вращающейся модели.",
            "Explore fracture geometry on a rotating model.",
          ),
          t("Определение флюорита", "Recognising fluorite"),
          t(
            "Посчитайте грани модели флюорита с одной стороны.",
            "Count visible faces on one side of the fluorite model.",
          ),
          t(
            "Измените поворот и наклон. Сколько граней у всего обломка?",
            "Change rotation and tilt. How many faces does the whole fragment have?",
          ),
          t(
            "Сравните с кубической формой. Как отличить октаэдр?",
            "Compare with a cube. How can you recognise an octahedron?",
          ),
        ),
        lab(
          "atlas-mix",
          3,
          "grains",
          "density минералы",
          t("Плотность смеси", "Mixture density"),
          t(
            "Свяжите доли минералов и пористость с плотностью породы.",
            "Relate mineral fractions and porosity to rock density.",
          ),
          t("Расчёт плотности руды", "Estimating ore density"),
          t(
            "При нулевой пористости сравните плотности двух минералов.",
            "Set porosity to zero and compare the two mineral densities.",
          ),
          t(
            "Смешайте равные объёмы. Где лежит плотность смеси?",
            "Mix equal volumes. Where does the mixture density fall?",
          ),
          t(
            "Увеличьте пористость до 10 %. Как повлияла вода в порах?",
            "Increase porosity to 10%. How does pore water affect density?",
          ),
        ),
        lab(
          "atlas-thin",
          3,
          "pores",
          "петрография микроскоп petrography",
          t("Шлиф под микроскопом", "Thin section microscopy"),
          t(
            "Оцените долю компонента по сетке точек на снимке.",
            "Estimate a component fraction with a point grid.",
          ),
          t("Подсчёт пор на шлифе", "Counting pores"),
          t(
            "Прочитайте задание и найдите целевой компонент на снимке.",
            "Read the task and locate the target component in the image.",
          ),
          t(
            "Разметьте точки по очереди. Отмечайте сомнительные отдельно.",
            "Classify the points in order. Mark uncertain ones separately.",
          ),
          t(
            "Проверьте итоговую долю. Как повлияли неопределённые точки?",
            "Review the resulting fraction. How did uncertain points affect it?",
          ),
        ),
        lab(
          "atlas-rocks",
          3,
          "pores",
          "QAPF петрография petrography",
          t("Классификация пород", "Rock classification"),
          t(
            "Определите породу по долям минералов на диаграмме QAPF.",
            "Identify a rock from mineral proportions on a QAPF diagram.",
          ),
          t("Определение гранита", "Identifying granite"),
          t(
            "Загрузите пример гранита. Найдите точку на диаграмме.",
            "Load a granite example. Locate its point on the diagram.",
          ),
          t(
            "Увеличьте число точек кварца Q. Как переместился маркер?",
            "Increase the quartz count Q. Which way did the marker move?",
          ),
          t(
            "Измените число точек P и найдите границу соседнего поля.",
            "Adjust the P count to find an adjacent field boundary.",
          ),
        ),
      ],
    },
    {
      id: "data",
      title: t("Инверсия и работа с данными", "Inversion and data"),
      labs: [
        lab(
          "lab5",
          7,
          "misfit",
          "инверсия неопределённость MT uncertainty",
          t("Неоднозначность модели", "Model ambiguity"),
          t(
            "Найдите разные модели, согласующиеся с одними данными.",
            "Find different models that match the same data.",
          ),
          t("Выбор диапазона частот", "Choosing a frequency band"),
          t(
            "При Seed 42 запишите число моделей с RMS ≤ 1.",
            "With seed 42, note the number of models with RMS ≤ 1.",
          ),
          t(
            "Расширьте диапазон частот. Сколько моделей осталось?",
            "Widen the frequency band. How many models remain?",
          ),
          t(
            "Откройте истинные значения и сопоставьте их с вариантами A и B.",
            "Reveal the true values and compare them with A and B.",
          ),
        ),
        lab(
          "mt-inversion",
          7,
          "posterior",
          "МТЗ АМТЗ MT AMT uncertainty неопределённость",
          t("Инверсия МТЗ", "MT inversion"),
          t(
            "Проверьте, как фаза уточняет оценку параметров пласта.",
            "Test how phase constrains layer parameters.",
          ),
          t("Оценка неопределённости глубины", "Estimating depth uncertainty"),
          t(
            "Выберите подбор только по ρₐ и сделайте прогноз числа решений.",
            "Fit only ρₐ and predict whether the solution is unique.",
          ),
          t(
            "Найдите область малой невязки на карте моделей.",
            "Locate the low-misfit region on the model map.",
          ),
          t(
            "Включите совместный подбор с фазой. Как изменилась эта область?",
            "Add phase to the fit. How does the region change?",
          ),
        ),
        lab(
          "projects",
          7,
          "sampling",
          "импорт экспорт JSON import export geolab",
          t("Импорт и экспорт", "Import and export"),
          t(
            "Сохраните параметры модели и полевой журнал в файле проекта.",
            "Save model parameters and field notes in a project file.",
          ),
          t("Передача результатов съёмки", "Sharing survey results"),
          t(
            "Укажите название проекта и цель опыта.",
            "Enter the project name and your objective.",
          ),
          t(
            "Сохраните копию .geolab для переноса модели. Её можно открыть кнопкой «Открыть файл».",
            "Save a .geolab copy to transfer the model. Use Open file to reload it.",
          ),
          t(
            "Запишите ограничения модели и выберите печать отчёта. Проверьте подписи и единицы.",
            "Record model limitations and select Print report. Check labels and units.",
          ),
        ),
      ],
    },
  ];
}

const preference = "geolab-lab-mode";
const guided = () => localStorage.getItem(preference) === "guided";
function setMode(on: boolean) {
  localStorage.setItem(preference, on ? "guided" : "free");
}

const profile = `<svg viewBox="0 0 360 142" aria-hidden="true" class="labProfile">
<defs><pattern id="labGrain" width="9" height="8" patternUnits="userSpaceOnUse"><path d="M1 1h2M6 5h1" stroke="#906f36"/></pattern>
<pattern id="labHatch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="#94b7a3" stroke-width="1"/></pattern></defs>
<circle cx="266" cy="47" r="32" fill="#edc676"/>
<path d="M0 79L38 44 59 59 112 19 152 58 202 38 234 59 305 31 360 80Z" fill="#bfd4c7"/>
<path d="M38 44L59 59 112 19 90 60 136 48 152 58 202 38 181 65 305 31 279 69 360 80H0Z" fill="#85ac9c"/>
<path d="M0 64Q74 87 126 71T245 71T360 65V142H0Z" fill="#d2a158"/>
<path d="M0 64Q74 87 126 71T245 71T360 65V142H0Z" fill="url(#labGrain)"/>
<path d="M0 83Q70 108 134 88T252 89T360 84V142H0Z" fill="#f3e2be"/>
<path d="M0 121Q61 146 136 108T249 112T360 108V142H0Z" fill="#347766"/>
<path d="M0 121Q61 146 136 108T249 112T360 108V142H0Z" fill="url(#labHatch)"/>
<g fill="none" stroke="#174c40" stroke-width="2">
<path d="M0 64Q74 87 126 71T245 71T360 65M148 65L165 12 183 64M154 45H176L160 30H170L150 59H180L154 45M165 12V133"/>
<path d="M17 56V78M53 62V84M89 63V84M125 59V80M219 56V76M255 64V84M291 66V87M327 60V83"/>
<path stroke-width="1.25" d="M17 57Q42 69 53 63Q70 72 89 64Q107 69 125 60L152 51M179 54L219 57Q244 69 255 65Q274 74 291 67Q312 73 327 61"/></g>
</svg>`;

function card(item: Lab, t: T, names: Map<string, string>) {
  const intro = preparation[item.route];
  const [ru, en] = topics.find((x) => x.id === item.lesson)!.title.split("|");
  return `<div class="labCard">
 <a href="#${item.route}" data-search="${item.tags}" class="row${item.route === "ves" ? " studioLink" : ""}">
 <span class="labDegree">${t("Уровень", "Level")} ${item.level}<span aria-hidden="true">→</span></span>
 <strong>${item.title}</strong><span>${item.goal}</span>
 <span class="labUse">${item.example}</span>
 </a>
 <a href="#lesson-${intro}" class="labReading"><span>${t("Урок", "Lesson")}</span>${names.get(intro)}</a>
 <a href="#study-${item.lesson}" class="labReading"><span>${t("Расчёт", "Problem")}</span>${t(ru, en)}</a></div>`;
}
export function labs(root: HTMLElement, t: T) {
  const groups = catalog(t);
  const names = new Map(
    levels(t)
      .flatMap((g) => g[2])
      .map((l) => [l.id, l.title]),
  );
  root.innerHTML = `<section class="wrap syllabus labCatalog">
 <div class="labIntro"><div>
 <h1>${t("Лаборатории", "Laboratories")} GeoLab</h1>
 <div role="group" aria-label="${t("Режим работы", "Mode")}" class="labModes">
 <button id="labGuided">${t("Учебный", "Guided")}</button><button id="labFree">${t("Исследовательский", "Research")}</button>
 </div><p role="status" id="labModeNote"></p></div>${profile}</div>
 <div class="labSearch">
 <input type="search" id="labFind" aria-label="${t("Поиск лабораторий", "Search labs")}" placeholder="${t("Название, метод или задача", "Name, method or task")}">
 <select aria-label="${t("Дисциплина", "Discipline")}" id="labDiscipline">
 <option value="">${t("Все дисциплины", "All disciplines")}</option>
 ${groups.map((g) => `<option value="${g.id}">${g.title}</option>`).join("")}</select>
 <span role="status" id="labMatches"></span></div>
 ${groups.map((g) => `<section data-discipline="${g.id}"><h2>${g.title}</h2><div class="labGrid">${g.labs.map((item) => card(item, t, names)).join("")}</div></section>`).join("")}
 <div hidden id="empty">${t("Нет совпадений", "No matches")} <button>${t("Сбросить фильтры", "Clear filters")}</button></div></section>`;
  const find = root.querySelector<HTMLInputElement>("#labFind")!;
  const discipline = root.querySelector<HTMLSelectElement>("#labDiscipline")!;
  function filter() {
    const query = find.value.toLowerCase().trim();
    let total = 0;
    root
      .querySelectorAll<HTMLElement>("[data-discipline]")
      .forEach((section) => {
        let count = 0;
        const selected =
          !discipline.value || section.dataset.discipline === discipline.value;
        section.querySelectorAll<HTMLElement>(".labCard").forEach((card) => {
          const text =
            card.querySelector<HTMLElement>(".row")!.dataset.search +
            " " +
            card.textContent +
            " " +
            section.querySelector("h2")!.textContent;
          card.hidden = !selected || !text.toLowerCase().includes(query);
          if (!card.hidden) count++;
        });
        total += count;
        section.hidden = !count;
      });
    root.querySelector<HTMLElement>("#empty")!.hidden = total > 0;
    root.querySelector("#labMatches")!.textContent =
      t("Найдено", "Found") + " · " + total;
  }
  find.oninput = discipline.onchange = filter;
  root.querySelector<HTMLButtonElement>("#empty button")!.onclick = () => {
    discipline.value = find.value = "";
    filter();
    find.focus();
  };
  const steps = root.querySelector<HTMLButtonElement>("#labGuided")!,
    free = root.querySelector<HTMLButtonElement>("#labFree")!;
  function showMode() {
    const on = guided();
    steps.setAttribute("aria-pressed", String(on));
    free.setAttribute("aria-pressed", String(!on));
    root.querySelector("#labModeNote")!.textContent = on
      ? t(
          "Откройте опыт и следуйте трём подсказкам.",
          "Open a lab and follow three prompts.",
        )
      : t(
          "Меняйте параметры свободно. Подсказки можно включить в опыте.",
          "Explore freely. You can turn on hints in any lab.",
        );
  }
  steps.onclick = () => {
    setMode(true);
    showMode();
  };
  free.onclick = () => {
    setMode(false);
    showMode();
  };
  showMode();
  filter();
}

export function labGuide(root: HTMLElement, route: string, t: T) {
  const key = route.startsWith("atlas-crystal-")
    ? "atlas-crystal-fluorite"
    : route === "ves-basin"
      ? "ves"
      : route;
  const item = catalog(t)
    .flatMap((g) => g.labs)
    .find((x) => x.route === key);
  if (!item || root.querySelector("#labHelp")) return;
  const help = document.createElement("div");
  help.className = "wrap labHelp";
  help.id = "labHelp";
  help.innerHTML = `<div class="labHelpBar"><a href="#lab">← ${t("Все лаборатории", "All labs")}</a>
 <button id="guideToggle" aria-controls="guideSteps"></button></div>
 <div id="guideSteps"><p role="status"></p><div>
 <button id="guideBack">${t("Назад", "Back")}</button>
 <button id="guideNext"></button></div></div>`;
  const toggle = help.querySelector<HTMLButtonElement>("#guideToggle")!;
  const panel = help.querySelector<HTMLElement>("#guideSteps")!;
  const prev = help.querySelector<HTMLButtonElement>("#guideBack")!,
    next = help.querySelector<HTMLButtonElement>("#guideNext")!;
  let step = 0;
  function show() {
    const on = guided();
    panel.hidden = !on;
    toggle.textContent = on
      ? t("Без подсказок", "Hide hints")
      : t("Учебный режим", "Guided mode");
    toggle.setAttribute("aria-expanded", String(on));
    panel.querySelector("p")!.textContent =
      t("Шаг ", "Step ") +
      (step + 1) +
      " / " +
      item!.prompts.length +
      " · " +
      item!.prompts[step];
    prev.disabled = step === 0;
    next.textContent =
      step === item!.prompts.length - 1
        ? t("Сначала", "Restart")
        : t("Далее", "Next");
  }
  toggle.onclick = () => {
    setMode(!guided());
    show();
  };
  prev.onclick = () => {
    if (step) step--;
    show();
  };
  next.onclick = () => {
    step = (step + 1) % item.prompts.length;
    show();
  };
  show();
  root.prepend(help);
}
