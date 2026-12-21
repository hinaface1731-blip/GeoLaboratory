import type { Translate } from "./specimenView";
const num = (v: number) => Number(v.toPrecision(5));
const rust = "#9d3e21",
  ink = "#143e37";
function line(
  x: number,
  y: number,
  u: number,
  v: number,
  col = ink,
  w = 2,
  dash = false,
) {
  return `<path d="M${x} ${y}L${u} ${v}" stroke="${col}" stroke-width="${w}" ${dash ? 'stroke-dasharray="5 4"' : ""}/>`;
}
function label(x: number, y: number, s: string, col = ink) {
  return `<text x="${x}" y="${y}" text-anchor="middle" fill="${col}" stroke="#faf8ef" stroke-width="4" paint-order="stroke">${s}</text>`;
}
function rect(x: number, y: number, w: number, h: number, fill: string) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
}
function dot(x: number, y: number, col = ink) {
  return `<circle cx="${x}" cy="${y}" r="5" fill="${col}" stroke="#fff" stroke-width="1.5"/>`;
}
function many(n: number, fn: (i: number) => string) {
  return Array.from({ length: n }, (_, i) => fn(i)).join("");
}
export function sketch(id: string, x: number, value: number, t: Translate) {
  const m = t("м", "m"),
    km = t("км", "km"),
    result = num(value) + " " + m;
  const light = "#e9cd9f",
    dark = "#8fbbb2",
    base = "#446c67";
  let title = "",
    pic = "";
  const deg = Math.PI / 180;
  switch (id) {
    case "plates": {
      const d = 0.17 * value;
      title = t(
        "Две полосы одного возраста симметричны относительно оси хребта.",
        "Two bands of equal age straddle the ridge axis.",
      );
      pic =
        rect(0, 0, 420, 148, "#d4e5e3") +
        rect(0, 148, 420, 82, "#d09865") +
        many(40, (i) =>
          rect(
            210 + (i - 20) * 10,
            91,
            10,
            57,
            (i < 20 ? 19 - i : i - 20) % 2 ? base : dark,
          ),
        );
      pic += `<path d="M0 91H110L197 62L210 72L223 62L310 91H420" fill="#627f79"/><path d="M196 195L210 73L224 195" fill="#ab4827"/>`;
      pic +=
        line(210, 14, 210, 210, ink, 1, true) +
        line(210 - d, 92, 210 - d, 148, "#fdcf64", 6) +
        line(210 + d, 92, 210 + d, 148, "#fdcf64", 6) +
        line(210, 47, 210 + d, 47) +
        dot(210 + d, 47) +
        label(305, 30, num(value) + " " + km) +
        label(101, 186, "← 20 " + t("мм/год", "mm/yr")) +
        label(319, 186, "20 " + t("мм/год", "mm/yr") + " →");
      break;
    }
    case "beds":
    case "erosion": {
      const beds = id === "beds",
        h = beds ? (x / 400) * 152 : (x / 80) * 152;
      title = beds
        ? t(
            "Два пепловых горизонта ограничивают измеренный интервал.",
            "Two ash beds bound the measured interval.",
          )
        : t(
            "Пунктир показывает положение кровли до размыва.",
            "The dashed line is the original bed top.",
          );
      pic =
        rect(0, 191, 420, 35, base) +
        rect(24, 191 - h, 255, h, light) +
        many(12, (i) =>
          line(24, 191 - (h * i) / 12, 279, 191 - (h * i) / 12, "#ba8547", 1),
        );
      if (beds)
        pic +=
          line(24, 191 - h, 279, 191 - h, ink, 3) +
          line(24, 191, 279, 191, ink, 3) +
          label(147, 24, "Δt = 2 " + t("млн лет", "Myr"));
      else
        pic +=
          line(24, 39, 281, 39, ink, 2, true) +
          label(148, 24, t("Размыто", "Removed") + " · " + num(value) + " %");
      pic +=
        line(302, 191, 302, 191 - h) +
        line(295, 191, 310, 191) +
        line(295, 191 - h, 310, 191 - h) +
        label(364, Math.min(186, 197 - h / 2), x + " " + m);
      break;
    }
    case "dip": {
      const a = x * deg,
        L = 120 * Math.cos(a);
      title = t(
        "Пунктир вдоль скважины. Кратчайший путь идёт по нормали к слою.",
        "The well is dashed. The shortest path is perpendicular to bedding.",
      );
      pic = `<g transform="translate(214 49) rotate(${x})">${rect(-440, 0, 880, L, light)}${many(5, (i) => line(-440, (L * i) / 4, 440, (L * i) / 4, "#a77848", 1.6))}${line(0, 0, 0, L, rust, 5)}${line(0, 12, 12, 12, rust)}${line(12, 12, 12, 0, rust)}</g>`;
      pic +=
        line(214, 49, 214, 169, ink, 2, true) +
        dot(214, 49) +
        dot(214, 169) +
        label(271, 164, "60 " + m) +
        label(102, 203, "h = " + result, rust) +
        label(349, 29, "δ = " + x + "°");
      break;
    }
    case "fault": {
      const a = x * deg,
        h = 150 * Math.sin(a),
        w = 150 * Math.cos(a);
      title = t(
        "Маркер смещён вдоль плоскости сброса. Пунктир показывает вертикальную составляющую.",
        "A marker slips down a normal fault. The dashed segment measures throw.",
      );
      pic =
        rect(0, 0, 420, 220, light) +
        `<path d="M${118 - 45 / Math.tan(a)} 0H420V220H${118 + 175 / Math.tan(a)}Z" fill="${dark}"/>`;
      pic +=
        line(0, 45, 118, 45, base, 9) +
        line(118 + w, 45 + h, 420, 45 + h, base, 9) +
        line(118, 45, 118 + w, 45 + h, rust, 4) +
        line(118, 45, 334, 45, ink, 1, true) +
        line(334, 45, 334, 45 + h, ink, 2, true) +
        dot(118, 45) +
        dot(118 + w, 45 + h) +
        label(64, 29, "δ = " + x + "°") +
        label(65, 118, "100 " + m, rust) +
        label(340, 26, result);
      break;
    }
    case "grains":
    case "pores":
    case "archie": {
      const size = id === "grains" ? 10 : 20,
        cell = 180 / size,
        n = id === "grains" ? x : id === "pores" ? x : 4 * x;
      title =
        id === "grains"
          ? t(
              "Тёмные клетки обозначают магнетит, светлые — кварц.",
              "Dark cells are magnetite, light cells are quartz.",
            )
          : t(
              "Синие точки обозначают поры. Это учебная сетка, не микрофотография.",
              "Blue points mark pores in a synthetic counting grid.",
            );
      pic =
        rect(12, 12, 196, 196, "#e9d8b8") +
        many(
          size * size,
          (i) =>
            `<circle cx="${20 + cell * ((i % size) + 0.5)}" cy="${20 + cell * (Math.floor(i / size) + 0.5)}" r="${cell * 0.39}" fill="${(137 * i + 31) % (size * size) < n ? (id === "grains" ? "#21312e" : "#11689c") : "#fffaf1"}"/>`,
        );
      pic +=
        label(310, 88, n + " / " + size * size) +
        label(
          310,
          124,
          (id === "grains" ? "Fe₃O₄" : "φ") +
            " = " +
            num((n * 100) / size ** 2) +
            " %",
          rust,
        );
      break;
    }
    case "waves": {
      title = t(
        "Расстояние между соседними гребнями равно длине волны.",
        "Adjacent crests are one wavelength apart.",
      );
      const L = value * 1.35;
      pic =
        line(0, 124, 420, 124, ink, 1, true) +
        `<polyline points="${many(421, (i) => i + "," + (124 - 48 * Math.cos((2 * Math.PI * (i - 40)) / L)) + " ")}" fill="none" stroke="${ink}" stroke-width="3"/>`;
      pic +=
        line(40, 54, 40 + L, 54, rust, 3) +
        dot(40, 76, rust) +
        dot(40 + L, 76, rust) +
        label(210, 30, "λ = " + result, rust) +
        label(210, 205, "v = 2400 " + m + "/" + t("с", "s"));
      break;
    }
    case "echo":
    case "moveout":
    case "radar": {
      const offset = id === "moveout",
        d = offset ? x * 0.22 : 0,
        z = offset ? 88 : value * (id === "echo" ? 0.245 : 13.8);
      title = offset
        ? t(
            "Точка отражения лежит под серединой установки.",
            "The reflection point lies beneath the array midpoint.",
          )
        : t(
            "Время включает путь до границы и обратно. Лучи разнесены для наглядности.",
            "Time includes the down and up paths. Rays are drawn apart for clarity.",
          );
      const half = offset ? d / 2 : 5;
      pic =
        rect(0, 39, 420, z, light) +
        rect(0, 39 + z, 420, 185 - z, dark) +
        line(0, 39, 420, 39) +
        line(0, 39 + z, 420, 39 + z);
      pic +=
        line(210 - half, 39, offset ? 210 : 205, 39 + z, rust, 3) +
        line(offset ? 210 : 215, 39 + z, 210 + half, 39, ink, 3) +
        dot(210 - half, 39, rust) +
        dot(210 + half, 39) +
        label(210, 23, offset ? "x = " + x + " " + m : "z = " + result) +
        label(
          210,
          211,
          offset
            ? "t = " + num(value) + " " + t("с", "s")
            : id === "echo"
              ? "t = " + x + " " + t("мс", "ms")
              : "εᵣ = " + x,
        );
      break;
    }
    case "snell": {
      title = t(
        "Критический угол отсчитывается от нормали. Преломлённый луч идёт вдоль границы.",
        "Critical angle is measured from the normal. The refracted ray grazes the boundary.",
      );
      const a = value * deg,
        src = 215 - 114 * Math.tan(a);
      pic =
        rect(0, 0, 420, 141, light) +
        rect(0, 141, 420, 82, dark) +
        line(215, 10, 215, 196, ink, 1, true) +
        line(src, 27, 215, 141, rust, 3) +
        line(215, 141, 405, 141, rust, 3) +
        dot(src, 27, rust) +
        `<path d="M215 96 A45 45 0 0 0 ${215 - 45 * Math.sin(a)} ${141 - 45 * Math.cos(a)}" stroke="${rust}" stroke-width="2" fill="none"/>` +
        label(317, 39, "V₁ = 1500 m/s") +
        label(317, 93, "i = " + num(value) + "°", rust) +
        label(317, 188, "V₂ = " + x + " m/s");
      break;
    }
    case "sphere": {
      title = t(
        "Приёмник удаляется от вертикали через центр сферы. Радиус 20 м, глубина центра 60 м.",
        "Receiver offset from a sphere of radius 20 m centred at 60 m depth.",
      );
      const px = 67 + x * 2;
      pic =
        rect(0, 42, 420, 180, dark) +
        line(0, 42, 420, 42) +
        `<circle cx="67" cy="162" r="40" fill="#b3512f"/>` +
        line(67, 42, 67, 162, ink, 2, true) +
        line(px, 42, 67, 162, ink) +
        dot(px, 42) +
        dot(67, 162) +
        label(210, 25, "x = " + x + " " + m) +
        label(263, 191, "Δg = " + num(value) + " " + t("мГал", "mGal"));
      break;
    }
    default:
      return "";
  }
  return `<figure class="studySketch"><svg viewBox="0 0 420 220" role="img" aria-label="${title}">${pic}</svg><figcaption>${title}</figcaption></figure>`;
}
