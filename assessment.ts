import { topics, exercise, assess, chapters, sources } from "./curriculum";
import "./assessment.css";
type T = (a: string, b: string) => string;
// Correct interpretation is first in source order. Permute for each assignment.
const cases = [
  [
    "sampling",
    "Все измерения высоты привязаны к одному ошибочному реперу. Что поможет обнаружить смещение?|All elevations share one faulty benchmark. How can you detect the shift?",
    "Независимый репер|An independent benchmark",
    "Больше повторов на той же базе|More repeats on that base",
    "Дополнительный знак после запятой|Another decimal place",
    "Общая ошибка сохраняется в среднем и может не проявиться в разбросе.|A common bias survives averaging and may be invisible in the scatter.",
  ],
  [
    "dip",
    "В двух скважинах одинаковый вертикальный интервал. Где истинная мощность меньше?|Two vertical holes show equal intercepts. Where is true thickness smaller?",
    "В более крутом пласте|In the steeper bed",
    "В горизонтальном пласте|In the horizontal bed",
    "Всегда одинакова|Always the same",
    "Истинный интервал измеряется по нормали. Для вертикального ствола множитель cos δ падает с ростом угла.|True thickness is measured normal to bedding. For a vertical hole cos δ decreases as dip increases.",
  ],
  [
    "archie",
    "После цементации сопротивление насыщенного песчаника почти не изменилось. Какой процесс мог компенсировать потерю пор?|Saturated sandstone resistivity barely changed after cementation. Which process could offset pore loss?",
    "Рост проводимости воды|Higher water conductivity",
    "Снижение солёности при прочих равных|Lower salinity alone",
    "Осушение части пор|Drainage of some pores",
    "Для чистой насыщенной породы σ = σw φ². Падение φ компенсируется ростом σw. Сопоставьте образцы по плотности.|For clean saturated rock σ = σw φ². Higher σw can offset lower φ. Compare densities.",
  ],
  [
    "moveout",
    "Граница горизонтальна. При одинаковой скорости время отражения при нулевом разносе увеличилось. Что изменилось?|With a horizontal interface and constant velocity, zero-offset reflection time increased. What changed?",
    "Граница глубже|The interface is deeper",
    "Граница выше|The interface is shallower",
    "Вырос только разнос|Only offset increased",
    "При нулевом разносе t₀ = 2h/v. Без известной скорости ответ перестал бы быть единственным.|At zero offset t₀ = 2h/v. Without known velocity the answer would no longer be unique.",
  ],
  [
    "sphere",
    "Две сферы имеют общий центр и равную избыточную массу. Чем различить их радиусы?|Two concentric spheres have equal excess mass. How can you tell their radii apart?",
    "Бурением через центр|Drill through the centre",
    "Более частой внешней грависъёмкой|Denser exterior gravity stations",
    "Съёмкой выше поверхности|An elevated gravity survey",
    "Внешнее поле зависит от массы и положения центра. Скважина пересечёт границы на разных глубинах.|The exterior field depends on mass and centre. Drilling intersects the boundaries at different depths.",
  ],
  [
    "misfit",
    "Две точки имеют одинаковую абсолютную невязку. Какая сильнее влияет на χ²?|Two data have equal absolute residuals. Which matters more for χ²?",
    "С меньшей σ|The one with smaller σ",
    "С большей σ|The one with larger σ",
    "Вес одинаков|Equal weights",
    "Вклад равен квадрату невязки, делённому на дисперсию. Уменьшение σ вдвое повышает вклад вчетверо.|The squared residual is divided by variance. Halving σ quadruples its contribution.",
  ],
  [
    "fourier",
    "Частота дискретизации 100 Гц. Какую частоту имитирует косинус 70 Гц при нулевой начальной фазе?|Sampling rate is 100 Hz. Which frequency aliases a zero-phase 70 Hz cosine?",
    "30 Hz",
    "35 Hz",
    "50 Hz",
    "В точках отсчёта cos(2π·0,7n) = cos(2πn−2π·0,3n). Фильтр нужен до оцифровки.|At sample times cos(2π·0.7n) = cos(2πn−2π·0.3n). Filtering must precede sampling.",
  ],
  [
    "joint",
    "Оценки глубины 40 ± 5 м и 70 ± 5 м независимы. Совместный минимум χ² = 18 при одной степени свободы. Что делать?|Independent estimates are 40 ± 5 m and 70 ± 5 m. Joint minimum χ² is 18 for one degree of freedom. What next?",
    "Проверить привязку границ и ошибки|Check horizon ties and errors",
    "Считать 55 м точной истиной|Treat 55 m as exact",
    "Убрать точку без диагностики|Drop a datum without diagnosis",
    "Компромисс с большой невязкой требует проверки предпосылок. При двух наблюдениях и одном общем параметре остаётся одна степень свободы.|A poor compromise calls for checking assumptions. Two data and one shared parameter leave one degree of freedom.",
  ],
];
const local = (t: T) => (v: string) => {
  const [a, b] = v.split("|");
  return b ? t(a, b) : a;
};
export function library(main: HTMLElement, t: T) {
  const tr = local(t);
  document.title = t("Библиотека", "Library") + " · GeoLab";
  main.innerHTML = `<article class="wrap desk"><a href="#learn">← ${t("Карта курса", "Course map")}</a><h1>${t("Библиотека", "Library")}</h1><p>${t("Открытые книги, справочные таблицы и научная документация. Ссылки на внешние материалы требуют сети.", "Open books, reference tables and scientific documentation. External reading requires a connection.")}</p>
 <div class="readingList">${Object.entries(sources)
   .map(
     ([k, [name, url]]) =>
       `<section><a href="${url}" target="_blank" rel="noopener noreferrer">${name} →</a><div>${topics
         .filter((d) => d.source === k)
         .map((d) => `<a href="#study-${d.id}">${tr(d.title)}</a>`)
         .join("")}</div></section>`,
   )
   .join("")}</div></article>`;
}
export function assessment(main: HTMLElement, t: T, slug: string) {
  const tr = local(t);
  const seed = Number(/^exam-(\d{1,4})$/.exec(slug)?.[1] ?? 1);
  const key = "geolab-exam/1/" + seed;
  const items = cases.map(([id, question, a, b, c, explain], i) => {
    const topic = topics.find((d) => d.id === id)!;
    const ex = exercise(topic, seed);
    const choices = [a, b, c];
    const first = (seed * 13 + i * 5 + Math.floor(seed / (i + 2))) % 3;
    const order = [first, (first + 1) % 3, (first + 2) % 3];
    return { topic, ex, order, choices, question, explain };
  });
  document.title = t("Итоговая работа", "Final assessment") + " · GeoLab";
  main.innerHTML = `<article class="wrap desk"><a href="#learn">← ${t("Карта курса", "Course map")}</a>
 <h1>${t("Итоговая работа", "Final assessment")}</h1>
 <p>${t("Восемь разделов. В каждом по одному баллу за расчёт и за интерпретацию. Допуск 0,5 %. Ответы сохраняются локально. Можно вернуться к работе после перерыва.", "Eight chapters. Each calculation and interpretation earns one point. Tolerance is 0.5%. Answers are saved locally so you can resume later.")}</p>
 <div class="variant"><label>${t("Вариант", "Variant")} <input type="number" id="examSeed" min="0" max="9999" step="1" value="${seed}" required></label>
 <a id="examLink" href="#exam-${seed}">${t("Открыть вариант", "Open variant")} →</a>
 <button id="shareExam">${t("Скопировать ссылку", "Copy link")}</button></div>
 <p id="shareNote" role="status"></p>
 <details><summary>${t("Преподавателю", "For instructors")}</summary><p>${t("Выберите номер от 0 до 9999. Одинаковая версия приложения и номер дают те же исходные данные и порядок ответов. Для автономной работы передайте файл и номер. Попросите приложить отчёт JSON и обоснование одной альтернативной гипотезы из полевой задачи. Это тренировка с открытой проверкой.", "Choose a number from 0 to 9999. The same app version and number reproduce the inputs and option order. Offline, distribute the file and number. Ask for the JSON report and justification of an alternative field hypothesis. This is open-feedback practice.")}</p></details>
 <form id="examForm">${items
   .map(
     (
       { topic: d, ex, choices, question, order },
       i,
     ) => `<section><small>0${i + 1} · ${tr(chapters[i])}</small>
 <div class="examPair"><div><h2>${tr(d.title)}</h2><p>${tr(d.intro)}</p><p>${tr(d.x)} = ${ex.task}</p>
 <label>${tr(d.y)} <input inputmode="decimal" maxlength="42" name="value${i}" required></label></div>
 <fieldset><legend>${tr(question)}</legend>${order.map((j) => `<label><input type="radio" name="case${i}" value="${j}" required> ${tr(choices[j])}</label>`).join("")}</fieldset></div><div class="reason" hidden></div></section>`,
   )
   .join("")}
 <div class="studyActions"><button class="primary" id="markExam">${t("Проверить работу", "Grade assessment")}</button><button type="button" id="examDownload" hidden>↓ JSON</button></div><h2 id="score" role="status"></h2></form>
 <a href="#mission-water">${t("Применить знания в поле", "Apply your knowledge in the field")} →</a></article>`;
  const get = (id: string) => main.querySelector<HTMLElement>("#" + id)!;
  const form = get("examForm") as HTMLFormElement;
  const number = get("examSeed") as HTMLInputElement;
  const link = get("examLink") as HTMLAnchorElement;
  number.oninput = () => {
    link.hidden = !number.validity.valid;
    link.href = "#exam-" + number.valueAsNumber;
    (get("shareExam") as HTMLButtonElement).disabled = link.hidden;
    get("shareNote").textContent = "";
  };
  get("shareExam").onclick = async () => {
    const url = link.href;
    try {
      await navigator.clipboard.writeText(url);
      get("shareNote").textContent = t(
        "Ссылка скопирована. Для локальной сборки передайте также файл.",
        "Link copied. For local builds, include the file too.",
      );
    } catch {
      get("shareNote").textContent = url;
    }
  };
  try {
    const draft = JSON.parse(localStorage.getItem(key) ?? "{}");
    for (const el of form.querySelectorAll<HTMLInputElement>("input")) {
      const v = draft[el.name];
      if (typeof v !== "string") continue;
      if (el.type === "radio") el.checked = v === el.value;
      else el.value = v.slice(0, 42);
    }
  } catch {
    /* Ignore malformed drafts. */
  }
  form.oninput = () => {
    get("score").textContent = "";
    get("examDownload").hidden = true;
    form
      .querySelectorAll<HTMLElement>(".reason")
      .forEach((el) => (el.hidden = true));
    localStorage.setItem(
      key,
      JSON.stringify(Object.fromEntries(new FormData(form))),
    );
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const answers = new FormData(form);
    const report = items.map(({ topic, ex, choices, explain, question }, i) => {
      const input = String(answers.get("value" + i)),
        choice = Number(answers.get("case" + i));
      const calc = assess(input, ex.answer) === "correct",
        reason = choice === 0;
      const el = form.querySelectorAll<HTMLElement>(".reason")[i];
      el.hidden = false;
      el.innerHTML = `<strong>${Number(calc) + Number(reason)} / 2</strong> · ${calc ? "✓" : "×"} ${tr(topic.y)} = ${Number(ex.answer.toPrecision(5))} · ${topic.formula}<p>${reason ? "✓" : "×"} ${tr(explain)}</p><a href="#study-${topic.id}~${seed}">${t("Разбор расчёта", "Review calculation")} →</a>`;
      return {
        id: topic.id,
        task: ex.task,
        input,
        expected: ex.answer,
        calc,
        question: tr(question),
        choice: tr(choices[choice]),
        reason,
      };
    });
    const total = report.reduce(
      (a, b) => a + Number(b.calc) + Number(b.reason),
      0,
    );
    get("score").textContent =
      t("Результат", "Score") + " · " + total + " / 16";
    get("examDownload").hidden = false;
    get("examDownload").onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify(
              { format: "geolab-exam/1", seed, total, report },
              null,
              2,
            ),
          ],
          { type: "application/json" },
        ),
      );
      a.download = "GeoLab-exam-" + seed + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  };
}
