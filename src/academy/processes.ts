import type { Lesson, T } from "./types.ts";
import { translator, book } from "./field.ts";
import { art } from "./planetArt.ts";

export function processes(t: T): Lesson[] {
  const { tr, ask } = translator(t),
    a = art(t);
  return [
    {
      id: "weathering",
      title: tr("Камень и лёд|Rock and ice"),
      concept: tr("Выветривание|Weathering"),
      question: tr("Как вода раскалывает скалу?|How can water split rock?"),
      intro: tr(
        "На поверхности порода меняется на месте. Это выветривание. Один из механизмов — рост льда в трещинах.|Rock changes in place at the surface. This is weathering. One mechanism is ice growth in cracks.",
      ),
      instruction: tr(
        "Заполните трещину водой и заморозьте её. Сравните края.|Fill a crack with water, freeze it and compare the edges.",
      ),
      predict: ask(
        "Что может сделать растущий в тесной трещине лёд?|What can ice growing in a confined crack do?",
        "Сдвинуть стенки внутрь|Pull the walls in",
        "Раздвинуть стенки|Push the walls apart",
        1,
        "Лёд занимает больше места, чем вода той же массы.|Ice occupies more space than the same mass of water.",
      ),
      stops: ["Сухо|Dry", "Вода|Water", "Лёд|Ice"].map(tr),
      scene: a.weathering,
      observe: (i) =>
        tr(
          [
            "В камне узкая щель.|A narrow crack cuts the rock.",
            "Вода проникает в щель.|Water enters the crack.",
            "Лёд давит на стенки. Расширение преувеличено.|Ice presses out. Widening is exaggerated.",
          ][i],
        ),
      why: tr(
        "Если вода не может уйти, давление при замерзании может превысить прочность породы. Подток влаги к растущему льду тоже помогает раскрывать трещину.|If water cannot escape, freezing pressure can exceed rock strength. Water migrating to growing ice also helps open cracks.",
      ),
      check: ask(
        "Где показано выветривание?|Which is weathering?",
        "Обломок отделился на месте|A fragment breaks off in place",
        "Река унесла гальку|A river carries pebbles away",
        0,
        "Отделите разрушение от переноса.|Separate breakdown from transport.",
      ),
      apply: tr(
        "На горной дороге инженеры осматривают трещины после оттепели и оценивают опасность камнепадов.|Road engineers inspect cracks after thawing to assess rockfall hazards.",
      ),
      takeaway: tr(
        "Выветривание готовит материал для переноса.|Weathering supplies material for transport.",
      ),
      link: ["#atlas-water", tr("Химическое выветривание|Chemical weathering")],
      source: book,
    },
    {
      id: "sediment",
      title: tr("От потока к слою|From current to bed"),
      concept: tr("Осадконакопление|Deposition"),
      question: tr(
        "Почему на дне озера есть полосы?|Why are lake beds banded?",
      ),
      intro: tr(
        "Поток размывает берега и переносит обломки. При впадении в озеро он замедляется. Минеральные частицы тяжелее воды и постепенно оседают.|A current erodes the banks and carries fragments. It slows at a lake. Mineral particles denser than water gradually settle.",
      ),
      instruction: tr(
        "Замедлите поток. Следите за крупными и мелкими частицами.|Slow the flow and watch coarse and fine grains.",
      ),
      predict: ask(
        "Что осядет раньше при сходной форме и плотности?|At similar shape and density, what settles first?",
        "Крупный песок|Coarse sand",
        "Тонкий ил|Fine silt",
        0,
        "Мелкие частицы дольше остаются во взвеси.|Fine grains stay suspended longer.",
      ),
      stops: ["Быстро|Fast", "Медленно|Slow", "Штиль|Still"].map(tr),
      scene: a.sediment,
      observe: (i) =>
        tr(
          [
            "Поток несёт осадок.|Sediment is in transit.",
            "На дне появился песок.|Sand has settled.",
            "Ил покрыл песчаный слой.|Silt covers sand.",
          ][i],
        ),
      why: tr(
        "При ослаблении перемешивания песчинки быстрее достигают дна. Новый приток может принести следующую порцию осадка.|As mixing weakens, sand reaches the bed first. A new inflow can bring another load.",
      ),
      check: ask(
        "Что означает переход от песка внизу к илу наверху в нашем опыте?|What caused upward fining here?",
        "Поток ускорился|Faster flow",
        "Поток замедлился|Slower flow",
        1,
        "Проследите, когда осел ил.|Note when silt settled.",
      ),
      apply: tr(
        "В керне озера изучают чередование слоёв. Для связи слоя с конкретным паводком нужна датировка.|Lake cores preserve beds. Correlating a bed with a particular flood requires dating.",
      ),
      takeaway: tr(
        "По размеру зёрен можно судить об условиях накопления.|Grain size gives clues about deposition.",
      ),
      link: ["#basic-beds", tr("Мощность пластов|Bed thickness")],
      source: book,
    },
    {
      id: "deformation",
      title: tr("Складки и разломы|Folds and faults"),
      concept: tr("Деформация|Deformation"),
      question: tr("Может ли твёрдый камень согнуться?|Can solid rock bend?"),
      intro: tr(
        "Порода меняет форму под нагрузкой. При медленном сжатии на глубине слои могут изгибаться. При хрупком разрушении части могут сместиться вдоль разрыва.|Rock deforms under stress. Slow compression at depth can bend layers. Brittle failure can let blocks slip past each other.",
      ),
      instruction: tr(
        "Сравните два исхода деформации одного разреза. Следите за светлым пластом.|Compare two alternative outcomes. Follow the pale bed.",
      ),
      predict: ask(
        "При каком исходе пласт останется непрерывным?|When does the bed stay continuous?",
        "Разлом|Fault",
        "Складка|Fold",
        1,
        "Мысленно проведите линию по пласту.|Trace a line along the bed.",
      ),
      stops: ["Исходно|Initial", "Складка|Fold", "Разлом|Fault"].map(tr),
      scene: a.deformation,
      observe: (i) =>
        tr(
          [
            "Слои горизонтальны.|Beds are flat.",
            "Слой изогнулся дугой.|The bed bends into an arch.",
            "Справа слой смещён вниз.|The right side is displaced down.",
          ][i],
        ),
      why: tr(
        "Складка сохраняет связь слоёв. Разлом узнают по относительному смещению. Это два примера, они не обязаны следовать друг за другом.|A fold preserves continuity. A fault shows relative displacement. These examples need not be successive events.",
      ),
      check: ask(
        "Как доказать смещение по трещине?|How do you demonstrate slip?",
        "Сопоставить один пласт по обе стороны|Match a bed across it",
        "Измерить цвет породы|Measure rock colour",
        0,
        "Ищите общий ориентир.|Find a shared marker.",
      ),
      apply: tr(
        "В шахте смещённый пласт приходится искать на другой глубине. Видимое смещение в разрезе может быть лишь частью полного.|A displaced seam may need to be traced at another depth. A section can show only part of the slip.",
      ),
      takeaway: tr(
        "Вы отличаете изгиб от смещения по разрыву.|You can distinguish a bend from fault displacement.",
      ),
      link: ["#basic-fault", tr("Смещение по разлому|Fault displacement")],
      source: book,
    },
    {
      id: "section",
      title: tr("От карты к разрезу|Map to section"),
      concept: tr("Падение слоя|Dip"),
      question: tr(
        "Достаточно ли карты, чтобы попасть в пласт?|Can a map alone guide drilling?",
      ),
      intro: tr(
        "Геологическая карта показывает выходы пород сверху. Разрез показывает их сбоку. Перенесём обе границы светлой полосы с линии A–B вниз до поверхности разреза.|A map shows rock exposures from above. A section shows them from the side. Project the pale band edges along A–B onto the top of the section.",
      ),
      instruction: tr(
        "Измените наклон пласта под плоской поверхностью. Проследите белую скважину.|Tilt the bed below a flat surface. Watch the white well.",
      ),
      predict: ask(
        "Может ли скважина вне полосы на карте встретить пласт?|Can a well outside the mapped band hit it?",
        "Да, при наклоне|Yes, with dip",
        "Нет|No",
        0,
        "Сравните карту и вид сбоку.|Compare plan and side views.",
      ),
      stops: [
        "Вертикально|Vertical",
        "Наклон|Tilt",
        "Пологий наклон|Shallower dip",
      ].map(tr),
      scene: a.section,
      observe: (i) =>
        tr(
          [
            "Скважина справа от пласта.|The well lies right of the bed.",
            "Внизу пласт почти дошёл до скважины.|The bed nearly reaches the well at the bottom.",
            "Скважина вошла в пласт.|The well enters the bed.",
          ][i],
        ),
      why: tr(
        "Линии выхода фиксируют положение только на поверхности. При том же выходе возможны разные углы и истинные толщины.|Outcrop edges fix only the surface position. Different dips and true thicknesses can give the same outcrop.",
      ),
      check: ask(
        "Что поможет выбрать вариант разреза?|What helps select a section?",
        "Цвет карты|Map colour",
        "Замер наклона слоя|A dip measurement",
        1,
        "Какой параметр менялся?|Which parameter changed?",
      ),
      apply: tr(
        "В поле измеряют направление и угол падения, учитывают рельеф и сверяют построение с керном.|Measure dip direction and angle, include topography and compare with core.",
      ),
      takeaway: tr(
        "Под одной картой может скрываться несколько разрезов.|One map can allow several sections.",
      ),
      link: ["#basic-dip", tr("Наклон и глубина|Dip and depth")],
      source: book,
    },
    {
      id: "sequence",
      title: tr("История разреза|Reading a rock history"),
      concept: tr("Относительный возраст|Relative age"),
      question: tr(
        "Что появилось раньше — разлом или верхний пласт?|What came first, faulting or the top bed?",
      ),
      intro: tr(
        "Чтобы восстановить историю, найдём слои, которые разлом пересекает, и те, которые его перекрывают.|Reconstruct the sequence by finding beds cut by the fault and beds that cover it.",
      ),
      instruction: tr(
        "Пройдите три события. Сравните положение границ слева и справа.|Step through three events and compare boundaries across the fault.",
      ),
      predict: ask(
        "Будет ли сдвинут слой, отложенный после последнего движения?|Will a bed deposited after the last slip be offset?",
        "Да|Yes",
        "Нет|No",
        1,
        "Когда закончилось движение?|When did slip end?",
      ),
      stops: ["Слои|Layers", "Смещение|Slip", "Перекрытие|Burial"].map(tr),
      scene: a.sequence,
      observe: (i) =>
        tr(
          [
            "Три слоя лежат ровно.|Three flat beds.",
            "Разлом затронул все три слоя.|Slip affected all three.",
            "Срезанные края перекрыты сплошным пластом.|One continuous bed covers the truncated edges.",
          ][i],
        ),
      why: tr(
        "Разлом моложе нарушенных пластов. После выравнивания поверхности новый осадок перекрыл разлом. В этой модели он сохранился целым.|Faulting postdates the displaced beds. After erosion levelled the surface, sediment buried the fault and stayed intact here.",
      ),
      check: ask(
        "Что можно установить без датировок?|What can be found without dates?",
        "Порядок событий|Event order",
        "Точный год разрыва|Exact year of slip",
        0,
        "Есть ли часы на схеме?|Is there a clock here?",
      ),
      apply: tr(
        "Для оценки активности разлома ищут самые молодые нарушенные отложения и датируют их.|To investigate fault activity, date the youngest displaced deposits.",
      ),
      takeaway: tr(
        "Пересечение и перекрытие задают последовательность событий.|Cross-cutting and burial reveal event order.",
      ),
      link: ["#history", tr("Восстановить историю|Restore a basin")],
      source: book,
    },
  ];
}
