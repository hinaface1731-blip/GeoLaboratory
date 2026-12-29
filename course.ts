import { hint, sensitivity } from "./src/education/feedback";
import {basicMap,basicsLink,playSweep,prerequisite} from "./basicView";
import { sketch } from "./studySketch";
import {
  topics,
  chapters,
  sources,
  exercise,
  assess,
  type Topic,
} from "./curriculum";
import "./course.css";
type T = (a: string, b: string) => string;
type RecordItem = {
  attempts: number;
  passed: number;
  due: number;
  last: number;
  seed: number;
};
const storage = "geolab-study/1";
const blank = (): RecordItem => ({
  attempts: 0,
  passed: 0,
  due: 0,
  last: 0,
  seed: 0,
});
function history() {
  const progress: Record<string, RecordItem> = {};
  try {
    const raw = JSON.parse(localStorage.getItem(storage) ?? "{}");
    for (const { id } of topics) {
      const r = raw[id];
      if (
        r &&
        Object.keys(blank()).every(
          (k) => Number.isSafeInteger(r[k]) && r[k] >= 0 && r[k] < 1e14,
        )
      )
        progress[id] = r;
    }
  } catch {
    /* Discard corrupt local progress. */
  }
  return progress;
}
const f = (v: number) => Number(v.toPrecision(5)).toString();
const num = (v: number) => String(v).padStart(2, "0");
const split = (t: T) => (text: string) => {
  const [a, b] = text.split("|");
  return b ? t(a, b) : a;
};
function route(id: string, seed?: number) {
  return "#study-" + id + (seed === undefined ? "" : "~" + seed);
}
export function resume(t: T) {
  const h = history(),
    tr = split(t);
  const completed = topics.filter((d) => h[d.id]?.passed);
  const next =
    topics.find((d) => h[d.id]?.due && h[d.id].due <= Date.now()) ??
    topics.find((d) => !h[d.id]?.passed) ??
    topics[0];
  return {
    next,
    link: route(next.id),
    name: tr(next.title),
    input: tr(next.x),
    output: tr(next.y),
    count: completed.length,
    total: topics.length,
  };
}
const terms = [
  [
    "ВЭЗ",
    "VES",
    "Вертикальное электрическое зондирование",
    "Vertical electrical sounding",
  ],
  ["ЭРТ", "ERT", "Электротомография", "Electrical resistivity tomography"],
  ["ВП", "IP", "Вызванная поляризация", "Induced polarization"],
  [
    "ЗС",
    "TEM / TDEM",
    "Зондирование становлением поля",
    "Transient electromagnetics",
  ],
  ["МТЗ", "MT", "Магнитотеллурическое зондирование", "Magnetotellurics"],
  [
    "АМТЗ",
    "AMT",
    "Аудиомагнитотеллурическое зондирование",
    "Audio-frequency magnetotellurics",
  ],
  ["ГК", "GR", "Гамма-каротаж", "Natural gamma-ray log"],
  [
    "ОГТ",
    "CMP",
    "Общая глубинная точка для горизонтального отражателя",
    "Common midpoint for a horizontal reflector",
  ],
];
export function catalogue(
  main: HTMLElement,
  t: T,
  path: string,
  classic: string,
  done: number,
) {
  const tr = split(t),
    h = history(),
    r = resume(t);
  const pending = topics.filter(
    (d) => h[d.id]?.due && h[d.id].due <= Date.now(),
  );
  const block = (i: number) => topics.slice(i * 6, i * 6 + 6);
  const list = (i: number) =>
    block(i)
      .map(
        (d, j) =>
          `<a class="unitLink" href="${route(d.id)}"><span>${h[d.id]?.passed ? "✓" : num(i * 6 + j + 1)}</span><div>${tr(d.title)}<em>${tr(d.x)} → ${tr(d.y)}</em></div><span>→</span></a>`,
      )
      .join("");
  main.innerHTML = path+`<div class="academy"><section class="acPractice wrap">
 ${path?`<h2>${t('Практикум','Practice')}</h2>`:`<a href="#learn">← ${t('Карта обучения','Learning path')}</a><h1>${t('Практикум','Practice')}</h1>`}
 <p>${t('Дополнительные опыты и университетские задачи. Можно вернуться к ним после вводных уроков.','Additional experiments and university problems to try after the introductory lessons.')}</p>
 <div class="studyMeter">${r.count + done} / ${topics.length + 6} ${t("расчётов и лабораторных", "calculations and labs")} <progress value="${r.count + done}" max="${topics.length + 6}"></progress></div>
 <a href="${r.link}" class="primary">${pending.length ? t("Повторить", "Review") : r.count ? t("Продолжить", "Continue") : t("К расчётам", "Calculate")} · ${r.name} →</a>${basicsLink(t)}</section>
 <div class="wrap">${basicMap(t)}</div><section class="wrap courseList"><div class="heading"><h2>${t("Расчётные задачи", "Calculations")}</h2><input type="search" id="findUnit" aria-label="${t("Поиск занятий", "Search lessons")}" placeholder="${t("Тема или термин", "Topic or term")}"></div>
 <div class="courseTools"><a href="#atlas-rocks">${t("Породы","Rocks")} · QAPF →</a><a href="#atlas-thin">${t("Петрография","Petrography")} →</a><a href="#atlas-water">${t("Геохимия","Geochemistry")} →</a><a href="#atlas-lab">${t("Минералогия","Mineralogy")} →</a><a href="#specimen">${t("Песчаник под лупой", "Explore sandstone")} →</a><button id="review">${t("К повторению", "Due for review")} · ${pending.length}</button><a href="#learn0">${t("Электроразведка", "Electrical methods")} →</a><a href="#mission-water">${t("Полевые задачи", "Field missions")} →</a><a href="#exam-1">${t("Итоговая работа", "Final assessment")} →</a><a href="#library">${t("Библиотека", "Library")} →</a><button id="transcript">↓ ${t("Результаты", "Results")} CSV</button></div>
 <p class="subtle">${t("Выбирайте любой раздел. Повторение назначается через 1, 3, 7 и затем каждые 14 дней. Прогресс хранится в этом браузере.", "Choose any chapter. Reviews are due after 1, 3, 7 and then every 14 days. Progress stays in this browser.")}</p>
 ${chapters.map((c, i) => `<section class="chapter"><div><small>${num(i + 1)} · ${t("Раздел", "Chapter")}</small><h3>${tr(c)}</h3><span>${block(i).filter((d) => h[d.id]?.passed).length} / 6</span><a class="chapterLink" href="#chapter-${i + 1}">${t("Разбор и записи", "Case study and notes")} →</a></div><details ${i===0?'open':''}><summary>${t('Задачи раздела','Chapter problems')} · 6</summary>${list(i)}</details></section>`).join("")}
 <section id="electrical"><div class="heading"><h2>${t("Электроразведка", "Electrical methods")}</h2><div class="progress">${done} ${t("из 6 пройдено", "of 6 completed")}</div></div>${classic}</section>
 <p hidden id="noUnits" role="status">${t("Занятий по этому запросу нет. Измените запрос или фильтр повторения.", "No matching lessons. Change the search or review filter.")}</p>
 <details class="dictionary"><summary>${t("Словарь методов", "Methods glossary")} · RU / EN</summary>${terms.map(([a, b, c, d]) => `<p><strong>${a} · ${b}</strong> ${c} / ${d}</p>`).join("")}</details>
 </section></div>`;
  const search = main.querySelector<HTMLInputElement>("#findUnit")!;
  const review = main.querySelector<HTMLButtonElement>("#review")!;
  main.querySelector<HTMLButtonElement>("#jumpToProblems")!.onclick=()=>search.focus();
  let onlyDue = false;
  function filter() {
    const value = search.value.trim().toLowerCase();
    review.setAttribute("aria-pressed", String(onlyDue));
    let count = 0;
    main.querySelectorAll<HTMLElement>(".unitLink").forEach((a, i) => {
      const d = topics[i];
      a.hidden =
        (onlyDue && !pending.includes(d)) ||
        ![d.title, d.intro, d.why, d.limit, chapters[Math.floor(i / 6)]]
          .join(" ")
          .toLowerCase()
          .includes(value);
      if (!a.hidden) count++;
    });
    main
      .querySelectorAll<HTMLElement>(".chapter")
      .forEach((s,i) => {
        s.hidden = !s.querySelector(".unitLink:not([hidden])")
        s.querySelector("details")!.open=onlyDue||!!value||i===0
      });
    main.querySelectorAll<HTMLElement>("#electrical .row").forEach((a) => {
      a.hidden =
        onlyDue ||
        !((a.textContent ?? "") + " Электроразведка Electrical methods")
          .toLowerCase()
          .includes(value);
      if (!a.hidden) count++;
    });
    main.querySelector<HTMLElement>("#electrical")!.hidden =
      !main.querySelector("#electrical .row:not([hidden])");
    main.querySelector<HTMLElement>("#noUnits")!.hidden = count > 0;
  }
  review.onclick = () => {
    onlyDue = !onlyDue;
    filter();
  };
  search.oninput = filter;
  filter();
  main.querySelector<HTMLButtonElement>("#transcript")!.onclick = () => {
    const row = topics.map((d) => {
      const v = h[d.id] ?? blank();
      return [
        d.id,
        v.attempts,
        v.passed,
        v.last ? new Date(v.last).toISOString() : "",
        v.due ? new Date(v.due).toISOString() : "",
        v.seed,
      ];
    });
    const csv = [
      "lesson,submissions,passes,last_pass_utc,review_utc,last_pass_variant",
      ...row.map((v) => v.join(",")),
      ...Array.from(
        { length: 6 },
        (_, i) =>
          "learn" +
          i +
          ",," +
          Number((localStorage.completed ?? "").includes(i)) +
          ",,,",
      ),
    ].join("\n");
    download("GeoLab-results.csv", csv);
  };
}
function download(name: string, data: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], { type: "text/csv;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function curve(d: Topic, v: number, ref: number, t: T) {
  const tr = split(t);
  const low = Math.min(d.calc(d.lo), d.calc(d.hi)),
    high = Math.max(d.calc(d.lo), d.calc(d.hi));
  const X = (x: number) => 82 + ((x - d.lo) / (d.hi - d.lo)) * 392,
    Y = (x: number) => 198 - (164 * (d.calc(x) - low)) / (high - low);
  const path = Array.from({ length: 101 }, (_, i) => {
    const x = d.lo + ((d.hi - d.lo) * i) / 100;
    return X(x) + "," + Y(x);
  }).join(" ");
  return `<svg viewBox="0 0 510 264" role="img" aria-label="${tr(d.y)} · ${f(d.calc(v))}"><text x="82" y="17">${tr(d.y)}</text>
 ${[0, 0.5, 1].map((a) => `<path d="M82 ${198 - a * 164}h392" stroke="#c2d4ce"/><text x="73" y="${203 - a * 164}" text-anchor="end">${f(low + a * (high - low))}</text><text x="${82 + a * 392}" y="221" text-anchor="middle">${f(d.lo + a * (d.hi - d.lo))}</text>`).join("")}
 <text x="278" y="251" text-anchor="middle">${tr(d.x)}</text><polygon points="82,198 ${path} 474,198" fill="#e2f0ea" opacity=".7"/><polyline points="${path}" stroke="#185e50" stroke-width="3" fill="none"/>
 <circle cx="${X(ref)}" cy="${Y(ref)}" r="6" fill="#fff" stroke="#185e50" stroke-width="2"/><path d="M${X(v)} 198V${Y(v)}" stroke="#a34427" stroke-dasharray="5 3"/><circle cx="${X(v)}" cy="${Y(v)}" r="6" fill="#b94b25" stroke="white" stroke-width="2"/></svg>`;
}
export function study(main: HTMLElement, t: T, slug: string) {
  const [, id, variant] = /^study-([a-z-]+)(?:~(\d{1,5}))?$/.exec(slug) ?? [];
  const i = topics.findIndex((d) => d.id === id),
    d = topics[i],
    tr = split(t);
  if (!d) {
    main.innerHTML = `<section class="wrap work"><h2>${t("Урок не найден", "Lesson not found")}</h2><a href="#learn">← ${t("Карта курса", "Course map")}</a></section>`;
    return;
  }
  const h = history(),
    record = h[d.id] ?? blank();
  const seed = variant === undefined ? record.passed % 100000 : Number(variant);
  const ex = exercise(d, seed),
    c = Math.floor(i / 6);
  const [source, url] = sources[d.source];
  const prev = topics[i - 1],
    next = topics[i + 1];
  const activities: Record<string, [string, string]> = {
    gradient: ["field", t("Зонд поля", "Field probe")],
    flux: ["ert", t("Электротомография", "Resistivity tomography")],
    tem: ["tem", t("Центр петли", "Central loop")],
    maxwell: ["tem", t("Переходное поле", "Transient EM")],
    induction: ["mission-ore", t("Рудная линза", "Ore target")],
    dipole: ["mission-ore", t("Рудная линза", "Ore target")],
    sphere: ["mission-void", t("Карстовая полость", "Karst cavity")],
    bayes: ["mission-water", t("Вода в песчанике", "Aquifer")],
    archie: ["specimen", t("Опыты с керном", "Plug experiments")],
    beds: ["specimen", t("Слоистость", "Bedding")],
    pores: ["specimen", t("Поровое пространство", "Pore space")],
    erosion: ["specimen", t("Следы размыва", "Scour marks")],
    grains: ["atlas-magnetite", t("Магнетит", "Magnetite")],
    darcy: ["earth", t("Гидрогеология", "Hydrogeology")],
    salt: ["earth", t("Смешение растворов", "Fluid mixing")],
    joint: ["mission-water", t("Гипотезы", "Hypotheses")],
    posterior: ["mission-void", t("Карстовая полость", "Karst cavity")],
  };
  const destination =
    activities[id] ??
    [
      ["earth", t("Профиль полигона", "Basin profile")],
      ["history", t("История разреза", "Basin history")],
      ["atlas", t("Атлас минералов", "Mineral atlas")],
      ["seismic", t("Сейсморазведка", "Seismic survey")],
      ["learn0", t("Электроразведка", "Electrical methods")],
      ["ves", t("Инверсия ВЭЗ", "VES inversion")],
      ["seismic", t("Сейсморазведка", "Seismic survey")],
      ["ves", t("Инверсия ВЭЗ", "VES inversion")],
    ][c];
  const title = tr(d.title);
  document.title = title + " · GeoLab";
  const level = [
    t("Основы", "Foundations"),
    t("Практика", "Applied"),
    t("Углублённый", "Advanced"),
    t("Исследование", "Research"),
  ][Math.floor(c / 2)];
  const independent = t("Задача", "Exercise");
  const secant = sensitivity(d, ex.example);
  main.innerHTML = `<article class="wrap study">
 <div class="studyTrail"><a href="#learn">← ${t("Карта курса", "Course map")}</a><a href="#chapter-${c + 1}">${tr(chapters[c])} · ${num(i + 1)} / ${topics.length} →</a></div>
 <small><i></i>${level} · ${8 + c * 2} ${t("мин", "min")}</small><h1>${title}</h1>
 <p class="leadStudy">${tr(d.intro)}</p><div>${prerequisite(id,c,t)}</div>
 ${prev ? `<a class="prior" href="${route(prev.id)}">${t("Перед занятием", "Before this lesson")} · ${tr(prev.title)} →</a>` : ""}
 <div class="studyGrid"><section><small>01 · ${t("Прогноз", "Prediction")}</small>
 <h2>${t("Что произойдёт?", "What will happen?")}</h2>
 <p>${tr(d.x)} &nbsp; ${ex.example} → ${ex.target}</p><p>${t("Как изменится результат", "How will this quantity change")} (${tr(d.y)})?</p>
 <div class="studyActions">${[t("Вырастет", "Rise"), t("Уменьшится", "Fall"), t("Не изменится", "No change")].map((v, j) => `<button data-forecast="${j}" aria-pressed="false">${v}</button>`).join("")}</div>
 <p id="forecastNote" role="status"></p>
 <div class="studyTheory"><small>02 · ${t("Разбор", "Explanation")}</small><h2>${t("Откуда берётся результат", "How it works")}</h2>
 <p>${tr(d.why)}</p><div class="equation">${d.formula}</div><p>${t("Пример", "Worked example")} · ${tr(d.x)} = ${ex.example} → ${tr(d.y)} = ${f(d.calc(ex.example))}</p>
 <details class="localSlope"><summary>${t("Углублённо · чувствительность", "Advanced · sensitivity")}</summary>
 <p>${t("Изменим только вход примера. Наклон секущей показывает среднее изменение результата на единицу входа между двумя точками.", "Vary just the example input. The secant slope measures average output change per input unit between two points.")}</p>
 <div class="equation">Δy/Δx = (${f(d.calc(secant.b))} − (${f(d.calc(secant.a))})) / (${secant.b} − (${secant.a})) ≈ ${f(secant.rate)}</div>
 <p>${tr(d.y)} / ${tr(d.x)}. ${t("Расчёт выполнен до округления. Проверьте наклон на другом участке графика. Для нелинейной модели он зависит от интервала.", "Computed before rounding. Check the slope elsewhere on the curve. With a nonlinear model it depends on the interval.")}</p>
 </details></div>
 </section>
 <section class="studyPlot"><div class="plotLegend"><span>○ ${t("Пример", "Example")}</span><span>● ${t("Замер", "Reading")}</span></div><div id="studyCurve"></div>
 <div class="measure"><span>${tr(d.y)}</span><b id="studyRead"></b></div>
 <div id="studyScene"></div><label>${tr(d.x)} <output id="studyValue"></output><input type="range" id="sweep" min="${d.lo}" max="${d.hi}" value="${ex.example}"></label>
 <div class="studyActions"><button id="studyPlay"></button><button id="studyReset">${t("К примеру", "Reset")}</button><button id="studyExport">↓ CSV</button></div></section></div>
 <section class="studyGrid testArea"><div><small>03 · ${t("Самопроверка", "Self-check")}</small><h2>${independent} · ${seed}</h2>
 <p>${t("Рассчитайте самостоятельно", "Calculate independently")} · ${tr(d.x)} = <b>${ex.task}</b></p>
 <form id="grade"><label for="numeric">${tr(d.y)} · ±0,5 %</label><div class="studyActions"><input required id="numeric" autocomplete="off" inputmode="decimal" maxlength="48" aria-describedby="feedback"><button class="primary">${t("Проверить", "Check")}</button></div></form>
 <p id="feedback" role="status"></p><button id="hint">${t("Подсказка", "Hint")}</button><p id="clue" hidden></p>
 <div class="studyActions"><a href="${route(id, (seed + 1) % 100000)}">${t("Другой вариант", "New variant")} →</a><a href="${route(id, seed)}" id="assignment">${t("Ссылка на задание", "Assignment link")} →</a></div>
 </div><div><small>04 · ${t("Интерпретация", "Interpretation")}</small><h2>${t("Где границы модели?", "Where does it break down?")}</h2><p>${tr(d.limit)}</p>
 <a href="#${destination[0]}">${destination[1]} →</a>
 <p class="subtle">${t("Для чтения", "Further reading")} · <a href="${url}" target="_blank" rel="noopener noreferrer">${source} →</a></p>
 <p class="subtle">${t("Учебные данные · формулы проверены расчётными тестами", "Synthetic data · numerical checks")} · 2026-12-20</p></div></section>
 <div class="studyTrail"><a href="#learn">← ${t("Карта курса", "Course map")}</a><a class="primary" href="${next ? route(next.id) : "#learn0"}">${next ? tr(next.title) : t("Практикум по электроразведке", "Electrical methods lab")} →</a></div></article>`;
  const get = (s: string) => main.querySelector<HTMLElement>("#" + s)!;
  const slider = get("sweep") as HTMLInputElement;
  function draw() {
    const x = slider.valueAsNumber;
    get("studyRead").textContent = f(d.calc(x));
    get("studyValue").textContent = String(x);
    get("studyScene").innerHTML = sketch(d.id, x, d.calc(x), t);
    get("studyCurve").innerHTML = curve(d, x, ex.example, t);
  }
  const stop=playSweep(get("studyPlay"),slider,draw,t);
  slider.oninput = draw;
  draw();
  get("studyReset").onclick = () => {
    stop();
    slider.value = String(ex.example);
    draw();
  };
  get("studyExport").onclick = () =>
    download(
      d.id + ".csv",
      [
        tr(d.x) + "," + tr(d.y),
        ...Array.from({ length: d.hi - d.lo + 1 }, (_, n) =>
          [n + d.lo, d.calc(n + d.lo)].join(","),
        ),
      ].join("\n"),
    );
  const options = main.querySelectorAll<HTMLButtonElement>("[data-forecast]");
  options.forEach(
    (b, j) =>
      (b.onclick = () => {
        options.forEach((el) =>
          el.setAttribute("aria-pressed", String(el === b)),
        );
        slider.value = String(ex.target);
        draw();
        get("forecastNote").textContent =
          (j === (ex.rising ? 0 : 1)
            ? t("Прогноз совпал. ", "Prediction confirmed. ")
            : t("Сравните два замера. ", "Compare these readings. ")) +
          tr(d.y) +
          " · " +
          f(d.calc(ex.example)) +
          " → " +
          f(d.calc(ex.target)) +
          ". " +
          tr(d.why);
      }),
  );
  let hints = 0,
    passed = false;
  get("hint").onclick = () => {
    const el = get("clue");
    el.hidden = false;
    el.textContent = [
      tr(d.why),
      d.formula + " · " + tr(d.x) + " = " + ex.task,
      t("Сравните с расчётом", "Compare with the calculation") +
        " · " +
        tr(d.y) +
        " = " +
        f(ex.answer),
    ][hints++];
    if (hints === 3) (get("hint") as HTMLButtonElement).disabled = true;
  };
  get("grade").onsubmit = (e) => {
    e.preventDefault();
    const outcome = assess(
      (get("numeric") as HTMLInputElement).value,
      ex.answer,
    );
    const feedback = get("feedback");
    if (outcome === "invalid") {
      feedback.textContent = t(
        "Введите одно число без единиц.",
        "Enter a single number without units.",
      );
      return;
    }
    if (passed) return;
    record.attempts++;
    if (outcome === "correct") {
      passed = true;
      record.last = Date.now();
      record.seed = seed;
      const days = [1, 3, 7, 14][Math.min(record.passed, 3)];
      record.due = record.last + days * 86400000;
      record.passed++;
      feedback.textContent =
        t("Верно. ", "Correct. ") +
        tr(d.y) +
        " = " +
        f(ex.answer) +
        ". " +
        t("До повторения, дней", "Days to review") +
        " · " +
        days;
      get("grade").querySelector("button")!.disabled = true;
      (get("numeric") as HTMLInputElement).readOnly = true;
    } else
      feedback.textContent =
        (outcome === "low"
          ? t("Получилось меньше ожидаемого. ", "Your result is low. ")
          : t("Получилось больше ожидаемого. ", "Your result is high. ")) +
        hint(d.id, ex.task, ex.answer, Number((get("numeric") as HTMLInputElement).value.trim().replace(",", ".")), t) + tr(d.why);
    try {
      localStorage.setItem(
        storage,
        JSON.stringify({ ...history(), [id]: record }),
      );
    } catch {
      feedback.textContent += t(" Не удалось сохранить.", " Could not save.");
    }
  };
}
