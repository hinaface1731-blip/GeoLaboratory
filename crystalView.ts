import { angle, cleavage, families, rotate, type Vec } from "./crystal";
import { displayMask } from "./mineralDisplay";
import type { Specimen } from "./atlas";
type Translate = (ru: string, en: string) => string;
export function crystalView(
  panel: HTMLElement,
  t: Translate,
  items: Specimen[],
  initial: string,
) {
  const choices = items.filter((s) => Object.hasOwn(families, s.key));
  const names: Record<string, string> = {
    halite: t("Куб", "Cube"),
    fluorite: t("Октаэдр", "Octahedron"),
    sphalerite: t("Ромбододекаэдр", "Rhombic dodecahedron"),
  };
  const index = (n: Vec) => "(" + n.join(" ").replaceAll("-", "−") + ")";
  panel.innerHTML = `<h2>${t("Как раскалывается кристалл?", "How does a crystal split?")}</h2><p>${t("Сравните природный образец с идеальным обломком. Вращайте модель, чтобы найти противоположные грани. Они параллельны и задают одно направление спайности.", "Compare the specimen with an ideal cleavage fragment. Rotate it to find opposite faces. They are parallel and count as one cleavage direction.")}</p>
<div class="crChoices">${choices.map((s) => `<button data-crystal="${s.key}"><img ${displayMask(s.key)} src="${s.src}" alt="">${s.name}</button>`).join("")}</div>
<div class="crBox"><div><div id="crFigure"></div>
<label>${t("Поворот", "Rotation")} <output id="crYawText"></output><input type="range" min="0" max="360" value="34" id="crYaw"></label>
<label>${t("Наклон", "Tilt")} <output id="crTiltText"></output><input type="range" min="-90" max="90" value="26" id="crTilt"></label>
<button id="crReset">${t("Исходный вид", "Reset view")}</button></div>
<div><small>${t("Кубическая сингония", "Cubic system")}</small><h3 id="crForm"></h3><p id="crCounts"></p>
<div class="crPlanes">${["A", "B"].map((id) => `<label>${t("Плоскость", "Plane")} ${id}<select id="cr${id}"></select></label>`).join("")}</div>
<div class="crReadout">${t("Меньший угол между плоскостями", "Smaller angle between planes")}<output id="crAngle"></output></div>
<p id="crHint"></p><a id="crLink"></a>
<details class="atlasNotes"><summary>${t("Как вычислен угол?", "How is the angle calculated?")}</summary><p>${t("Индексы Миллера (h k l) задают ориентацию плоскости. В кубической решётке её нормаль направлена вдоль [h k l]. Для двух нормалей a и b берём θ = arccos(|a · b| / (‖a‖ ‖b‖)). Модуль даёт один угол для противоположных нормалей. В других сингониях для вычислений нужна метрика обратной решётки.", "Miller indices (h k l) specify a plane orientation. In a cubic lattice the normal lies along [h k l]. For normals a and b use θ = arccos(|a · b| / (‖a‖ ‖b‖)). The absolute value treats opposite normals alike. Other systems require the reciprocal lattice metric.")}</p></details></div></div>
<p class="credits">© Rob Lavinsky, iRocks.com · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · ${t("Контуры для показа. Оригиналы доступны в атласе.", "Display masks applied. See atlas for originals.")}</p>`;
  const get = (id: string) =>
    panel.querySelector<HTMLInputElement>("#cr" + id)!;
  const yaw = get("Yaw"),
    tilt = get("Tilt"),
    a = get("A"),
    b = get("B"),
    figure = get("Figure");
  const buttons = panel.querySelectorAll<HTMLButtonElement>("[data-crystal]");
  let axes: Vec[], model: ReturnType<typeof cleavage>;
  function draw() {
    const turn = (v: Vec) => rotate(v, yaw.valueAsNumber, tilt.valueAsNumber);
    const scale = 134 / model.radius;
    get("YawText").textContent = yaw.value + "°";
    get("TiltText").textContent = tilt.value + "°";
    const A = Number(a.value),
      B = Number(b.value);
    const value = angle(axes[A], axes[B]);
    get("Angle").textContent = value.toFixed(2) + "°";
    let labels = "";
    const polygons = model.faces
      .map((face) => {
        const normal = turn(face.n);
        if (normal[2] < 1e-9) return "";
        const points = face.points
          .map((p) => {
            const [x, y] = turn(p);
            return [160 + x * scale, 146 - y * scale].join(",");
          })
          .join(" ");
        if (normal[2] > 0.23 && (face.index === A || face.index === B)) {
          const text = A === B ? "A=B" : face.index === A ? "A" : "B";
          labels += `<text x="${160 + normal[0] * scale}" y="${146 - normal[1] * scale}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="600" stroke="white" stroke-width="3" paint-order="stroke" fill="#16342f">${text}</text>`;
        }
        const light = normal[2] * 15 + normal[1] * 12 - normal[0] * 6;
        const color =
          face.index === A
            ? "180 48% " + (32 + light)
            : face.index === B
              ? "21 75% " + (50 + light)
              : "154 15% " + (66 + light);
        return `<polygon points="${points}" fill="hsl(${color}%)" stroke="#203f39" stroke-width="1.25" stroke-linejoin="round"/>`;
      })
      .join("");
    figure.innerHTML = `<svg viewBox="0 0 320 294" role="img" aria-label="${get("Form").textContent} · A ${index(axes[A])} · B ${index(axes[B])}">${polygons}${labels}</svg>`;
  }
  function choose(s: Specimen) {
    buttons.forEach((btn) =>
      btn.setAttribute("aria-pressed", String(btn.dataset.crystal === s.key)),
    );
    axes = families[s.key];
    model = cleavage(s.key);
    get("Form").textContent = names[s.key] + " {" + axes[0].join("") + "}";
    get("Counts").textContent =
      t("Граней", "Faces") +
      " · " +
      model.faces.length +
      "   /   " +
      t("Направлений", "Directions") +
      " · " +
      axes.length;
    a.innerHTML = b.innerHTML = axes
      .map((n, i) => `<option value="${i}">${index(n)}</option>`)
      .join("");
    b.value = "1";
    get("Hint").textContent =
      s.key === "halite"
        ? t(
            "Выберите любые два разных направления. Угол остаётся прямым. Совместите A и B и проверьте, почему число направлений вдвое меньше числа граней.",
            "Choose any two different directions. The angle stays at 90°. Match A and B to see why there are half as many directions as faces.",
          )
        : s.key === "fluorite"
          ? t(
              "Кристалл может вырасти кубом, но раскалывается по октаэдру. Угол между разными плоскостями здесь около 70,53°. Смежный угол равен 109,47°.",
              "Crystals can grow as cubes but cleave on an octahedron. Different plane orientations here give about 70.53°. The supplementary angle is 109.47°.",
            )
          : t(
              "Найдите пару плоскостей под прямым углом, затем пару под 60°. Поверните модель и проверьте, меняется ли угол.",
              "Find a pair at 90°, then another at 60°. Rotate the model and check whether the angle changes.",
            );
    get("Link").textContent =
      s.name + " · " + t("Открыть образец", "Open specimen") + " →";
    get("Link").setAttribute("href", "#atlas-" + s.key);
    draw();
  }
  buttons.forEach((btn, i) => (btn.onclick = () => choose(choices[i])));
  yaw.oninput = tilt.oninput = a.onchange = b.onchange = draw;
  get("Reset").onclick = () => {
    yaw.value = "34";
    tilt.value = "26";
    draw();
  };
  let drag: number[] = [];
  figure.onpointerdown = (e) => {
    figure.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, +yaw.value, +tilt.value];
  };
  figure.onpointermove = (e) => {
    if (!figure.hasPointerCapture(e.pointerId)) return;
    yaw.value = String((((drag[2] + e.clientX - drag[0]) % 360) + 360) % 360);
    tilt.value = String(drag[3] + e.clientY - drag[1]);
    draw();
  };
  choose(
    choices.find((s) => s.key === initial) ??
      choices.find((s) => s.key === "fluorite")!,
  );
}
