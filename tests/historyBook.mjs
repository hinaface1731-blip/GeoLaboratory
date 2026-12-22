import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { base, column } from "../basin.ts";
import { budget, restore } from "../history.ts";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
mkdirSync("dist/plates", { recursive: true });
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const lang of ["ru", "en"]) {
    const p = await browser.newPage();
    const t = (ru, en) => (lang === "ru" ? ru : en);
    await p.goto(standalone + "#history");
    if (lang === "en") await p.click("#lang");
    await p.waitForSelector("#histPlot svg");
    const fonts = await p.evaluate(() =>
      [...document.styleSheets[0].cssRules]
        .filter((r) => r.type === CSSRule.FONT_FACE_RULE)
        .map((r) => r.cssText)
        .join("\n"),
    );
    const diagrams = [];
    for (const i of [5, 2, 3, 4]) {
      await p.click('[data-event="' + i + '"]');
      const svg = await p.innerHTML("#histPlot");
      diagrams[i] = svg.replace(
        /(id="|url\(#)(gravel|granite|sand|strata)/g,
        "$1s" + i + "$2",
      );
    }
    const m = t("м", "m");
    const fmt = (x) => x.toFixed(2).replace(".", t(",", "."));
    const a = column(base, 275),
      b = column(base, 500);
    const area = budget(base, 5);
    const header = (n, name) =>
      `<section><header>GEOLAB &nbsp; / &nbsp; ${t("ПОЛИГОН", "BASIN")} &nbsp; + &nbsp; ${t("СТРАТИГРАФИЯ", "STRATIGRAPHY")}<b>0${n} / 02</b></header><h1>${name}</h1>`;
    const footer = `<footer>GeoLab 1.10 &nbsp; · &nbsp; #history &nbsp; · &nbsp; ${t("Учебная модель", "Synthetic model")}<b>Earle §8.2 &nbsp; / &nbsp; Waldron &amp; Snyder</b></footer></section>`;
    const qs = [
      t(
        "Проследите красный прослой. Обведите место, где он исчезает под гравием, и место, где он смещён. Как отличить размыв от разрыва?",
        "Trace the red marker. Circle where it disappears under gravel and where it is offset. How do you distinguish erosion from faulting?",
      ),
      t(
        "Вычтите глубину кровли из глубины подошвы. Для каждой скважины вычислите долю размытого песчаника. Можно ли перенести эту долю на весь профиль?",
        "Subtract top depth from base depth. Calculate the fraction removed at each well. Can you extrapolate either result across the whole section?",
      ),
      t(
        "Нарисуйте два возможных порядка складчатости и разлома. Какая находка поможет выбрать между ними?",
        "Sketch two different orders for folding and faulting. What field observation could distinguish them?",
      ),
      t(
        "Допустим, маркер образовался 13 млн лет назад, а основание гравия датировано 9 млн лет. Сколько длился размыв?",
        "Suppose the marker formed 13 million years ago and the base of the gravel dates to 9 million years ago. How long did erosion last?",
      ),
    ];
    const first =
      header(1, t("Куда исчез прослой?", "Where did the marker go?")) +
      `<p>${t("Вначале на граните накопилось 64 м кварцевого песка. Красная линия отмечает тонкий прослой на 5/7 мощности от подошвы. Породы не перевёрнуты. Уплотнением пренебрегаем.", "Initially 64 m of quartz sand accumulated above granite. The red line marks a thin bed 5/7 of the way up from the base. Beds are upright. Ignore compaction.")}</p>
 ${diagrams[5]}<aside>${t("Тёмный фон — гранит, зелёный — песчаник, охра — гравий. Глубина от поверхности. По вертикали ×1,6.", "Dark green granite, light green sandstone, ochre gravel. Depth below surface. Vertical exaggeration ×1.6.")}</aside>
 <table><tr>${[t("Скважина", "Well"), t("Кровля", "Top"), t("Подошва", "Base"), t("Осталось", "Retained"), t("Размыто", "Removed")].map((s) => "<th>" + s + "</th>").join("")}</tr>${[a, b].map(({ layers }, i) => `<tr><td>E ${i ? 500 : 275} ${m}</td><td>${fmt(layers.top)} ${m}</td><td>${fmt(layers.bed)} ${m}</td><td>_______ ${m}</td><td>_______ %</td></tr>`).join("")}</table>
 ${qs.map((s, i) => `<div class="q"><strong>0${i + 1}</strong> ${s}<div class="rule"></div><div class="rule"></div></div>`).join("")}` +
      footer;
    const second =
      header(
        2,
        t("Две истории одного разреза", "Two histories of one section"),
      ) +
      `<p>${t("Один из возможных сценариев показан ниже. Сравните с собственной реконструкцией. Числа обозначают порядок событий, а не возраст.", "One possible sequence is shown below. Compare it with your own reconstruction. Numbers indicate relative order only.")}</p>
 ${[
   t(
     "Складка. Прослой изгибается вместе с подошвой. Расстояние между ними по вертикали сохраняется.",
     "Folding. The marker bends with the base. Their vertical separation stays constant.",
   ),
   t(
     "Разлом. Восточный блок опускается на 32 м. По разные стороны разлома один маркер лежит на разных глубинах.",
     "Faulting. The east block drops 32 m. The same marker occurs at different depths across the break.",
   ),
   t(
     "Размыв. Пунктир показывает прежнюю кровлю. У E 275 м срезан и маркер. Позже врез заполнится гравием.",
     "Erosion. Dashes restore the old roof. At E 275 m even the marker is gone. Later gravel fills the channel.",
   ),
 ]
   .map(
     (v, i) =>
       `<div class="row"><div>${diagrams[i + 2]}</div><p><strong>0${i + 2}</strong> ${v}</p></div>`,
   )
   .join("")}
 <h2>${t("Проверка расчёта", "Checking the numbers")}</h2>
 <p>${[a, b].map(({ layers: c }, i) => `E ${i ? 500 : 275} · ${fmt(c.bed)} − ${fmt(c.top)} = ${fmt(c.h)} ${m}. &nbsp; (64 − ${fmt(c.h)}) / 64 ≈ ${fmt((100 * c.removed) / 64)} %`).join("<br>")}</p>
 <aside>${t("Для E 275 м принимаются 41,01 % по модели и 41,02 % по округлённой таблице.", "At E 275 m, accept 41.01% from the model or 41.02% from the rounded table.")}</aside>
 <p>${t("По всему профилю размыто", "Across the section erosion removed")} ${fmt(area.removed)} / 51 200 ≈ ${fmt((100 * area.removed) / area.deposited)} %. ${t("В каждой скважине известна лишь локальная мощность. В модели площадь получена суммированием по полосам шириной 1 м.", "Each well samples one location. The model integrates the area over strips one metre wide.")}</p>
 <h2>${t("Где искать новую улику", "Finding another clue")}</h2>
 <p>${t("В точке E 275 м после первого движения подошва была бы на глубине", "At E 275 m, the first displacement puts the base at")} ${fmt(restore(base, 275, 2, "fold").bed)} ${m} ${t("при складке или", "for folding or")} ${fmt(restore(base, 275, 2, "fault").bed)} ${m} ${t("при разломе. Итог одинаков, так как вертикальные смещения складываются. В поле ищите промежуточный слой, который перекрывает уже смятые пласты и сам смещён разломом. Это свидетельство движения по разлому после складчатости.", "for faulting. Vertical shifts add in either order. Look for an intermediate bed covering folded layers and itself offset by the fault. That records slip after folding.")}</p><p><strong>04</strong> ${t("Разность возрастов 4 млн лет даёт верхнюю границу. Часть интервала заняли накопление песка над маркером и деформация. Длительность самого размыва неизвестна.", "The 4 Myr difference gives an upper bound. Deposition above the marker and deformation also occupied part of that interval. The duration of erosion is unknown.")}</p>` +
      footer;
    await p.setContent(`<!doctype html><html lang="${lang}"><style>${fonts}
 @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#183931;font:15px/1.45 'IBM Plex Sans'}section{position:relative;width:210mm;height:297mm;padding:13mm 16mm;break-after:page}section:last-child{break-after:auto}header,footer{font:13px 'IBM Plex Mono';color:#205f53}header{border-bottom:2px solid;padding-bottom:10px}b{float:right}footer{position:absolute;bottom:11mm;left:16mm;right:16mm;border-top:1px solid #b5c8be;padding-top:9px;font-size:12px}h1,h2{font:500 32px 'IBM Plex Serif';margin:13px 0 8px}h2{font-size:23px}p{margin:8px 0}svg{display:block;width:100%;font:19px 'IBM Plex Mono';fill:#264b42}aside{font-size:13px;color:#425b52}table{border-collapse:collapse;width:100%;margin-top:12px}th,td{text-align:left;padding:6px 9px;border-bottom:1px solid #c8d6ca}th{background:#e8f1eb}strong{font:600 16px 'IBM Plex Mono';color:#a44327;margin-right:8px}.q{margin:14px 0 0}.rule{height:21px;border-bottom:1px dashed #9fb6aa}.row{display:grid;grid-template-columns:55% 1fr;gap:14px;align-items:center;margin-top:8px}.row svg{font-size:25px}.row p{font-size:14px}</style>${first}${second}</html>`);
    await p.evaluate(() => document.fonts.ready);
    const gaps = await p
      .locator("footer")
      .evaluateAll((els) =>
        els.map(
          (f) =>
            f.getBoundingClientRect().top -
            f.previousElementSibling.getBoundingClientRect().bottom,
        ),
      );
    console.log(lang, gaps);
    assert.ok(Math.min(...gaps) > 0);
    const path = "dist/plates/History-" + lang + ".pdf";
    await p.pdf({ path, preferCSSPageSize: true, printBackground: true });
    const txt = execFileSync("pdftotext", [path, "-"], { encoding: "utf8" });
    assert.equal(txt.split("\f").filter((s) => s.trim()).length, 2);
    assert.ok(txt.includes(fmt(a.layers.h)) && txt.includes(fmt(area.removed)));
    assert.doesNotMatch(txt, /undefined|NaN|�/);
    await p.close();
  }
} finally {
  await browser.close();
}
