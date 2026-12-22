import { basics } from "../foundations.ts";
import { scene } from "../earthMotion.ts";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const frames = mkdtempSync(join(tmpdir(), "geolab-motion-"));
const chapters = [
  [
    "plates",
    "Расхождение плит",
    1,
    40,
    "Время",
    "млн лет",
    "От оси",
    "км",
    [
      "Две плиты расходятся со скоростью 40 мм в год.",
      "При симметрии каждая проходит 20 км за миллион лет.",
    ],
  ],
  [
    "age",
    "Часы в минерале",
    10,
    300,
    "Время",
    "млн лет",
    "Остаток",
    "%",
    [
      "Период полураспада в этом примере равен 100 млн лет.",
      "За три периода остаётся одна восьмая исходных ядер.",
    ],
  ],
  [
    "dip",
    "Наклон пласта",
    0,
    60,
    "Падение",
    "°",
    "Мощность",
    "м",
    [
      "Скважина пересекает 60 м породы по вертикали.",
      "При падении 60° истинная мощность равна 30 м.",
    ],
  ],
  [
    "sphere",
    "Гравитационная аномалия",
    0,
    150,
    "От центра",
    "м",
    "Аномалия",
    "мГал",
    [
      "Над центром плотной сферы сигнал максимален.",
      "При удалении станции вертикальная компонента убывает.",
    ],
  ],
];
const fps = 20,
  seconds = 8,
  n = fps * seconds;
const text = (x, y, s, size, color = "#163e39", weight = "normal") =>
  `<text x="${x}" y="${y}" font-family="DejaVu Sans" font-size="${size}" font-weight="${weight}" fill="${color}">${s}</text>`;
for (const [
  index,
  [id, title, lo, hi, xName, xUnit, yName, yUnit, notes],
] of chapters.entries()) {
  const u = basics.find((v) => v.id === id);
  for (let i = 0; i < n; i++) {
    const ratio = Math.max(0, Math.min(1, (i - fps) / (5.5 * fps)));
    const x = Math.round(lo + ratio * (hi - lo)),
      y = u.d.calc(x);
    const inner = scene(u, x, (a) => a)
      .replace(/^<svg[^>]*>/, "")
      .replace("</svg>", "");
    const frame = index * n + i;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
 <rect width="1280" height="720" fill="#faf9f4"/>
 ${text(62, 60, "GeoLab   /   Земля в движении", 23, "#226358", "bold")}
 ${text(1080, 60, "0" + (index + 1) + "  /  04", 22)}
 <path d="M62 88H1218" stroke="#bccbc1" stroke-width="2"/>
 <text x="60" y="156" font-family="DejaVu Serif" font-size="50" fill="#163e39">${title}</text>
 <defs><clipPath id="window"><rect width="600" height="310" rx="14"/></clipPath></defs>
 <g transform="translate(62,190) scale(1.225)" font-family="DejaVu Sans Mono" font-size="19" clip-path="url(#window)">
 <rect width="600" height="310" fill="#eaf0e9"/>${inner}</g>
 <rect x="824" y="190" width="394" height="380" rx="18" fill="#184e45"/>
 ${text(859, 253, xName, 25, "#b6dad1")}${text(859, 318, x + " " + xUnit, 40, "#fff", "bold")}
 <path d="M859 365H1183" stroke="#679688" stroke-width="2"/>
 ${text(859, 427, yName, 25, "#b6dad1")}${text(859, 496, y.toLocaleString("ru", { maximumFractionDigits: id === "sphere" ? 4 : 1 }) + " " + yUnit, 40, "#fff", "bold")}
 ${text(62, 624, notes[0], 26)}${text(62, 664, notes[1], 26)}
 <rect y="710" width="${(1280 * (frame + 1)) / (n * chapters.length)}" height="10" fill="#af4725"/>
 </svg>`;
    writeFileSync(join(frames, String(frame).padStart(4, "0") + ".svg"), svg);
  }
}
console.log(frames);
execFileSync(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-framerate",
    String(fps),
    "-i",
    join(frames, "%04d.svg"),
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
    "dist/GeoLab-motion-ru.mp4",
  ],
  { stdio: "inherit" },
);
