import { cases } from "./src/education/examCases";
import { topics, exercise, assess, chapters, sources } from "./curriculum";
import "./assessment.css";
type T = (a: string, b: string) => string;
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
