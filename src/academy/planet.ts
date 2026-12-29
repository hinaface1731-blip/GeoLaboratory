import type { Lesson, T, Prompt } from "./types.ts";
import { art } from "./planetArt.ts";

function tools(t: T) {
  const a = art(t);
  const p = (
    question: string,
    choices: string[],
    correct: number,
    hint: string,
  ): Prompt => ({ question, choices, correct, hint });
  const book = (chapter: number): Lesson["source"] => [
    "https://opentextbc.ca/physicalgeology2ed/",
    "S. Earle · Physical Geology 2e · " + t("гл. ", "ch. ") + chapter,
  ];
  const obs =
    (...values: string[]) =>
    (i: number) =>
      values[i];
  return { a, p, book, obs };
}

export function planet(t: T): Lesson[] {
  const { a, p, book, obs } = tools(t);
  return [
    {
      id: "accretion",
      title: t("Рождение Земли", "Earth takes shape"),
      concept: t("Аккреция", "Accretion"),
      question: t(
        "Как из пыли выросла планета?",
        "How did dust become a planet?",
      ),
      intro: t(
        "Около 4,54 млрд лет назад Земля росла в диске вокруг молодого Солнца. Частицы слипались. Позже притяжение крупных тел помогало собирать обломки. Такой рост называют аккрецией.",
        "Earth grew in a disk around the young Sun about 4.54 billion years ago. Particles stuck together. Later, gravity helped larger bodies collect debris. This growth is called accretion.",
      ),
      instruction: t(
        "Проследите, где оказывается металл в горячей планете.",
        "Track metal inside the hot planet.",
      ),
      predict: p(
        t(
          "Куда уйдёт тяжёлый металл в расплаве?",
          "Where will dense metal go in a melt?",
        ),
        [t("К поверхности", "To the surface"), t("К центру", "To the centre")],
        1,
        t(
          "Вспомните, как камень тонет в воде.",
          "Think of a stone sinking in water.",
        ),
      ),
      stops: [
        t("Обломки", "Debris"),
        t("Рост", "Growth"),
        t("Разделение", "Separation"),
      ],
      scene: a.accretion,
      observe: obs(
        t(
          "Вокруг зародыша много мелких тел.",
          "Many small bodies surround the seed.",
        ),
        t(
          "Тело выросло, металл ещё рассеян.",
          "Metal is still dispersed inside the growing body.",
        ),
        t("Металл собрался в центре.", "Metal has pooled at the centre."),
      ),
      why: t(
        "Удары нагревали Землю. Когда часть вещества расплавилась, плотное железо смогло опуститься и образовать ядро.",
        "Impacts heated Earth. Partial melting let dense iron sink and form a core.",
      ),
      check: p(
        t(
          "Какой процесс добавляет планете массу?",
          "What adds mass to a planet?",
        ),
        [
          t("Захват обломков", "Collecting debris"),
          t("Погружение железа", "Iron sinking"),
        ],
        0,
        t(
          "При разделении вещества общая масса сохраняется.",
          "Separation conserves total mass.",
        ),
      ),
      apply: t(
        "Возраст ранней Солнечной системы оценивают по метеоритам. Многие древние породы Земли уже переработаны.",
        "Meteorites help date the early Solar System. Much of Earth’s oldest rock has been recycled.",
      ),
      takeaway: t(
        "Аккреция собрала Землю, разделение по плотности создало ядро.",
        "Accretion built Earth. Density separation formed its core.",
      ),
      link: ["#basic-age", t("Как датируют породы", "Dating rocks")],
      source: book(22),
    },
    {
      id: "interior",
      title: t("Путь к ядру", "Journey to the core"),
      concept: t("Оболочки Земли", "Earth’s layers"),
      question: t(
        "Можно ли пройти сквозь мантию на лодке?",
        "Could a boat sail through the mantle?",
      ),
      intro: t(
        "Под тонкой каменной корой лежит мантия. Ещё глубже начинается металлическое ядро. Толщина коры на рисунке увеличена.",
        "The mantle lies under a thin rocky crust. Deeper still is the metallic core. Crust thickness is exaggerated here.",
      ),
      instruction: t(
        "Спускайтесь к центру. Найдите жидкую оболочку.",
        "Move inward to find the liquid layer.",
      ),
      predict: p(
        t(
          "Где встретится сплошной слой жидкости?",
          "Where is there a continuous liquid layer?",
        ),
        [
          t("В мантии", "In the mantle"),
          t("Во внешнем ядре", "In the outer core"),
        ],
        1,
        t(
          "Горячий камень может оставаться твёрдым.",
          "Hot rock can stay solid.",
        ),
      ),
      stops: [
        t("Кора", "Crust"),
        t("Мантия", "Mantle"),
        t("Внешнее ядро", "Outer core"),
        t("Внутреннее ядро", "Inner core"),
      ],
      scene: a.interior,
      observe: obs(
        t(
          "Кора имеет толщину от нескольких до десятков километров.",
          "The crust is a few to tens of kilometres thick.",
        ),
        t(
          "До глубины около 2900 км преобладает твёрдая порода.",
          "Mostly solid rock extends to about 2,900 km depth.",
        ),
        t(
          "С глубины около 2900 км начинается жидкий металл.",
          "Liquid metal begins at about 2,900 km.",
        ),
        t(
          "Ниже примерно 5150 км металл вновь твёрдый.",
          "Below about 5,150 km metal is solid again.",
        ),
      ),
      why: t(
        "Мантия медленно течёт за миллионы лет, оставаясь в основном твёрдой. В центре огромное давление удерживает железо в твёрдом состоянии.",
        "Mostly solid mantle flows over millions of years. At the centre, immense pressure keeps iron solid.",
      ),
      check: p(
        t("Где есть жидкий металл?", "Which layer contains liquid metal?"),
        [
          t("Кора", "Crust"),
          t("Внутреннее ядро", "Inner core"),
          t("Внешнее ядро", "Outer core"),
        ],
        2,
        t("Сравните обе части ядра.", "Compare the two parts of the core."),
      ),
      apply: t(
        "Поперечные волны землетрясений не проходят через жидкое внешнее ядро. Так о нём узнают без бурения.",
        "Shear waves from earthquakes cannot pass through the liquid outer core. They reveal it without drilling.",
      ),
      takeaway: t(
        "Состояние вещества зависит и от температуры, и от давления.",
        "Temperature and pressure both affect the state of matter.",
      ),
      link: ["#basic-waves", t("Волны в породах", "Waves in rocks")],
      source: book(9),
    },
    {
      id: "timeline",
      title: t("Год длиной в историю Земли", "Earth in a year"),
      concept: t("Геологическое время", "Deep time"),
      question: t(
        "В каком месяце исчезли нептичьи динозавры?",
        "In which month did non-avian dinosaurs die out?",
      ),
      intro: t(
        "Сожмём 4,54 млрд лет до 365 дней. Один день заменит примерно 12,4 млн лет. Сегодняшний момент приходится на самый конец декабря.",
        "Fit 4.54 billion years into 365 days. Each day represents about 12.4 million years. The present is the very end of December.",
      ),
      instruction: t(
        "Сравните даты на календаре. Каждое деление занимает одну двенадцатую года.",
        "Compare dates on the calendar. Each division spans one twelfth of a year.",
      ),
      predict: p(
        t(
          "Сколько дней назад было вымирание 66 млн лет назад?",
          "How long ago was the extinction 66 million years ago?",
        ),
        [t("Около 5 дней", "About 5 days"), t("Около полугода", "Half a year")],
        0,
        t("Разделите 66 на 12,4.", "Divide 66 by 12.4."),
      ),
      stops: [
        t("Начало", "Start"),
        t("540 млн лет назад", "540 Ma"),
        t("66 млн лет назад", "66 Ma"),
        t("Сегодня", "Today"),
      ],
      scene: a.timeline,
      observe: obs(
        t("Январь. Земля ещё формируется.", "January. Earth is forming."),
        t(
          "В ноябре, у начала кембрия, быстро растёт разнообразие животных.",
          "In November, near the start of the Cambrian, animal diversity expands rapidly.",
        ),
        t(
          "После вымирания осталось чуть больше пяти дней.",
          "Just over five days remain after the extinction.",
        ),
        t(
          "Вся история нашего вида занимает около 35 минут.",
          "Our species occupies about 35 minutes.",
        ),
      ),
      why: t(
        "Для последних 540 млн лет осталось лишь около 43 дней. Большая часть истории Земли предшествует кембрию.",
        "The last 540 million years take up only about 43 days. Most Earth history predates the Cambrian.",
      ),
      check: p(
        t("Чему равны два дня?", "What do two days represent?"),
        [
          t("Двум векам", "Two centuries"),
          t("Примерно 25 млн лет", "About 25 million years"),
        ],
        1,
        t("Удвойте длительность одного дня.", "Double the duration of a day."),
      ),
      apply: t(
        "Так удобно сравнивать эпохи. Для точных дат геологи используют измерения в минералах.",
        "This helps compare eras. Precise dates require measurements in minerals.",
      ),
      takeaway: t(
        "Даже миллионы лет составляют малую часть истории планеты.",
        "Even millions of years are a small fraction of Earth history.",
      ),
      link: ["#basic-age", t("Часы в минералах", "Clocks in minerals")],
      source: book(8),
    },
    {
      id: "plates",
      title: t("Растущий океан", "A growing ocean"),
      concept: t("Расхождение плит", "Plate divergence"),
      question: t(
        "Как две соседние точки дна расходятся на сотни километров?",
        "How can neighbouring points on the seafloor drift hundreds of kilometres apart?",
      ),
      intro: t(
        "Кора и жёсткий верх мантии разбиты на плиты. На подводном хребте они расходятся. В модели каждая сторона движется на 3,2 см в год.",
        "The crust and rigid uppermost mantle form plates. They pull apart at an ocean ridge. Here each side moves at 3.2 cm per year.",
      ),
      instruction: t(
        "Следите за красными метками на новой коре.",
        "Track the red markers on fresh crust.",
      ),
      predict: p(
        t(
          "Если каждая пройдёт 64 км, сколько будет между ними?",
          "If each moves 64 km, how far apart will they be?",
        ),
        ["64 km", "128 km"],
        1,
        t(
          "Метки движутся в разные стороны.",
          "The markers move in opposite directions.",
        ),
      ),
      stops: [
        t("Старт", "Start"),
        t("2 млн лет", "2 Myr"),
        t("4 млн лет", "4 Myr"),
      ],
      scene: a.plates,
      observe: obs(
        t(
          "Метки совпадают на оси хребта.",
          "Both markers start at the ridge axis.",
        ),
        t("Каждая метка прошла 64 км.", "Each marker has moved 64 km."),
        t(
          "Между метками уже 256 км новой коры.",
          "256 km of new crust now separate the markers.",
        ),
      ),
      why: t(
        "Под хребтом горячая мантия поднимается. Давление падает, часть породы плавится. Затвердевший расплав даёт новую кору.",
        "Hot mantle rises under the ridge. Falling pressure lets some rock melt. The melt solidifies as new crust.",
      ),
      check: p(
        t("Где самая молодая кора?", "Where is the youngest crust?"),
        [
          t("На оси хребта", "At the ridge axis"),
          t("У удалённых меток", "At the distant markers"),
        ],
        0,
        t("Найдите место выхода расплава.", "Locate the melt supply."),
      ),
      apply: t(
        "Возраст дна помогает оценить среднюю скорость плит. В природе скорости меняются.",
        "Seafloor ages yield average plate speeds. Actual speeds vary.",
      ),
      takeaway: t(
        "У хребта рождается океаническая кора.",
        "Oceanic crust forms at ridges.",
      ),
      link: [
        "#basic-plates",
        t("Измерить скорость плит", "Measure plate speeds"),
      ],
      source: book(10),
    },
    {
      id: "subduction",
      title: t("Под краем материка", "Beneath a continent"),
      concept: t("Субдукция", "Subduction"),
      question: t(
        "Почему в Андах есть и вулканы, и землетрясения?",
        "Why do the Andes have both volcanoes and earthquakes?",
      ),
      intro: t(
        "Старая океаническая плита может погружаться под соседнюю плиту. Такую границу называют зоной субдукции.",
        "An old oceanic plate can sink beneath a neighbouring plate. This boundary is a subduction zone.",
      ),
      instruction: t(
        "Ведите красную метку в глубину. Найдите белые точки очагов землетрясений.",
        "Follow the red marker down. Look for earthquake origins in white.",
      ),
      predict: p(
        t(
          "Как лягут очаги вдоль контакта плит?",
          "How will earthquakes along the plate contact line up?",
        ),
        [
          t("Наклонной полосой", "In a dipping band"),
          t("Вертикально под вершиной", "Vertically below the summit"),
        ],
        0,
        t("Проследите верх тёмной плиты.", "Trace the top of the dark plate."),
      ),
      stops: [
        t("Океан", "Ocean"),
        t("Контакт", "Contact"),
        t("Под дугой", "Under the arc"),
      ],
      scene: a.subduction,
      observe: obs(
        t("Метка движется к материку.", "The marker approaches the continent."),
        t(
          "Белые точки уходят вглубь под сушу.",
          "White dots descend under land.",
        ),
        t(
          "Расплав поднимается над погружающейся плитой.",
          "Melt rises above the sinking plate.",
        ),
      ),
      why: t(
        "Плиты местами сцепляются. Резкий сдвиг вызывает землетрясение. Глубже вода из минералов плиты облегчает плавление мантии над ней. Магма может питать вулканы.",
        "Plates can lock. Sudden slip causes an earthquake. Deeper down, water released by minerals helps the overlying mantle melt. Magma can feed volcanoes.",
      ),
      check: p(
        t("Откуда берётся вода на глубине?", "What supplies water at depth?"),
        [
          t("Из облаков", "Clouds"),
          t("Из минералов плиты", "Minerals in the plate"),
        ],
        1,
        t(
          "Вода может входить в структуру минералов.",
          "Minerals can contain bound water.",
        ),
      ),
      apply: t(
        "По очагам восстанавливают форму плиты. Дату следующего толчка схема не даёт.",
        "Earthquake locations outline the slab. They cannot date the next quake.",
      ),
      takeaway: t(
        "В круговороте вещества дно рождается у хребтов и возвращается в мантию при субдукции.",
        "Seafloor forms at ridges and returns to the mantle by subduction.",
      ),
      link: ["#basic-stress", t("Давление на глубине", "Pressure at depth")],
      source: book(11),
    },
  ];
}
export function minerals(t: T): Lesson[] {
  const { a, p, book, obs } = tools(t);
  return [
    {
      id: "lattice",
      title: t("Порядок в кристалле", "Order in a crystal"),
      concept: t("Минерал и решётка", "Minerals and lattices"),
      question: t(
        "Откуда у каменной соли прямые углы?",
        "Why does rock salt have square corners?",
      ),
      intro: t(
        "Минерал — природное твёрдое вещество с определённым составом и упорядоченным строением. В галите, минерале каменной соли, ионы натрия и хлора чередуются в трёх измерениях.",
        "A mineral is a naturally occurring solid with a defined composition and ordered structure. Halite, the mineral in rock salt, has alternating sodium and chloride ions in three dimensions.",
      ),
      instruction: t(
        "Открывайте срез кристалла по две колонки. Сравните ряды с гранями на фото.",
        "Reveal two columns at a time. Compare rows with the crystal faces in the photo.",
      ),
      predict: p(
        t(
          "Какой ион справа от Na⁺ в этом ряду?",
          "Which ion lies immediately right of Na⁺ in this row?",
        ),
        ["Na⁺", "Cl⁻"],
        1,
        t(
          "Найдите соседей в открытой части.",
          "Look at neighbours in the exposed area.",
        ),
      ),
      stops: [
        t("Пара колонок", "Two columns"),
        t("Четыре", "Four"),
        t("Весь срез", "Full slice"),
      ],
      scene: a.lattice,
      observe: obs(
        t(
          "В начале соседних рядов разные ионы.",
          "Adjacent rows begin with different ions.",
        ),
        t(
          "Через две позиции рисунок повторяется.",
          "The pattern repeats every two positions.",
        ),
        t(
          "В срезе поровну ионов обоих видов.",
          "The slice contains equal counts of the two ions.",
        ),
      ),
      why: t(
        "Такая периодичность характерна для кристалла. Кубическая структура галита объясняет, почему при раскалывании часто получаются прямые углы. Способность раскалываться по ровным плоскостям называют спайностью.",
        "Repeating order is a feature of crystals. Halite’s cubic structure explains its right-angled fragments. Splitting along flat planes is called cleavage.",
      ),
      check: p(
        t(
          "Что унаследует маленький осколок галита?",
          "What does a small halite chip inherit?",
        ),
        [
          t("Порядок ионов", "The order of ions"),
          t("Размер всего кристалла", "The whole crystal’s size"),
        ],
        0,
        t(
          "Мысленно вырежьте квадрат из схемы.",
          "Imagine cutting a square from this diagram.",
        ),
      ),
      apply: t(
        "Спайность помогает различать минералы. Часть граней в природном образце может быть скрыта.",
        "Cleavage helps identify minerals. Some faces may be hidden in natural samples.",
      ),
      takeaway: t(
        "Порядок частиц внутри кристалла влияет на его форму.",
        "The arrangement of particles affects crystal shape.",
      ),
      link: [
        "#atlas-crystal-halite",
        t(
          "Вращать модель спайности галита",
          "Rotate the halite cleavage model",
        ),
      ],
      source: book(2),
    },
    {
      id: "hardness",
      title: t("След на стекле", "Scratch on glass"),
      concept: t("Твёрдость по Моосу", "Mohs hardness"),
      question: t(
        "Как отличить два бесцветных минерала?",
        "How can we tell two colourless minerals apart?",
      ),
      intro: t(
        "Сравним твёрдость — способность сопротивляться царапанию. По шкале Мооса у кальцита 3, у кварца 7. Стекло в опыте имеет твёрдость около 5,5.",
        "Hardness is resistance to scratching. Calcite ranks 3 on the Mohs scale, quartz 7. Our glass is about 5.5.",
      ),
      instruction: t(
        "Смените минерал и посмотрите, останется ли бороздка после удаления порошка.",
        "Change the mineral. Look for a groove after the powder is wiped away.",
      ),
      predict: p(
        t("Кто поцарапает стекло?", "Which mineral will scratch glass?"),
        [t("Кварц", "Quartz"), t("Кальцит", "Calcite")],
        0,
        t("Нужно значение выше 5,5.", "Look for a value above 5.5."),
      ),
      stops: [t("Кальцит", "Calcite"), t("Кварц", "Quartz")],
      scene: a.hardness,
      observe: obs(
        t(
          "После кальцита поверхность гладкая.",
          "The glass stays smooth after calcite.",
        ),
        t("Под кварцем осталась бороздка.", "Quartz leaves a groove."),
      ),
      why: t(
        "Твёрдый минерал царапает более мягкую поверхность. Шкала показывает порядок. Расстояния между ступенями неодинаковы.",
        "A harder mineral scratches a softer surface. The scale ranks minerals. Gaps between ranks are unequal.",
      ),
      check: p(
        t(
          "Образец царапает стекло. Это точно кварц?",
          "A sample scratches glass. Must it be quartz?",
        ),
        [
          t("Да, других вариантов нет", "Yes, only quartz can do this"),
          t("Нужны другие признаки", "We need other properties"),
        ],
        1,
        t(
          "Топаз с твёрдостью 8 тоже царапает стекло.",
          "Topaz at 8 scratches glass too.",
        ),
      ),
      apply: t(
        "В атласе сопоставьте блеск, спайность и черту — цвет порошка. Ценные образцы берегут от царапин.",
        "In the atlas compare lustre, cleavage and streak, the colour of the powder. Avoid scratching valuable specimens.",
      ),
      takeaway: t(
        "Один тест сужает круг кандидатов.",
        "One test narrows the candidate list.",
      ),
      link: [
        "#atlas-lab",
        t("Определить неизвестный минерал", "Identify an unknown mineral"),
      ],
      source: book(2),
    },
    {
      id: "rock-cycle",
      title: t("Судьба зерна кварца", "A quartz grain’s journey"),
      concept: t("Круговорот горных пород", "The rock cycle"),
      question: t(
        "Как часть гранита может превратиться в кварцит?",
        "How could part of a granite become quartzite?",
      ),
      intro: t(
        "Горная порода состоит из одного или нескольких минералов или другого природного материала. Проследим путь вещества через три типа пород.",
        "A rock consists of one or more minerals or other natural material. Follow matter through three rock types.",
      ),
      instruction: t(
        "Двигайтесь по стрелкам от расплава. Сравните, где требуется плавление.",
        "Follow the arrows from the melt. Look for steps that require melting.",
      ),
      predict: p(
        t(
          "Что получится при медленном остывании богатой кремнезёмом магмы в глубине?",
          "What can form when silica-rich magma cools slowly at depth?",
        ),
        [t("Песчаник", "Sandstone"), t("Гранит", "Granite")],
        1,
        t(
          "Гранит сложен сросшимися кристаллами.",
          "Granite contains interlocking crystals.",
        ),
      ),
      stops: [
        t("Расплав", "Melt"),
        t("Остывание", "Cooling"),
        t("Осаждение", "Deposition"),
        t("Нагрев", "Heating"),
      ],
      scene: a.cycle,
      observe: obs(
        t("Магма содержит расплав.", "Magma contains melt."),
        t(
          "Кристаллы выросли в магме. Гранит — магматическая порода.",
          "Crystals grew in magma. Granite is igneous.",
        ),
        t(
          "Разрушение гранита дало песок. Кварцевый песок накопился и сцементировался в осадочную породу.",
          "Granite broke down. Quartz sand accumulated and cemented into sedimentary rock.",
        ),
        t(
          "При нагреве и давлении зёрна перекристаллизовались в метаморфическую породу.",
          "Heat and pressure recrystallised the grains into metamorphic rock.",
        ),
      ),
      why: t(
        "При метаморфизме порода меняется в твёрдом состоянии. Если температура вырастет достаточно, начнётся плавление и появится новая магма.",
        "Metamorphism changes solid rock. If temperature rises enough, melting begins and new magma can form.",
      ),
      check: p(
        t(
          "Какая порода здесь образовалась из осадка?",
          "Which rock here formed from sediment?",
        ),
        [
          t("Гранит", "Granite"),
          t("Кварцит", "Quartzite"),
          t("Песчаник", "Sandstone"),
        ],
        2,
        t(
          "Найдите этап скрепления песчинок.",
          "Find the step that binds sand grains.",
        ),
      ),
      apply: t(
        "В поле геологи ищут следы прошлых процессов. Возможны разные пути, например гранит может сразу испытать метаморфизм.",
        "Geologists look for traces of past processes. Other paths exist. Granite can undergo metamorphism directly.",
      ),
      takeaway: t(
        "Тип породы связан со способом её образования.",
        "Rock type reflects how it formed.",
      ),
      link: ["#atlas-rocks", t("Породы в атласе", "Rocks in the atlas")],
      source: book(3),
    },
    {
      id: "petrography",
      title: t("Под микроскопом", "Under the microscope"),
      concept: t(
        "Петрография и подсчёт точек",
        "Petrography and point counting",
      ),
      question: t(
        "Как измерить долю тёмного минерала, не отделяя его от других?",
        "How can we measure a dark mineral without extracting it?",
      ),
      intro: t(
        "Петрография изучает состав и строение пород. Тонкую пластинку породы, шлиф, рассматривают в микроскоп. На модели каждому минералу соответствует свой цвет.",
        "Petrography studies rock composition and texture. A thin slice of rock is viewed under a microscope. Each colour here represents one mineral.",
      ),
      instruction: t(
        "Добавляйте ряды точек. Считайте красные центры на тёмно-зелёных участках.",
        "Add rows of points. Count red centres on dark green patches.",
      ),
      predict: p(
        t(
          "Если увеличить число точек в четыре раза, что станет с площадью минерала?",
          "If we quadruple the point count, what happens to the mineral area?",
        ),
        [
          t("Останется прежней", "It stays the same"),
          t("Вырастет вчетверо", "It quadruples"),
        ],
        0,
        t("Меняется только сетка.", "Only the grid changes."),
      ),
      stops: [
        t("4 точки", "4 points"),
        t("8 точек", "8 points"),
        t("16 точек", "16 points"),
      ],
      scene: a.petrography,
      observe: obs(
        t(
          "Одна точка из четырёх попала в тёмную область.",
          "One of four points hits dark material.",
        ),
        t("Теперь два попадания из восьми.", "Now two hits out of eight."),
        t(
          "Четыре из шестнадцати. Оценка доли составляет 25 %.",
          "Four of sixteen. The estimated fraction is 25%.",
        ),
      ),
      why: t(
        "Доля попаданий даёт оценку доли площади. Здесь она случайно совпала на трёх шагах. В реальном шлифе при добавлении точек оценка часто меняется.",
        "The hit fraction estimates the area fraction. Here all three estimates happen to agree. On a real slide, estimates often change as points are added.",
      ),
      check: p(
        t("Как лучше проверить результат?", "How should you check the result?"),
        [
          t("Считать только тёмные поля", "Count only dark fields"),
          t("Взять ещё несколько разных полей", "Sample several more fields"),
        ],
        1,
        t(
          "Один участок может оказаться необычным.",
          "One field may be unusual.",
        ),
      ),
      apply: t(
        "Так оценивают минеральный состав гранита. Для определения минералов нужны ещё их оптические свойства.",
        "This helps estimate mineral proportions in granite. Identifying minerals also requires optical properties.",
      ),
      takeaway: t(
        "Точки дают оценку состава исследованного участка.",
        "Point counts estimate the composition of the sampled area.",
      ),
      link: [
        "#atlas-thin",
        t("Изучить реальные шлифы", "Explore real thin sections"),
      ],
      source: book(3),
    },
    {
      id: "rock-id",
      title: t("Узнать песчаник", "Recognising sandstone"),
      concept: t("Описание горной породы", "Describing rock"),
      question: t(
        "Какие следы воды или ветра сохраняет камень?",
        "What traces of water or wind can stone preserve?",
      ),
      intro: t(
        "Сравним фотографии из разных мест на трёх масштабах. Ищем зёрна, связи между ними и рисунок целых пластов.",
        "Compare photographs from different sites at three scales. Look for grains, what binds them, and patterns across whole beds.",
      ),
      instruction: t(
        "От песчинок перейдите к образцу, затем к обнажению — выходу пород на поверхность.",
        "Go from grains to a specimen, then to an outcrop where rock is exposed at the surface.",
      ),
      predict: p(
        t(
          "Где лучше видна форма целых слоёв?",
          "Where can we best see the shape of entire beds?",
        ),
        [
          t("На снимке песчинок", "In a grain close-up"),
          t("В обнажении", "At the outcrop"),
        ],
        1,
        t("Подумайте о размере поля зрения.", "Consider the field of view."),
      ),
      stops: [
        t("Песок", "Sand"),
        t("Образец", "Specimen"),
        t("Обнажение", "Outcrop"),
      ],
      scene: a.rock,
      observe: obs(
        t(
          "Различимы отдельные округлые и угловатые зёрна.",
          "You can distinguish rounded and angular grains.",
        ),
        t(
          "Песчинки держатся вместе. На схеме коричневым показан цемент.",
          "Sand grains hold together. Brown represents cement in the diagram.",
        ),
        t(
          "Внутри пластов видны наклонные прослойки.",
          "Inclined layers appear inside the beds.",
        ),
      ),
      why: t(
        "При движении песчаной ряби зёрна скатываются по склонам. Так возникает косая слоистость. Позже минералы из воды могут скрепить песок.",
        "As ripples migrate, grains tumble down slopes, forming cross bedding. Later, minerals from water can bind sand together.",
      ),
      check: p(
        t(
          "Какой признак поддерживает определение «песчаник»?",
          "Which feature supports identifying sandstone?",
        ),
        [
          t("Скреплённые песчинки", "Bound sand grains"),
          t("Один лишь рыжий цвет", "Red colour alone"),
        ],
        0,
        t(
          "Вспомните размер частиц и их связи.",
          "Recall the grain size and bonding.",
        ),
      ),
      apply: t(
        "Наклон прослоек помогает оценить направление переноса. Для различения ветра и воды нужны дополнительные признаки.",
        "Inclined layers help estimate transport direction. More evidence is needed to distinguish wind from water.",
      ),
      takeaway: t(
        "Зёрна помогают назвать породу, слои — понять её историю.",
        "Grains help name a rock. Bedding reveals its history.",
      ),
      link: [
        "#specimen",
        t("Изучить песчаник в лаборатории", "Investigate sandstone in the lab"),
      ],
      source: book(6),
    },
  ];
}
