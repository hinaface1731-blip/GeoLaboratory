import { basics } from "./foundations";
import { scene } from "./earthMotion";
import "./basic.css";
type T = (ru: string, en: string) => string;
const tr = (s: string, t: T) => {
  const [a, b] = s.split("|");
  return t(a, b ?? a);
};
const key = "geolab-basics/1";
type Score = { attempts: number; pass: boolean };
function scores() {
  const s: Record<string, Score> = {};
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "{}");
    for (const { id } of basics) {
      const e = data[id];
      if (
        Number.isSafeInteger(e?.attempts) &&
        e.attempts > 0 &&
        typeof e.pass === "boolean"
      )
        s[id] = e;
    }
  } catch {
    /* use session results */
  }
  return s;
}
const pad = (i: number) => String(i + 1).padStart(2, "0");
const target = (id: string) => "#basic-" + id;
export function basicsLink(t: T) {
  const s = scores(),
    n = basics.filter((u) => s[u.id]?.pass).length;
  const next = basics.find((u) => !s[u.id]?.pass) ?? basics[0];
  return `<a class="basicEntry" href="${target(next.id)}"><span>▶︎</span>${n === basics.length ? t("Повторить основы", "Review foundations") : n ? t("Продолжить основы", "Continue foundations") : t("Начать с основ", "Start with the basics")} · ${n} / ${basics.length} →</a>`;
}
export function basicMap(t: T, catalog = true) {
  const s = scores();
  return `<section class="startMap"><small><i></i>${t("С нуля · 24 опыта по 5 минут", "From scratch · 24 five-minute experiments")}</small><div class="basicRow"><h2>${t("Земля в движении", "Earth in motion")}</h2>${catalog ? `<button class="basicMapHead" id="jumpToProblems">${t("Поиск по задачам", "Find a calculation")} ↓</button>` : `<a href="#learn">${t("Карта курса", "Course map")}</a>`}</div>
 <p>${t("Сначала разберитесь в явлении, затем решите задачу с числами. Зачёт за объяснение и за расчёт ведётся отдельно.", "Explore each process, then solve its numerical problem. Concept checks and calculations have separate progress records.")}</p>
 <div class="basicList">${basics.map((u, i) => `<a href="${target(u.id)}"><span>${s[u.id]?.pass ? "✓" : pad(i)}</span>${tr(u.title, t)}</a>`).join("")}</div></section>`;
}
export function playSweep(
  button: HTMLElement,
  input: HTMLInputElement,
  draw: () => void,
  t: T,
  durationMs = 9000,
) {
  let frame = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    button.textContent = t("Запустить", "Play");
    button.setAttribute("aria-pressed", "false");
  }
  stop();
  input.addEventListener("input", stop);
  button.onclick = () => {
    if (frame) {
      stop();
      return;
    }
    const lo = Number(input.min),
      hi = Number(input.max);
    const start = input.valueAsNumber >= hi ? lo : input.valueAsNumber;
    const begin = performance.now();
    button.textContent = t("Пауза", "Pause");
    button.setAttribute("aria-pressed", "true");
    function tick(now: number) {
      if (!button.isConnected || document.hidden) {
        stop();
        return;
      }
      const x = Math.min(
        hi,
        Math.round(start + ((hi - lo) * Math.max(0, now - begin)) / durationMs),
      );
      if (x !== input.valueAsNumber) {
        input.valueAsNumber = x;
        draw();
      }
      if (x === hi) stop();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  };
  return stop;
}
export function prerequisite(id: string, chapter: number, t: T) {
  const u =
    basics.find((v) => v.id === id) ??
    basics.find(
      (v) =>
        v.id ===
        [
          "scale",
          "beds",
          "pores",
          "waves",
          "sphere",
          "misfit",
          "fourier",
          "joint",
        ][chapter],
    )!;
  return `<a class="prior" href="${target(u.id)}">${t("Разобрать на схеме", "Visual introduction")} · ${tr(u.title, t)}</a>`;
}
export function basicPage(main: HTMLElement, t: T, slug: string) {
  const idx = basics.findIndex((u) => u.id === slug.slice(6));
  if (idx < 0) {
    main.innerHTML = `<div class="wrap">${basicMap(t, false)}</div>`;
    return;
  }
  const u = basics[idx],
    d = u.d,
    p = basics[idx - 1],
    next = basics[idx + 1],
    s = scores();
  const l = (str: string) => tr(str, t),
    title = l(u.title);
  const correct = u.side;
  document.title = title + " · GeoLab";
  main.innerHTML = `<article class="wrap basicLab">
 <div class="basicRow basicTrail"><a href="#learn">← ${t("Карта курса", "Course map")}</a><label>${t("Урок", "Lesson")} <select id="basicJump">${basics.map((b, i) => `<option value="${b.id}" ${i === idx ? "selected" : ""}>${pad(i)} · ${l(b.title)}</option>`).join("")}</select></label></div>
 <small><i></i>${t("Основы", "Foundations")} · ${pad(idx)} / ${basics.length} · 5 ${t("мин", "min")}</small><h1>${title}</h1>
 <div class="basicGrid"><section><p class="basicLead">${l(u.text)}</p><h2>${t("Предскажите результат", "Make a prediction")}</h2><p>${l(u.task)}</p>
 <details><summary>${t("Разобрать расчёт", "Work through the calculation")}</summary><p>${l(d.intro)}</p><code>${d.formula}</code><p>${l(d.why)}</p><p>${l(d.limit)}</p></details>
 </section><section class="motionBox"><div class="basicRow"><span>${l(d.y)}</span><strong id="basicResult"></strong></div><div id="basicScene"></div>
 <label for="basicRange" class="basicRow">${l(d.x)} <output id="basicX"></output></label>
 <input id="basicRange" type="range" min="${d.lo}" max="${d.hi}" value="${u.start}"><div class="basicRow"><button id="basicPlay"></button><button id="basicReset">${t("К примеру", "Reset")}</button><span>${["plates", "age"].includes(u.id) ? t("Ход времени", "Time evolution") : t("Сравнение моделей", "Parameter sweep")}</span></div></section></div>
 <section class="basicQuiz"><div class="basicRow"><small> ${t("Проверьте себя", "Check yourself")}</small><span id="basicScore"></span></div>
 <h2>${l(u.question)}</h2><div class="basicOptions">${[0, 1].map((i) => `<button data-choice="${i}">${l(i === correct ? u.yes : u.no)}</button>`).join("")}</div>
 <p role="status" id="basicFeedback"></p></section>
 ${["beds","erosion","dip"].includes(u.id)?`<p><a href="#history">${t("Опыт на полигоне · восстановить историю разреза","Basin experiment · restore the section")} →</a></p>`:""}
 <div class="basicRow basicNext"><a href="#study-${u.id}">${t("Решить задачу", "Solve a problem")} · ${l(d.title)} →</a><a class="primary" href="${next ? target(next.id) : "#study-scale"}">${next ? l(next.title) : t("К расчётному курсу", "Start calculations")} →</a></div>
 <footer><p>${p ? `<a href="${target(p.id)}">← ${l(p.title)}</a>` : t("Подготовка · арифметика и доли", "Prerequisites · arithmetic and fractions")}</p><p>${t("Сверка", "Review")} · 2026-12-21 · <a href="${u.url}">${u.source}</a></p><button id="basicExport">↓ ${t("Результаты", "Results")} CSV</button></footer></article>`;
  const get = (id: string) => main.querySelector<HTMLElement>("#" + id)!;
  const slider = get("basicRange") as HTMLInputElement;
  const jump = get("basicJump") as HTMLSelectElement;
  jump.onchange = () => {
    location.hash = target(jump.value);
  };
  function draw() {
    const x = slider.valueAsNumber;
    get("basicScene").innerHTML = scene(u, x, t);
    get("basicX").textContent = String(x);
    get("basicResult").textContent = Number(
      d.calc(x).toPrecision(5),
    ).toLocaleString(t("ru", "en"), { maximumSignificantDigits: 5 });
  }
  const stop = playSweep(get("basicPlay"), slider, draw, t);
  slider.oninput = draw;
  draw();
  get("basicReset").onclick = () => {
    stop();
    slider.valueAsNumber = u.start;
    draw();
  };
  const update = () =>
    (get("basicScore").textContent =
      (s[u.id]?.pass ? "✓ " : "") +
      basics.filter((b) => s[b.id]?.pass).length +
      " / " +
      basics.length);
  update();
  const buttons = main.querySelectorAll<HTMLButtonElement>("[data-choice]");
  buttons.forEach(
    (b, j) =>
      (b.onclick = () => {
        stop();
        const right = j === correct;
        const r = s[u.id] ?? { attempts: 0, pass: false };
        r.attempts++;
        r.pass ||= right;
        s[u.id] = r;
        buttons.forEach((v, i) => {
          v.setAttribute("aria-pressed", String(i === j));
          v.classList.toggle("miss", !right && i === j);
        });
        const feedback = get("basicFeedback");
        feedback.textContent =
          (right
            ? t("Верно. ", "Correct. ")
            : t("Проверьте ещё раз. ", "Try again. ")) + l(u.why);
        try {
          localStorage.setItem(key, JSON.stringify(s));
        } catch {
          feedback.textContent += t(
            " Запись недоступна.",
            " Storage unavailable.",
          );
        }
        update();
      }),
  );
  get("basicExport").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(
        [
          [
            "lesson,attempts,passed",
            ...basics.map((b) =>
              [
                b.id,
                s[b.id]?.attempts ?? 0,
                Number(s[b.id]?.pass ?? false),
              ].join(","),
            ),
          ].join("\r\n"),
        ],
        { type: "text/csv" },
      ),
    );
    link.download = "GeoLab-foundations.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
}
