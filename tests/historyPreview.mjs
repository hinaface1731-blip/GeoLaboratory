import { chromium } from "playwright";
import { standalone } from "./standalone.mjs";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const frames = "dist/history-frames";
mkdirSync(frames, { recursive: true });
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const fps = 15,
  count = fps * 4;
const captions = [
  [
    "Осаждение",
    "На граните накапливается кварцевый песок.",
    "Красная линия отмечает один и тот же прослой.",
  ],
  [
    "Складчатость",
    "Слои изгибаются вместе. Прослой поднимается.",
    "В этой модели вертикальная мощность сохраняется.",
  ],
  [
    "Разлом",
    "Правый блок опускается на 32 м.",
    "Сравните красный прослой по обе стороны разлома.",
  ],
  [
    "Размыв",
    "Пунктир показывает прежнюю кровлю песчаника.",
    "У скважины размыв срезает красный прослой.",
  ],
  [
    "Гравийный покров",
    "В скважине E 275 м осталось 37,8 м песчаника из 64 м.",
    "Размыто 41 % в этой точке и 10,1 % по всему профилю.",
  ],
];
try {
  const p = await browser.newPage();
  await p.goto(standalone + "#history");
  await p.waitForSelector("#histPlot svg");
  for (let stage = 0; stage < 5; stage++) {
    const [title, line1, line2] = captions[stage];
    const svgs = await p.evaluate(
      ({ stage, count }) => {
        const range = document.querySelector("#histTime");
        const frames = [];
        for (let i = 0; i < count; i++) {
          range.value =
            stage * 100 +
            Math.round(100 * Math.min(1, (i + 1) / (count * 0.8)));
          range.dispatchEvent(new Event("input"));
          const fig = document.querySelector("#histPlot svg");
          frames.push(fig.innerHTML);
        }
        return frames;
      },
      { stage, count },
    );
    for (const [i, svg] of svgs.entries()) {
      assert.doesNotMatch(svg, /undefined|NaN/);
      const n = stage * count + i;
      writeFileSync(
        frames + "/" + String(n).padStart(4, "0") + ".svg",
        `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" font-family="DejaVu Sans" fill="#163a34">
 <rect width="1280" height="720" fill="#faf9f4"/>
 <text x="60" y="46" font-weight="bold" font-size="21">GeoLab   /   История разреза   ·   Учебная модель</text>
 <text x="1220" y="46" text-anchor="end" font-size="21">0${stage + 1}   /   05</text>
 <text x="60" y="111" font-family="DejaVu Serif" font-size="46">${title}</text>
 <text x="1220" y="108" font-size="21" text-anchor="end">E 275 м   ·   По вертикали ×1,6</text>
 <g transform="translate(179 176) scale(1.19)" font-family="DejaVu Sans Mono" font-size="18">${svg}</g>
 <rect y="590" width="1280" height="130" fill="#194b42"/>
 <text x="640" text-anchor="middle" y="637" font-size="28" fill="white">${line1}</text>
 <text x="640" text-anchor="middle" y="680" font-size="26" fill="#daeee6">${line2}</text>
 <rect y="710" width="${((n + 1) * 1280) / (count * 5)}" height="10" fill="#dc7b49"/></svg>`,
      );
    }
  }
} finally {
  await browser.close();
}
execFileSync("ffmpeg", [
  "-loglevel",
  "error",
  "-framerate",
  String(fps),
  "-i",
  frames + "/%04d.svg",
  "-c:v",
  "libx264",
  "-threads",
  "1",
  "-preset",
  "veryfast",
  "-crf",
  "17",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  "-y",
  "dist/GeoLab-history-ru.mp4",
]);
console.log("History clip, 5 stages, 300 SVG frames");
