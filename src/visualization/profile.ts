import { fieldSolver, gridX, type World } from "../../spatial.ts";

export function download(name: string, data: Blob) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(data);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function profile(
  root: HTMLElement,
  w: World,
  reference: World | null,
  en: boolean,
) {
  const t = (ru: string, eng: string) => (en ? eng : ru);
  const model = (a: World) => {
    const f = fieldSolver(a.volume);
    return gridX.map((x) => f.sample(x, a.volume.line));
  };
  const points = model(w),
    ref = reference ? model(reference) : null;
  const get = <E extends HTMLElement = HTMLElement>(s: string) =>
    root.querySelector<E>(s)!;
  root.className = "profile2";
  root.innerHTML = `<div class="reportActions">
 <select aria-label="${t("Поле", "Field")}"><option>Δg · ${t("мГал", "mGal")}</option><option>ΔT · ${t("нТл", "nT")}</option></select>
 ${ref ? `<label><input type="checkbox"> ${t("Разность", "Difference")}</label>` : ""}
 <button data-zoom="2" aria-label="${t("Приблизить", "Zoom in")}">+</button>
 <button data-zoom=".5" aria-label="${t("Отдалить", "Zoom out")}">−</button>
 <button data-zoom="0">${t("Сброс", "Reset")}</button>
 <button data-full>${t("На весь экран", "Full screen")}</button></div>
 <div class="surveyFrame"></div><input aria-label="${t("Позиция указателя E, м", "Cursor E, m")}" type="range" min="0" max="80">
 <p class="surveyCursor"></p>
 <div class="reportActions"><button data-svg>SVG</button><button data-png>PNG</button><button data-csv>CSV</button></div>`;
  const select = get<HTMLSelectElement>("select"),
    range = get<HTMLInputElement>("input[type=range]");
  let start = 0,
    size = 80,
    idx = Math.round(w.basin.station / 10);
  const exportName = () => (select.selectedIndex ? "delta-T" : "delta-g");
  function plot() {
    const k = select.selectedIndex ? "delta" : "g";
    const unit = select.selectedOptions[0].text;
    const diff = ref && get<HTMLInputElement>("input[type=checkbox]").checked;
    const delta = (i: number) => points[i][k] - (ref && diff ? ref[i][k] : 0);
    const data = points
      .slice(start, start + size + 1)
      .map((_, i) => delta(i + start));
    const other =
      ref && !diff ? ref.slice(start, start + size + 1).map((a) => a[k]) : [];
    const min = Math.min(...data, ...other),
      max = Math.max(...data, ...other);
    const x = (i: number) => 96 + (642 * (i - start)) / size,
      y = (v: number) => 215 - ((v - min) * 164) / (max - min || 1);
    const line = (a: number[]) =>
      a.map((v, i) => [x(i + start), y(v)].join(" ")).join(" ");
    const label = t("Разность", "Difference"),
      m = t("м", "m");
    const source = reference
      ? (diff
          ? t("минус снимок", "minus snapshot")
          : "┄ " + t("Снимок", "Snapshot")) +
        " · N " +
        reference.volume.line +
        " " +
        m +
        (w.volume.line === reference.volume.line
          ? ""
          : t(" · разные линии", " · different lines"))
      : "";
    get(".surveyFrame").innerHTML =
      `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="270" viewBox="0 0 760 270" role="img" aria-label="${unit} · N ${w.volume.line} ${m} ${source}" font-family="sans-serif" font-size="16" fill="#192521"><rect width="760" height="270" fill="white"/>
  <text x="12" y="23">${diff ? label + " · " : ""}${unit} · N ${w.volume.line} ${m}</text>
  ${source ? `<text x="735" y="23" text-anchor="end" fill="#974523">${source}</text>` : ""}
  ${[0, 0.25, 0.5, 0.75, 1].map((f) => `<text x="${x(start + size * f)}" y="243" text-anchor="middle">${(start + size * f) * 10}</text>`).join("")}
  ${(min === max ? [0] : [0, 0.5, 1])
    .map((f) => {
      const v = min + (max - min) * f;
      return `<path d="M96 ${y(v)}H738" stroke="#d6e0d9"/><text x="89" y="${y(v) + 5}" text-anchor="end">${+v.toPrecision(4)}</text>`;
    })
    .join("")}
  <text x="416" y="266" text-anchor="middle">E · ${m}</text>
  <polyline points="${line(data)}" stroke="#174c40" stroke-width="3" fill="none"/>
  ${other.length ? `<polyline points="${line(other)}" stroke="#a04521" stroke-dasharray="6 4" stroke-width="3" fill="none"/>` : ""}
  <g data-pointer></g></svg>`;
    function cursor(next: number) {
      idx = next;
      range.value = String(idx);
      const xx = x(idx),
        yy = y(delta(idx));
      get("[data-pointer]").innerHTML =
        `<path d="M${xx} 39V220M96 ${yy}H738" stroke="#576d68" stroke-dasharray="3 4"/><circle cx="${xx}" cy="${yy}" r="5" fill="#984121" stroke="white"/>`;
      get(".surveyCursor").textContent =
        `E ${idx * 10} ${m} · ${diff ? label + " " : ""}${unit.split(" ")[0]} ${+delta(idx).toPrecision(6)}${other.length ? " / " + Number(ref![idx][k].toPrecision(6)) : ""} ${unit.split(" ").at(-1)}`;
      range.setAttribute("aria-valuetext", get(".surveyCursor").textContent!);
    }
    cursor(idx);
    get(".surveyFrame").onpointermove = (e) => {
      const rect = get("svg").getBoundingClientRect();
      const frac = (((e.clientX - rect.left) / rect.width) * 760 - 96) / 642;
      cursor(start + Math.round(size * Math.max(0, Math.min(1, frac))));
    };
    range.oninput = () => {
      idx = +range.value;
      if (idx < start || idx > start + size) {
        start = Math.max(0, Math.min(80 - size, idx - size / 2));
        plot();
      } else cursor(idx);
    };
  }
  select.onchange = plot;
  if (ref) get("input[type=checkbox]").onchange = plot;
  root.querySelectorAll<HTMLButtonElement>("[data-zoom]").forEach(
    (btn) =>
      (btn.onclick = () => {
        size =
          btn.dataset.zoom === "0"
            ? 80
            : Math.min(80, Math.max(10, size / Number(btn.dataset.zoom)));
        start = Math.max(0, Math.min(80 - size, idx - size / 2));
        plot();
      }),
  );
  const full = get("[data-full]");
  full.hidden = !document.fullscreenEnabled;
  full.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await root.requestFullscreen();
  };
  const svg = () => new Blob([get("svg").outerHTML], { type: "image/svg+xml" });
  get("[data-svg]").onclick = () => download(exportName() + ".svg", svg());
  get("[data-png]").onclick = async () => {
    const img = new Image();
    img.src = URL.createObjectURL(svg());
    try {
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 1520;
      canvas.height = 540;
      canvas.getContext("2d")!.drawImage(img, 0, 0, 1520, 540);
      canvas.toBlob((b) => {
        if (b) download(exportName() + ".png", b);
      });
    } finally {
      URL.revokeObjectURL(img.src);
    }
  };
  get("[data-csv]").onclick = () =>
    download(
      "profile.csv",
      new Blob(
        [
          [
            "east_m,north_m,g_mGal,deltaT_nT" +
              (ref
                ? ",reference_north_m,reference_g_mGal,reference_deltaT_nT"
                : ""),
            ...points.map(({ x, y, g, delta }, i) =>
              [
                x,
                y,
                g,
                delta,
                ...(ref ? [ref[i].y, ref[i].g, ref[i].delta] : []),
              ].join(","),
            ),
          ].join("\r\n"),
        ],
        { type: "text/csv" },
      ),
    );
  plot();
}
