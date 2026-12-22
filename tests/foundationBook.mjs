import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { basics } from "../foundations.ts";
import { exercise } from "../curriculum.ts";
import { scene } from "../earthMotion.ts";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("dist/plates", { recursive: true });
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage();
  await p.goto(standalone + "#learn");
  await p.context().setOffline(true);
  const fonts = await p.evaluate(() =>
    [...document.styleSheets[0].cssRules]
      .filter((r) => r.type === CSSRule.FONT_FACE_RULE)
      .map((r) => r.cssText)
      .join("\n"),
  );
  for (const lang of ["ru", "en"]) {
    const t = (ru, en) => (lang === "ru" ? ru : en);
    const l = (s) => t(...s.split("|")) ?? s;
    const fmt = (x) =>
      Number(x.toPrecision(5)).toLocaleString(lang, {
        maximumSignificantDigits: 5,
      });
    const measure = (label, value, sign = "=") => {
      const [symbol, unit] = l(label).split(" · ");
      if (unit === "точки") return "Число точек = " + fmt(value);
      if (unit === "повторы") return "Число повторов = " + fmt(value);
      return symbol + " " + sign + " " + fmt(value) + (unit ? " " + unit : "");
    };
    const num = (n) => String(n).padStart(2, "0");
    const name = t("Земля в движении", "Earth in motion");
    const pages = [];
    const sheet = (title, body, foot = "GeoLab · 1.9 · #learn") =>
      pages.push(
        `<article><header>GeoLab &nbsp; / &nbsp; ${name}<span>${num(pages.length + 1)} &nbsp; / &nbsp; 32</span></header><h1>${title}</h1>${body}<footer>${foot}</footer></article>`,
      );
    sheet(
      name,
      `<h2>${t("Практикум по наукам о Земле", "Earth science workbook")}</h2><figure>${scene(basics[2], 28, t)}</figure><h2>${t("24 опыта · 6 занятий по 20 минут", "24 experiments · Six 20-minute sessions")}</h2><p>${t("Пройдите четыре опыта за одно занятие. Для начала достаточно знать арифметику и доли. Сначала сделайте прогноз, затем проверьте его в GeoLab. После каждого опыта решите отдельную задачу.", "Explore four topics per session. Start with arithmetic and fractions. Predict the result before testing it in GeoLab. Solve a separate problem after each experiment.")}</p><p>${t("Откройте «Обучение» → «Начать с основ». Внизу каждой страницы указаны адрес урока и исходный материал. Ссылки на книги требуют интернета. Все схемы работают автономно.", "Open Learn → Start with the basics. Lesson routes and references appear at the foot of each page. Book links require internet. All diagrams work offline.")}</p><aside>${t("Сверяйте ответы с разделом на страницах 27–32. По одному баллу за выбор, обоснование и расчёт с единицей. Максимум 72 балла. Повторите темы, в которых вы не смогли объяснить ответ.", "Review answers on pages 27–32. Allow one point each for the choice, reasoning and calculation with units. Maximum 72 points. Revisit topics where you could not explain your answer.")}</aside>`,
    );
    sheet(
      t("Маршрут", "Route"),
      basics
        .map(
          (u, i) =>
            `<div class="toc"><b>${num(i + 1)}</b><a href="#${u.id}">${l(u.title)}</a><span>${num(i + 3)}</span></div>`,
        )
        .join(""),
    );
    for (const [i, u] of basics.entries()) {
      const d = u.d,
        e = exercise(d, 19);
      sheet(
        `<a id="${u.id}">${num(i + 1)} &nbsp; ${l(u.title)}</a>`,
        `<p>${l(u.text)}</p><figure>${scene(u, u.start, t)}<figcaption>${measure(d.x, u.start)} &nbsp; → &nbsp; ${measure(d.y, d.calc(u.start), "≈")}</figcaption></figure>
 <h2>${t("Наблюдение", "Observation")}</h2><p>${l(u.task)}</p>
 <p><strong>${l(u.question)}</strong></p><p>A &nbsp; ${l(u.side ? u.no : u.yes)}<br>B &nbsp; ${l(u.side ? u.yes : u.no)}</p>
 <aside>${measure(d.x, e.task)} &nbsp; → &nbsp; ${t("найдите", "find")} ${l(d.y)}<br>${d.formula}</aside><div class="lines"></div>`,
        `#study-${u.id}~19 &nbsp; / &nbsp; <a href="${u.url}">${u.source}</a>`,
      );
    }
    for (let j = 0; j < 6; j++) {
      const units = basics.slice(4 * j, 4 * j + 4);
      sheet(
        t("Разбор", "Solutions") +
          " · " +
          num(4 * j + 1) +
          "–" +
          num(4 * j + 4),
        units
          .map((u, i) => {
            const d = u.d,
              e = exercise(d, 19);
            return `<section><h2>${num(j * 4 + i + 1)} · ${l(u.title)}</h2><p><strong>${u.side ? "B" : "A"} · ${l(u.yes)}</strong><br>${l(u.why)}</p><p class="eq">${measure(d.x, e.task)} &nbsp; → &nbsp; ${measure(d.y, e.answer, "≈")}</p><p class="limit">${l(d.limit)}</p></section>`;
          })
          .join(""),
      );
    }
    await p.setContent(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${name} · GeoLab</title><style>${fonts}
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#163b35;font:17px/1.39 'IBM Plex Sans',sans-serif}article{width:210mm;height:296mm;position:relative;padding:14mm 16mm;break-after:page}article:last-child{break-after:auto}header,footer{font:14px 'IBM Plex Mono',monospace;color:#285d52}header{border-bottom:2px solid;padding-bottom:10px}span{float:right}footer{position:absolute;bottom:11mm;font-size:13px}h1,h2{font:500 32px/1.18 'IBM Plex Serif',serif;margin:18px 0 12px}h2{font-size:21px;color:#944226}p{margin:12px 0}article:first-child h1{font-size:49px}.toc{border-bottom:1px solid #d5e0dc;padding:6px 0}.toc b{display:inline-block;width:42px;color:#944226}.toc:nth-child(4n+3){background:#edf4ef}a{color:inherit;text-decoration:none}aside{background:#e5efeb;padding:15px 20px;margin-top:12px}figure{background:#edf3ed;margin:16px 0;padding:8px 0;text-align:center}svg{width:520px;font:500 19px 'IBM Plex Mono'}figcaption,.eq{font:15px 'IBM Plex Mono';padding:5px}.lines{height:74px;background:repeating-linear-gradient(white 0px,white 35px,#aabcaf 36px)}section{border-bottom:1px solid #aec5ba;padding-bottom:10px}section p{font-size:15px;margin:6px 0}section h2{margin:15px 0 8px;font-size:20px}.eq{background:#edf4ef}.limit{color:#42554f;font-size:14px}
</style>${pages.join("")}</html>`);
    await p.evaluate(() => document.fonts.ready);
    assert.doesNotMatch(await p.locator("body").innerText(), /undefined|NaN/);
    const gaps = await p.evaluate(() =>
      [...document.querySelectorAll("footer")].map((f) =>
        Math.floor(
          f.getBoundingClientRect().top -
            f.previousElementSibling.getBoundingClientRect().bottom,
        ),
      ),
    );
    console.log(lang, gaps);
    assert.ok(Math.min(...gaps) > 0);
    await p.pdf({
      path: "dist/plates/Foundations-" + lang + ".pdf",
      preferCSSPageSize: true,
      printBackground: true,
    });
  }
} finally {
  await b.close();
}
