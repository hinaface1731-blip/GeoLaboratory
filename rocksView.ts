import { modalPanel } from "./modalView";
import {
  example,
  formula,
  classify,
  fields,
  groups,
  names,
  type Mode,
} from "./qap.ts";
import "./rocks.css";
type T = (ru: string, en: string) => string;
type Result = Extract<ReturnType<typeof classify>, { ids: string[] }>;
function plot(mode: Mode, r: Result, t: T) {
  const xy = (x: number, z: number) => [
    40 + 520 * (((1 - z / 100) * x) / 100 + z / 200),
    484 - 4.5 * z,
  ];
  const foid = mode.f > 0;
  const [x, y] = xy(r.lo ?? 50, r.z),
    end = xy(r.hi ?? 50, r.z)[0];
  const colors = [
    "#e9c9ad",
    "#fae3cb",
    "#f2dbc8",
    "#e7e2ca",
    "#d2e0d4",
    "#bbd6cf",
  ];
  return `<svg viewBox="0 0 600 532" role="img" aria-label="${t("Поля классификации", "Classification fields")} ${r.ids.join(", ")}">
${fields
  .filter((b) => b.foid === foid)
  .map((b) => {
    const { id, left: l, right: h, bottom: d, top: u } = b;
    const [cx, cy] = xy((l + h) / 2, id === "1a" ? 93 : (d + u) / 2);
    const active = r.ids.includes(id);
    return `<g><title>${id} · ${names(id, mode.an, r.mafic, t).join(" / ")}</title><polygon points="${[xy(l, d), xy(h, d), xy(h, u), xy(l, u)].join(" ")}" fill="${active ? "#196452" : colors[([0, 10, 35, 50, 65, 90].indexOf(l) + (d === 5 || d === 60 || d === 10 ? 1 : 0)) % 6]}" stroke="#53655e" stroke-width="1.25"/><text x="${cx}" y="${cy + 6}" fill="${active ? "white" : "#213832"}">${id}</text></g>`;
  })
  .join("")}
${(foid ? [10, 60] : [5, 20, 60, 90])
  .map((z) => {
    const [cx, cy] = xy(0, z);
    return `<text x="${cx - 23}" y="${cy + 5}">${z}</text>`;
  })
  .join("")}
<text x="300" y="23">${foid ? "F" : "Q"}</text><text x="21" y="490">A</text><text x="579" y="490">P</text>
${(foid ? [10, 50, 90] : [10, 35, 65, 90]).map((v) => `<text x="${xy(v, 0)[0]}" y="517">${v}</text>`).join("")}
<g stroke="white" stroke-width="3" fill="#a63711" pointer-events="none">${mode.u ? `<path d="M${x} ${y} H${end}" stroke-width="10"/><path d="M${x} ${y} H${end}" stroke="#a63711" stroke-width="5"/><circle cx="${end}" cy="${y}" r="8"/>` : ""}<circle cx="${x}" cy="${y}" r="8"/></g></svg>`;
}
export function rocksView(root: HTMLElement, t: T) {
  const title = t("Определение магматических пород", "Naming an igneous rock");
  document.title = title + " · GeoLab";
  const presets: [string, Mode][] = [
    [
      t("Гранит", "Granite"),
      { q: 30, a: 32, p: 28, f: 0, m: 10, u: 0, an: null },
    ],
    [
      t("На границе", "Boundary"),
      { q: 20, a: 28, p: 52, f: 0, m: 12, u: 0, an: 30 },
    ],
    [
      t("Спорные зёрна", "Uncertain grains"),
      { q: 25, a: 18, p: 37, f: 0, m: 20, u: 20, an: null },
    ],
    [
      t("Без кварца", "Quartz-free"),
      { q: 0, a: 4, p: 76, f: 0, m: 20, u: 0, an: 65 },
    ],
    [
      t("С нефелином", "With nepheline"),
      { q: 0, a: 50, p: 20, f: 20, m: 10, u: 0, an: null },
    ],
  ];
  const labels = [
    t("Кварц", "Quartz"),
    t("Щелочной шпат", "Alkali feldspar"),
    t("Плагиоклаз", "Plagioclase"),
    t("Фельдшпатоиды", "Feldspathoids"),
    t("Прочие минералы", "Other minerals"),
    t("Шпат A или P", "Feldspar A or P"),
    t("Среднее An, мол. %", "Mean An, mol %"),
  ];
  const keys = [...groups, "an"] as const;
  const key = "geolab.qapf.v1";
  root.innerHTML = `<article class="wrap atlas rocks"><div class="atlasHead"><div><small><i></i> ${t("Петрография · Практикум", "Petrography · Lab")} / QAPF</small><h1>${title}</h1></div><a href="#atlas-thin">${t("К микроскопу", "Microscope")} →</a></div>
<p>${t("Для обычных крупнозернистых интрузивных пород. Введите число точек по минералам или выберите учебный пример.", "For ordinary coarse-grained intrusive rocks. Enter point counts by mineral or try a synthetic example.")}</p>
<div class="rockOptions">${presets.map(([label], i) => `<button data-example="${i}">${label}</button>`).join("")}</div>
<label class="rockSelect">${t("Загрузить пример по полю", "Load an example by field")}<select id="rockField"><option value="">${t("Выберите поле диаграммы", "Choose a diagram field")}</option>${fields.map((b) => `<option value="${b.id}">${b.id} · ${names(b.id, null, 20, t).join(" / ")}</option>`).join("")}</select></label>
<div class="rockDesk"><section><h2>${t("Подсчёт точек", "Point counts")}</h2>
${keys.map((k, i) => `<label><b>${k === "an" ? "An" : k.toUpperCase()}</b>${labels[i]}<input id="rock-${k}" type="number" min="${i === 6 ? 5 : 0}" max="${i === 6 ? 100 : i === 5 ? 1000 : 1000000}" step="${i === 6 ? "any" : 1}" ${i === 6 ? 'placeholder="—"' : "required"}></label>`).join("")}
<p>${t("U входит в сумму шпатов. Оставьте An пустым, если доля анортитового компонента неизвестна.", "U counts towards feldspar. Leave An blank if the anorthite fraction is unknown.")}</p><small id="rockSave"></small></section>
<figure id="rockPlot"></figure>
<section><h2>${t("Определение", "Identification")}</h2><div id="rockResult" aria-live="polite"></div><button id="rockCSV">↓ ${t("Скачать расчёт", "Download calculation")} · CSV</button></section></div>
<div id="modalRock"></div><div class="rockNotes"><section><h2>${t("Как читать треугольник", "Reading the triangle")}</h2><p>${t("Уберите M из суммы. Высота точки показывает долю Q или F в остатке. На этой высоте отсчитайте слева направо долю P среди шпатов. При F > 0 треугольник F–A–P развёрнут вершиной вверх.", "Exclude M. Height gives the Q or F fraction in the remainder. At that height read the P fraction of feldspars from left to right. When F > 0 the F–A–P triangle is shown apex up.")}</p>
<p>${t("К A относят и альбит с An ниже 5. В M входят, например, биотит, пироксены и апатит. Доли площади оценивают объём при репрезентативной выборке. Массовые проценты оксидов для этой диаграммы не подходят.", "A includes albite below An 5. M includes biotite, pyroxenes and apatite. Area fractions estimate volume with representative sampling. Oxide weight percentages cannot be used here.")}</p><a href="#atlas">${t("Атлас минералов", "Mineral atlas")} →</a></section>
<section><h2>${t("Опыт с двумя ответами", "A two-answer experiment")}</h2><p>${t("Выберите «Без кварца». Уменьшите An с 65 до 35. Почему точка осталась на месте? Затем уменьшите M до 5.", "Choose Quartz-free. Lower An from 65 to 35. Why did the point stay put? Then reduce M to 5.")}</p><details><summary>${t("Проверить объяснение", "Check your explanation")}</summary><p>${t("P занимает 76 из 80 точек шпатов, то есть 95 %. В поле 10 состав плагиоклаза различает габбро и диорит. После замены M доля прочих минералов равна 5/85 ≈ 5,88 %. При M < 10 % получаем анортозит.", "P occupies 76 of 80 feldspar points, or 95%. In field 10 plagioclase chemistry distinguishes gabbro from diorite. After editing M, other minerals make up 5/85 ≈ 5.88%. Below 10% M the rock is anorthosite.")}</p></details>
<a href="https://nora.nerc.ac.uk/id/eprint/3223/1/RR99006.pdf">BGS · RR 99/06 · §5.1.3 · ${t("рис.", "fig.")} 11–12 →</a></section></div></article>`;
  const panel = modalPanel(root, t);
  const inputs = keys.map((k) =>
    root.querySelector<HTMLInputElement>("#rock-" + k)!,
  );
  const chart = root.querySelector<HTMLElement>("#rockPlot")!,
    out = root.querySelector<HTMLElement>("#rockResult")!,
    save = root.querySelector<HTMLElement>("#rockSave")!,
    csv = root.querySelector<HTMLButtonElement>("#rockCSV")!;
  const pct = (v: number) =>
    Number(v.toFixed(5)).toLocaleString(t("ru", "en"), {
      maximumFractionDigits: 5,
    }) + " %";
  function render() {
    const mode = Object.fromEntries(
      keys.map((k, i) => [
        k,
        k === "an" && !inputs[i].value && !inputs[i].validity.badInput
          ? null
          : inputs[i].valueAsNumber,
      ]),
    ) as Mode;
    const r = classify(mode);
    panel.update("error" in r ? undefined : mode);
    root
      .querySelectorAll<HTMLButtonElement>("[data-example]")
      .forEach((b, i) =>
        b.setAttribute(
          "aria-pressed",
          String(keys.every((k) => mode[k] === presets[i][1][k])),
        ),
      );
    if ("error" in r) {
      csv.disabled = true;
      chart.innerHTML = "";
      save.textContent = t("Правка не сохранена", "Edit not saved");
      out.textContent = {
        empty: t("Добавьте точки.", "Add points."),
        range: t(
          "Введите целые числа от 0 до 1 000 000, U до 1000. An от 5 до 100 или пустое поле.",
          "Use integers 0–1,000,000, U up to 1000. Enter An from 5 to 100 or leave blank.",
        ),
        pair: t(
          "Проверьте Q и F. Одновременное присутствие требует пересмотра определения минералов.",
          "Recheck Q and F. Simultaneous presence calls for a review of mineral identification.",
        ),
        ultra: t(
          "M ≥ 90 %. Нужна классификация ультрамафических пород.",
          "M ≥ 90%. Use the ultramafic classification.",
        ),
      }[r.error!];
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(mode));
      save.textContent = t("Сохранено в браузере", "Saved in browser");
    } catch {
      save.textContent = t("Хранилище недоступно", "Storage unavailable");
    }
    chart.innerHTML =
      plot(mode, r, t) +
      `<figcaption>${mode.u ? t("Отрезок между крайними составами", "Span between end members") : t("Точка образца", "Sample point")} · P/(A + P) →</figcaption>`;
    const rows = r.ids.map(
      (id) => [id, names(id, mode.an, r.mafic, t)] as const,
    );
    out.innerHTML =
      rows
        .map(
          ([id, n]) =>
            `<div class="rockName"><b>${id}</b> ${n.join(" / ")}</div>`,
        )
        .join("") +
      (r.boundary
        ? `<p>${t("На границе учтены соседние поля.", "Adjacent fields included at a boundary.")}</p>`
        : "") +
      (rows.some(([, n]) => n.length > 1)
        ? `<p>${t("Для выбора нужно An ниже или выше 50.", "To distinguish, An must be below or above 50.")}</p>`
        : "") +
      `<dl>${[
        [t("Всего", "Total"), r.total],
        ["M", pct(r.mafic)],
        [mode.f ? "FAP" : "QAP", r.sum],
        [mode.f ? "F / FAP" : "Q / QAP", pct(r.z)],
        [
          "P / (A + P)",
          r.lo === null ? "—" : pct(r.lo) + (mode.u ? " – " + pct(r.hi!) : ""),
        ],
      ]
        .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
        .join("")}</dl>` +
      (mode.u
        ? `<p>${t("Проверены все распределения U между A и P. Число вариантов", "All allocations of U to A and P checked. Cases")} · ${mode.u + 1}. ${t("Это диапазон составов без оценки вероятности.", "This range carries no probability estimate.")}</p>`
        : "");
    if (mode.an !== null && mode.p > 0) {
      const atoms = Object.entries(formula(mode.an))
        .map(
          ([atom, num]) => atom + "<sub>" + Number(num.toFixed(5)) + "</sub>",
        )
        .join("");
      out.innerHTML += `<p>${t("Идеальный плагиоклаз", "Ideal plagioclase")} · An${mode.an}<br><strong>${atoms}</strong></p><details><summary>${t("Баланс зарядов", "Charge balance")}</summary><p>${t("При переходе от альбита к анортиту пара Na⁺ + Si⁴⁺ замещается на Ca²⁺ + Al³⁺. В обоих случаях суммарный заряд +5. Калий и зональность здесь не учитываются.", "From albite to anorthite, Ca²⁺ + Al³⁺ replaces Na⁺ + Si⁴⁺. Both pairs carry +5. Potassium and zoning are omitted.")}</p></details>`;
    }
    csv.disabled = false;
    csv.onclick = () => {
      const text = [
        "q,a,p,f,m,u,an,total,normalized_count,m_pct,q_or_f_pct,p_feld_min_pct,p_feld_max_pct,field,name",
        ...rows.map(([id, n]) =>
          [
            ...keys.map((k) => mode[k]),
            r.total,
            r.sum,
            r.mafic,
            r.z,
            r.lo,
            r.hi,
            id,
            n.join(" / "),
          ].join(","),
        ),
      ].join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }),
      );
      a.download = "GeoLab-QAPF.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  }
  function fill(mode: Mode) {
    keys.forEach((k, i) => (inputs[i].value = String(mode[k] ?? "")));
    render();
  }
  inputs.forEach((el) => (el.oninput = render));
  root
    .querySelectorAll<HTMLButtonElement>("[data-example]")
    .forEach((b, i) => (b.onclick = () => fill(presets[i][1])));
  const picker = root.querySelector<HTMLSelectElement>("#rockField")!;
  picker.onchange = () => {
    const field = fields.find((b) => b.id === picker.value);
    if (field) fill(example(field));
    picker.value = "";
  };
  let initial = presets[0][1];
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!("error" in classify(stored))) initial = stored;
  } catch {
    /* start with granite */
  }
  fill(panel.initial ?? initial);
}
