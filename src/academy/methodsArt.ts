import type { T } from "./types";

const ink = "#213e39",
  rock = "#a56c3b",
  green = "#09655a",
  rust = "#a13e1d";
type Align = "start" | "middle" | "end";
function note(
  x: number,
  y: number,
  text: string,
  align: Align = "middle",
  color = ink,
) {
  return `<text x="${x}" y="${y}" text-anchor="${align}" fill="${color}" font-size="21" font-weight="550">${text}</text>`;
}
function line(d: string, color = ink, width = 2, dashed = false) {
  return `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linejoin="round" stroke-linecap="round" ${dashed ? 'stroke-dasharray="6 6"' : ""}/>`;
}
const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");
const point = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="7" stroke="#fffaf0" stroke-width="3" fill="${rust}"/>`;
const scale = (x: number, top: number, bottom: number) =>
  line(`M${x} ${top}V${bottom}m-6 0h12M${x - 6} ${top}h12`, rust);
function sheet(alt: string, body: string) {
  return `<svg role="img" aria-label="${alt}" viewBox="0 0 600 300" xmlns="http://www.w3.org/2000/svg" width="100%" style="display:block;height:auto">
 <defs>
 <pattern id="method-sand" width="47" height="29" patternUnits="userSpaceOnUse"><path d="M7 8h1m15 12h1m13 -16h2" stroke="#7f5128" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/></pattern>
 <pattern id="method-schist" width="21" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><path d="M2 6H14" stroke="#543e2d" stroke-opacity=".35" stroke-width="2"/></pattern>
 </defs>
 ${body}</svg>`;
}
function earth(y: number) {
  return `<path fill="#eed8ac" d="M0 ${y}H600V300H0Z"/><path fill="url(#method-sand)" d="M0 ${y}H600V300H0Z"/>${line(`M0 ${y}H600`, green, 4)}`;
}
function hills(y: number) {
  return `<g transform="translate(0 ${y})"><path fill="#d9e3ce" d="M0 0V-54L72 -90L124 -51L160 -65L248 -16L414 -26L517 -82L600 -50V0Z"/>
 <path fill="#a5bc9b" d="M0 -43Q78 -66 182 -17Q280 12 383 -12L490 -28L577 -64L600 -45V0H0Z"/>
 ${repeat(9, (i) => `<path fill="#557863" transform="translate(${i < 4 ? 12 + i * 18 : 442 + i * 18} 0) scale(${0.5 + ((i * 7) % 5) / 9})" d="M-14 0L-6 -19H-10L-3 -35H-6L0 -55L7 -35H4L12 -19H7L14 0Z"/>`)}
 </g>`;
}

export function anomalyArt(t: T, bg: number) {
  const y = (n: number) => 232 - (n - 49980) * 2.6;
  const readings = [
    49998, 50000, 50004, 50003, 50009, 50016, 50020, 50016, 50007, 50002, 49998,
    50002, 50001,
  ];
  const x = (i: number) => 72 + i * 41;
  return sheet(
    t(
      "Показания магнитометра вдоль маршрута и выбранный фон",
      "Magnetometer readings along a traverse and selected background",
    ),
    note(24, 28, t("Поле, нТл", "Field, nT"), "start") +
      note(575, 28, t("Фон", "Background") + " " + bg, "end", rust) +
      [49980, 50000, 50020, 50040]
        .map(
          (n) =>
            note(64, y(n) + 7, String(n), "end") +
            line(`M72 ${y(n)}H570`, "#b6bca9", 1),
        )
        .join("") +
      line(`M72 ${y(bg)}H570`, rust, 2.5, true) +
      line(
        readings.map((n, i) => (i ? "L" : "M") + x(i) + " " + y(n)).join(" "),
        green,
        3,
      ) +
      readings
        .map(
          (n, i) => `<circle cx="${x(i)}" cy="${y(n)}" r="4" fill="${green}"/>`,
        )
        .join("") +
      line("M318 128V248", ink, 1, true) +
      point(318, 128) +
      note(318, 278, t("Станция 7", "Station 7")) +
      note(72, 278, "1") +
      note(564, 278, "13"),
  );
}

export function gravityArt(t: T, offset: number, calc: (d: number) => number) {
  const x = 300 + 1.8 * offset;
  const p = (d: number) => 88 - calc(Math.abs(d)) * 2170;
  return sheet(
    t(
      "Профиль гравитационной аномалии над плотной сферой",
      "Gravity anomaly profile above a dense sphere",
    ),
    note(16, 28, t("Δg, мГал", "Δg, mGal"), "start") +
      line("M30 88H570", "#91a693", 1.5) +
      line(
        repeat(
          101,
          (i) => (i ? "L" : "M") + (30 + i * 5.4) + " " + p(i * 3 - 150),
        ),
        green,
        3,
      ) +
      line(`M${x} ${p(offset)}V133`, rust, 2, true) +
      point(x, p(offset)) +
      earth(133) +
      `<circle cx="300" cy="241" r="36" fill="#ad734c"/><circle cx="300" cy="241" r="36" fill="url(#method-schist)"/>
 <g transform="translate(${x} 133)"><path d="M-17 0L-9 -15H9L17 0M0 -15V0" fill="none" stroke="${ink}" stroke-width="3"/><rect x="-13" y="-35" width="26" height="21" rx="4" fill="${ink}"/><path d="M-8 -27H5" stroke="#ffe0a2" stroke-width="4"/></g>` +
      scale(235, 133, 241) +
      note(218, 201, t("60 м", "60 m"), "end", rust) +
      note(355, 248, t("+500 кг/м³", "+500 kg/m³"), "start") +
      note(300, 169, t("0 м", "0 m")) +
      note(30, 169, "−150", "start") +
      note(570, 169, "+150", "end"),
  );
}

export function magneticArt(t: T, distance: number) {
  const y = 246 - distance * 2;
  return sheet(
    t(
      "Магнитометр над компактным магнитным телом",
      "Magnetometer above a compact magnetic body",
    ),
    hills(200) +
      earth(200) +
      repeat(4, (i) => {
        const r = 30 + 40 * i;
        return line(
          `M300 245c -${r} -${1.7 * r} -${2 * r} 48 0 3M300 245c ${r} -${1.7 * r} ${2 * r} 48 0 3`,
          green,
          1.8,
        );
      }) +
      `<path d="M271 244L284 227L320 231L331 248L308 264L276 258Z" fill="${ink}"/>
 <g transform="translate(300 ${y})" stroke="${ink}" stroke-width="4"><path d="M-58 -21H58M0 -21V0"/><path d="M-69 -27H-34M34 -27H69"/><rect x="-19" y="-28" width="38" height="14" rx="5" fill="#efb15d"/><circle r="8" fill="${rust}" stroke="white" stroke-width="2"/></g>` +
      line(`M300 ${y + 8}V228`, ink, 1.5, true) +
      scale(492, y, 246) +
      note(506, (246 + y) / 2 + 7, distance + t(" м", " m"), "start", rust) +
      note(17, 30, t("Датчик", "Sensor"), "start") +
      line(`M114 25L197 25L287 ${y}`, ink, 1.3) +
      note(15, 281, t("Магнитное тело", "Magnetic body"), "start"),
  );
}

export function electricArt(t: T, a: number) {
  const dx = a * 8,
    A = 300 - 1.5 * dx,
    B = 300 + 1.5 * dx;
  return sheet(
    t(
      "Четыре электрода Веннера с равными промежутками",
      "Equally spaced Wenner electrodes",
    ),
    earth(141) +
      repeat(4, (i) =>
        line(`M${A} 141 Q300 ${141 + dx * (0.6 + i * 0.41)} ${B} 141`, rock, 2),
      ) +
      line(`M${A} 135V31H${B}V135`, rust, 2.5) +
      line(`M${300 - dx / 2} 135V78H${300 + dx / 2}V135`, green, 2.5) +
      ["I", "V"]
        .map(
          (letter, i) =>
            `<circle cx="300" cy="${31 + 47 * i}" r="19" fill="#fffdf3" stroke="${i ? green : rust}" stroke-width="2"/>` +
            note(300, 38 + 47 * i, letter),
        )
        .join("") +
      ["A", "M", "N", "B"]
        .map((s, i) => {
          const x = A + i * dx;
          return (
            line(`M${x} 124v38`, ink, 6) + note(x + (i < 2 ? -14 : 14), 118, s)
          );
        })
        .join("") +
      note(
        300,
        280,
        t("Шаг", "Spacing") +
          " " +
          String(a).replace(".", t(",", ".")) +
          t(" м", " m"),
      ),
  );
}

function trace(arrival: number, end = 277) {
  return line(
    repeat(end - 47, (i) => {
      const y = 48 + i,
        f = (y - arrival) / 6;
      return (
        (i ? "L" : "M") +
        (465 + 78 * (1 - 2 * f * f) * Math.exp(-f * f)) +
        " " +
        y
      );
    }),
    ink,
    2.5,
  );
}

export function echoArt(t: T, depth: number, radar = false) {
  const y = 80 + depth * (radar ? 23 : 2.25);
  const arrival = radar ? 178 : y;
  return sheet(
    radar
      ? t(
          "Глубина трубы при неизменном времени отражения",
          "Pipe depth at a fixed echo time",
        )
      : t(
          "Глубина границы и время возврата волны",
          "Interface depth and reflection time",
        ),
    `<path fill="#eed8ac" d="M0 80H333V300H0Z"/><path fill="url(#method-sand)" d="M0 80H333V300H0Z"/>` +
      line("M0 80H333", green, 4) +
      (radar
        ? `<rect x="125" y="52" width="80" height="20" rx="7" fill="${ink}"/><circle cx="135" cy="72" r="8" fill="${rock}"/><circle cx="195" cy="72" r="8" fill="${rock}"/><circle cx="165" cy="${y + 16}" r="16" stroke="${ink}" stroke-width="6" fill="#eed8ac"/>`
        : `<path fill="#ce945c" d="M0 ${y}H333V300H0Z"/><path fill="url(#method-schist)" d="M0 ${y}H333V300H0Z"/><path fill="${ink}" d="M151 80V52H179V80Z"/>`) +
      line(`M165 80V${y}`, green, 4) +
      line(`M156 99L165 89L174 99M156 ${y - 18}l9 10 9 -10`, green, 3) +
      scale(67, 80, y) +
      note(
        80,
        y - 10,
        String(depth).replace(".", t(",", ".")) + t(" м", " m"),
        "start",
        rust,
      ) +
      note(
        165,
        30,
        radar
          ? t("Антенна", "Antenna")
          : t("Источник и приёмник", "Source and receiver"),
      ) +
      note(465, 30, t("Запись", "Trace")) +
      trace(arrival) +
      line(`M348 ${arrival}H567`, rust, 1, true) +
      point(543, arrival) +
      note(
        351,
        arrival - 12,
        radar ? t("100 нс", "100 ns") : depth + t(" мс", " ms"),
        "start",
        rust,
      ),
  );
}

export function logArt(t: T, i: number) {
  const y = 98 + 76 * i;
  return sheet(
    t(
      "Зонд на кабеле и кривая плотности по глубине",
      "Wireline probe and bulk density curve with depth",
    ),
    repeat(
      3,
      (j) =>
        `<path d="M0 ${60 + 76 * j}h261v76H0Z" fill="${["#ca986b", "#e2b77f", "#f3d9a8"][j]}"/><path d="M0 ${60 + 76 * j}h261v76H0Z" fill="url(#method-sand)"/>`,
    ) +
      `<rect x="128" y="60" width="44" height="228" fill="#def0ed"/><path d="M150 10V${y}" stroke="${ink}" stroke-width="3"/><rect x="143" y="${y - 30}" rx="7" width="26" height="60" fill="${ink}"/><circle cx="156" cy="${y}" r="6" fill="#eabd78"/>` +
      note(90, 31, t("Зонд", "Probe")) +
      note(427, 31, t("Плотность, кг/м³", "Density, kg/m³")) +
      repeat(3, (j) => line(`M${344 + 99 * j} 60V288`, "#bdc9bc", 1)) +
      line("M542 60V136H443V212H344V288", green, 4) +
      line(`M171 ${y}H${542 - 99 * i}`, rust, 2, true) +
      point(542 - 99 * i, y) +
      note(530 - i * 99, y - 12, String(2485 - 165 * i), "end", rust) +
      repeat(3, (j) =>
        note(16, 105 + 76 * j, String(10 + 20 * j) + t(" м", " m"), "start"),
      ),
  );
}

export function radiationArt(t: T, time: number) {
  return sheet(
    t(
      "Интервал измерения и детектор гамма-излучения",
      "Counting interval and gamma detector",
    ),
    hills(196) +
      earth(196) +
      repeat(7, (i) => {
        const x = 60 + i * 77,
          y = 225 + ((i * 13) % 49);
        return line(`M${x} ${y}L300 171`, rock, 1.4, true) + point(x, y);
      }) +
      `<rect x="279" y="106" width="42" height="71" rx="9" fill="${ink}"/><rect x="285" y="113" width="30" height="20" rx="3" fill="#aacfaf"/><path d="M286 161H314" stroke="#ffc179" stroke-width="6"/>` +
      note(36, 28, t("Время счёта", "Counting time"), "start") +
      repeat(
        9,
        (j) =>
          `<rect x="${36 + 59 * j}" y="45" width="53" height="36" rx="3" fill="${j < time ? green : "#dbe3da"}"/>` +
          note(
            62 + 59 * j,
            70,
            String(j + 1),
            "middle",
            j < time ? "white" : ink,
          ),
      ) +
      note(565, 28, t("с", "s"), "end"),
  );
}
