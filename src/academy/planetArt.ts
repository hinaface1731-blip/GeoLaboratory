import type { T } from "./types.ts";

const ink = "#193f36",
  pine = "#287369",
  sea = "#9bcaca",
  sand = "#ebbe78",
  rust = "#b65028",
  rock = "#90755c",
  chalk = "#fff9e8";
const repeat = (n: number, f: (n: number) => string) =>
  Array.from({ length: n }, (_, i) => f(i)).join("");
const dot = (x: number, y: number, r: number, c: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path = (d: string, c: string, stroke = "none", w = 1) =>
  `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const line = (d: string, c = ink, w = 2) => path(d, "none", c, w);
const rect = (x: number, y: number, w: number, h: number, c: string) =>
  path(`M${x} ${y}h${w}v${h}h-${w}Z`, c);
const label = (x: number, y: number, s: string, c = ink, a = "middle") =>
  `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="16" font-weight="600">${s}</text>`;
const svg = (alt: string, body: string, w = 440) =>
  `<svg role="img" aria-label="${alt}" style="width:100%;height:auto;max-height:330px;display:block;margin:auto" viewBox="0 0 ${w} 230" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="230" rx="12" fill="#eef2e8"/>${body}</svg>`;
const panel = (src: string, alt: string, credit: string, graphic: string) =>
  `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));align-items:center;gap:12px"><div><img src="${src}" style="width:100%;height:auto;max-height:240px;display:block;object-fit:contain;border-radius:8px" alt="${alt}"><small style="display:block;text-align:center;font-size:12px">${credit}</small></div>${graphic}</div>`;
const photo = (src: string, file: string, alt: string, graphic: string) =>
  panel(
    src,
    alt,
    `<a href="https://commons.wikimedia.org/wiki/File:${file}" target="_blank" rel="noopener">Rob Lavinsky, iRocks.com</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>`,
    graphic,
  );

export function art(t: T) {
  return {
    accretion(i: number) {
      const r = [15, 43, 78][i];
      return svg(
        t("Рост планеты из обломков", "Planet growth from debris"),
        repeat(
          3,
          (n) =>
            `<ellipse cx="220" cy="114" rx="${88 + n * 55}" ry="${38 + n * 24}" fill="none" stroke="#bccbc1" transform="rotate(-11 220 114)"/>`,
        ) +
          repeat([90, 38, 5][i], (n) => {
            const angle = n * 2.4,
              radius = 75 + ((n * 97) % 125);
            const x = radius * Math.cos(angle);
            return dot(
              220 + x,
              114 + radius * 0.42 * Math.sin(angle) - x * 0.18,
              1 + (n % 5),
              [rock, rust, sand][n % 3],
            );
          }) +
          dot(220, 114, r, rock) +
          dot(220, 114, r * 0.92, rust) +
          repeat(23, (n) =>
            dot(
              220 + r * 0.71 * Math.sin(3 * n) * Math.cos(n),
              114 + r * 0.74 * Math.cos(n * 3),
              r * (0.035 + (n % 4) * 0.03),
              [sand, "#783623"][n % 2],
            ),
          ) +
          (i === 2
            ? dot(220, 114, 42, "#783623") +
              dot(220, 114, 36, sand) +
              line("M226 112L321 56H407") +
              label(364, 47, t("Металл", "Metal"))
            : ""),
      );
    },
    interior(i: number) {
      const names = [
        t("Кора", "Crust"),
        t("Мантия", "Mantle"),
        t("Внешнее ядро", "Outer core"),
        t("Внутреннее ядро", "Inner core"),
      ];
      return svg(
        t(
          "Разрез Земли с выделенным слоем",
          "Earth section with selected layer",
        ),
        [103, 98, 56, 20]
          .map((r, n) => dot(120, 115, r, [pine, "#bf6240", sand, chalk][n]))
          .join("") +
          names
            .map((s, n) => {
              const x = [180, 184, 158, 120][n],
                y = [34, 88, 138, 121][n],
                end = 38 + n * 50;
              return (
                dot(x, y, 5, ink) +
                dot(x, y, 3, chalk) +
                line(`M${x} ${y}L245 ${end}h15`, ink, i === n ? 4 : 1) +
                (i === n ? rect(260, end - 16, 172, 32, ink) : "") +
                label(268, end + 5, s, n === i ? chalk : ink, "start")
              );
            })
            .join(""),
      );
    },
    timeline(i: number) {
      const x = [
        25,
        25 + 390 * (1 - 540 / 4540),
        25 + 390 * (1 - 66 / 4540),
        415,
      ][i];
      return svg(
        t(
          "Возраст Земли в масштабе одного года",
          "Earth history scaled to a year",
        ),
        repeat(12, (n) =>
          rect(25 + n * 32.5, 91, 31, 42, n === 11 ? sand : sea),
        ) +
          rect(25, 109, x - 25, 5, ink) +
          line(`M${x} 60V144`, rust, 3) +
          dot(x, 59, 7, rust) +
          label(25, 169, t("1 янв.", "1 Jan"), ink, "start") +
          label(415, 169, t("31 дек.", "31 Dec"), ink, "end") +
          label(
            220,
            38,
            [
              t("1 января", "1 January"),
              t("18 ноября", "18 November"),
              t("26 декабря", "26 December"),
              t("Конец года", "Year end"),
            ][i],
          ),
      );
    },
    plates(i: number) {
      const d = i * 64;
      return svg(
        t("Образование дна океана у хребта", "Seafloor forming at a ridge"),
        rect(12, 48, 416, 140, sea) +
          rect(12, 130, 416, 77, "#c16b47") +
          path(
            "M12 102H152L214 72L226 72L288 102H428V175H288L220 119L152 175H12Z",
            rock,
          ) +
          path(
            "M12 100H152L214 70H226L288 100H428V113H288L220 82L152 113H12Z",
            ink,
          ) +
          path("M197 207L220 70L243 207Z", sand) +
          line(
            "M168 151H95l13 -9m-13 9l13 9M272 151H345l-13 -9m13 9l-13 9",
            chalk,
            3,
          ) +
          [220 - d, 220 + d]
            .map(
              (x) =>
                line(`M${x} 44V${i ? 104 : 75}`, ink) +
                dot(x, i ? 104 : 75, 8, chalk) +
                dot(x, i ? 104 : 75, 5, rust),
            )
            .join("") +
          label(220, 31, d * 2 + " " + t("км", "km")),
      );
    },
    subduction(i: number) {
      const x = [76, 182, 276][i],
        y = [92, 119, 166][i];
      return svg(
        t(
          "Погружение океанической плиты под материк",
          "An oceanic plate descending beneath a continent",
        ),
        rect(14, 68, 412, 142, "#c96d4b") +
          rect(14, 57, 182, 58, sea) +
          path("M182 116L208 76L263 68L302 29L341 67H426V119Z", rock) +
          path("M14 85H120L363 207H287L120 122H14Z", ink) +
          line("M14 92H127L348 203", sea, 6) +
          line("M39 71h71l-9 -6m9 6l-9 6") +
          (i >= 1
            ? repeat(4, (n) => dot(154 + n * 17, 105 + n * 8, 4, chalk))
            : "") +
          (i === 2
            ? path("M248 142Q277 122 292 69L302 30L314 95L295 131Z", sand) +
              repeat(10, (n) =>
                dot(270 + n * 7, 8 + ((n * 13) % 16), 3, rock),
              ) +
              line("M257 151l3 -13m10 17l7 -12", sea, 3)
            : "") +
          dot(x, y, 9, chalk) +
          dot(x, y, 6, rust) +
          label(45, 42, t("Океан", "Ocean"), ink, "start") +
          label(358, 93, t("Суша", "Land"), chalk),
      );
    },
    lattice(i: number) {
      return photo(
        "/minerals/Halite-249324.jpg",
        "Halite-249324.jpg",
        t("Кристаллы галита", "Halite crystals"),
        svg(
          t("Плоский срез решётки соли", "Plane through a salt lattice"),
          repeat(36, (n) => {
            const x = n % 6,
              y = Math.floor(n / 6),
              active = x < 2 + i * 2,
              large = (x + y) % 2;
            return dot(
              30 + x * 36,
              22 + y * 32,
              large ? 15 : 10,
              active ? (large ? pine : sand) : "#d8dfd8",
            );
          }) +
            dot(41, 210, 9, sand) +
            label(79, 216, "Na⁺") +
            dot(136, 210, 14, pine) +
            label(175, 216, "Cl⁻"),
          240,
        ),
      );
    },
    hardness(i: number) {
      const [src, file, name] = [
        [
          "/minerals/Calcite-114508.jpg",
          "Calcite-114508.jpg",
          t("Кальцит", "Calcite"),
        ],
        [
          "/minerals/Quartz-221141.jpg",
          "Quartz-221141.jpg",
          t("Кварц", "Quartz"),
        ],
      ][i];
      return photo(
        src,
        file,
        name,
        svg(
          t("Проба на стекле", "Scratch test on glass"),
          label(120, 31, name + " · " + [3, 7][i]) +
            path("M22 133L68 76H214L172 133Z", sea, ink) +
            path("M22 133H172L214 76V88L172 145H22Z", pine, ink) +
            (i
              ? line("M74 116l90 -27", ink, 4) +
                line("M74 114l90 -27", chalk, 2)
              : "") +
            label(120, 188, t("Стекло", "Glass") + " · ≈ 5.5"),
          240,
        ),
      );
    },
    cycle(i: number) {
      const names = [
        t("Магма", "Magma"),
        t("Гранит", "Granite"),
        t("Песчаник", "Sandstone"),
        t("Кварцит", "Quartzite"),
      ];
      const centers = [
        [94, 58],
        [346, 58],
        [346, 172],
        [94, 172],
      ];
      return svg(
        t(
          "Один путь вещества в круговороте",
          "One path through the rock cycle",
        ),
        line(
          "M166 58h106l-10 -7m10 7l-10 7M346 85v58l-7 -10m7 10l7 -10M273 172H168l10 7m-10 -7l10 -7M94 144V86l7 10m-7 -10l-7 10",
        ) +
          centers
            .map(
              ([x, y], n) =>
                (i === n ? rect(x - 74, y - 26, 148, 52, ink) : "") +
                rect(x - 70, y - 22, 140, 44, [rust, rock, sand, sea][n]) +
                label(x, y + 5, names[n], n < 2 ? chalk : ink),
            )
            .join(""),
      );
    },
    petrography(i: number) {
      const n = [4, 8, 16][i];
      return svg(
        t(
          "Сетка из 16 точек на модели шлифа",
          "16 points on a model thin section",
        ),
        rect(28, 16, 200, 200, sand) +
          path(
            "M28 66L84 76L108 16H158L138 80L187 109L228 97V145L161 158L119 115L66 104L28 137Z M28 166L87 152L120 216H28Z",
            sea,
          ) +
          path(
            "M28 16H84V72L50 64Z M80 90L123 68L145 124L88 128Z M176 138L228 122V216H187Z",
            ink,
          ) +
          repeat(n, (k) => {
            const x = 53 + (k % 4) * 50,
              y = 41 + Math.floor(k / 4) * 50;
            return dot(x, y, 7, chalk) + dot(x, y, 3, rust);
          }) +
          label(333, 90, t("Точек", "Points")) +
          label(333, 120, n + " / 16") +
          rect(282, 150, 22, 22, ink) +
          label(355, 167, [1, 2, 4][i] + " / " + n),
      );
    },
    rock(i: number) {
      const [src, file, alt, credit] = [
        [
          "/sandstone/grains.jpg",
          "CoralPinkSandDunesSand.JPG",
          t("Песчинки под увеличением", "Magnified sand"),
          "Mark A. Wilson",
        ],
        [
          "/sandstone/slab.jpg",
          "USDA_Mineral_Sandstone_93c3955.jpg",
          t("Образец песчаника", "Sandstone specimen"),
          "Ken Hammond, USDA",
        ],
        [
          "/sandstone/outcrop.jpg",
          "Logan_Formation_Cross_Bedding_Scour.jpg",
          t("Косая слоистость в обнажении", "Cross bedding at an outcrop"),
          "Mark A. Wilson",
        ],
      ][i];
      return panel(
        src,
        alt,
        `<a href="https://commons.wikimedia.org/wiki/File:${file}" target="_blank" rel="noopener">${credit}</a> · PD`,
        svg(
          alt,
          (i === 2
            ? rect(19, 22, 202, 166, sand) +
              repeat(
                3,
                (n) =>
                  repeat(6, (k) =>
                    line(`M${20 + k * 25} ${24 + 55 * n}q14 34 71 52`, rock),
                  ) + line(`M19 ${77 + 55 * n}h202`, ink, 3),
              )
            : (i ? rect(18, 19, 204, 166, rock) : "") +
              repeat(20, (k) =>
                dot(
                  39 + (k % 5) * 40,
                  40 + Math.floor(k / 5) * 41,
                  14 + ((k * 7) % 6),
                  [sand, chalk, sea][k % 3],
                ),
              )) +
            label(
              120,
              212,
              [t("Зёрна", "Grains"), t("Цемент", "Cement"), t("Слои", "Beds")][
                i
              ],
            ),
          240,
        ),
      );
    },
    weathering(i: number) {
      const d = i * 13;
      return svg(
        t("Расширение трещины при замерзании", "Crack widening as ice forms"),
        rect(12, 188, 416, 20, pine) +
          path(`M${218 - d} 52l-7 44 14 29 -15 63H45L66 91L124 43Z`, rock) +
          path(`M${222 + d} 52l-7 44 14 29 -15 63H395L374 91L316 43Z`, rock) +
          (i
            ? path(
                `M${218 - d} 52l-7 44 14 29 -15 63h${4 + d * 2}l15 -63 -14 -29 7 -44Z`,
                i === 1 ? "#4599ab" : "#c3ecee",
              )
            : "") +
          repeat(3, (n) =>
            line(
              `M${95 - n * 10} ${88 + n * 38}l59 -9M302 ${93 + n * 39}l49 7`,
              sand,
              4,
            ),
          ) +
          (i === 2
            ? line(
                "M178 101H120l10 -7m-10 7l10 7M268 101H326l-10 -7m10 7l-10 7",
                chalk,
                4,
              )
            : ""),
      );
    },
    sediment(i: number) {
      return svg(
        t(
          "Перенос и накопление осадка в озере",
          "Transport and deposition in a lake",
        ),
        rect(16, 54, 408, 146, sea) +
          path("M16 79Q113 72 145 146T424 177V209H16Z", rock) +
          line(`M30 39h${215 - i * 85}l-9 -6m9 6l-9 6`, ink, 3) +
          (i > 0
            ? path("M130 120Q168 162 424 162V178Q170 221 130 120", sand)
            : "") +
          (i === 2
            ? path("M130 120Q235 153 424 138V162Q168 162 130 120", pine)
            : "") +
          repeat(48, (n) =>
            dot(
              56 + ((n * 61) % 355),
              69 + ((n * 31) % 49),
              i ? 1.6 : 4,
              i === 2 ? sea : i ? pine : rust,
            ),
          ),
      );
    },
    deformation(i: number) {
      const layers = [rock, sand, pine, rock];
      return svg(
        t("Деформация полосатой толщи", "Deforming a banded sequence"),
        layers
          .map((c, n) => {
            const y = 65 + n * 30;
            return i === 1
              ? path(
                  `M20 ${y + 25}Q220 ${y - 145} 420 ${y + 25}v30Q220 ${y - 115} 20 ${y + 55}Z`,
                  c,
                )
              : i === 2
                ? rect(20, y - 12, 200, 30, c) + rect(220, y + 18, 200, 30, c)
                : rect(20, y, 400, 30, c);
          })
          .join("") +
          (i === 2
            ? line("M220 33V217", ink, 3) + line("M250 34v35l-7 -10m7 10l7 -10")
            : i === 1
              ? line("M30 45h68l-10 -7m10 7l-10 7M410 45h-68l10 7m-10 -7l10 7")
              : ""),
      );
    },
    section(i: number) {
      const d = i * 52;
      return svg(
        t("План и профиль по линии A–B", "Map and profile along A–B"),
        rect(42, 16, 356, 64, rock) +
          rect(142, 16, 80, 64, sand) +
          line("M38 48H402", chalk, 3) +
          label(22, 53, "A") +
          label(418, 53, "B") +
          rect(42, 118, 356, 96, rock) +
          path(`M142 118H222l${d} 96h-80Z`, sand) +
          line("M142 50V118M222 50V118", ink, 1) +
          label(22, 123, "A") +
          label(418, 123, "B") +
          line("M276 118V211", chalk, 3) +
          dot(276, 118, 6, ink) +
          label(276, 108, t("Скважина", "Well")),
      );
    },
    sequence(i: number) {
      return svg(
        t("Разлом и перекрывающий его пласт", "A fault sealed by a later bed"),
        [rock, sand, pine]
          .map(
            (c, n) =>
              rect(22, 163 - n * 43, 195, 43, c) +
              rect(
                217,
                163 - n * 43 + (i ? 26 : 0),
                201,
                i && n === 0 ? 17 : 43,
                c,
              ),
          )
          .join("") +
          (i ? line("M217 76V206", ink, 4) : "") +
          (i === 2
            ? rect(22, 26, 396, 84, "#bd693b") +
              line("M22 110H418") +
              label(220, 74, t("Новый слой", "New bed"), chalk)
            : ""),
      );
    },
  };
}
