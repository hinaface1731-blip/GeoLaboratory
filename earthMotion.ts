import type { basics } from "./foundations.ts";
type Unit = (typeof basics)[number];
type T = (a: string, b: string) => string;
const ink = "#163e39",
  sea = "#246b60",
  water = "#216999",
  rust = "#a53b1c",
  gold = "#dda453",
  sand = "#ead8b5",
  rock = "#a8bfac",
  white = "#fffdf7";
const many = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");
const line = (
  x: number,
  y: number,
  a: number,
  b: number,
  c = ink,
  w = 2,
  dash = "",
) =>
  `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash || "none"}"/>`;
const dot = (x: number, y: number, r: number, c = rust) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const box = (x: number, y: number, w: number, h: number, c: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const label = (
  x: number,
  y: number,
  v: string | number,
  c = ink,
  align = "middle",
) => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${align}">${v}</text>`;
const poly = (points: string, c: string) =>
  `<polygon points="${points}" fill="${c}"/>`;
const series = (x: number, w: number, f: (n: number) => number, c = sea) =>
  `<polyline fill="none" stroke="${c}" stroke-width="3" points="${many(401, (i) => `${x + (w * i) / 400},${f(i / 400)} `)}"/>`;
const arrow = (x: number, y: number, a: number, b: number, c = rust) =>
  line(x, y, a, b, c, 3) +
  `<g transform="translate(${a} ${b}) rotate(${(Math.atan2(b - y, a - x) * 180) / Math.PI})">${poly("-12,-6 0,0 -12,6", c)}</g>`;
const mark = (x: number, y: number) => dot(x, y, 10, white) + dot(x, y, 7);
const stack = (height: number) =>
  many(8, (i) =>
    box(
      0,
      0 + (height * i) / 8,
      600,
      height / 8 + 0.25,
      [sand, "#cfa378", rock, "#8da5a2"][i % 4],
    ),
  );
export function scene(u: Unit, x: number, t: T) {
  const y = u.d.calc(x),
    m = t(" м", " m"),
    km = t(" км", " km");
  function content() {
    switch (u.id) {
      case "scale": {
        const b = 50 + 25 * x;
        return (
          many(
            15,
            (i) =>
              `<ellipse cx="145" cy="106" rx="${42 + i * 19}" ry="${17 + i * 13}" transform="rotate(-22 145 106)" fill="none" stroke="#bccbc1"/>`,
          ) +
          `<path d="M473 -5 Q390 95 460 169 T401 330" fill="none" stroke="#78b8cf" stroke-width="13"/>` +
          arrow(548, 84, 548, 42, ink) +
          label(548, 32, "N") +
          line(50, 145, b, 145, rust, 5) +
          mark(50, 145) +
          mark(b, 145) +
          label(47, 114, "A") +
          label(b, 184, "B") +
          box(25, 232, 296, 62, white) +
          many(4, (i) => box(48 + i * 25, 256, 25, 9, i % 2 ? rock : ink)) +
          label(166, 266, "1" + km + " · 1 ∶ 25 000", ink, "start")
        );
      }
      case "plates": {
        const w = 4.8 * x;
        return (
          box(0, 0, 600, 154, "#c2e0e5") +
          box(0, 155, 600, 155, "#d69d72") +
          poly(
            "0,143 187,137 257,110 300,82 343,110 413,137 600,143 600,214 0,214",
            "#576f69",
          ) +
          poly("266,286 300,85 334,286", "#eeae54") +
          [-1, 1]
            .map(
              (s) =>
                many(15, (i) => {
                  const a = (i - 1) * 24 + (w % 24);
                  const left = Math.max(a, 0),
                    right = a + 23;
                  if (right <= 0) return "";
                  return box(
                    300 + (s > 0 ? left : -right),
                    163,
                    right - left,
                    29,
                    (i + Math.floor(w / 24)) % 2 ? "#adc8b8" : "#789b91",
                  );
                }) +
                arrow(300 + s * 60, 64, 300 + s * 171, 64, sea) +
                mark(300 + s * w, 177) +
                line(300 + s * w, 188, 300 + s * w, 234, ink, 2, "4 4"),
            )
            .join("") +
          line(300, 227, 300 + w, 227) +
          label(300, 31, t("Ось хребта", "Ridge axis")) +
          label(300, 271, "2 × " + y + km)
        );
      }
      case "age": {
        const curve = (n: number) => 253 - 202 * 2 ** (-5 * n),
          a = 60 + x * 0.96;
        return (
          many(
            6,
            (i) =>
              line(60 + i * 96, 48, 60 + i * 96, 254, "#c3d0c8") +
              label(60 + i * 96, 282, 100 * i),
          ) +
          line(60, 253, 540, 253) +
          series(60, 480, curve) +
          line(a, 253, a, curve(x / 500), rust, 2, "5 4") +
          mark(a, curve(x / 500)) +
          label(46, 57, "100", ink, "end") +
          label(390, 49, t("Остаток, %", "Remaining, %")) +
          label(300, 306, t("млн лет", "Myr"))
        );
      }
      case "beds": {
        const h = x * 0.5;
        return (
          box(0, 0, 600, 255 - h, "#cee3e5") +
          box(0, 255, 600, 60, "#9d876f") +
          `<g transform="translate(0 ${255 - h})">${stack(h)}</g>` +
          line(0, 255, 600, 255, ink, 5) +
          line(0, 255 - h, 600, 255 - h, ink, 5) +
          line(300, 255 - h, 300, 255, rust, 4) +
          label(300, 235 - h, t("Молодой пепел", "Younger ash")) +
          label(300, 290, t("Древний пепел", "Older ash"), white)
        );
      }
      case "fault": {
        const a = (x * Math.PI) / 180,
          dx = 120 * Math.cos(a),
          dy = 120 * Math.sin(a),
          s = Math.tan(a);
        return (
          box(0, 0, 600, 310, rock) +
          many(6, (i) => box(0, 10 + i * 53, 600, 26, i === 2 ? white : sand)) +
          `<clipPath id="slide"><polygon points="0,${106 - 300 * s} 600,${106 + 300 * s} 600,-5000 0,-5000"/></clipPath><g clip-path="url(#slide)">${box(0, 0, 600, 310, "#90aba1")}${many(9, (i) => box(0, 10 + (i - 3) * 53 + dy, 600, 26, i === 5 ? white : gold))}</g>` +
          line(0, 106 - 300 * s, 600, 106 + 300 * s, ink, 4) +
          line(300, 106, 300 + dx, 106, ink, 2, "4 4") +
          line(300 + dx, 106, 300 + dx, 106 + dy, rust, 3) +
          arrow(300, 106, 300 + dx, 106 + dy) +
          box(20, 24, 128, 40, white) +
          label(84, 51, "δ = " + x + "°") +
          box(408, 248, 172, 40, white) +
          label(494, 275, "T ≈ " + Number(y.toFixed(1)) + m)
        );
      }
      case "grains":
      case "pores":
      case "sampling": {
        const pore = u.id === "pores",
          repeat = u.id === "sampling",
          n = pore ? 20 : 10,
          step = 240 / n,
          c = pore ? water : repeat ? sea : ink;
        return (
          box(34, 28, 254, 254, white) +
          many(n * n, (i) => {
            const a = 41 + (i % n) * step,
              b = 35 + Math.floor(i / n) * step,
              active = (i * 173) % (n * n) < x;
            return pore || repeat
              ? dot(
                  a + step / 2,
                  b + step / 2,
                  step * 0.42,
                  active ? c : "#d8cbb6",
                )
              : box(a, b, step - 1, step - 1, active ? c : sand);
          }) +
          dot(332, 90, 8, c) +
          label(
            350,
            97,
            pore
              ? t("Поры", "Pores")
              : repeat
                ? t("Повторы", "Repeats")
                : t("Магнетит", "Magnetite"),
            ink,
            "start",
          ) +
          label(445, 150, x + " / " + n * n) +
          line(320, 173, 555, 173, rock) +
          label(
            445,
            220,
            repeat ? "SE = 12 / √" + x : pore ? "φ = " + y + " %" : "ρ = " + y,
          )
        );
      }
      case "calcite": {
        return (
          [t("Кальцит", "Calcite"), "Ca²⁺", "HCO₃⁻"]
            .map((k, i) => {
              const a = 136 + i * 165,
                z = i === 2 ? y : x,
                h = z * 5;
              return (
                box(a - 43, 245 - h, 86, h, [sand, sea, water][i]) +
                label(a, 231 - h, z) +
                label(a, 276, k)
              );
            })
            .join("") +
          line(50, 246, 550, 246) +
          label(167, 43, t("Количество, ммоль", "Amount, mmol")) +
          label(215, 204, "→") +
          label(385, 204, "+")
        );
      }
      case "darcy": {
        const h = 144 - 5 * x;
        return (
          box(0, 161, 600, 149, sand) +
          many(5, (i) =>
            line(0, 175 + i * 30, 600, 175 + i * 30, "#c9b18b", 2, "4 9"),
          ) +
          [h, 144]
            .map(
              (z, i) =>
                box(80 + i * 390, 20, 40, 210, white) +
                box(80 + i * 390, z, 40, 230 - z, "#80bcca") +
                line(80 + i * 390, z, 120 + i * 390, z, water, 4),
            )
            .join("") +
          line(120, h, 470, 144, water, 2, "7 6") +
          label(302, 53, "Δh = " + x + m) +
          [202, 235]
            .map((z) => arrow(173, z, 198 + x * 11, z, water))
            .join("") +
          line(100, 270, 490, 270) +
          label(295, 296, "100" + m)
        );
      }
      case "waves":
      case "fourier": {
        const samples = u.id === "fourier",
          cycles = samples ? 4 : x / 10;
        const wave = (a: number) =>
          154 - 76 * Math.sin(2 * Math.PI * cycles * a);
        return (
          line(42, 154, 558, 154, rock) +
          series(42, 516, wave) +
          (samples
            ? (x === 20
                ? series(
                    42,
                    516,
                    (a) => 154 + 76 * Math.sin(2 * Math.PI * a),
                    water,
                  )
                : "") +
              many(Math.floor(100 / x) + 1, (i) =>
                dot(42 + (516 * i * x) / 100, wave((i * x) / 100), 4, rust),
              ) +
              label(300, 47, x === 20 ? "40 Hz ↔ 10 Hz" : "40 Hz")
            : line(42, 52, 42 + 516 / cycles, 52, rust, 3) +
              [42, 42 + 516 / cycles]
                .map((a) => line(a, 43, a, 61, rust, 3))
                .join("") +
              label(300, 30, "λ ≈ " + Number(y.toFixed(1)) + m)) +
          label(
            300,
            286,
            samples ? t("0 — 100 мс", "0 — 100 ms") : "0 — 240" + m,
          )
        );
      }
      case "echo": {
        const h = 65 + y * 0.35;
        return (
          box(0, 65, 600, h - 65, sand) +
          box(0, h, 600, 310 - h, sea) +
          line(0, 65, 600, 65) +
          line(0, h, 600, h, ink, 3) +
          poly("264,65 284,30 304,65", rust) +
          box(307, 45, 24, 20, ink) +
          arrow(284, 65, 284, h) +
          arrow(319, h, 319, 65) +
          label(154, 44, "2000" + t(" м/с", " m/s")) +
          label(445, h + 26, "z = " + y + m, white)
        );
      }
      case "sphere": {
        const a = 300 + x * 1.7;
        return (
          box(0, 139, 600, 171, sand) +
          line(0, 139, 600, 139) +
          dot(300, 241, 34, sea) +
          label(300, 248, "+", white) +
          line(300, 241, a, 139, ink, 2, "4 4") +
          series(
            45,
            510,
            (v) => 126 - (94 * u.d.calc(Math.abs(300 * v - 150))) / u.d.calc(0),
          ) +
          line(a, 139, a, 126 - (94 * y) / u.d.calc(0), rust) +
          mark(a, 126 - (94 * y) / u.d.calc(0)) +
          box(a - 9, 127, 18, 12, ink) +
          label(123, 221, "z = 60" + m) +
          label(111, 46, "Δg")
        );
      }
      case "misfit": {
        return (
          box(300 - 12 * x, 84, x * 24, 140, "#b6d6c6") +
          line(60, 181, 540, 181) +
          line(300, 84, 300, 224, ink) +
          mark(420, 181) +
          label(300, 256, "100") +
          label(420, 256, "110", rust) +
          label(300, 52, "100 ± " + x + " Ω·m") +
          label(420, 132, t("Замер", "Reading"), rust)
        );
      }
      case "joint": {
        return (
          [40, 70, y]
            .map((z, i) => {
              const a = 122 + i * 177,
                b = 40 + z * 2.35,
                w = [5, x, 0][i];
              return (
                line(a, 40, a, 278, rock) +
                box(a - 20, b - w * 2.35, 40, w * 4.7, "#accec1") +
                line(a - 35, b, a + 35, b, i === 2 ? rust : sea, 4) +
                label(a, 29, ["I", "II", t("Итог", "Estimate")][i]) +
                label(a, 302, Number(z.toFixed(1)) + m)
              );
            })
            .join("") + arrow(37, 40, 37, 278, ink)
        );
      }
      case "logs": {
        const a = 50 + (500 * (x - 1)) / 999,
          b = 50 + (500 * y) / 3;
        return (
          label(300, 42, t("Линейная", "Linear")) +
          line(50, 84, 550, 84) +
          mark(a, 84) +
          label(50, 119, 1) +
          label(300, 119, 500.5) +
          label(550, 119, 1000) +
          label(300, 181, t("Логарифмическая", "Logarithmic")) +
          line(50, 221, 550, 221) +
          many(
            4,
            (i) =>
              line(50 + (500 * i) / 3, 215, 50 + (500 * i) / 3, 228) +
              label(50 + (500 * i) / 3, 258, 10 ** i),
          ) +
          mark(b, 221)
        );
      }
      case "erosion": {
        const h = x * 2.6;
        return (
          box(0, 262, 600, 48, sea) +
          box(0, 54, 300, 208, sand) +
          box(300, 262 - h, 300, h, sand) +
          many(8, (i) =>
            line(
              0,
              262 - i * 26,
              i * 26 <= h ? 600 : 300,
              262 - i * 26,
              ink,
              2,
            ),
          ) +
          line(300, 54, 600, 54, rust, 2, "8 6") +
          label(150, 36, "80" + m) +
          label(450, 36, x + m) +
          label(450, 294, t("Остаток", "Remnant"), white) +
          label(150, 294, t("Исходный", "Original"), white)
        );
      }
      case "dip": {
        const a = (x * Math.PI) / 180,
          z = Math.tan(a) * 300;
        return (
          poly(`0,${80 - z} 600,${80 + z} 600,${230 + z} 0,${230 - z}`, sand) +
          line(0, 80 - z, 600, 80 + z, sea, 3) +
          line(0, 230 - z, 600, 230 + z, sea, 3) +
          line(300, 0, 300, 310, ink, 2, "6 4") +
          line(300, 80, 300, 230, ink, 4) +
          mark(300, 80) +
          line(
            300,
            80,
            300 - 2.5 * y * Math.sin(a),
            80 + 2.5 * y * Math.cos(a),
            rust,
            5,
          ) +
          dot(300 - 2.5 * y * Math.sin(a), 80 + 2.5 * y * Math.cos(a), 6) +
          label(372, 163, "60" + m) +
          label(92, 43, "δ = " + x + "°")
        );
      }
      case "stress": {
        const b = 50 + x * 0.076;
        return (
          box(0, 50, 600, 260, sand) +
          many(10, (i) => box(0, 50 + i * 25, 600, 10, "#d4b992")) +
          box(235, 50, 130, b - 50, rock) +
          line(0, 50, 600, 50, ink, 3) +
          line(210, b, 390, b, ink, 5) +
          arrow(300, 25, 300, b, rust) +
          label(440, b + 7, x + m)
        );
      }
      case "heat": {
        return (
          many(38, (i) =>
            box(
              0,
              40 + i * 7,
              600,
              7,
              `hsl(${45 - (i * x) / 80},55%,${89 - (i * x) / 60}%)`,
            ),
          ) +
          line(0, 40, 600, 40, ink, 3) +
          line(168, 40, 168, 250, ink, 3) +
          label(168, 30, "10 °C") +
          box(46, 233, 238, 44, white) +
          label(165, 263, "1" + km + " · " + (10 + x) + " °C") +
          many(3, (i) =>
            arrow(350 + i * 75, 245, 350 + i * 75, 245 - y * 1.25, rust),
          )
        );
      }
      case "salt": {
        return (
          box(20, 64, 560, 224, "#cee4eb") +
          arrow(225, 35, 82, 35, water) +
          arrow(375, 35, 518, 35, rust) +
          label(300, 42, "E →") +
          many(x, (i) => {
            const a = 53 + (i % 5) * 110,
              b = 91 + Math.floor(i / 5) * 42;
            return (
              dot(a, b, 17, water) +
              label(a, b + 7, "−", white) +
              dot(a + 52, b, 17, rust) +
              label(a + 52, b + 7, "+", white)
            );
          })
        );
      }
      case "archie": {
        const px = 60 + (x - 10) * 16,
          py = 258 - 0.212 * y;
        return (
          line(60, 40, 60, 258) +
          line(60, 258, 540, 258) +
          series(60, 480, (n) => 258 - 0.212 * u.d.calc(10 + 30 * n)) +
          many(4, (i) => label(60 + 160 * i, 289, 10 + i * 10 + "%")) +
          label(100, 30, 1000) +
          label(300, 62, t("Порода, Ом·м", "Rock, Ω·m")) +
          line(px, 258, px, py, rust, 2, "4 4") +
          mark(px, py)
        );
      }
      case "snell": {
        const a = (y * Math.PI) / 180;
        return (
          box(0, 174, 600, 136, sand) +
          line(0, 174, 600, 174, sea, 3) +
          line(300, 14, 300, 252, ink, 2, "6 4") +
          arrow(300 - 147 * Math.tan(a), 27, 300, 174) +
          arrow(300, 174, 558, 174, sea) +
          label(451, 62, "1500" + t(" м/с", " m/s")) +
          label(451, 243, x + t(" м/с", " m/s")) +
          `<path d="M300 112 A62 62 0 0 0 ${300 - 62 * Math.sin(a)} ${174 - 62 * Math.cos(a)}" stroke="${rust}" fill="none" stroke-width="3"/>`
        );
      }
      default:
        throw Error("Unknown lesson");
    }
  }
  return `<svg viewBox="0 0 600 310" role="img" aria-label="${t(...(u.title.split("|") as [string, string]))} · ${x} → ${Number(y.toPrecision(5))}">${content()}</svg>`;
}
