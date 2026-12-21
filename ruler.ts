import { distance, type Point } from "./pointCount";
type Calibration = {
  key: string;
  scale: number;
  bar: number;
  width: number;
  height: number;
};
export function ruler(
  root: HTMLElement,
  t: (ru: string, en: string) => string,
) {
  const scope = root.querySelector<HTMLElement>("#pcScope")!;
  const wrap = root.querySelector<HTMLElement>("#pcRuler")!;
  const controls = root.querySelector<HTMLElement>("#pcMeasure")!;
  let s: Calibration,
    points: Point[],
    active = 0;
  wrap.innerHTML =
    `<svg width="100%" height="100%" aria-hidden="true"><line stroke="black" stroke-width="4"/><line stroke="white" stroke-width="2"/></svg>` +
    ["A", "B"]
      .map(
        (name) =>
          `<button aria-label="${t("Точка", "Point")} ${name}" aria-describedby="pcHelp">${name}</button>`,
      )
      .join("");
  controls.innerHTML = `<div class="petroActions"><output id="pcLength"></output><button id="pcStart">${t("По линейке", "Match scale")}</button><button id="pcExport">↓ CSV</button></div><p id="pcHelp" class="credits">${t("Перетащите A и B или выберите конец и нажмите на снимок. Стрелки сдвигают точку на пиксель. Измеряется длина в плоскости шлифа.", "Drag A and B or select an endpoint and tap the image. Arrow keys move one pixel at a time. Length is in the plane of the section.")}</p>`;
  const handles = wrap.querySelectorAll("button");
  const length = () =>
    distance(points[0], points[1], s.width, s.height, s.bar, s.scale);
  function draw() {
    points.forEach(({ x, y }, i) => {
      const handle = handles[i];
      handle.style.left = x * 100 + "%";
      handle.style.top = y * 100 + "%";
      handle.setAttribute("aria-pressed", String(active === i));
      wrap.querySelectorAll("line").forEach((line) => {
        line.setAttribute("x" + (i + 1), x * 100 + "%");
        line.setAttribute("y" + (i + 1), y * 100 + "%");
      });
    });
    controls.querySelector("output")!.textContent =
      "AB ≈ " + length().toFixed(3) + t(" мм", " mm");
  }
  function setPoint(x: number, y: number) {
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    points[active] = { x: clamp(x), y: clamp(y) };
    draw();
  }
  const align = () => {
    active = 0;
    points = [
      { x: 0.5 - s.bar / s.width / 2, y: 0.5 },
      { x: 0.5 + s.bar / s.width / 2, y: 0.5 },
    ];
    draw();
  };
  handles.forEach((b, i) => {
    b.onclick = () => {
      active = i;
      draw();
    };
    b.onkeydown = (e) => {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key))
        return;
      e.preventDefault();
      active = i;
      const { x, y } = points[i];
      setPoint(
        x +
          (Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft")) /
            s.width,
        y +
          (Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp")) /
            s.height,
      );
    };
  });
  function position(e: PointerEvent) {
    const r = scope.getBoundingClientRect();
    setPoint((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }
  wrap.onpointerdown = (e) => {
    const idx = Array.from(handles).indexOf(e.target as HTMLButtonElement);
    if (idx === -1) position(e);
    else {
      active = idx;
      draw();
    }
    wrap.setPointerCapture(e.pointerId);
  };
  wrap.onpointermove = (e) => {
    if (wrap.hasPointerCapture(e.pointerId)) position(e);
  };
  controls.querySelector<HTMLButtonElement>("#pcStart")!.onclick = align;
  controls.querySelector<HTMLButtonElement>("#pcExport")!.onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          "sample,mode,width_px,height_px,bar_px,bar_mm,ax,ay,bx,by,length_mm\n" +
            [
              s.key,
              "PPL",
              s.width,
              s.height,
              s.bar,
              s.scale,
              points[0].x,
              points[0].y,
              points[1].x,
              points[1].y,
              length(),
            ].join(","),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = s.key + "-length.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (slide: Calibration, visible: boolean) => {
    if (slide !== s) {
      s = slide;
      align();
    }
    controls.hidden = wrap.hidden = !visible;
  };
}
