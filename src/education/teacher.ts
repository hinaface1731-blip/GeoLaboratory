import { chapters, topics, assess } from "../../curriculum";
import {
  assignment,
  response,
  questions,
  review,
  csv,
  type Assignment,
  type Response,
  type Result,
} from "./teacherData";
import "./teacher.css";

const key = "geolab-teacher/1";
type Entry = { file: string; comment: string; student: string };
type Book = {
  a: Assignment;
  entries: Entry[];
  solving: boolean;
  draft: Record<string, string>;
};
const saveFile = (name: string, text: string) => {
  const a = document.createElement("a");
  a.download = "GeoLab-" + name;
  a.href = URL.createObjectURL(
    new Blob([text], {
      type: name.endsWith("csv")
        ? "text/csv;charset=utf-8"
        : "application/json",
    }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
export function mountTeacher(root: HTMLElement, en: boolean): void {
  const t = (ru: string, eng: string) => (en ? eng : ru);
  const tr = (s: string) => {
    const [a, b] = s.split("|");
    return b ? t(a, b) : a;
  };
  const error = t(
    "Не удалось сохранить изменения. Скачайте данные перед выходом.",
    "Could not save changes. Download your work before leaving.",
  );
  let warning = "";
  let book: Book = {
    a: {
      format: "geolab-assignment/1",
      seed: 42,
      paired: false,
      labs: ["dip", "sphere", "misfit"],
    },
    entries: [],
    solving: false,
    draft: {},
  };
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const b = JSON.parse(raw) as Book;
      assignment(b.a);
      if (
        typeof b.solving !== "boolean" ||
        !b.draft ||
        typeof b.draft !== "object" ||
        !Array.isArray(b.entries) ||
        !Object.values(b.draft).every((v) => typeof v === "string")
      )
        throw Error();
      for (const e of b.entries) {
        if (
          typeof e.student !== "string" ||
          typeof e.comment !== "string" ||
          typeof e.file !== "string"
        )
          throw Error();
        review(JSON.parse(e.file), t);
      }
      book = b;
    }
  } catch {
    warning = t(
      "Локальная запись недоступна. Начата новая ведомость.",
      "Local record unavailable. Started an empty gradebook.",
    );
  }
  const get = <T extends HTMLElement = HTMLElement>(id: string) =>
    root.querySelector<T>("#teacher" + id)!;
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(book));
    } catch {
      get("Warning").textContent = error;
    }
  };
  const title = t("Преподавателю", "Teacher workspace");
  const criteria = t(
    "За каждый расчёт — 1 балл. Допуск 0,5 % или 10⁻¹⁰ для значений около нуля. Объяснение проверяет преподаватель.",
    "One point per calculation. Tolerance is 0.5% or 10⁻¹⁰ near zero. The instructor reviews the explanation.",
  );
  const back = t("К ведомости", "Back to gradebook");
  const draw = () => {
    const a = book.a;
    root.innerHTML = `<article class="teacher wrap"><small>GeoLab · ${t("Практикум", "Practice")}</small>
 <h1>${book.solving ? t("Вариант ", "Variant ") + a.seed : title}</h1>
 <p role="alert" id="teacherWarning"></p><div id="teacherBody"></div>
 <p class="teacherNote">${t("Проверка открытая. Задания, ответы и ведомость хранятся в этом браузере. На общем компьютере их могут увидеть другие пользователи. Для работы используйте код студента.", "Open-book practice. This browser stores tasks, answers and grades. Other users on a shared device can view them. Use a student code.")}</p></article>`;
    get("Warning").textContent = warning;
    if (book.solving) {
      solve();
      return;
    }
    get("Body").innerHTML = `<div class="teacherGrid">
 <section><h2>${t("Собрать задание", "Create an assignment")}</h2>
 <form id="teacherBuild"><div class="teacherRow"><label>${t("Вариант", "Variant")}<input type="number" id="teacherSeed" min="0" max="9999" step="1" required value="${a.seed}"></label>
 <label>${t("Сложность", "Level")}<select id="teacherLevel"><option>${t("Базовый · с формулой", "Guided · with formula")}</option><option ${a.paired ? "selected" : ""}>${t("Продвинутый · две точки", "Advanced · two points")}</option></select></label></div>
 <details id="teacherPicker"><summary>${t("Выбрать лабораторные", "Select labs")} · <span id="teacherCount"></span></summary>
 ${chapters
   .map(
     (chapter, i) =>
       `<fieldset><legend>${tr(chapter)}</legend>${topics
         .slice(6 * i, 6 * i + 6)
         .map(
           (d) =>
             `<label><input type="checkbox" name="lab" value="${d.id}" ${a.labs.includes(d.id) ? "checked" : ""}>${tr(d.title)}</label>`,
         )
         .join("")}</fieldset>`,
   )
   .join("")}</details>
 <div id="teacherPreview"></div><p>${criteria}</p>
 <div class="teacherTools"><button class="teacherMain" id="teacherExport">${t("Скачать задание", "Save assignment")} ↓</button><button type="button" id="teacherTry">${t("Выполнить", "Solve")}</button></div>
 <a id="teacherExam">${t("Итоговая работа", "Final assessment")} →</a></form></section>
 <section><h2>${t("Ведомость", "Gradebook")}</h2>
 <p>${t("Откройте JSON с заданием для выполнения или добавьте отчёты студентов. Принимаются практикум, итоговая работа и поиск руды.", "Open a JSON assignment to solve it or add student reports from practice, the final assessment or ore exploration.")}</p>
 <label class="teacherFile">${t("Открыть задание или отчёты", "Open assignment or reports")}<input type="file" id="teacherImport" multiple accept=".json,application/json"></label>
 <p id="teacherStatus" role="status"></p><div id="teacherBook"></div>
 </section></div>`;
    const seed = get<HTMLInputElement>("Seed"),
      form = get<HTMLFormElement>("Build");
    const preview = () => {
      const labs = new FormData(form).getAll("lab").map(String);
      get("Count").textContent = labs.length + " / " + topics.length;
      const enabled = seed.validity.valid && labs.length > 0;
      get<HTMLButtonElement>("Export").disabled = get<HTMLButtonElement>(
        "Try",
      ).disabled = !enabled;
      get<HTMLAnchorElement>("Exam").hidden = !seed.validity.valid;
      get<HTMLAnchorElement>("Exam").href = "#exam-" + seed.valueAsNumber;
      if (!enabled) {
        get("Preview").textContent = t(
          "Укажите вариант от 0 до 9999 и выберите хотя бы одну работу.",
          "Enter a variant from 0 to 9999 and select at least one lab.",
        );
        return;
      }
      const next = assignment({
        format: a.format,
        seed: seed.valueAsNumber,
        paired: get<HTMLSelectElement>("Level").selectedIndex === 1,
        labs,
      });
      if (JSON.stringify(next) !== JSON.stringify(book.a)) {
        book.a = next;
        book.draft = {};
        save();
      }
      get("Preview").innerHTML = questions(next)
        .map(
          ({ d, task }) =>
            `<div><a href="#study-${d.id}~${next.seed}">${tr(d.title)}</a><span>${tr(d.x)} = ${task}</span></div>`,
        )
        .join("");
    };
    form.oninput = preview;
    preview();
    form.onsubmit = (e) => {
      e.preventDefault();
      saveFile(
        "assignment-" + book.a.seed + ".json",
        JSON.stringify(book.a, null, 2),
      );
    };
    get("Try").onclick = () => {
      book.solving = true;
      save();
      draw();
    };
    ledger();
    const input = get<HTMLInputElement>("Import");
    input.onchange = async () => {
      const files = Array.from(input.files ?? []);
      input.value = "";
      if (!files.length) return;
      try {
        const pending: Entry[] = [];
        for (const file of files) {
          if (file.size > 300000) throw Error();
          const data = JSON.parse(await file.text());
          if (!root.contains(input)) return;
          if (data?.format === "geolab-assignment/1" && files.length === 1) {
            const next = assignment(data);
            if (JSON.stringify(next) !== JSON.stringify(book.a))
              book.draft = {};
            book.a = next;
            book.solving = true;
            save();
            draw();
            return;
          }
          const result = review(data, t);
          pending.push({
            file: JSON.stringify(data),
            student: result.name || file.name.slice(0, 80),
            comment: "",
          });
        }
        book.entries.push(...pending);
        save();
        ledger();
        get("Status").textContent =
          t("Добавлено отчётов", "Reports added") + " · " + pending.length;
      } catch {
        get("Status").textContent = t(
          "Импорт отменён. Выберите одно задание или корректные отчёты JSON до 300 КБ каждый.",
          "Import cancelled. Select one assignment or valid JSON reports up to 300 kB each.",
        );
      }
    };
  };
  const ledger = () => {
    const el = get("Book");
    if (!book.entries.length) {
      el.textContent = t("Отчётов пока нет.", "No reports yet.");
      return;
    }
    const results: Result[] = book.entries.map((e) =>
      review(JSON.parse(e.file), t),
    );
    el.innerHTML = `<div class="teacherTools"><button id="teacherCSV">${t("Ведомость", "Gradebook")} ↓ CSV</button><button id="teacherPrint">${t("Печать", "Print")}</button></div>`;
    book.entries.forEach((entry, i) => {
      const r = results[i],
        row = document.createElement("details");
      row.innerHTML = `<summary></summary><label>${t("Код студента", "Student code")}<input maxlength="80"></label><ul></ul><label>${t("Комментарий", "Comment")}<textarea maxlength="1500" rows="3"></textarea></label><button>${t("Убрать из ведомости", "Remove from gradebook")}</button>`;
      const name = row.querySelector("input")!,
        note = row.querySelector("textarea")!;
      const update = () => {
        row.querySelector("summary")!.textContent =
          entry.student +
          " · " +
          r.label +
          " · " +
          r.earned +
          " / " +
          r.possible;
      };
      name.value = entry.student;
      note.value = entry.comment;
      name.oninput = () => {
        entry.student = name.value;
        update();
        save();
      };
      note.oninput = () => {
        entry.comment = note.value;
        save();
      };
      update();
      for (const line of r.detail) {
        if (line) {
          const li = document.createElement("li");
          li.textContent = line;
          row.querySelector("ul")!.append(li);
        }
      }
      row.querySelector("button")!.onclick = () => {
        if (
          confirm(
            t("Удалить запись и комментарий?", "Remove entry and comment?"),
          )
        ) {
          book.entries.splice(i, 1);
          save();
          ledger();
        }
      };
      el.append(row);
    });
    get("CSV").onclick = () =>
      saveFile(
        "grades.csv",
        csv([
          [
            t("Студент", "Student"),
            t("Работа", "Task"),
            t("Баллы", "Score"),
            t("Максимум", "Maximum"),
            t("Комментарий", "Comment"),
          ],
          ...results.map((r, i) => [
            book.entries[i].student,
            r.label,
            String(r.earned),
            String(r.possible),
            book.entries[i].comment,
          ]),
        ]),
      );
    get("Print").onclick = () => window.print();
  };
  const solve = () => {
    const a = book.a,
      items = questions(a);
    get("Body").innerHTML = `<form id="teacherSolve">
 <div class="teacherTools"><button type="button" id="teacherBack">← ${back}</button><button type="button" id="teacherPrint">${t("Печать / PDF", "Print / PDF")}</button></div>
 <p>${criteria}</p>
 <label>${t("Код студента", "Student code")}<input maxlength="80" name="student" required pattern=".*\\S.*"></label>
 ${items
   .map(
     (
       { d, task },
       i,
     ) => `<section><h2>${i + 1}. ${tr(d.title)}</h2><p>${tr(d.intro)}</p>${a.paired ? "" : `<p>${d.formula}</p>`}
 <div class="teacherRow"><b>${tr(d.x)} = ${task}</b><label>${tr(d.y)}<input name="v${i}" required maxlength="42" inputmode="decimal"></label></div>
 <div class="teacherFeedback" hidden></div></section>`,
   )
   .join("")}
 <label>${t("Объясните результат и назовите ограничение метода.", "Interpret the result and explain a limitation.")}<textarea rows="4" name="conclusion" maxlength="1500" required></textarea></label>
 <div class="teacherTools"><button class="teacherMain" id="teacherGrade">${t("Проверить", "Check answers")}</button><button id="teacherReport" type="button" hidden>${t("Скачать отчёт", "Save report")} ↓ JSON</button></div>
 <p role="status" id="teacherScore"></p></form>`;
    get("Back").onclick = () => {
      book.solving = false;
      save();
      draw();
    };
    get("Print").onclick = () => window.print();
    const form = get<HTMLFormElement>("Solve");
    const fields = form.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement
    >("input,textarea");
    const feedback = form.querySelectorAll<HTMLElement>(".teacherFeedback");
    for (const el of fields) el.value = book.draft[el.name] ?? "";
    form.oninput = () => {
      for (const el of fields) {
        book.draft[el.name] = el.value;
        el.setCustomValidity("");
      }
      get("Score").textContent = "";
      get("Report").hidden = true;
      feedback.forEach((el) => (el.hidden = true));
      save();
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const values = new FormData(form);
      for (const el of fields) {
        if (
          !el.value.trim() ||
          (el.name.startsWith("v") && assess(el.value, 0) === "invalid")
        ) {
          el.setCustomValidity(t("Проверьте ввод", "Check your input"));
          el.reportValidity();
          return;
        }
      }
      const data: Response = response({
        format: "geolab-response/1",
        assignment: a,
        values: items.map((_, i) => values.get("v" + i)),
        student: values.get("student"),
        conclusion: values.get("conclusion"),
      });
      const result = review(data, t);
      feedback.forEach((el, i) => {
        const { d, answer } = items[i];
        el.hidden = false;
        el.textContent =
          (assess(data.values[i], answer) === "correct"
            ? t("Верно. ", "Correct. ")
            : t("Проверьте расчёт. ", "Check the calculation. ")) +
          tr(d.why) +
          " " +
          tr(d.limit);
      });
      get("Score").textContent =
        t("Результат", "Score") +
        " · " +
        result.earned +
        " / " +
        result.possible;
      get("Report").hidden = false;
      get("Report").onclick = () =>
        saveFile("response-" + a.seed + ".json", JSON.stringify(data, null, 2));
    };
  };
  draw();
}
