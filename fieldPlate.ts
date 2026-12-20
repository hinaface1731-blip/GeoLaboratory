import { dipoleField } from "./core";
import "./plate.css";

type Translate = (ru: string, en: string) => string;
// Fixed rectangular domain, no vertical exaggeration. Hues encode sign.
const width = 720,
  height = 300,
  scale = 12;
let background: HTMLCanvasElement | undefined;
function map() {
  if (background) return background;
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d")!;
  const raster = ctx.createImageData(width, height);
  const neutral = [249, 245, 225],
    hot = [172, 63, 27],
    cold = [24, 85, 106];
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      const { potential: v } = dipoleField(
        (i + 0.5) / scale - 30,
        (j + 0.5) / scale,
      );
      const f = Math.min(1, Math.abs(v) / 1.5),
        offset = 4 * (i + width * j);
      for (let k = 0; k < 3; k++)
        raster.data[offset + k] =
          neutral[k] * (1 - f) + (v > 0 ? hot : cold)[k] * f;
      raster.data[offset + 3] = 255;
    }
  ctx.putImageData(raster, 0, 0);
  // Equipotential lines at 0.25 V intervals. Find depth by bisection.
  ctx.strokeStyle = "#382d2159";
  ctx.lineWidth = 1;
  for (const sign of [-1, 1])
    for (let n = 1; n <= 6; n++) {
      ctx.beginPath();
      for (let i = 1; i <= 360; i++) {
        const x = i / scale;
        const target = n * 0.25;
        let lo = 0,
          hi = 25;
        if (
          Math.abs(dipoleField(x, 0.00001).potential) < target ||
          Math.abs(dipoleField(x, hi).potential) > target
        )
          continue;
        for (let k = 0; k < 14; k++) {
          const mid = (lo + hi) / 2;
          if (Math.abs(dipoleField(x, mid).potential) > target) lo = mid;
          else hi = mid;
        }
        ctx.lineTo(360 + sign * i, scale * hi);
      }
      ctx.stroke();
    }
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(360, 0);
  ctx.lineTo(360, height);
  ctx.stroke();
  ctx.setLineDash([]);
  // Unit vectors intentionally show direction only.
  for (let j = 20; j < height; j += 43)
    for (let i = 24; i < width; i += 42) {
      const { ex, ez, potential } = dipoleField(i / scale - 30, j / scale);
      ctx.save();
      ctx.translate(i, j);
      ctx.rotate(Math.atan2(ez, ex));
      ctx.strokeStyle = Math.abs(potential) > 0.92 ? "#fff9e6" : "#182f2ad9";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.lineTo(3, -4);
      ctx.moveTo(9, 0);
      ctx.lineTo(3, 4);
      ctx.stroke();
      ctx.restore();
    }
  background = c;
  return c;
}
export function fieldPlate(host: HTMLElement, t: Translate) {
  const m = t("м", "m"),
    v = t("В", "V");
  host.innerHTML = `<section class="wrap plate">
 <div class="plateCopy"><small><i></i>${t("Опыт · Электрическое поле", "Experiment · Electric field")}</small>
 <h2>${t("Если потенциал равен нулю, исчезает ли поле?", "Does zero potential mean zero field?")}</h2>
 <p>${t("Перемещайте зонд между электродами. Найдите точку, где потенциалы от источника A и стока B компенсируют друг друга.", "Move the probe between the electrodes. Find where the potentials from source A and sink B cancel.")}</p>
 <div class="probeControls">${["x", "z"].map((key, i) => `<label>${i ? t("Глубина", "Depth") : t("Положение", "Position")} ${key}<output id="coord${key}"></output><input id="probe${key}" type="range" min="${i ? 1 : -30}" max="${i ? 25 : 30}" value="${i ? 10 : -12}"></label>`).join("")}</div>
 <button id="centreProbe">${t("В центр профиля", "Centre probe")}</button>
 <a href="#lab1">${t("К измерению напряжения", "Measure voltage")} →</a></div>
 <figure class="plateFigure">
 <div class="electrodes"><span>A +</span><span>0 ${m}</span><span>B −</span></div>
 <div class="probeArea"><canvas width="720" height="300" role="img" aria-label="${t("Потенциал и направление поля в однородном полупространстве. От A слева к B справа.", "Potential and field direction in a uniform half-space, from A on the left to B on the right.")}"></canvas><i class="probeDot"></i></div>
 <div class="probeAxis"><span>−30</span><span>−20</span><span>−10</span><span>0</span><span>10</span><span>20</span><span>30</span></div>
 <div class="plateKey"><div><div class="voltScale"></div><div class="scaleNumbers"><span>≤ −1.5</span><span>0</span><span>≥ 1.5 ${v}</span></div></div><div>x → · z ↓ (${m})<br>→ ${t("Направление поля", "Field direction")}</div></div>
 <div class="plateValues" aria-live="polite"><div>${t("Потенциал", "Potential")} φ<b id="phi"></b></div><div>${t("Модуль поля", "Field strength")} |E|<b id="fieldMagnitude"></b></div></div>
 <figcaption id="fieldNote"></figcaption>
 <details><summary>${t("Модель и шкала", "Model and scale")}</summary>
 ${t("Однородная среда 100 Ом·м. Точечные электроды в x = ±20 м на поверхности, ток 1 А. Ноль потенциала на бесконечности. Изолинии через 0,25 В в диапазоне ±1,5 В. За пределами шкалы цвет постоянен. Длина стрелок одинакова. Глубина от 0 до 25 м, зонд от 1 м.", "Uniform 100 Ω·m ground. Surface point electrodes at x = ±20 m, current 1 A. Zero potential at infinity. Contours every 0.25 V within ±1.5 V. Colours saturate beyond this range. Arrows are equal in length. Depth 0–25 m, probe from 1 m.")}<br>φ = ρI(1/rₐ − 1/rᵦ)/(2π) · E = −∇φ<br><a href="https://gpg.geosci.xyz/content/DC_resistivity/DC_basic_principles_current_voltage_halfspace.html">GeoSci · DC ↗</a></details>
 </figure></section>`;
  const x = host.querySelector<HTMLInputElement>("#probex")!,
    z = host.querySelector<HTMLInputElement>("#probez")!;
  const canvas = host.querySelector("canvas")!;
  const dot = host.querySelector<HTMLElement>(".probeDot")!;
  canvas.getContext("2d")!.drawImage(map(), 0, 0);
  function update() {
    const a = Number(x.value),
      b = Number(z.value);
    const { potential, strength } = dipoleField(a, b);
    dot.style.left = (a + 30) / 0.6 + "%";
    dot.style.top = b * 4 + "%";
    for (const input of [x, z]) {
      const value = input.value + " " + m;
      input.setAttribute("aria-valuetext", value);
      host.querySelector("#coord" + input.id.at(-1))!.textContent = value;
    }
    host.querySelector("#phi")!.textContent = potential.toFixed(3) + " " + v;
    host.querySelector("#fieldMagnitude")!.textContent =
      strength.toPrecision(4) + " " + v + "/" + m;
    host.querySelector("#fieldNote")!.textContent =
      a === 0
        ? t(
            "Здесь φ = 0. По обе стороны потенциал разный, поэтому поле в центре направлено вправо.",
            "Here φ = 0. Potential changes across the midpoint, so the field points right.",
          )
        : a < 0
          ? t(
              "Ближе к A. Положительный вклад источника больше по модулю.",
              "Closer to A. The positive contribution from the source dominates.",
            )
          : t(
              "Ближе к B. Отрицательный вклад стока больше по модулю.",
              "Closer to B. The negative contribution from the sink dominates.",
            );
  }
  function move(e: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    x.value = String(
      Math.round((60 * (e.clientX - box.left)) / box.width - 30),
    );
    z.value = String(Math.round((25 * (e.clientY - box.top)) / box.height));
    update();
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    move(e);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) move(e);
  };
  x.oninput = z.oninput = update;
  host.querySelector<HTMLButtonElement>("#centreProbe")!.onclick = () => {
    x.value = "0";
    update();
  };
  update();
}
