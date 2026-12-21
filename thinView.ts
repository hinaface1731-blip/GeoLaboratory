import { ruler } from "./ruler";
import { sites, tally, type Mark } from "./pointCount";
import "./micro.css";
type T = (ru: string, en: string) => string;
export const apatite = "/minerals/apatite-section.jpg";
export function thinPage(root: HTMLElement, t: T) {
  const title = t("Шлиф под микроскопом", "Thin section microscopy");
  document.title = title + " · GeoLab";
  const data = [
    {
      key: "R301_6170_apatite",
      width: 900,
      height: 589,
      bar: 294,
      src: apatite,
      name: t("Фторапатит", "Fluorapatite"),
      scale: 1,
      task: t(
        "Проследите границу крупного вытянутого зерна в карбонатной массе. Отмечайте серо-голубые участки фторапатита, сверяя границы по трещинам.",
        "Trace the large elongated grain within the carbonate matrix. Mark grey-blue fluorapatite, checking boundaries against fractures.",
      ),
      note: t(
        "Самый крупный кристалл пересекает границу поля. Длина его видимой части даёт только нижнюю оценку размера.",
        "The largest grain crosses the field boundary. Its visible length is a lower bound.",
      ),
    },
    {
      key: "501M3_carbonate",
      width: 640,
      height: 427,
      bar: 202,
      src: "/minerals/sm-501M3_carbonate.jpg",
      name: t("Карбонаты", "Carbonates"),
      scale: 0.4,
      task: t(
        "Найдите полосы двойникования в правой верхней части поля. Отмечайте зёрна с видимыми параллельными полосами целиком.",
        "Find twin lamellae in the upper right. Count entire grains with visible parallel bands.",
      ),
      note: t(
        "Двойникование даёт чередование полос при скрещенных поляризаторах. Подсчёт полосчатых зёрен не даёт полное содержание карбонатов.",
        "Twins can create alternating bands under crossed polars. Banded grains alone do not measure total carbonate abundance.",
      ),
    },
    {
      key: "H10_phlogopite",
      width: 640,
      height: 427,
      bar: 202,
      src: "/minerals/sm-H10_phlogopite.jpg",
      name: t("Тетраферрифлогопит", "Tetraferriphlogopite"),
      scale: 0.4,
      task: t(
        "Следуйте за изогнутыми чешуйками слюды. Считайте участки с отчётливо изогнутыми следами спайности.",
        "Follow the curved mica flakes. Count areas with visibly bent cleavage traces.",
      ),
      note: t(
        "Плавные изгибы при сохранённой целостности чешуек согласуются с деформацией. По одному сечению нельзя восстановить величину смещения.",
        "Curved, largely intact flakes are consistent with deformation. A single section cannot recover displacement.",
      ),
    },
    {
      key: "H2_mica-rutile",
      width: 640,
      height: 426,
      bar: 201,
      src: "/minerals/sm-H2_mica-rutile.jpg",
      name: t("Рутил и слюда", "Rutile and mica"),
      scale: 0.25,
      task: t(
        "Проследите тёмные компактные зёрна среди ориентированных слюд. Считайте тёмные обособленные включения, исключая трещины.",
        "Trace dark compact grains among aligned micas. Count discrete dark inclusions, excluding fractures.",
      ),
      note: t(
        "В описании шлифа указан рутил. По тёмному цвету нельзя надёжно отличить его от других включений. Для редких фаз нужна более плотная сетка.",
        "The section description identifies rutile. Darkness alone cannot distinguish every inclusion. Rare phases require denser sampling.",
      ),
    },
    {
      key: "R625_47.40_amphiboles",
      width: 640,
      height: 428,
      bar: 212,
      src: "/minerals/sm-R625_47.40_amphiboles.jpg",
      name: t("Амфиболы", "Amphiboles"),
      scale: 0.25,
      task: t(
        "Найдите вытянутые обломки амфиболов в слюдистой массе. Отмечайте попадания в эти обломки.",
        "Locate elongated amphibole fragments within the mica matrix. Count points that land inside those fragments.",
      ),
      note: t(
        "Обломки указывают на разрушение более ранних зёрен. Положение границ проверяйте в обоих режимах освещения.",
        "Fragments record disruption of older grains. Check their boundaries in both illumination modes.",
      ),
    },
  ];
  root.innerHTML = `<article class="wrap atlas petro">
<div class="atlasHead"><div><small><i></i>${t("Петрография · Сийлинъярви, Финляндия", "Petrography · Siilinjärvi, Finland")}</small><h1>${title}</h1></div><a href="#atlas-lab">← ${t("Минералогия", "Mineralogy")}</a></div>
<div class="slideDeck">${data.map((s, i) => `<button data-slide="${i}"><span><img src="${s.src}" alt=""></span>${s.name}</button>`).join("")}</div>
<div class="petroGrid">
<section><div class="petroActions"><button id="pcCross">XPL · ${t("Скрещенные", "Crossed")}</button><button id="pcPlane">PPL · ${t("Один поляризатор", "Plane polarised")}</button></div>
<div id="pcScope"><img id="pcImage"><div id="pcMarks" aria-hidden="true"></div><div id="pcRuler" hidden></div></div><div id="pcMeasure" hidden></div>
<div class="petroActions"><button id="pcGrid"></button><span id="pcScale"></span></div>
<p class="credits"><a id="pcSource">© kallerna ↗</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · ${t("Уменьшено, показан один кадр пары.", "Resized, one frame of the pair shown.")}</p></section>
<section class="pcPanel"><h2 id="pcName"></h2><p id="pcTask"></p><div id="pcProgress" role="status"></div>
<div class="petroActions" id="pcChoices"><button data-mark="target">${t("Попадание", "Hit")}</button><button data-mark="other">${t("Другое", "Other")}</button><button data-mark="uncertain">${t("Неясно", "Unclear")}</button></div>
<p id="pcResult"></p><div class="petroActions"><button id="pcUndo">↶ ${t("Отменить", "Undo")}</button><button id="pcReset">${t("Заново", "Restart")}</button><button id="pcCsv">↓ CSV</button></div>
<p class="credits" id="pcSave"></p></section></div>
<details class="atlasNotes"><summary>${t("Как читать результат?", "How do I read the result?")}</summary><p id="pcNote"></p><p>${t("Точки расположены в центрах 20 равных ячеек XPL. В режиме PPL сверяйте форму и цвет. Из-за небольшого сдвига кадров сетка доступна только в XPL. Кольцо указывает текущую точку. Нижняя граница учитывает только попадания, верхняя включает все неясные и ещё не просмотренные точки. Это диапазон возможных итогов на данной сетке. Для оценки состава породы нужны представительные поля и повторные измерения.", "The points lie at the centres of 20 equal XPL cells. Use PPL to check shape and colour. The grid is XPL-only because the frames may be slightly offset. The ring marks the current point. The lower bound counts hits alone. The upper bound includes all unclear and unread points. These are possible results on this grid. Rock composition requires representative fields and repeated counts.")}</p></details>
<a href="#atlas-rocks">${t("Породы","Rocks")} · QAPF →</a> <a href="#atlas-water">${t("Карбонатный цемент и вода", "Carbonate cement and water")} →</a></article>`;
  const get = (id: string) =>
    root.querySelector<HTMLButtonElement>("#pc" + id)!;
  const slides = root.querySelectorAll<HTMLButtonElement>("[data-slide]"),
    options = root.querySelectorAll<HTMLButtonElement>("[data-mark]");
  let selected = 0,
    grid = true,
    cross = true,
    marks: Mark[] = [];
  const storage = () => "geolab-count/1/" + data[selected].key;
  const active = "geolab-slide/1";
  try {
    const n = Number(localStorage.getItem(active));
    if (Number.isInteger(n) && data[n]) selected = n;
  } catch {
    /* defaults */
  }
  const setRuler = ruler(root, t);
  function paint(save = false) {
    const s = data[selected],
      n = marks.length,
      done = n === sites.length;
    const { target, other, uncertain, min, max } = tally(marks);
    if (save)
      try {
        localStorage.setItem(storage(), JSON.stringify(marks));
        get("Save").textContent = t("Сохранено в браузере", "Saved in browser");
      } catch {
        get("Save").textContent = t(
          "Нет автосохранения. Скачайте CSV.",
          "Autosave unavailable. Download CSV.",
        );
      }
    setRuler(s, !cross);
    get("Scope").classList.toggle("plane", !cross);
    get("Cross").setAttribute("aria-pressed", String(cross));
    get("Plane").setAttribute("aria-pressed", String(!cross));
    get("Grid").textContent = grid
      ? t("Скрыть сетку", "Hide grid")
      : t("Показать сетку", "Show grid");
    get("Grid").hidden = !cross;
    get("Scale").textContent = cross
      ? t("Линейка видна в PPL", "See PPL for scale")
      : s.scale + t(" мм", " mm");
    const img = root.querySelector<HTMLImageElement>("#pcImage")!;
    img.alt = s.name + " · " + (cross ? "XPL" : "PPL") + " · " + s.task;
    get("Marks").hidden = !cross || !grid;
    get("Marks").innerHTML = sites
      .map(
        ({ x, y }, i) =>
          `<span class="${i === n ? "current" : (marks[i] ?? "pending")}" style="left:${100 * x}%;top:${100 * y}%">${i === n ? "+" : ({ target: "✓", other: "−", uncertain: "?" }[marks[i]] ?? "·")}</span>`,
      )
      .join("");
    get("Progress").textContent = !cross
      ? t("Для подсчёта вернитесь к XPL", "Switch back to XPL to count")
      : !grid
        ? t("Включите сетку для подсчёта", "Show the grid to count")
        : done
          ? t("Подсчёт завершён", "Count complete")
          : t("Точка ", "Point ") + (n + 1) + " / " + sites.length;
    options.forEach((o) => (o.disabled = done || !cross || !grid));
    get("Undo").disabled = get("Reset").disabled = get("Csv").disabled = !n;
    get("Result").innerHTML =
      `✓ ${target} &nbsp; − ${other} &nbsp; ? ${uncertain}<br>${t("Доля на сетке", "Grid fraction")} <b>${Math.round(100 * min)}${min === max ? "" : "–" + Math.round(100 * max)}%</b>`;
  }
  function choose(i: number) {
    selected = i;
    cross = true;
    grid = true;
    marks = [];
    const s = data[i];
    slides.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    get("Save").textContent = "";
    try {
      localStorage.setItem(active, String(i));
      const values = JSON.parse(localStorage.getItem(storage()) ?? "[]");
      tally(values);
      marks = values;
    } catch {
      /* defaults */
    }
    root.querySelector<HTMLImageElement>("#pcImage")!.src = s.src;
    get("Source").setAttribute(
      "href",
      "https://commons.wikimedia.org/wiki/File:Thin_section_microscopy_Siilinj%C3%A4rvi_" +
        s.key +
        ".jpg",
    );
    get("Name").textContent = s.name;
    get("Task").textContent = s.task;
    get("Note").textContent = s.note;
    paint();
  }
  slides.forEach((b, i) => (b.onclick = () => choose(i)));
  options.forEach(
    (o) =>
      (o.onclick = () => {
        if (marks.length < sites.length) {
          marks.push(o.dataset.mark as Mark);
          paint(true);
        }
      }),
  );
  get("Undo").onclick = () => {
    marks.pop();
    paint(true);
  };
  get("Reset").onclick = () => {
    marks = [];
    paint(true);
  };
  get("Grid").onclick = () => {
    grid = !grid;
    paint();
  };
  get("Cross").onclick = () => {
    cross = true;
    paint();
  };
  get("Plane").onclick = () => {
    cross = false;
    paint();
  };
  get("Csv").onclick = () => {
    const s = data[selected],
      a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          [
            "sample,mode,point,x_fraction,y_fraction,classification",
            ...sites.map(({ x, y }, i) =>
              [s.key, "XPL", i + 1, x, y, marks[i] ?? "unread"].join(","),
            ),
          ].join("\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = s.key + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  choose(selected);
}
