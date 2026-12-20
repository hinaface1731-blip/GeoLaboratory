import { chapters, topics, sources } from "./curriculum";
import "./notebook.css";
type T = (a: string, b: string) => string;
const readings = [
  [
    "earth",
    "Как отличить смещение от шума?|How can we tell bias from noise?",
    "На карте одна и та же точка может иметь две разные пары координат. Координаты зависят от начала отсчёта, ориентации осей, единиц и системы привязки. Прежде чем объединять профили, найдите общий ориентир. Если известны только расстояния вдоль маршрута, пометьте их как локальную координату. Перевод в широту и долготу без привязки создаёт ложную точность.|One point on a map can have two different coordinate pairs. Coordinates depend on origin, axis orientation, units and reference system. Identify a common landmark before merging profiles. If you only know distance along the traverse, treat it as a local coordinate. Converting it into latitude and longitude without a tie creates false precision.",
    "Пусть отсчёт yᵢ = g + b + εᵢ. Здесь g — искомая аномалия, b — общий сдвиг, εᵢ — случайная ошибка. Разность двух отсчётов в одной точке уничтожает g и b одновременно. Поэтому отличная повторяемость сама по себе ничего не говорит о величине сдвига. Если ошибки соседних отсчётов связаны, в дисперсию среднего входят и ковариации.|Write a reading as yᵢ = g + b + εᵢ. Here g is the anomaly of interest, b a shared offset and εᵢ random error. Differencing two readings at one station cancels both g and b. Excellent repeatability alone says nothing about bias. If nearby errors are correlated, the variance of the mean also contains covariances.",
    "Для n отсчётов с одинаковой дисперсией σ² и одинаковой попарной корреляцией r получается Var(ȳ) = σ²[1 + (n−1)r]/n. Возьмём 16 повторов, σ = 12 мкГал и r = 0,2. Вместо 3 мкГал для независимых измерений получим 6 мкГал. Чтобы проверить дрейф, вернитесь на опорную точку в конце маршрута и сравните показания во времени.|For n readings with equal variance σ² and common pairwise correlation r, Var(ȳ) = σ²[1 + (n−1)r]/n. With 16 repeats, σ = 12 µGal and r = 0.2, the standard error becomes 6 µGal instead of the independent 3 µGal. To investigate drift, reoccupy a base at the end of the traverse and compare readings over time.",
    "На полигоне выберите x = 275 м. Переведите аномалию в мкГал. Сравните её с обеими оценками случайной ошибки. Почему это ещё не доказывает правильность геологической модели?|Choose x = 275 m in the default basin. Convert the anomaly to µGal and compare it with both error estimates. Why does this still not establish the geological model?",
  ],
  [
    "earth",
    "Как читать разрез назад во времени?|How do we read a section backwards in time?",
    "Начните с самой молодой поверхности и двигайтесь вниз. В нормальной последовательности верхний слой моложе нижнего, но опрокинутая складка меняет порядок. Тогда полезны признаки верха слоя, например убывание размера зёрен вверх в нормально градуированной толще. Возраст пересекающего разлома устанавливают по самому молодому смещённому и самому древнему перекрывающему горизонту.|Start at the youngest surface and work down. Upper beds are younger in an upright succession, but an overturned fold reverses the order. Look for way-up evidence such as upward fining in a normally graded bed. Bracket fault age between the youngest displaced horizon and the oldest undisturbed cover.",
    "В модели сначала отложился песок. Затем кровля и подошва изогнулись вместе. Восточный блок опустился. Эрозия срезала часть пласта, гравий заполнил возникший рельеф. При восстановлении удалите покров, продолжите срезанные маркеры, компенсируйте смещение и только затем распрямите складку. Утраченная часть остаётся гипотезой.|In the model sand was deposited first. The roof and base then folded together. The eastern block dropped. Erosion cut into the bed and gravel filled relief. To restore the section, remove cover, extend truncated markers, undo displacement and then unfold. The erased part remains hypothetical.",
    "При x = 275 м основание песчаника лежит примерно на 75,93 м, кровля на 38,18 м. Сохранилось 37,75 м из исходных 64 м. Если предположить, что мощность при осадконакоплении менялась, тот же интервал можно объяснить меньшим размывом. Для проверки нужны корреляция маркеров по обе стороны разлома и данные о фациях.|At x = 275 m the sandstone base lies near 75.93 m and its top near 38.18 m. About 37.75 m remains of the original 64 m. If depositional thickness varied, the same interval could require less erosion. Test this by correlating markers across the fault and comparing facies.",
    "Зафиксируйте исходную модель. Обнулите смещение блока. Сравните глубины и Δg на западе. Объясните, почему локальная колонка может не измениться, хотя изменяется поле.|Pin the default model and remove the downthrow. Compare depths and Δg in the west. Explain why the local column can stay unchanged while gravity responds.",
  ],
  [
    "earth",
    "Может ли вода скрыть цементацию?|Can water mask cementation?",
    "Рассмотрите 1 м³ породы. В исходном песке 0,66 м³ кварца и 0,34 м³ пор. Цемент занимает часть объёма пор. В насыщенной породе уменьшение объёма воды и добавление кальцита увеличивают массу. Одновременно уменьшается сечение связанных путей электрического тока.|Consider a cubic metre of rock. The initial sand contains 0.66 m³ quartz and 0.34 m³ pores. Cement occupies part of the pore space. In saturated rock replacing water with calcite raises mass. It also reduces the cross section of connected current paths.",
    "Если цемента стало на 6 процентных пунктов больше, оценка приращения плотности до реакции равна 0,06 × (2710 − 1000) = 102,6 кг/м³. По закону Арчи для сохранения сопротивления при переходе от φ = 0,27 к 0,21 проводимость воды должна возрасти в (0,27/0,21)² ≈ 1,65 раза. Этот вывод использует m = 2 и полное насыщение.|Six extra percentage points of cement increase pre-reaction density by 0.06 × (2710 − 1000) = 102.6 kg/m³. Archie’s law requires water conductivity to rise by (0.27/0.21)² ≈ 1.65 to preserve resistivity as φ drops from 0.27 to 0.21. This uses m = 2 and full saturation.",
    "Реакция с CO₂ переводит кальцит в раствор. На моль Ca²⁺ образуется два моля HCO₃⁻. Баланс заряда необходим, но он не определяет равновесную концентрацию. В модели задана степень превращения. Чтобы предсказывать её во времени, понадобятся начальные и граничные условия, кинетика и уравнение переноса.|Reaction with CO₂ transfers calcite to solution. Each mole of Ca²⁺ produces two moles of HCO₃⁻. Charge balance is necessary but cannot determine equilibrium concentration. The model prescribes reaction extent. Predicting it through time would require initial and boundary conditions, kinetics and a transport equation.",
    "Зафиксируйте базовую модель, задайте 13 % цемента и подберите смесь. Запишите Δg и ρₐ для шага 100 м. Какое независимое измерение вы сделаете на керне?|Pin the baseline, set 13% cement and match the water mix. Record Δg and apparent resistivity at 100 m spacing. Which independent core measurement would you add?",
  ],
  [
    "seismic",
    "Когда приходит головная волна?|When does a head wave arrive?",
    "В верхнем слое одновременно существуют несколько путей. Прямая волна идёт со скоростью V₁. Отражённый луч проходит через границу в смысле зеркальной геометрии, оставаясь в верхнем слое. Для головной волны часть пути проходит вдоль быстрой границы. За выигрыш в скорости приходится платить дополнительным путём до границы и обратно.|Several paths coexist. The direct wave travels at V₁. The reflected path stays in the upper layer and can be constructed with a mirror image. A head wave spends part of its path along the faster interface. It gains speed at the cost of travelling down to the interface and back.",
    "При h = 30 м, V₁ = 1500 м/с и V₂ = 3000 м/с критический угол равен 30°. Головная волна возможна с 2h tan i ≈ 34,64 м. Её годограф t = x/V₂ + 2h cos i/V₁. Пересечение с прямой t = x/V₁ даёт x ≈ 103,92 м. Это два разных расстояния.|For h = 30 m, V₁ = 1500 m/s and V₂ = 3000 m/s the critical angle is 30°. A head wave is possible from 2h tan i ≈ 34.64 m. Its travel time is t = x/V₂ + 2h cos i/V₁. Intersecting the direct arrival t = x/V₁ gives x ≈ 103.92 m. These are distinct offsets.",
    "На 100 м прямая волна приходит через 66,67 мс, головная через 67,97 мс. На 120 м порядок меняется — 80 и 74,64 мс соответственно. Если профиль закончится у 100 м, первые вступления слабо ограничат свойства основания. При интерпретации проверьте апертуру до выбора сложной модели.|At 100 m direct and head waves arrive at 66.67 and 67.97 ms. At 120 m the order reverses with 80 and 74.64 ms respectively. If a line ends at 100 m, first arrivals poorly constrain basement properties. Check aperture before selecting a complex model.",
    "Увеличьте глубину до 60 м и оцените новое расстояние обгона до запуска инверсии. Сколько станций осталось на дальней ветви при шаге 10 м до 240 м включительно?|Increase depth to 60 m and predict the crossover before inversion. How many stations remain on the far branch at 10 m spacing out to 240 m inclusive?",
  ],
  [
    "mission-void",
    "Какой параметр видит гравиметр?|What does a gravimeter resolve?",
    "Вертикальное притяжение сферы с контрастом плотности Δρ равно GΔM z/(x²+z²)³ᐟ² с точностью до перевода единиц. Избыточная масса ΔM = 4πR³Δρ/3. Внешняя точка измерения не чувствует, как масса распределена по радиусу при сферической симметрии.|Vertical attraction from a sphere of density contrast Δρ is GΔM z/(x²+z²)³ᐟ² before unit conversion. Excess mass is ΔM = 4πR³Δρ/3. Exterior measurements cannot resolve radial mass distribution under spherical symmetry.",
    "Сравните пустоту радиусом 18 м, Δρ = −2400 кг/м³, и нарушенную породу радиусом 27 м. Чтобы сохранить массу, уменьшите модуль контраста в (27/18)³ раза. Получится примерно −711,11 кг/м³. При глубине центра 45 м обе аномалии над центром составляют −0,19324 мГал.|Compare a void of radius 18 m and Δρ = −2400 kg/m³ with disturbed rock of radius 27 m. Preserve mass by reducing contrast magnitude by (27/18)³ to approximately −711.11 kg/m³. At 45 m centre depth both anomalies peak in magnitude at −0.19324 mGal.",
    "Шум делает кривые разных реализаций визуально непохожими. При сравнении с одними и теми же данными две эквивалентные модели имеют равные невязки. Бурение через центр пересечёт верхнюю границу на глубине 27 или 18 м. Второе измерение той же природы не всегда приносит новую информацию.|Noise makes different realizations appear distinct. Against the same data the two equivalent models have equal misfit. A borehole through the centre hits the upper boundary at 27 or 18 m. Another measurement of the same physical field may add no new information.",
    "Найдите вероятный центр по профилю. Запишите обе допустимые модели перед бурением. Сравните прогнозы с интервалом в отчёте.|Locate the likely centre along the profile. Write down both viable models before drilling. Compare your predictions with the reported intercept.",
  ],
  [
    "ves",
    "Когда инверсия не единственна?|When is inversion nonunique?",
    "Наблюдаемая кривая ВЭЗ отражает распределение токов во всей толще. Для тонкого проводящего прослоя ток течёт преимущественно вдоль него. Отношение толщины к удельному сопротивлению S = h/ρ характеризует продольную проводимость в сименсах. При слабом вертикальном разрешении S может быть определено лучше отдельных h и ρ.|A sounding curve depends on current throughout the section. In a thin conductive bed current tends to flow along bedding. Thickness divided by resistivity gives longitudinal conductance S = h/ρ in siemens. With limited vertical resolution S can be better constrained than either h or ρ.",
    "Сравните 5 м при 10 Ом·м и 10 м при 20 Ом·м. Оба значения S равны 0,5 См. Сходство кривых зависит от вмещающих пород и диапазона разносов. Для тонкого высокоомного прослоя полезна другая комбинация — поперечное сопротивление T = hρ.|Compare 5 m at 10 Ω·m and 10 m at 20 Ω·m. Both give S = 0.5 S. Similarity of responses depends on the surrounding layers and spacing range. A thin resistive bed calls for a different combination, transverse resistance T = hρ.",
    "Сначала сравните рассчитанные кривые с уровнем ошибок. Затем проверьте, нет ли систематического остатка одного знака на соседних разносах. Малый RMS может скрывать такую структуру. Сохраните несколько решений, запишите допущения и предложите наблюдение, которое меняется между ними.|First compare predicted curves with the error level. Then look for a run of same-sign residuals at neighbouring spacings. A small RMS can hide this structure. Retain several solutions, document assumptions and propose an observation that differs between them.",
    "В лаборатории ВЭЗ сопоставьте два запуска на одном наборе наблюдений. Сравните h₂, ρ₂ и S. Что изменится, если независимо определить глубину подошвы?|Compare two VES runs on one data set. Contrast h₂, ρ₂ and S. What changes if an independent measurement constrains base depth?",
  ],
  [
    "ert",
    "Что означает размерность 2,5D?|What does 2.5D mean?",
    "Порода меняется вдоль профиля x и с глубиной z, но сохраняется вдоль простирания y. Точечный электрод возбуждает трёхмерный ток. Замена его бесконечной линией меняет геометрическое расхождение. Поэтому в лаборатории преобразуется только координата y, сохраняя точечный источник.|Rock varies along profile x and depth z but is invariant along strike y. A point electrode drives three-dimensional current. Replacing it by a line changes geometrical spreading. The lab transforms only y, retaining point-source physics.",
    "После преобразования Фурье уравнение для каждого волнового числа k имеет вид −div(σ grad Uₖ) + k²σUₖ = qₖ в плоскости x,z. Соседние узлы обмениваются током. Для заданного k матрица не зависит от положения электрода, поэтому одну факторизацию можно применить к 13 правым частям. Обратное интегрирование возвращает потенциалы на профиле.|After Fourier transformation each wavenumber k satisfies −div(σ grad Uₖ) + k²σUₖ = qₖ in the x,z plane. Neighbouring nodes exchange current. For fixed k the matrix is independent of electrode position, so one factorization serves 13 right-hand sides. Inverse integration returns profile potentials.",
    "Для Веннера ρₐ = 2πa ΔU/I. При 13 электродах и шаге в n интервалов допустимы 13−3n начальных позиций. Сумма 10 + 7 + 4 + 1 даёт 22 точки. Псевдоразрез размещает их по центру установки и n. Картину пространственного сопротивления получают только после выбора параметризации и решения обратной задачи.|For Wenner ρₐ = 2πa ΔU/I. With 13 electrodes separated by n intervals, there are 13−3n valid starting positions. Adding 10 + 7 + 4 + 1 yields 22 points. A pseudosection locates each by midpoint and n. Spatial resistivity estimates require a parameterization and inversion.",
    "Задайте блоку 100 Ом·м, как у фона. Запустите инверсию. Почему координаты лучших решений могут отличаться при одинаковой невязке?|Set the block to the background value of 100 Ω·m. Run inversion. Why can best-fit locations differ at identical misfit?",
  ],
  [
    "mission-water",
    "Что добавляет второй метод?|What does a second method add?",
    "Предположим, что несколько гипотез заранее равновероятны. Для независимых нормальных ошибок с известными стандартными отклонениями вероятность данных при модели убывает как exp(−χ²/2). Разделите каждый вес на сумму весов. Вычитание наименьшего χ² перед вычислением экспоненты сохраняет отношения и предотвращает потерю всех весов при больших невязках.|Suppose several hypotheses are equally likely a priori. For independent normal errors of known standard deviation, likelihood scales as exp(−χ²/2). Divide each weight by their sum. Subtracting minimum χ² before exponentiating preserves ratios and prevents all weights from underflowing for large misfits.",
    "При двух кандидатах и разности χ² = 2 отношение весов равно e. Получаются примерно 73 и 27 %. Это условная оценка внутри заданного списка. Если реальная геометрия в него не попала, один кандидат всё равно может получить почти 100 %. Проверьте абсолютные остатки и пространственную структуру ошибок.|With two candidates and Δχ² = 2 the weight ratio is e, or approximately 73% and 27%. This is conditional on the listed candidates. Even if the real geometry is absent, one candidate may get nearly 100%. Check absolute residuals and spatial error patterns.",
    "Для каждого возможного измерения сравните прогнозы двух оставшихся моделей в единицах σ. Разность в пять стандартных отклонений обычно информативнее разности в одну десятую. Учтите стоимость, общую систематику и зависимость каналов от одних и тех же параметров. Одинаковые электрические отклики могут соответствовать разным плотностям.|For each possible measurement compare the two surviving predictions in units of σ. A five-standard-deviation separation is usually more informative than a tenth. Consider cost, common bias and dependence on shared parameters. Similar electrical responses can coexist with different densities.",
    "Начните с ВЭЗ. Выберите между повтором, МТ и Δg. Обоснуйте решение до следующего замера, затем сравните вероятности и проверьте одну модель скважиной.|Start with VES. Choose a repeat, MT or gravity. Justify your choice before acquiring the next reading, then compare probabilities and test one model by drilling.",
  ],
];
export function notebook(main: HTMLElement, t: T, index: number) {
  const tr = (s: string) => {
    const [ru, en] = s.split("|");
    return t(ru, en);
  };
  const [lab, q, ...body] = readings[index],
    d = topics.slice(6 * index, 6 * index + 6);
  const key = "geolab-notes/1/" + index;
  document.title = tr(q) + " · GeoLab";
  main.innerHTML = `<article class="wrap notebook"><div class="studyTrail"><a href="#learn">← ${t("Карта курса", "Course map")}</a><span>${tr(chapters[index])}</span></div>
 <small><i></i>${t("Разбор", "Case study")} · 0${index + 1}</small><h1>${tr(q)}</h1>
 <div class="readerGrid"><section>${body
   .slice(0, 3)
   .map(
     (text, i) =>
       `${i ? "<h2>" + [t("Наблюдение", "Observation"), t("Модель", "Model"), t("Проверка", "Test")][i] + "</h2>" : ""}<p>${tr(text)}</p>`,
   )
   .join("")}
 <div class="fieldTask"><small>${t("Самостоятельная работа", "Your experiment")}</small><p>${tr(body[3])}</p><a class="primary" href="#${lab}">${t("К эксперименту", "Run experiment")} →</a></div>
 <label for="notes">${t("Моя гипотеза, измерения и вывод", "My hypothesis, measurements and conclusion")}</label><textarea id="notes" maxlength="6000" rows="7"></textarea>
 <div class="studyActions"><button id="writeNotes">↓ ${t("Мои записи", "My notes")} TXT</button><span id="saved" role="status"></span></div>
 <div class="studyTrail"><a href="#learn">← ${t("Карта курса", "Course map")}</a><a href="${index === 7 ? "#exam-1" : "#chapter-" + (index + 2)}">${index === 7 ? t("Итоговая работа", "Final assessment") : tr(chapters[index + 1])} →</a></div>
 </section><div class="related"><small>${t("Занятия", "Lessons")}</small>${d.map((v, i) => `<a href="#study-${v.id}">0${i + 1} · ${tr(v.title)}</a>`).join("")}
 <small>${t("Источники", "Sources")}</small>${[...new Set(d.map((v) => v.source))].map((k) => `<a href="${sources[k][1]}" target="_blank" rel="noopener noreferrer">${sources[k][0]} →</a>`).join("")}</div></div></article>`;
  const field = main.querySelector<HTMLTextAreaElement>("#notes")!;
  field.value = localStorage.getItem(key) ?? "";
  field.oninput = () => {
    const status = main.querySelector<HTMLElement>("#saved")!;
    try {
      localStorage.setItem(key, field.value);
      status.textContent = t("Сохранено в браузере", "Saved in this browser");
    } catch {
      status.textContent = t(
        "Нет места. Скачайте TXT.",
        "Storage full. Download TXT.",
      );
    }
  };
  main.querySelector<HTMLButtonElement>("#writeNotes")!.onclick = () => {
    const content = readings
      .map(
        ([, q], i) =>
          tr(q) +
          "\n" +
          (i === index
            ? field.value
            : (localStorage.getItem("geolab-notes/1/" + i) ?? "")),
      )
      .join("\n\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "GeoLab-notes.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
