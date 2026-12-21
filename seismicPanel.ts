import {
  acousticBounds,
  synthetic,
  dt,
  seismicLine,
  type Acoustic,
} from "./acoustic";
import type { World } from "./spatial";
import { fmt } from "./potentialMap";
export function seismicPanel(
  el: HTMLElement,
  t: (r: string, e: string) => string,
  names: string[],
  change: (settings: Acoustic) => void,
) {
  const speed = t("м/с", "m/s"),
    ms = t("мс", "ms");
  const labels = [
    t("Частота, Гц", "Frequency, Hz"),
    names[0],
    t("Скелет песчаника", "Sandstone matrix"),
    t("Вода", "Water"),
    names[2],
    names[3],
  ];
  const keys = Object.keys(acousticBounds) as (keyof Acoustic)[];
  el.innerHTML = `<div class="earthHead"><h2>${t("Отражённые волны", "Reflected waves")}</h2><button id="traceCsv">↓ ${t("Трасса", "Trace")} CSV</button></div>
 <p>${t("Измените частоту импульса Рикера. При какой частоте можно различить кровлю и подошву песчаника? Вернитесь к настройкам воды и измените долю цемента. Проследите, как меняются время и знак отражения.", "Change the Ricker frequency. When can you resolve the sandstone top and base? Adjust cement in Water and track reflection timing and polarity.")}</p>
 <div class="acousticControls">${keys.map((k, i) => `<label>${labels[i]}${i ? " · " + speed : ""}<input id="vp-${k}" type="number" required min="${acousticBounds[k][0]}" max="${acousticBounds[k][1]}" step="${acousticBounds[k][2]}"></label>`).join("")}</div>
 <div class="earthScroll" tabindex="0" role="region" aria-label="${t("Прокрутка сейсмического разреза","Scroll seismic section")}"><canvas id="acousticLine" role="img" width="2000" height="760" aria-label="${t("Временной разрез и трасса у скважины", "Time section and trace at well")}"></canvas></div>
 <p id="aScale"></p>
 <div class="earthScroll"><table><thead><tr><th>${t("Подошва", "Base")}</th><th>Vp · ${speed}</th><th>Z · MRayl</th><th>R</th><th>2t · ${ms}</th></tr></thead><tbody></tbody></table></div>
 <p>${t("Каждая вертикаль — отдельная горизонтально-слоистая колонка с нулевым удалением. Время отсчитано от поверхности. Скорость песчаника получена по среднему времени пробега Уайли. R = (Z₂ − Z₁)/(Z₂ + Z₁), Z = ρVₚ. Суммируются первичные отражения без потерь, расхождения, прохождения через границы, кратных волн и дифракции.", "Independent horizontal 1D columns at zero offset. Time starts at the local surface. Sandstone velocity uses the Wyllie time average. R = (Z₂ − Z₁)/(Z₂ + Z₁), Z = ρVₚ. Primary reflections only. Attenuation, spreading, transmission factors, multiples and diffraction are omitted.")}</p>`;
  const canvas = el.querySelector("canvas")!,
    c = canvas.getContext("2d")!;
  let model: Acoustic;
  for (const key of keys) {
    const input = el.querySelector<HTMLInputElement>("#vp-" + key)!;
    input.onchange = () => {
      if (!input.validity.valid) input.value = String(model[key]);
      else change({ ...model, [key]: input.valueAsNumber });
    };
  }
  return (w: World, a: Acoustic) => {
    model = a;
    for (const key of keys)
      el.querySelector<HTMLInputElement>("#vp-" + key)!.value = String(a[key]);
    const line = seismicLine(w, a),
      one = synthetic(w, a);
    const max = Math.max(
      ...line.map((b) => b.events.at(-1)!.time),
      one.events.at(-1)!.time,
    );
    const end = Math.min(0.6, Math.ceil((max + 1 / a.frequency) * 10) / 10);
    const bound =
      Math.max(
        ...[...line, one].map((b) => Math.max(...b.trace.map(Math.abs))),
      ) || 1;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.fillStyle = "#f6f5ef";
    c.fillRect(0, 0, 1000, 380);
    const H = (time: number) => 42 + (300 * time) / end;
    for (const [j, { trace }] of line.entries()) {
      for (let i = 0; i < end / dt; i++) {
        const ratio = trace[i] / bound;
        if (Math.abs(ratio) < 0.001) continue;
        c.fillStyle = ratio > 0 ? "#ab4220" : "#144b73";
        c.globalAlpha = Math.abs(ratio);
        c.fillRect(66 + j * 9, H(i * dt), 9, Math.max(1, (300 * dt) / end));
      }
    }
    c.globalAlpha = 1;
    c.font = "16px monospace";
    c.textAlign = "center";
    c.fillStyle = "#193e37";
    for (let i = 0; i <= 4; i++)
      c.fillText(String(i * 200), 70.5 + 180 * i, 28);
    c.fillText("E", 39, 28);
    c.fillText(ms, 32, 368);
    c.fillText("E " + w.basin.station, 905, 28);
    for (let i = 0; i <= Math.round(end * 20); i++) {
      const y = H(i / 20);
      c.fillText(String(i * 50), 32, y + 5);
      c.fillStyle = "#23352b33";
      c.fillRect(66, y, 920, 1);
      c.fillStyle = "#193e37";
    }
    c.fillRect(70.5 + 0.9 * w.basin.station, 42, 1.3, 300);
    c.fillRect(905, 42, 1, 300);
    c.beginPath();
    for (let i = 0; i <= end / dt; i++)
      c.lineTo(905 + (80 * one.trace[i]) / bound, H(i * dt));
    c.strokeStyle = "#1b493d";
    c.lineWidth = 1.8;
    c.stroke();
    el.querySelector("#aScale")!.textContent =
      "N " +
      w.volume.line +
      " · " +
      t(
        "Синий −, терракотовый +. Предел шкалы ±",
        "Blue −, terracotta +. Scale ±",
      ) +
      fmt(bound) +
      " · Δt = 0.5 " +
      ms;
    el.querySelector("tbody")!.innerHTML = one.events
      .map(
        ({ layer: l, time, coefficient: r }) =>
          `<tr><td>${names[l.kind]}</td><td>${fmt(l.vp)}</td><td>${fmt(l.Z / 1e6)}</td><td>${fmt(r)}</td><td>${fmt(time * 1000)}</td></tr>`,
      )
      .join("");
    el.querySelector("button")!.onclick = () => {
      const link = document.createElement("a");
      link.download = "trace.csv";
      link.href = URL.createObjectURL(
        new Blob(
          [
            [
              "east_m,north_m,time_s,relative_amplitude",
              ...Array.from(one.trace, (v, i) =>
                [w.basin.station, w.volume.line, i * dt, v].join(","),
              ),
            ].join("\n"),
          ],
          { type: "text/csv" },
        ),
      );
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 3000);
    };
  };
}
