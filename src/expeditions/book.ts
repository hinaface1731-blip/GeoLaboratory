import {
  channels,
  grid,
  hypotheses,
  maxima,
  type evidence,
  type Ore,
  type oreReport,
} from "./state.ts";
import { line } from "../../expeditions.ts";
import { fmt, tag, model, type T } from "./profile.ts";

export function table(
  title: string,
  labels: string[],
  rows: (number | string)[][],
) {
  return `<div class="oreTable" tabindex="0" role="region" aria-label="${title}"><table><caption>${title}</caption><thead><tr>${labels.map((l) => "<th scope=col>" + l + "</th>").join("")}</tr></thead><tbody>${rows.map((r) => "<tr>" + r.map((v) => "<td>" + v + "</td>").join("") + "</tr>").join("")}</tbody></table></div>`;
}

// A display rounded to 2 can hide which side of the exercise threshold a value lies on.
const threshold = (v: number) => (v > 2 && fmt(v) === "2" ? ">2" : fmt(v));
const probability = (p: number) =>
  p < 0.00001 ? "&lt;0.001" : p > 0.99999 ? "&gt;99.999" : fmt(100 * p);

export function records(s: Ore, d: ReturnType<typeof evidence>, t: T) {
  const metres = t("м", "m");
  const infer = s.stage === "infer" || s.stage === "report";
  const selected = tag(s.run.model);
  return `${d.observations.length ? `<p class="oreOverflow">${t("Прокручивайте широкие таблицы по горизонтали", "Scroll wide tables horizontally")} ↔</p>` : ""}${
    infer
      ? table(
          t("Сравнение моделей", "Model comparison"),
          [t("Модель", "Model"), "χ²", "Δχ²", "P, %"],
          d.order.map((i) => [
            model(i, t),
            fmt(d.chi[i]),
            threshold(d.chi[i] - d.chi[d.order[0]]),
            probability(d.probs[i]),
          ]),
        )
      : ""
  }
 ${
   d.observations.length
     ? table(
         t("Полевой журнал", "Field log"),
         [
           "№",
           "x, " + metres,
           t("Поле", "Field"),
           "d",
           "σ",
           "D",
           "F(" + selected + ")",
           "(d−F)/σ",
         ],
         d.observations.map((o, i) => [
           i + 1,
           o.x,
           channels[o.m].name + " · " + channels[o.m].unit,
           fmt(o.y),
           o.sigma,
           o.difference === null ? "—" : threshold(o.difference),
           fmt(o.predicted),
           fmt(o.residual),
         ]),
       )
     : ""
 }
 <details><summary>${t("Поля в точках сети и методика", "Station predictions and method")}</summary>
 <p>${t("Синтетическая сфера в однородной среде. R = 35 м, центр на глубине 95 м, Δρ = +900 кг/м³. Намагниченность вертикальна, z вниз. Гравитация одинаковая для тел с одним центром и избытком массы. Сравните их ΔBz. По этим полям нельзя определить содержание металла.", "Synthetic sphere in homogeneous rock. R = 35 m, centre depth 95 m, Δρ = +900 kg/m³. Magnetization vertical, z down. Equal excess masses at one centre yield the same gravity. Compare ΔBz. These fields cannot determine metal grade.")}</p>
 <p>${t("Ошибки независимы, нормальны. d — замер, F — прогноз, σ — стандартное отклонение. Перебор шести вариантов с равными априорными вероятностями. χ² = Σ[(d−F)/σ]², P ∝ exp(−χ²/2). Вероятности условны для этого набора. Прогноз участника не меняет веса.", "Independent Gaussian errors. d is a reading, F the prediction, σ the standard deviation. Exhaustive search over six equally likely candidates. χ² = Σ[(d−F)/σ]², P ∝ exp(−χ²/2). Probabilities apply to this set only. The learner's prediction does not change the weights.")}</p>
 ${table(
   t("Прогноз", "Prediction"),
   [t("Модель", "Model"), ...line.map((x) => x + " " + metres)],
   hypotheses.flatMap((_, i) =>
     channels.map((c, m) => [
       tag(i) + " · " + c.name + " " + c.unit,
       ...grid[i][m].map(fmt),
     ]),
   ),
 )}
 <a href="#study-misfit">${t("Невязки", "Residuals")}</a> · <a href="#study-bayes">${t("Формула Байеса", "Bayes’ rule")}</a></details>`;
}

export function marks(r: ReturnType<typeof oreReport>, t: T) {
  const criteria = {
    methods: [
      t("Методы", "Methods"),
      t(
        "5 за один метод, 15 за оба. Магнитный канал различает тела одинаковой плотности.",
        "5 for one method, 15 for both. Magnetics can distinguish bodies of the same density.",
      ),
    ],
    network: [
      t("Сеть", "Coverage"),
      t(
        "По 5 за наблюдения над каждым возможным центром.",
        "5 for sampling each candidate centre.",
      ),
    ],
    qc: [
      t("Контроль", "QC"),
      t(
        "10 за верный вывод по повторам, 3 за признание их отсутствия.",
        "10 for correct repeat assessment, 3 for recognising missing repeats.",
      ),
    ],
    interpretation: [
      t("Модель", "Model"),
      t(
        "20 за выбор при Δχ² ≤ 2. Только 5, если подходят все шесть.",
        "20 for choosing Δχ² ≤ 2. Only 5 if all six qualify.",
      ),
    ],
    uncertainty: [
      t("Неопределённость", "Uncertainty"),
      t(
        "15 за верное различение неопределённости позиции или намагниченности и единственного решения среди кандидатов.",
        "15 for correctly identifying location or magnetization ambiguity, or a single remaining candidate.",
      ),
    ],
    well: [
      t("Скважина", "Well"),
      t(
        "15 за максимум P пересечения ≥ 50 % или обоснованную отсрочку при нескольких решениях.",
        "15 for maximum hit probability ≥ 50% or informed deferral when several models fit.",
      ),
    ],
    economy: [
      t("Экономия", "Economy"),
      t(
        "4 плюс остаток до 10 при двух методах, охвате двух центров, допустимой модели и обоснованном решении.",
        "4 plus unspent units up to 10 for both methods, at least two centres sampled, a plausible model and a justified decision.",
      ),
    ],
  };
  return `<h2>${t("Разбор решений", "Decision review")} · ${r.total} / 100</h2>
 <p>${t("Оценка учитывает только информацию до бурения. Текст заключения проверяет преподаватель.", "Scores use pre-drilling evidence only. A teacher reviews the written conclusion.")}</p>
 <dl>${(Object.keys(maxima) as (keyof typeof maxima)[]).map((k) => `<dt>${criteria[k][0]} · ${r.score[k]} / ${maxima[k]}</dt><dd>${criteria[k][1]}</dd>`).join("")}</dl>`;
}
