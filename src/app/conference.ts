import { base } from "../../basin";
import { restore } from "../../history";
import { initialVolume, fieldSolver, intersection } from "../../spatial";
import { sectionMarkup, wellMarkup, bindSection } from "./start";
import "./conference.css";
type T = (ru: string, en: string) => string;
const times = [0, 40, 90, 150, 210, 270, 330];
const clock = (seconds: number) =>
  [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
function formation(time: number, t: T) {
  const stage = Math.min(5, (time + 1) / 7);
  const shapes = [0, 1].flatMap((side) => {
    const points = Array.from({ length: 101 }, (_, i) => {
      const x = side * 400 + 4 * i;
      const a = restore(
        base,
        x === 400 && !side ? 399.999999 : x,
        stage,
        "fold",
      );
      return { x, z: [a.surface, a.top, a.bed, 180] };
    });
    return ["#d0a265", "#4b9f9a", "#214f48"].map((fill, k) => {
      const line = (j: number) =>
        points.map((p) => p.x + "," + (40 + 2 * p.z[j]));
      return `<polygon points="${[...line(k), ...line(k + 1).reverse()].join(" ")}" fill="${fill}" stroke="#163e35"/>`;
    });
  });
  return `<svg viewBox="0 0 800 460" role="img" aria-label="${t("Стадии формирования слоёв", "Strata formation")}">${shapes.join("")}<text x="0" y="440" font-size="24">0</text><text x="400" y="440" font-size="24">400</text><text x="800" text-anchor="end" y="440" font-size="24">800 ${t("м", "m")}</text></svg>
 <p>${[t("Накопление песка", "Sand deposition"), t("Складка", "Fold"), t("Разлом", "Fault"), t("Размыв", "Erosion"), t("Покров", "Cover")][Math.min(4, Math.floor(stage))]} · N 200 · Z ×2</p>`;
}
let stop: (() => void) | undefined;
export function stopConference() {
  stop?.();
  stop = undefined;
}
export function conference(root: HTMLElement, t: T) {
  const a = { ...initialVolume, radius: 75, contrast: 400 },
    b = { ...a, radius: 50, contrast: 1350 };
  const w = { basin: { ...base }, volume: a };
  const steps = [
    [
      t("Как возник разрез?", "How did this section form?"),
      t(
        "Проследите, как смещается водоносный песчаник. Пять событий показаны в условном времени.",
        "Watch the aquifer sandstone move through five events in relative time.",
      ),
    ],
    [
      t("Плотность пород", "Rock density"),
      t(
        "Сравните покров, песчаник и гранит. Более плотный объект в граните пока скрыт.",
        "Compare the cover, sandstone and granite. A denser body is hidden in the granite.",
      ),
    ],
    [
      t("Измеряем притяжение", "Measuring gravity"),
      t(
        "Перенесите скважину к вершине аномалии Δg. Поле рассчитано для отдельного тела без шума.",
        "Move the borehole to the peak of Δg. The profile shows only the body’s noiseless field.",
      ),
    ],
    [
      t("Два одинаковых поля", "Two identical fields"),
      t(
        "У сфер с общим центром совпадает избыточная масса. Вне сфер Δg зависит от ΔρR³.",
        "Two concentric spheres have equal excess mass. Outside, Δg depends on ΔρR³.",
      ),
    ],
    [
      t("Добавляем магниторазведку", "Adding magnetics"),
      t(
        "При одинаковой намагниченности больший объём даёт больший момент. Если она неизвестна, неоднозначность остаётся.",
        "At fixed magnetization, more volume gives a larger moment. Unknown magnetization leaves ambiguity.",
      ),
    ],
    [
      t("Где бурить?", "Where to drill?"),
      t(
        "По умолчанию выбрана вершина гравитационной аномалии. Измените координату до вскрытия.",
        "The default targets the gravity peak. Adjust the location before revealing the core.",
      ),
    ],
    [
      t("Проверяем прогноз", "Testing the prediction"),
      t(
        "Истинная сфера A. Сопоставьте выбранную точку с возможным интервалом керна для каждой сферы.",
        "The true sphere is A. Compare core intervals at your selected position for each sphere.",
      ),
    ],
  ];
  root.innerHTML = `<section class="show2 wrap"><div class="showTools">
 <button id="showPrev">${t("Назад", "Back")}</button><button id="showPlay"></button><button id="showNext">${t("Далее", "Next")}</button>
 <button id="showReset">${t("Сначала", "Restart")}</button>
 <span id="showClock"></span><progress max="360" aria-label="${t("Время", "Elapsed")}"></progress></div>
 <div class="showSpread"><div><small id="showStep"></small><h1></h1><p id="showTask"></p><div id="showWell">${wellMarkup(t, w)}</div><div id="showPair"></div></div>
 <div id="forming"></div>${sectionMarkup(t, w)}</div></section>`;
  const $ = <E extends HTMLElement = HTMLElement>(s: string) =>
    root.querySelector<E>(s)!;
  let playing = false,
    elapsed = 0,
    index = -1,
    last = performance.now(),
    manual = false;
  const section = bindSection(t, w, false);
  function comparison() {
    const x = w.basin.station;
    $("#showPair").innerHTML =
      index < 3 || index === 5
        ? ""
        : [a, b]
            .map((v, i) => {
              const sample = fieldSolver(v).sample(x, 200),
                hit = intersection(v, x, 200);
              const value =
                index === 3
                  ? sample.g.toFixed(6) + t(" мГал", " mGal")
                  : index === 4
                    ? sample.delta.toFixed(2) + t(" нТл", " nT")
                    : hit
                      ? hit.top.toFixed(1) +
                        "–" +
                        hit.bed.toFixed(1) +
                        t(" м", " m")
                      : t("Мимо", "Miss");
              return `<div>${i ? "B" : "A"} · R ${v.radius} m · Δρ ${v.contrast} kg/m³ <b>${value}</b></div>`;
            })
            .join("");
  }
  function render() {
    const i = times.filter((v) => elapsed >= v).length - 1;
    $("#showClock").textContent = clock(elapsed) + " / 06:00";
    $<HTMLProgressElement>("progress").value = elapsed;
    $("#showPlay").textContent = playing
      ? t("Пауза", "Pause")
      : t("Пуск", "Play");
    if (!i) $("#forming").innerHTML = formation(elapsed, t);
    if (i === index) return;
    index = i;
    $("#showStep").textContent =
      t("Опыт", "Experiment") + " 0" + (i + 1) + " / 07";
    $("h1").textContent = steps[i][0];
    $("#showTask").textContent = steps[i][1];
    $("#forming").hidden = i !== 0;
    $(".geoPlate").hidden = !i;
    $("#showWell").hidden = !i;
    if (i) {
      $<HTMLSelectElement>("#geoField").value =
        i === 1 ? "none" : i === 4 ? "delta" : "g";
      $<HTMLSelectElement>("#geoProperty").value = i === 1 ? "density" : "rock";
      if (i >= 5 && !manual) section.pin(a.east);
      section.draw(i === 6);
    }
    comparison();
  }
  function jump(i: number) {
    playing = false;
    elapsed = times[Math.min(6, Math.max(0, i))];
    render();
  }
  function reset() {
    manual = false;
    section.pin(base.station);
    index = -1;
    jump(0);
  }
  function play() {
    if (elapsed >= 360) reset();
    playing = !playing;
    last = performance.now();
    render();
  }
  $("#showPlay").onclick = play;
  $("#showPrev").onclick = () => jump(index - 1);
  $("#showNext").onclick = () => jump(index + 1);
  $("#showReset").onclick = reset;
  function key(e: KeyboardEvent) {
    if ((e.target as Element)?.closest("button,input,select,a")) return;
    if (!["ArrowRight", "ArrowLeft", " "].includes(e.key)) return;
    e.preventDefault();
    if (e.key === " ") play();
    else jump(index + (e.key === "ArrowLeft" ? -1 : 1));
  }
  const events = new AbortController();
  document.addEventListener("keydown", key, { signal: events.signal });
  for (const event of [
    "change",
    "input",
    "pointerdown",
    "pointermove",
    "click",
  ])
    root.addEventListener(
      event,
      (e) => {
        if (
          (e.target as Element).closest(
            "#wellRange,#wellX,#geoReset,#geoScene,#geoGraph",
          ) &&
          (event !== "pointermove" || (e as PointerEvent).buttons)
        ) {
          manual = true;
          comparison();
        }
      },
      { signal: events.signal },
    );
  const timer = setInterval(() => {
    if (!playing) return;
    const now = performance.now();
    elapsed = Math.min(360, elapsed + (now - last) / 1000);
    last = now;
    if (elapsed === 360) playing = false;
    render();
  }, 250);
  stop = () => {
    clearInterval(timer);
    events.abort();
  };
  render();
}
