import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { sites } from "../pointCount.ts";
import { solution } from "../carbonate.ts";
import { base } from "../basin.ts";
import { mkdirSync } from "node:fs";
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
    await p.goto(standalone + "#atlas-thin");
    await p.context().setOffline(true);
    if (lang === "en") await p.click("#lang");
    const fontCSS = await p.evaluate(() =>
      [...document.styleSheets[0].cssRules]
        .filter((r) => r.type === CSSRule.FONT_FACE_RULE)
        .map((r) => r.cssText)
        .join("\n"),
    );
    const title = t("Шлифы и вода", "Thin sections and water");
    const header = (n) =>
      `<header><strong>GeoLab</strong> &nbsp; / &nbsp; ${title}<span>1.6 &nbsp; · &nbsp; 0${n} / 04</span></header>`;
    const foot = `<footer>© kallerna · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · ${t("Сийлинъярви, Финляндия. Снимки уменьшены. Сетка наложена на кадр XPL. Оригиналы по клику на фото.", "Siilinjärvi, Finland. Photographs resized, grid added over XPL. Click each photograph for the original.")}</footer>`;
    const slides = [];
    for (let i = 0; i < 5; i++) {
      await p.click('[data-slide="' + i + '"]');
      const s = await p.evaluate(() => ({
        name: document.querySelector("#pcName").innerText,
        task: document.querySelector("#pcTask").innerText,
        src: document.querySelector("#pcImage").src,
        link: document.querySelector("#pcSource").href,
      }));
      slides.push(`<article><h2>0${i + 1} &nbsp; ${s.name}</h2><p>${s.task}</p>
<div class="pair"><span>XPL</span><span>PPL</span></div>
<a class="photo" href="${s.link}"><img src="${s.src}" alt="${s.name}">${sites.map(({ x, y }) => `<i style="left:${50 * x}%;top:${100 * y}%"></i>`).join("")}</a>
<div class="marks">${sites.map((_, j) => `<div>${j + 1}</div>`).join("")}</div>
<p class="line">${t("Попаданий", "Hits")} ____ &nbsp; ${t("Неясных", "Unclear")} ____ &nbsp; ${t("Итоговый диапазон", "Final range")} ______ – ______ %</p></article>`);
    }
    const intro = t(
      "Идите по строкам слева направо. Для каждой точки поставьте + при попадании в цель, − для остального и ? при сомнении. Сверяйте границы по соседнему кадру PPL.",
      "Read each row left to right. Record + for a hit, − for a miss and ? if unclear. Check boundaries against the adjacent PPL image.",
    );
    const note = t(
      "Изучайте положение точек в XPL. Разные поля и режимы освещения нельзя совмещать по координатам без проверки. Тёмное зерно может быть в погасании.",
      "Use XPL for point positions. Do not assume exact registration between frames. A dark grain may be at extinction.",
    );
    const third = `<h2>${t("От наблюдения к оценке", "From observations to an estimate")}</h2>
<p>${t("Из 20 точек семь попали в цель, три остались неясными. Сколько процентов даёт каждая точка? Найдите нижнюю и верхнюю границы. Что изменится, если все неясные точки окажутся вне цели?", "Seven of 20 points were hits and three remain unclear. How much does each point contribute? Find the lower and upper bounds. What if all three unclear points are misses?")}</p>
<hr><hr><h2>${t("Измерение на снимке", "Measure the photograph")}</h2>
<p>${t("На правом кадре выберите обломок. Измерьте длину обломка и чёрной линейки на бумаге. Разделите первую длину на вторую и умножьте на значение над линейкой. Как повлияет наклон обломка к плоскости шлифа?", "Choose a fragment in the right frame. Measure the fragment and the black scale bar on paper. Divide the first length by the second and multiply by the labelled scale. How might inclination to the section affect your result?")}</p>
<hr><hr><aside>${t("Проверка. Шаг 5%, диапазон 35–50%. Это неопределённость разметки данной сетки. По одному полю нельзя оценить состав всей породы. На шлифе виден двумерный срез.", "Check. Each hit adds 5%, giving 35–50%. This describes classification uncertainty on this grid. One field cannot establish bulk composition. The section gives a two-dimensional cut.")}</aside>`;
    await p.goto(standalone + "#atlas-water");
    await p.waitForSelector("#coPlot svg");
    const chart = await p.innerHTML("#coPlot");
    const air = solution(base, -3.38, false),
      soil = solution(base, -2, false);
    const fourth = `<h1>${t("Почему меняется сопротивление?", "Why does resistivity change?")}</h1>
<p>${t("Отдельный синтетический опыт. Песчаник содержит 66% кварца, 7% цемента и 27% пор. Вода с 10 ммоль/л NaCl контактирует с кальцитом и газом при 25 °C. Это модель скважины, а не измерения на предыдущих шлифах.", "Synthetic experiment. Sandstone contains 66% quartz, 7% cement and 27% pores. Water with 10 mmol/L NaCl contacts calcite and gas at 25 °C. The model is independent of the preceding thin sections.")}</p>
<div class="chart">${chart}</div><center>ΣCa · ${t("ммоль/л", "mmol/L")} &nbsp; ━ ${t("Дэвис", "Davies")} &nbsp; ┄ ${t("Идеальный раствор", "Ideal solution")} &nbsp; ◇ PHREEQC</center>
<h2>CaCO₃ + CO₂ + H₂O ⇌ Ca²⁺ + 2HCO₃⁻</h2>
<p>1. ${t("По сплошной кривой оцените концентрацию кальция при log₁₀(pCO₂ / атм) = −3,38 и −2. Во сколько раз изменилась концентрация?", "Read total calcium on the solid curve at log₁₀(pCO₂ / atm) = −3.38 and −2. By what factor did the concentration change?")}</p><hr>
<p>2. ${t("Откройте «Кальцит и вода» на исходном полигоне и выберите «Почва». Что сильнее влияет на сопротивление при однократном заполнении пор — изменение их объёма или концентрации ионов?", "Open Calcite and water with the default survey and choose Soil. For one pore volume, does the porosity change or the ion concentration change have a stronger effect on resistivity?")}</p><hr>
<aside>${t("Самопроверка", "Check")} · ΣCa ${air.eq.calcium.toFixed(3)} → ${soil.eq.calcium.toFixed(3)} (${(soil.eq.calcium / air.eq.calcium).toFixed(2)}×) · pH ${air.eq.pH.toFixed(2)} → ${soil.eq.pH.toFixed(2)}<br>
ρ ${air.after.rho.toFixed(2)} → ${soil.after.rho.toFixed(2)} Ω·m · φ ${(air.after.phi * 100).toFixed(4)} → ${(soil.after.phi * 100).toFixed(4)}%<br>${t("Доминирует рост проводимости воды. На полигоне степень растворения округляется с шагом 0,1 ммоль/л.", "Water conductivity dominates. The basin rounds dissolution to steps of 0.1 mmol/L.")}</aside>
<footer>GeoLab 1.6 · <a href="https://raw.githubusercontent.com/usgs-coupled/phreeqc3/v3.7.3/database/phreeqc.dat">USGS PHREEQC 3.7.3</a> · #atlas-water</footer>`;
    await p.setContent(`<!doctype html><html lang="${lang}"><head><title>GeoLab · ${title}</title><style>${fontCSS}
@page{size:A4;margin:0}*{box-sizing:border-box}body,h1,h2,p{margin:0}body{font:10.5pt/1.35 "IBM Plex Sans",sans-serif;color:#173b33}
section{position:relative;width:210mm;height:296mm;padding:10mm 14mm;break-after:page}section:last-child{break-after:auto}
header{border-bottom:1pt solid #22624f;padding-bottom:2mm;margin-bottom:4mm}strong{font-size:16pt}header span{float:right;font-size:12pt}footer{position:absolute;bottom:9mm;left:14mm;right:14mm;font-size:8pt}
h1,h2{font:500 16pt "IBM Plex Serif",serif;margin:4mm 0 2mm}h1{font-size:22pt}.pair{display:flex;margin-top:1mm;font-size:8pt;color:#376558}.pair span{flex:1}
.photo{position:relative;display:block;margin:1mm 0 2mm}.photo img{display:block;width:100%}i{position:absolute;transform:translate(-50%,-50%);width:2.5mm;height:2.5mm;border-radius:100%;border:1pt solid white;box-shadow:0 0 0 .45mm #141d1b}
.marks{display:grid;grid-template-columns:repeat(20,1fr);border-left:1px solid #9aaba3}.marks div{height:10mm;border:1px solid #9aaba3;border-left:0;padding:1px 3px;color:#405651;font-size:7pt}.line{margin:2mm 0 6mm}
hr{margin:8mm 0 2mm;border:0;border-bottom:1px solid #96a79e}a{color:inherit}aside{background:#e8f3ec;border-left:3px solid #286656;padding:4mm;margin:5mm 0}
.chart svg{display:block;width:137mm;margin:4mm auto 0;fill:#173b33;font-size:16px}center{margin:2mm 0 6mm}
</style></head><body>
<section>${header(1)}<p>${intro}</p>${slides[0]}${slides[1]}${foot}</section>
<section>${header(2)}<p>${note}</p>${slides[2]}${slides[3]}${foot}</section>
<section>${header(3)}${slides[4]}${third}${foot}</section>
<section>${header(4)}${fourth}</section></body></html>`);
    await p.evaluate(async () => {
      await Promise.all([...document.images].map((img) => img.decode()));
      await document.fonts.ready;
    });
    const gaps = await p.evaluate(() =>
      [...document.querySelectorAll("footer")].map(
        (f) =>
          f.getBoundingClientRect().top -
          f.previousElementSibling.getBoundingClientRect().bottom,
      ),
    );
    console.log(lang, gaps);
    assert.ok(gaps.every((n) => n > 0));
    await p.pdf({
      path: "dist/plates/Workbook-" + lang + ".pdf",
      preferCSSPageSize: true,
      printBackground: true,
    });
    await p.close();
  }
} finally {
  await browser.close();
}
