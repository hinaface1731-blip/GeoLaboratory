import type { Lesson, T, Prompt } from "./types.ts";
import { field, equipment } from "./field.ts";
import { planet, minerals } from "./planet.ts";
import { processes } from "./processes.ts";
import { physics } from "./physics.ts";
import { methods } from "./methods.ts";
import { modelling, application } from "./model.ts";
import { introduction } from "./trails.ts";

export function levels(t: T) {
  return [
    [
      t("Науки о Земле", "Earth sciences"),
      t(
        "Узнайте, как геологи читают историю по камню, а геофизики исследуют глубину с поверхности.",
        "Read rock history like a geologist and probe the subsurface like a geophysicist.",
      ),
      field(t),
    ],
    [
      t("Наша планета", "Our planet"),
      t(
        "От первых столкновений частиц до движения континентов.",
        "From colliding particles to drifting continents.",
      ),
      planet(t),
    ],
    [
      t("Минералы и породы", "Minerals and rocks"),
      t(
        "Рассмотрите кристаллы, определите твёрдость и изучите породу под микроскопом.",
        "Inspect crystals, test hardness and examine rocks under a microscope.",
      ),
      minerals(t),
    ],
    [
      t("Геологические процессы", "Geological processes"),
      t(
        "Восстановите прошлое по слоям и разломам.",
        "Reconstruct the past from beds and faults.",
      ),
      processes(t),
    ],
    [
      t("Физика Земли", "Physics of Earth"),
      t(
        "Свяжите свойства породы с тем, что измеряют приборы.",
        "Connect rock properties to instrument readings.",
      ),
      physics(t),
    ],
    [
      t("Методы геофизики", "Geophysical methods"),
      t(
        "Выберите прибор, прочитайте сигнал и оцените ограничения метода.",
        "Choose an instrument, read a signal and assess limitations.",
      ),
      methods(t),
    ],
    [
      t("Моделирование", "Modelling"),
      t(
        "Рассчитайте отклик, подберите модель и оцените неопределённость.",
        "Predict a response, fit a model and assess uncertainty.",
      ),
      modelling(t),
    ],
    [
      t("Геологоразведка", "Applied exploration"),
      t(
        "Спланируйте съёмку и обоснуйте решение о бурении.",
        "Plan a survey and defend a drilling decision.",
      ),
      application(t),
    ],
  ] as [string, string, Lesson[]][];
}
const key = "geolab-academy/1";
type RecordItem = {
  passes: number;
  due: number;
  prediction: number;
  position: number;
  moved: boolean;
  complete: boolean;
};
const blank = (): RecordItem => ({
  passes: 0,
  due: 0,
  prediction: -1,
  position: 0,
  moved: false,
  complete: false,
});
function load(all: Lesson[]) {
  const state: Record<string, RecordItem> = {};
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? "{}");
    for (const l of all) {
      const v = raw?.[l.id];
      if (
        v &&
        Number.isSafeInteger(v.passes) &&
        v.passes >= 0 &&
        Number.isSafeInteger(v.due) &&
        v.due >= 0 &&
        Number.isInteger(v.prediction) &&
        v.prediction >= -1 &&
        v.prediction < l.predict.choices.length &&
        Number.isInteger(v.position) &&
        l.stops[v.position] &&
        typeof v.complete === "boolean" &&
        typeof v.moved === "boolean"
      )
        state[l.id] = v;
    }
  } catch {
    /* Ignore malformed local data. */
  }
  return state;
}
function context(t: T) {
  const groups = levels(t),
    all = groups.flatMap((g) => g[2]),
    state = load(all);
  const passed = (l: Lesson) => !!state[l.id]?.passes;
  const known = all.filter(passed),
    due = known.filter((l) => state[l.id].due <= Date.now());
  const last = localStorage.getItem("geolab-last-lesson");
  const current = all.find(
    (l) => "lesson-" + l.id === last && !state[l.id]?.complete,
  );
  const next = current ?? all.find((l) => !passed(l)) ?? due[0] ?? all[0];
  return { groups, all, state, passed, known, due, next };
}
const slug = (l: Lesson) => "#lesson-" + l.id;
export function resumeLink(t: T, legacy: string) {
  const { all, next, known } = context(t);
  const last = localStorage.getItem("geolab-last-lesson");
  return all.some((l) => "lesson-" + l.id === last)
    ? known.length === all.length
      ? "#home"
      : slug(next)
    : legacy;
}
const pad = (n: number) => String(n).padStart(2, "0");
function progress(t: T, c: ReturnType<typeof context>, personal = false) {
  const { all, known, due, next } = c;
  return `<section class="acProgress"><div><span class="acLabel">${t("Пройдено уроков", "Lessons completed")} · ${known.length} / ${all.length}</span>
 <progress max="${all.length}" value="${known.length}" aria-label="${t("Пройденные уроки", "Lessons completed")}"></progress>
 ${known.length ? `<details><summary>${t("Изученные понятия", "Concepts learned")} · ${known.length}</summary>${known.map((l) => `<a href="${slug(l)}">${l.concept} →</a>`).join("")}</details>` : ""}</div>
 <div><a class="acButton" href="${known.length === all.length ? "#exam-1" : slug(next)}">${known.length === all.length ? t("Итоговая работа", "Final assessment") : next.title} →</a><p>${due.length ? `<a href="${slug(due[0])}">${t("Пора повторить", "Review due")} · ${due.length} →</a>` : known.length === all.length ? t("Маршрут пройден", "Path completed") : t("Рекомендуемое занятие", "Recommended lesson")}</p></div></section>
 ${personal ? `<p>${t("Прогресс сохраняется в этом браузере. Повторите урок через день, затем через 3, 7 и 14 дней.", "Progress stays in this browser. Review after 1, 3, 7 and 14 days.")}</p>${known.map((l) => `<a class="acRepeat" href="${slug(l)}">${l.title} · ${due.includes(l) ? t("Сегодня", "Today") : new Date(c.state[l.id].due).toLocaleDateString(t("ru-RU", "en-GB"))} →</a>`).join("")}` : ""}`;
}
export function personal(t: T) {
  return `<div class="acWrap acPersonal"><h1>${t("Мой прогресс", "My progress")}</h1>${progress(t, context(t), true)}</div>`;
}
export function mapView(t: T, route: string) {
  const c = context(t),
    { groups, next, passed, state } = c;
  const idx =
    route === "learn"
      ? groups.findIndex((g) => g[2].includes(next))
      : Number(route.slice(-1)) - 1;
  const [title, desc, lessons] = groups[idx];
  return `<div class="acMap"><div class="acWrap"><div class="acTop"><h1>${t("Карта обучения", "Learning path")}</h1><a href="#home">${t("Мой прогресс", "My progress")} →</a><a href="#library">${t("Библиотека", "Library")} →</a></div>
 ${progress(t, c)}
 <div class="acTrack"><div class="acLevels" role="group" aria-label="${t("Уровни курса", "Course levels")}">${groups.map(([name, , items], j) => `<a href="#level-${j + 1}" ${idx === j ? 'aria-current="step"' : ""}><span>${items.every(passed) ? "✓" : pad(j + 1)}</span>${name}<b>${items.filter(passed).length}/${items.length}</b></a>`).join("")}</div>
 <section class="acModule"><span class="acLabel">${t("Уровень", "Level")} ${pad(idx + 1)}</span><h2>${title}</h2><p>${desc}</p>
 ${lessons.map((l, j) => `<a class="acEntry" href="${slug(l)}"><span>${passed(l) ? "✓" : pad(j + 1)}</span>${l.title} <small>${passed(l) ? t("Повторить", "Review") : state[l.id] ? t("Продолжить", "Resume") : ""} →</small></a>`).join("")}
 <a class="acQuizLink" href="#checkpoint-${idx + 1}">${t("Проверка уровня", "Level check")} · ${lessons.length} →</a></section></div>
 <div class="acTop"><p>${t("Можно выбрать любую тему. Для первого опыта подготовка не нужна.", "Choose any topic. No prerequisites for the first experiment.")}</p><a href="#practice">${t("Практикум и расчёты", "Practice and calculations")} ↓</a></div></div></div>`;
}
function choices(q: Prompt, key: string) {
  return `<fieldset class="acChoices"><legend>${q.question}</legend>${q.choices.map((v, i) => `<button data-${key}="${i}">${v}</button>`).join("")}</fieldset>`;
}
function focus(el: HTMLElement) {
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
  if (
    el.getBoundingClientRect().bottom > innerHeight - 20 ||
    el.getBoundingClientRect().top < 15
  )
    el.scrollIntoView({ block: "center" });
}
function checkpoint(root: HTMLElement, t: T, n: number) {
  const [title, , items] = levels(t)[n - 1];
  let j = 0;
  const missed = new Set<Lesson>();
  document.title = title + " · GeoLab";
  function show() {
    const item = items[j];
    root.innerHTML = `<div class="acWrap acTest"><a href="#level-${n}">← ${title}</a><h1>${t("Проверка уровня", "Level check")}</h1>
 ${item ? `<span class="acLabel">${j + 1} / ${items.length} · ${item.title}</span>${choices(item.check, "answer")}<p role="status"></p>` : `<h2>${t("С первой попытки", "First try")} · ${items.length - missed.size} / ${items.length}</h2>${[...missed].map((l) => `<a class="acEntry" href="${slug(l)}">↻ ${l.title}</a>`).join("")}<a class="acButton" href="${n === 8 ? "#exam-1" : "#level-" + (n + 1)}">${n === 8 ? t("Итоговая работа", "Final assessment") : t("Следующий уровень", "Next level")} →</a>`}</div>`;
    if (j) focus(root.querySelector<HTMLElement>("h1")!);
    root.querySelectorAll<HTMLButtonElement>("[data-answer]").forEach(
      (btn, i) =>
        (btn.onclick = () => {
          if (i !== item.check.correct) {
            missed.add(item);
            root.querySelector("[role=status]")!.textContent = item.check.hint;
            return;
          }
          j++;
          show();
        }),
    );
  }
  show();
}
export function lessonView(root: HTMLElement, t: T, route: string) {
  if (/^checkpoint-[1-8]$/.test(route)) {
    checkpoint(root, t, +route.slice(-1));
    return true;
  }
  const { groups, all, state, passed } = context(t),
    l = all.find((v) => slug(v) === "#" + route);
  if (!l) return false;
  const idx = groups.findIndex((g) => g[2].includes(l)),
    [title, , items] = groups[idx],
    number = items.indexOf(l) + 1;
  const record = (state[l.id] ??= blank());
  const next =
    items[number] ??
    all[all.indexOf(l) + 1] ??
    all.find((v) => !passed(v) && v !== l);
  document.title = l.title + " · GeoLab";
  localStorage.setItem("geolab-last-lesson", route);
  root.innerHTML = `<div class="acWrap acLesson"><div class="acTop"><a href="#level-${idx + 1}">← ${title}</a><span>${t("Урок", "Lesson")} ${number} / ${items.length}</span><button id="restartLesson">↻ ${t("Сначала", "Restart")}</button></div>
 <div class="acLessonIntro"><h1>${l.question}</h1><p>${l.intro}</p></div>
 <div class="acWorkbench">
 <div class="acFigure"><div id="lessonArt"></div>
 <div id="acControls"><label for="experience"><span>${l.instruction}</span><b id="setting"></b></label>
 <input id="experience" type="range" min="0" max="${l.stops.length - 1}" step="1">
 <div class="acEnds"><span>${l.stops[0]}</span><span>${l.stops.at(-1)}</span></div>
 <p id="observe" role="status"></p></div></div>
 <div id="lessonTask"></div></div>
 <div id="outcome"></div>${l.id === "gravity" ? equipment(t) : ""}
 <div class="acBottom"><a href="${l.source[0]}" target="_blank" rel="noopener">${l.source[1]} →</a><a href="#library">${t("Библиотека", "Library")} →</a><span id="saveWarning" role="status"></span></div></div>`;
  const get = <E extends HTMLElement = HTMLElement>(id: string) =>
    root.querySelector<E>("#" + id)!;
  const slider = get<HTMLInputElement>("experience"),
    task = get("lessonTask"),
    outcome = get("outcome");
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      get("saveWarning").textContent = t(
        "Не удалось сохранить занятие",
        "Could not save this lesson",
      );
    }
  }
  function draw() {
    const i = record.position;
    get("lessonArt").innerHTML = l!.scene(i);
    slider.value = String(i);
    slider.setAttribute("aria-valuetext", l!.stops[i]);
    get("setting").textContent = l!.stops[i];
    get("observe").textContent = l!.observe(i);
  }
  function stage() {
    const predicted = record.prediction >= 0;
    get("acControls").hidden = !predicted;
    outcome.innerHTML = "";
    if (!predicted) {
      task.innerHTML = `<span class="acLabel">01 · ${t("Прогноз", "Prediction")}</span><p>${l!.instruction}</p>${choices(l!.predict, "predict")}<p class="acNote">${t("Выберите предположение, чтобы открыть опыт. За прогноз нет оценки.", "Choose a prediction to unlock the experiment. No points at stake.")}</p>`;
      task.querySelectorAll<HTMLButtonElement>("button").forEach(
        (b, i) =>
          (b.onclick = () => {
            record.prediction = i;
            save();
            stage();
            slider.focus({ preventScroll: true });
            slider.closest(".acFigure")!.scrollIntoView({ block: "nearest" });
          }),
      );
      return;
    }
    const hit = record.prediction === l!.predict.correct;
    task.innerHTML = `<span class="acLabel">02 · ${t("Наблюдение", "Observation")}</span>
 <p>${t("Ваш прогноз", "Your prediction")} · <b>${l!.predict.choices[record.prediction]}</b></p>
 ${
   record.moved
     ? `<p class="acNote">${hit ? t("Прогноз подтвердился.", "Prediction confirmed.") : t("Прогноз разошёлся с результатом. ", "Your prediction differed. ") + l!.predict.hint}</p><p>${l!.why}</p>
 ${record.complete ? "" : `<span class="acLabel">03 · ${t("Проверка", "Check")}</span>${choices(l!.check, "check")}<p role="status" id="acHint"></p>`}`
     : `<p>${t("Передвиньте ползунок и сравните результат с исходным. Можно использовать клавиши со стрелками.", "Move the slider and compare with the initial state. Arrow keys work too.")}</p>`
 }`;
    task.querySelectorAll<HTMLButtonElement>("[data-check]").forEach(
      (btn, i) =>
        (btn.onclick = () => {
          if (i !== l!.check.correct) {
            get("acHint").textContent =
              t("Попробуйте ещё раз. ", "Try again. ") + l!.check.hint;
            return;
          }
          record.complete = true;
          record.due =
            Date.now() + 86400000 * [1, 3, 7, 14][Math.min(3, record.passes)];
          record.passes++;
          save();
          stage();
          focus(outcome);
        }),
    );
    if (record.complete) {
      outcome.innerHTML = `<div class="acResult"><span class="acLabel">✓ ${t("Урок пройден", "Lesson complete")} · ${l!.concept}</span><h2>${l!.takeaway}</h2><p>${l!.apply}</p>
 <div class="acActions"><a class="acButton" id="acNext" href="${next ? slug(next) : "#exam-1"}">${next ? next.title : t("Итоговая работа", "Final assessment")} →</a>
 ${number === items.length ? `<a href="#checkpoint-${idx + 1}">${t("Проверка уровня", "Level check")} →</a>` : ""}
 <a href="${l!.link[0]}">${l!.link[1]} →</a><button id="repeatLesson">↻ ${t("Повторить", "Repeat")}</button></div></div>`;
      get("repeatLesson").onclick = restart;
    }
  }
  function restart() {
    Object.assign(record, blank(), { passes: record.passes, due: record.due });
    save();
    draw();
    stage();
    focus(root.querySelector<HTMLElement>("h1")!);
  }
  get("restartLesson").onclick = restart;
  slider.oninput = () => {
    record.position = +slider.value;
    draw();
    if (!record.moved && record.position > 0) {
      record.moved = true;
      stage();
    }
    save();
  };
  draw();
  stage();
  if (record.complete)
    requestAnimationFrame(() => {
      if (outcome.isConnected) outcome.scrollIntoView({ block: "center" });
    });
  return true;
}
export function bridge(root: HTMLElement, t: T, route: string) {
  const target = introduction(route);
  const groups = levels(t);
  const idx = groups.findIndex((g) => g[2].some((l) => l.id === target));
  if (idx < 0) return;
  const level = idx + 1;
  const [title, , items] = groups[idx];
  const item = items.find((l) => l.id === target)!;
  root.insertAdjacentHTML(
    "afterbegin",
    `<div class="acBreadcrumb"><a href="#level-${level}">← ${title}</a><a href="${slug(item)}">${t("Вспомнить", "Recap")} · ${item.title} →</a></div>`,
  );
}
