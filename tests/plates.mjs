import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("dist/plates", { recursive: true });
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  await p.goto(standalone + "#atlas");
  await p.context().setOffline(true);
  const keys = await p
    .locator(".mineralTabs a")
    .evaluateAll((links) => links.map((a) => a.hash));
  assert.equal(keys.length, 18);
  for (const lang of ["ru", "en"]) {
    const t = (ru, en) => (lang === "ru" ? ru : en);
    if (lang === "en") {
      await p.click("#lang");
      await p.evaluate(() => {
        location.hash = "atlas";
      });
      await p.waitForSelector(".mineralTabs");
    }
    const cards = [];
    for (const key of keys) {
      await p.locator('.mineralTabs a[href="' + key + '"]').click();
      await p.waitForSelector(
        '.mineralTabs a[aria-current][href="' + key + '"]',
      );
      const data = await p.evaluate(() => {
        const q = (selector) => document.querySelector(selector);
        return {
          name: q(".specText h2").firstChild.textContent,
          formula: q(".specText h2 span").textContent,
          group: q(".specText small").textContent,
          facts: [...document.querySelectorAll(".specText dd")].map(
            (e) => e.textContent,
          ),
          place: q(".specimen figcaption b").textContent,
          source: q(".specimen .credits a").href,
          photo: q(".photo img").outerHTML,
          reference: q(".specText .credits a").href,
        };
      });
      const { name, formula, group, facts, place, source, photo, reference } =
        data;
      cards.push(
        `<article><div class="top"><small>${String(cards.length + 1).padStart(2, "0")} · ${group}</small><a class="pic" href="${source}">${photo}</a><h2><a href="${reference}">${name}</a></h2><code>${formula}</code></div><div class="facts"><p>${facts[2]} · ≈ ${facts[4]} ${t("кг/м³", "kg/m³")}</p><p>${t("Моос", "Mohs")} ${facts[0]} · ${t("Черта", "Streak")} · ${facts[1]}</p><p>${t("Спайность¹", "Cleavage¹")} · ${facts[3]}</p><small>${place}</small></div></article>`,
      );
    }
    const forms = [];
    for (const key of ["halite", "fluorite", "sphalerite"]) {
      await p.evaluate((k) => {
        location.hash = "atlas-crystal-" + k;
      }, key);
      await p.waitForSelector(
        '[data-crystal="' + key + '"][aria-pressed=true]',
      );
      forms.push(
        await p.evaluate(() => document.querySelector("#crFigure").innerHTML),
      );
    }
    const header = (i) =>
      `<header><strong>GeoLab</strong><span>${t("Минералогия", "Mineralogy")} / 1.5</span><code>0${i} / 04</code></header>`;
    const footer = `<footer>${t("¹ Включая отдельность, где указана. Фото в разном масштабе. Нажмите на фото для перехода к оригиналу, на название — к Handbook of Mineralogy.", "¹ Includes parting where indicated. Scales vary. Select a photograph for its original and the name for its Handbook of Mineralogy sheet.")}<br>© Rob Lavinsky, iRocks.com · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · ${t("Фон скрыт маской", "Background masked")}</footer>`;
    const pages = [0, 1, 2]
      .map(
        (i) =>
          `<section>${header(i + 1)}<main>${cards.slice(i * 6, i * 6 + 6).join("")}</main>${footer}</section>`,
      )
      .join("");
    const tasks = [
      [
        t("Галит", "Halite"),
        t(
          "Сколько граней у куба? Объясните, почему направлений спайности меньше. Найдите пару перпендикулярных плоскостей.",
          "Count the cube faces. Why are there fewer cleavage directions? Identify a perpendicular pair.",
        ),
      ],
      [
        t("Флюорит", "Fluorite"),
        t(
          "Возьмите нормали (1, 1, 1) и (1, −1, 1). Найдите скалярное произведение и длины. Вычислите меньший угол между плоскостями.",
          "Take normals (1, 1, 1) and (1, −1, 1). Find their dot product and lengths. Calculate the smaller angle between the planes.",
        ),
      ],
      [
        t("Сфалерит", "Sphalerite"),
        t(
          "Сравните плоскость (1 1 0) сначала с (1 0 1), затем с (1 −1 0). Изменятся ли углы при вращении всего образца?",
          "Compare plane (1 1 0) with (1 0 1), then with (1 −1 0). Do the angles change when you rotate the whole specimen?",
        ),
      ],
    ];
    const final = `<section>${header(4)}<h1>${t("Плоскости спайности", "Cleavage planes")}</h1><p>${t("У моделей кубическая сингония. Цветом отмечены выбранные семейства параллельных плоскостей. Для нормалей a и b используйте формулу", "These models are cubic. Colour marks selected sets of parallel planes. For normals a and b use")}</p><h3>θ = arccos ( |a · b| / (‖a‖ ‖b‖) )</h3>${tasks.map(([name, prompt], i) => `<div class="task">${forms[i]}<div><h2>${i + 1}. ${name}</h2><p>${prompt}</p><hr><hr></div></div>`).join("")}<aside>${t("Самопроверка. 1. Шесть граней, три направления, 90°. 2. Скалярное произведение 1, длины √3, угол 70,53°. 3. Получаются 60° и 90°. При повороте они сохраняются.", "Check. 1. Six faces, three orientations, 90°. 2. Dot product 1, lengths √3, angle 70.53°. 3. The angles are 60° and 90°. Both remain constant under rotation.")}</aside></section>`;
    const print = await browser.newPage();
    await print.goto(standalone + "#atlas");
    const fontCSS = await print.evaluate(() =>
      [...document.styleSheets[0].cssRules]
        .filter((r) => r.type === CSSRule.FONT_FACE_RULE)
        .map((r) => r.cssText)
        .join("\n"),
    );
    await print.setContent(`<!doctype html><html lang="${lang}"><head><title>GeoLab · ${t("Атлас минералов", "Mineral atlas")}</title><style>${fontCSS}
@page{size:A4;margin:0}*{box-sizing:border-box}body,h1,h2,p{margin:0}body{color:#193931;font:10pt/1.35 "IBM Plex Sans",sans-serif}section{width:210mm;height:296mm;padding:10mm 12mm;break-after:page}section:last-child{break-after:auto}
header{height:13mm;display:flex;align-items:center;gap:6mm;border-bottom:1pt solid #216653;margin-bottom:4mm}strong{font-size:17pt}header code{margin-left:auto}main{display:grid;grid-template-columns:repeat(2,1fr);gap:4mm}
article{height:79mm;border-radius:3mm;border:.6pt solid #c5d5cd;overflow:hidden}
.top{background:#edf3ef;padding:2mm 4mm;height:47mm}
small{display:block;color:#385d53;font-size:8.5pt}
.pic{display:block;height:26mm;clip-path:inset(0.35mm 0)}.pic img{display:block;padding:0.6mm;mask-origin:content-box;width:100%;height:100%;object-fit:contain;mask:var(--outline) center/contain no-repeat;mask-origin:content-box}
h2,h1{font:500 15pt "IBM Plex Serif",serif}h1{font-size:25pt;margin:6mm 0 3mm}code{font:10.5pt "IBM Plex Mono",monospace;color:#1b6654}
a{color:inherit;text-decoration:none}.facts{padding:2.5mm 4mm;font-size:9pt}.facts p{margin-bottom:1mm}footer{margin-top:3mm;font-size:8pt;color:#405e56}footer a{text-decoration:underline}
.task{display:grid;grid-template-columns:51mm 1fr;gap:6mm;align-items:center;margin:6mm 0;height:52mm}.task p{margin-top:2mm}.task svg{width:100%}hr{margin:8mm 0 0;border:0;border-bottom:.6pt solid #c5d5cd}aside,h3{background:#edf3ef;padding:4mm;border-left:3pt solid #246553}
</style></head><body>${pages}${final}</body></html>`);
    await print.evaluate(async () => {
      // Print the same contours as vector clips. A raster CSS mask in
      // Chromium PDF can leak a hairline at the rectangular image bounds.
      await Promise.all([...document.images].map((img) => img.decode()));
      for (const [i, img] of [...document.images].entries()) {
        const mask = decodeURIComponent(
          getComputedStyle(img)
            .maskImage.slice(5, -2)
            .split(",")
            .slice(1)
            .join(","),
        );
        const path = new DOMParser()
          .parseFromString(mask, "image/svg+xml")
          .querySelector("path")
          .getAttribute("d");
        const w = img.naturalWidth,
          h = img.naturalHeight;
        img.outerHTML = `<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}"><defs><clipPath id="cut${i}"><path transform="scale(${w / 400} ${h / 400})" d="${path}" clip-rule="evenodd"/></clipPath></defs><image width="${w}" height="${h}" href="${img.src}" clip-path="url(#cut${i})"/></svg>`;
      }
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.decode()));
    });
    assert.deepEqual(
      await print.evaluate(() =>
        [...document.querySelectorAll("article,section,.top")]
          .filter((a) => a.scrollHeight > a.clientHeight + 1)
          .map((a) => [
            a.innerText.slice(0, 30),
            a.scrollHeight - a.clientHeight,
          ]),
      ),
      [],
    );
    await print.pdf({
      path: "dist/plates/GeoLab-" + lang + ".pdf",
      preferCSSPageSize: true,
      printBackground: true,
    });
    await print.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
