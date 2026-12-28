import { cases } from "./examCases.ts";
import { topics, exercise, assess } from "../../curriculum.ts";
import { oreReport, validateOre } from "../expeditions/state.ts";

export type Assignment = {
  format: "geolab-assignment/1";
  seed: number;
  paired: boolean;
  labs: string[];
};
export type Response = {
  format: "geolab-response/1";
  assignment: Assignment;
  student: string;
  values: string[];
  conclusion: string;
};
export type Result = {
  name: string;
  label: string;
  earned: number;
  possible: number;
  detail: string[];
};
export type Translator = (ru: string, en: string) => string;

const check = (v: boolean) => {
  if (!v) throw new RangeError("Invalid GeoLab task or report");
};
const isText = (s: unknown, n: number) =>
  typeof s === "string" && s.length <= n;
const seedValid = (s: number) => Number.isInteger(s) && s >= 0 && s < 10000;

export function assignment(value: unknown): Assignment {
  const { format, seed, paired, labs } = value as Assignment;
  check(
    format === "geolab-assignment/1" &&
      seedValid(seed) &&
      typeof paired === "boolean" &&
      Array.isArray(labs) &&
      labs.length >= 1 &&
      labs.length <= topics.length &&
      new Set(labs).size === labs.length &&
      labs.every((id) => topics.some((d) => d.id === id)),
  );
  return { format, seed, paired, labs };
}
export const questions = (a: Assignment) =>
  a.labs.flatMap((id) => {
    const d = topics.find((topic) => topic.id === id)!;
    return (a.paired ? [a.seed, a.seed + 1] : [a.seed]).map((seed) => ({
      d,
      ...exercise(d, seed),
    }));
  });
export function response(data: unknown): Response {
  const {
    format,
    assignment: a,
    student,
    values,
    conclusion,
  } = data as Response;
  const variant = assignment(a);
  check(
    format === "geolab-response/1" &&
      isText(student, 80) &&
      !!student.trim() &&
      isText(conclusion, 1500) &&
      Array.isArray(values) &&
      values.length === questions(variant).length &&
      values.every((v) => isText(v, 42) && assess(v, 0) !== "invalid"),
  );
  return { format, assignment: variant, student, values, conclusion };
}
export function review(value: unknown, t: Translator): Result {
  const data = value as { format: string };
  const tr = (s: string) => {
    const [a, b] = s.split("|");
    return b ? t(a, b) : a;
  };
  if (data.format === "geolab-ore-report/1") {
    const s = validateOre((value as { expedition: unknown }).expedition);
    const r = oreReport(s);
    return {
      name: "",
      label: t("Руда", "Ore") + " · " + s.run.seed,
      earned: r.total,
      possible: 100,
      detail: [
        ...Object.entries(r.maxima).map(
          ([k, max]) =>
            k + " · " + r.score[k as keyof typeof r.score] + " / " + max,
        ),
        s.reason,
        s.conclusion,
      ],
    };
  }
  if (data.format === "geolab-exam/1") {
    // Legacy exports store localized choice labels, but no stable choice identifier.
    const { seed, report } = value as {
      seed: number;
      report: {
        id: string;
        task: number;
        input: string;
        choice: string;
        reason: boolean;
      }[];
    };
    check(
      seedValid(seed) &&
        Array.isArray(report) &&
        report.length === cases.length,
    );
    let earned = 0;
    const detail = report.map((r, i) => {
      check(
        r.id === cases[i][0] &&
          isText(r.input, 42) &&
          isText(r.choice, 500) &&
          typeof r.reason === "boolean",
      );
      const d = topics.find((d) => d.id === r.id)!;
      const ex = exercise(d, seed);
      check(r.task === ex.task);
      const ok = assess(r.input, ex.answer) === "correct";
      const reason = cases[i][2].split("|").includes(r.choice);
      earned += Number(ok) + Number(reason);
      return (
        tr(d.title) +
        " · " +
        r.input +
        (ok ? " ✓ " : " × ") +
        r.choice +
        (reason ? " ✓" : " ×")
      );
    });
    detail.push(
      t(
        "Расчёты и варианты ответов проверены заново. Неизвестная формулировка получает 0 за выбор.",
        "Rechecked calculations and choices. Unrecognized choice text earns zero.",
      ),
    );
    return {
      name: "",
      label: t("Итоговая", "Exam") + " · " + seed,
      earned,
      possible: 16,
      detail,
    };
  }
  const r = response(value);
  const a = r.assignment;
  let earned = 0;
  const detail = questions(a).map(({ d, task, answer }, i) => {
    const v = r.values[i];
    const ok = assess(v, answer) === "correct";
    earned += Number(ok);
    return [
      tr(d.title),
      tr(d.x) + " = " + task,
      tr(d.y) + " = " + v + (ok ? " ✓" : " ×"),
      t("Эталон ", "Reference ") + Number(answer.toPrecision(6)),
      "Δ = " + Number((Number(v.replace(",", ".")) - answer).toPrecision(4)),
      d.formula,
    ].join(" · ");
  });
  detail.push(r.conclusion);
  return {
    name: r.student,
    label:
      t("Практикум", "Practice") +
      " · " +
      a.seed +
      (a.paired ? " ×2" : "") +
      " · " +
      a.labs.join(", "),
    earned,
    possible: r.values.length,
    detail,
  };
}

// Escape spreadsheet formula prefixes even when a pasted comment starts with whitespace.
export function csv(rows: string[][]) {
  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map(
            (cell) =>
              '"' +
              (/^\s*[=+@-]|^[\t\r\n]/.test(cell) ? "'" : "") +
              cell.replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
