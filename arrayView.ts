import { electrodes, type Layout } from "./specimen";
import type { Translate } from "./specimenView";
const keys = ["A", "M", "N", "B"] as const;
const fmt = (n: number) => Number(n.toPrecision(5));
const x = (n: number) => 360 + 10 * n;
function field(
  canvas: HTMLCanvasElement,
  l: Layout,
  phi: (x: number, z: number) => number,
  limit: number,
) {
  const ctx = canvas.getContext("2d")!,
    im = ctx.createImageData(720, 260);
  const levels = new Float64Array(720 * 260);
  for (let row = 0; row < 260; row++)
    for (let col = 0; col < 720; col++) {
      const n = row * 720 + col;
      const v = phi((col - 359.5) / 10, (row + 0.5) / 10) / limit;
      levels[n] = Math.floor(v * 4);
      const contour =
        Math.abs(v) < 1 &&
        ((col > 0 && levels[n - 1] !== levels[n]) ||
          (row > 0 && levels[n - 720] !== levels[n]));
      const tint = Math.min(1, Math.abs(v));
      const rgb = v > 0 ? [177, 66, 33] : [31, 90, 120];
      for (let j = 0; j < 3; j++)
        im.data[n * 4 + j] =
          (contour ? 0.6 : 1) *
          ([249, 244, 215][j] * (1 - tint) + rgb[j] * tint);
      im.data[n * 4 + 3] = 255;
    }
  ctx.putImageData(im, 0, 0);
  for (let row = 26; row < 249; row += 52)
    for (let col = 29; col < 720; col += 51) {
      const z = row / 10,
        u = (col - 360) / 10;
      const dx = u - l.A,
        dy = u - l.B;
      const a = Math.hypot(dx, z) ** -3,
        b = Math.hypot(dy, z) ** -3;
      const angle = Math.atan2(z * (a - b), dx * a - dy * b);
      ctx.save();
      ctx.translate(col, row);
      ctx.rotate(angle);
      ctx.strokeStyle = Math.abs(phi(u, z)) > limit * 0.75 ? "#fff" : "#15312e";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.lineTo(4, -5);
      ctx.moveTo(10, 0);
      ctx.lineTo(4, 5);
      ctx.stroke();
      ctx.restore();
    }
}
export function arrayPage(root: HTMLElement, t: Translate) {
  const m = t("м", "m"),
    volt = t("В", "V"),
    amp = t("А", "A");
  const presets: Layout[] = [
    { A: -15, M: -5, N: 5, B: 15 },
    { A: -25, M: -3, N: 3, B: 25 },
    { A: -20, M: 10, N: 20, B: -10 },
  ];
  const labels = [
    t("Веннер", "Wenner"),
    t("Шлюмберже", "Schlumberger"),
    t("Дипольная", "Dipole–dipole"),
  ];
  const inputs = [
    ...keys.map((k) => [k, -30, 30, presets[0][k], m] as const),
    ["I", 1, 10, 1, amp],
    ["ρ", 5, 500, 100, "Ω·m"],
  ] as const;
  root.innerHTML = `<article class="wrap earth coreStudy"><a href="#lab1">← ${t("Измерение напряжения", "Measuring voltage")}</a>
 <h1>${t("Четыре электрода", "Four electrodes")}</h1>
 <p>${t("Через A ток входит в землю, через B возвращается. Приёмная пара измеряет разность потенциалов M и N. Перемещайте электроды и следите за знаком напряжения.", "Current enters at A and returns at B. The receiver measures the potential difference between M and N. Move the electrodes and watch the voltage sign.")}</p>
 <div class="earthActions">${labels.map((n, i) => `<button data-array="${i}">${n}</button>`).join("")}<button id="swapMN">M ⇄ N</button><button id="reciprocal">AB ⇄ MN</button><button id="arrayReset">${t("Сброс", "Reset")}</button></div>
 <div class="quadBench"><div class="quadMap"><div class="quadSection">
 <svg viewBox="0 0 720 112" id="stakes" aria-hidden="true"></svg>
 <canvas width="720" height="260" id="quadRaster" role="img" aria-label="${t("Потенциал в вертикальном разрезе со стрелками направления поля", "Potential in vertical section with field direction arrows")}"></canvas>
 <div class="quadAxis">${[-30, -20, -10, 0, 10, 20, 30].map((k) => `<span style="left:${x(k) / 7.2}%">${k}</span>`).join("")}</div>
 <div class="quadLegend"><span id="cold"></span><i></i><span id="hot"></span></div>
 <p>${t("x вправо, глубина вниз, метры. Стрелки показывают направление E.", "x right, depth down, metres. Arrows indicate E direction.")}</p>
 </div><div role="status" id="quadResult"></div></div>
 <div class="quadControls">${inputs.map(([k, min, max, v, unit]) => `<label>${k} · ${unit}<output id="qout${k}"></output><input type="range" min="${min}" max="${max}" value="${v}" id="q${k}" aria-label="${k} · ${unit}"></label>`).join("")}</div></div>
 <h2>${t("Что изменится при перестановке?", "What changes when you swap pairs?")}</h2>
 <p>${t("Восстановите начальную установку и запишите ΔU. Поменяйте местами M и N. Затем обменяйте целиком питающую и приёмную пары, сохранив полярность каждой.", "Reset and note ΔU. Reverse M and N. Then interchange the current and potential pairs, keeping the polarity within each pair.")}</p>
 <details><summary>${t("Проверить рассуждение", "Check your reasoning")}</summary><p>${t("При 100 Ом·м, токе 1 А и шаге 10 м получаем +1,592 В. После обмена M и N напряжение и K меняют знак. Их произведение сохраняется. Обмен AB и MN сохраняет передаточное сопротивление ΔU/I по принципу взаимности.", "At 100 Ω·m, 1 A and 10 m spacing the reading is +1.592 V. Swapping M and N reverses both voltage and K, leaving their product unchanged. Exchanging AB and MN preserves transfer resistance ΔU/I by reciprocity.")}</p></details>
 <h2>${t("Как получено значение", "How the reading is calculated")}</h2>
 <p>φ(P) = ρI (1/AP − 1/BP) / (2π)<br>ΔU = φ(M) − φ(N)<br>K = 2π / (1/AM − 1/BM − 1/AN + 1/BN)<br>ρₐ = K ΔU / I</p>
 <p>${t("Точечные электроды на поверхности однородного изотропного полупространства. Расстояния положительны. Ноль потенциала задан на бесконечности. Подписи относятся к поверхности, на карте показана глубина до 26 м. Цветовая шкала симметрична и насыщается у источников. Интервал изолиний равен четверти положительного предела.", "Point electrodes on a uniform isotropic half-space. Distances are positive and zero potential is at infinity. Coordinates refer to the surface. The section extends to 26 m depth. The symmetric colour scale clips near sources. Contour interval is one quarter of the positive limit.")}</p>
 <div class="earthHead"><a href="#field">${t("Изучить поле зондом", "Explore with a probe")} →</a><a href="#ves">${t("Слоистая среда", "Layered earth")} →</a></div></article>`;
  const get = (k: string) => root.querySelector<HTMLInputElement>("#" + k)!;
  const canvas = root.querySelector("canvas")!;
  const layout = () => ({
    A: +get("qA").value,
    B: +get("qB").value,
    M: +get("qM").value,
    N: +get("qN").value,
  });
  function draw() {
    const l = layout(),
      rho = +get("qρ").value,
      current = +get("qI").value;
    const limit = (rho * current) / (2 * Math.PI * 5);
    for (const [k] of inputs) get("qout" + k).textContent = get("q" + k).value;
    root
      .querySelectorAll<HTMLButtonElement>("[data-array]")
      .forEach((a, i) =>
        a.setAttribute(
          "aria-pressed",
          String(keys.every((k) => l[k] === presets[i][k])),
        ),
      );
    const order = [...keys].sort((a, b) => l[a] - l[b]);
    get("stakes").innerHTML = order
      .map((k, i) => {
        const px = x(l[k]),
          label = 90 + i * 180;
        const sign = k === "A" ? "+" : k === "B" ? "−" : "";
        return `<path d="M${label} 51L${px} 91V112" fill="none" stroke="#1b433d" stroke-width="2"/><circle cx="${px}" cy="104" r="5" fill="${k === "A" ? "#a34427" : k === "B" ? "#20567b" : "#193d37"}"/><text x="${label}" y="38" text-anchor="middle" fill="#163a32" font-size="26">${k}${sign} · ${l[k]}</text>`;
      })
      .join("");
    const result = get("quadResult");
    try {
      const a = electrodes(l, rho, current);
      field(canvas, l, a.potential, limit);
      get("cold").textContent = "≤ −" + fmt(limit) + " " + volt;
      get("hot").textContent = "≥ " + fmt(limit) + " " + volt;
      result.innerHTML = [
        ["φ(M)", a.vm, volt],
        ["φ(N)", a.vn, volt],
        ["ΔU", a.delta, volt],
        ["K", a.factor, m],
        ["ρₐ", a.apparent, "Ω·m"],
      ]
        .map(([key, v, unit]) => `<div>${key}<b>${fmt(+v)} ${unit}</b></div>`)
        .join("");
    } catch {
      canvas.getContext("2d")!.clearRect(0, 0, 720, 260);
      get("cold").textContent = get("hot").textContent = "";
      result.textContent = t(
        "Установка вырождена. Разведите электроды и проверьте, что потенциалы M и N различаются.",
        "Degenerate array. Separate all electrodes and check that M and N differ in potential.",
      );
    }
  }
  const set = (l: Layout) => {
    keys.forEach((k) => (get("q" + k).value = String(l[k])));
    draw();
  };
  for (const [k] of inputs) get("q" + k).oninput = draw;
  root
    .querySelectorAll<HTMLButtonElement>("[data-array]")
    .forEach((b, i) => (b.onclick = () => set(presets[i])));
  get("swapMN").onclick = () => {
    const { A, B, M, N } = layout();
    set({ A, B, M: N, N: M });
  };
  get("reciprocal").onclick = () => {
    const { A, B, M, N } = layout();
    set({ A: M, B: N, M: A, N: B });
  };
  get("arrayReset").onclick = () => {
    get("qI").value = "1";
    get("qρ").value = "100";
    set(presets[0]);
  };
  draw();
}
