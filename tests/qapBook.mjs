import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { fields, names } from "../qap.ts";
mkdirSync("dist/plates", { recursive: true });
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const lang of ["ru", "en"]) {
    const p = await browser.newPage();
    const t = (ru, en) => (lang === "ru" ? ru : en);
    await p.goto(standalone + "#atlas-rocks");
    await p.context().setOffline(true);
    if (
      lang === "en" &&
      (await p.locator("html").getAttribute("lang")) !== "en"
    )
      await p.click("#lang");
    const fonts = await p.evaluate(() =>
      [...document.styleSheets[0].cssRules]
        .filter((r) => r.type === CSSRule.FONT_FACE_RULE)
        .map((r) => r.cssText)
        .join("\n"),
    );
    async function diagram(i, blank = false) {
      await p.click('[data-example="' + i + '"]');
      return p.locator("#rockPlot svg").evaluate((svg, blank) => {
        const node = svg.cloneNode(true);
        if (blank) {
          node.querySelector("[pointer-events]").remove();
          node
            .querySelectorAll("polygon")
            .forEach((s) => s.setAttribute("fill", "#f6f5ef"));
          node
            .querySelectorAll("text")
            .forEach((s) => s.setAttribute("fill", "#183e39"));
        }
        return node.outerHTML;
      }, blank);
    }
    const q = await diagram(2, true),
      f = await diagram(4, true),
      answer = await diagram(2),
      answerF = await diagram(4);
    const sheet = (n, title, html) =>
      `<article><header>GeoLab &nbsp; / &nbsp; QAPF &nbsp; · &nbsp; 1.7 <span>0${n} / 03</span></header><h1>${title}</h1>${html}<footer>BGS · Gillespie &amp; Styles (1999) · RR 99–06 · §5.1.3 · ${t("рис.", "fig.")} 11–12 &nbsp; / &nbsp; GeoLab · #atlas-rocks</footer></article>`;
    const table = `<table><tr><th>№</th><th>Q</th><th>A</th><th>P</th><th>F</th><th>M</th><th>U</th><th>An</th></tr>${[
      [25, 18, 37, 0, 20, 20, "—"],
      [0, 50, 20, 20, 10, 0, "—"],
      [0, 4, 76, 0, 20, 0, 65],
    ]
      .map(
        (row, i) =>
          `<tr><th>${i + 1}</th>${row.map((v) => `<td>${v}</td>`).join("")}</tr>`,
      )
      .join("")}</table>`;
    const one = sheet(
      1,
      t("От точек к названию породы", "From point counts to rock names"),
      `<p>${t("Три учебных образца крупнозернистых интрузивных пород. В таблице приведены количества точек и среднее содержание анортитового компонента в плагиоклазе (An, мол. %).", "Three synthetic coarse-grained intrusive rocks. The table gives point counts and mean anorthite content in plagioclase (An, mol%).")}</p>${table}<div class="pair">${q}${f}</div><p>${t("Высота в треугольнике равна доле Q или F после исключения M. Слева направо отложите долю P среди полевых шпатов на этой высоте. Деления у основания даны в процентах.", "Height is the fraction of Q or F after removing M. At this height plot the fraction of P among feldspars from left to right. Base tick labels are percentages.")}</p>${[t("Отметьте крайние положения образца 1, отнеся U сначала к A, затем к P. Какие поля возможны?", "Plot sample 1 twice, counting all U as A and then as P. Which fields are possible?"), t("Нанесите образец 2. Какой знаменатель вы использовали для доли F?", "Plot sample 2. What denominator did you use for the F fraction?"), t("Определите образец 3. Измените An на 35, затем M на 5. Как изменится название?", "Identify sample 3. Change An to 35, then M to 5. How does the name change?")].map((s, i) => `<div class="task"><b>0${i + 1}</b> ${s}</div>`).join("")}`,
    );
    const two = sheet(
      2,
      t("Справочник полей", "Field key"),
      `<p>${t("Q — кварц, A — щелочные полевые шпаты, P — плагиоклаз, F — фельдшпатоиды, M — прочие минералы. U — полевой шпат с неустановленной группой A или P.", "Q is quartz, A alkali feldspar, P plagioclase, F feldspathoids and M other minerals. U is feldspar of unresolved group A or P.")}</p>${fields.map((b) => `<div class="field"><b>${b.id}</b>${names(b.id, null, 20, t).join(" / ")}</div>`).join("")}<p>${t("В парах первое имя соответствует An < 50, второе An > 50. Для полей 10, 10* и 10′ при M < 10 % всего образца выбирают анортозит с соответствующим уточнением. При M ≥ 90 % или совместном присутствии Q и F остановите расчёт.", "In pairs, the first name applies below An 50 and the second above. For 10, 10* and 10′ with M below 10% of all points, use anorthosite with the corresponding qualifier. Stop at M ≥ 90% or simultaneous Q and F.")}</p>`,
    );
    const three = sheet(
      3,
      t("Разбор результатов", "Worked solutions"),
      `<div class="pair">${answer}${answerF}</div>
<h2>01 &nbsp; / &nbsp; 3b → 4</h2><p>${t("После исключения M осталось 100 точек. Q составляет 25 %. Среди 75 шпатов плагиоклаза от 37 до 57 точек, то есть 49,33–76 %. До 11 включительно дополнительных точек P получаем монцогранит. С 12 дополнительных точек P получаем гранодиорит. Вероятности этих исходов неизвестны.", "Excluding M leaves 100 points, with 25% Q. Of 75 feldspar points, 37 to 57 are P, giving 49.33–76%. Up to 11 additional P points give monzogranite. From 12 additional P points the rock is granodiorite. Their probabilities are unknown.")}</p>
<h2>02 &nbsp; / &nbsp; 12</h2><p>${t("F составляет 20/90 ≈ 22,22 %. Доля P среди шпатов равна 20/70 ≈ 28,57 %. Получаем фоидовый монцосиенит. Если главный фоид известен, его название уточняет корневое имя.", "F is 20/90 ≈ 22.22%. P among feldspars is 20/70 ≈ 28.57%. This gives foid monzosyenite. A known dominant feldspathoid can refine the name.")}</p>
<h2>03 &nbsp; / &nbsp; 10</h2><p>${t("При P/(A + P) = 95 % и M = 20 % переход от An 65 к An 35 меняет название с габбро на диорит. Положение точки остаётся прежним. Теперь M = 5/85 ≈ 5,88 %, поэтому выбираем анортозит.", "At P/(A + P) = 95% and M = 20%, changing An 65 to An 35 changes gabbro to diorite at the same position. Then M = 5/85 ≈ 5.88%, giving anorthosite.")}</p>
<aside>${t("Проверка. Удвойте числа точек, сохранив An. Все отношения останутся теми же. Дублирование записей не даёт новых независимых наблюдений.", "Check your work. Double the counts and retain An. Ratios stay the same. Duplicating records adds no independent observations.")}</aside>`,
    );
    await p.setContent(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>GeoLab · QAPF</title><style>${fonts}
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#163b35;font:15px/1.4 'IBM Plex Sans',sans-serif}article{width:210mm;height:296mm;position:relative;padding:13mm 15mm;break-after:page}article:last-child{break-after:auto}header,footer{font:14px 'IBM Plex Mono',monospace;color:#285d52}header{border-bottom:2px solid;padding-bottom:10px}span{float:right}footer{position:absolute;bottom:12mm;font-size:12px}h1,h2{font:500 32px 'IBM Plex Serif',serif;margin:16px 0 10px}h2{font-size:21px;color:#944226}table{width:100%;text-align:center;border-collapse:collapse}th,td{padding:4px}tr:first-child,aside{background:#e5efeb}aside{padding:15px}.pair{display:flex;margin:16px 0}svg{width:50%;font:500 18px 'IBM Plex Mono';text-anchor:middle}.task{height:80px;padding:12px 0}.task,.field,td{border-bottom:1px solid #b5c3c0}b{color:#984024;display:inline-block;width:42px}.field{padding:3px 0}</style>${one + two + three}</html>`);
    await p.evaluate(() => document.fonts.ready);
    assert.ok(
      await p.evaluate(() =>
        [...document.querySelectorAll("footer")].every(
          (f) =>
            f.previousElementSibling.getBoundingClientRect().bottom <
            f.getBoundingClientRect().top,
        ),
      ),
    );
    await p.pdf({
      path: "dist/plates/GeoLab-QAPF-" + lang + ".pdf",
      preferCSSPageSize: true,
      printBackground: true,
    });
    await p.close();
  }
} finally {
  await browser.close();
}
