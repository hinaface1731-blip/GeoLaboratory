import { applyDensity } from "./mineralPhysics";
import {
  modalDensity,
  cleanModal,
  defaultRho,
  modalKey,
  takeModal,
  type Modal,
} from "./modalDensity";
import type { Mode } from "./qap";
type T = (ru: string, en: string) => string;
export function modalPanel(root: HTMLElement, t: T) {
  const el = root.querySelector<HTMLElement>("#modalRock")!;
  const unit = t("кг/м³", "kg/m³");
  const fromWorld = takeModal();
  let previous = fromWorld;
  try {
    if (!previous)
      previous = cleanModal(
        JSON.parse(localStorage.getItem(modalKey) ?? "null"),
      );
  } catch {
    /* first visit */
  }
  const rho = previous?.rho ?? defaultRho;
  el.innerHTML = `<section class="rockNotes rockDensity"><div><small>01 / ${t("Петрофизика", "Petrophysics")}</small><h2>${t("От точек к плотности", "From points to density")}</h2>
<p>${t("Возвращаем в расчёт M. Задайте средние плотности групп в кг/м³. Начальные значения учебные. Меняя An, уточните плотность P отдельно.", "Include M again. Set mean group densities in kg/m³. Defaults are illustrative. If you change An, review P density separately.")}</p>
<div class="rockRho">${["Q", "A", "P", "F", "M"].map((k, i) => `<label>ρ ${k}<input id="rho${k}" type="number" min="1000" max="10000" value="${rho[i]}"></label>`).join("")}</div>
<label id="rockAllocation">${t("Из U отнести к P", "Assign to P from U")} <output></output><input id="rockK" type="range" min="0" value="0"></label>
<div class="rockRho"><label>${t("Общая пористость, %", "Total porosity, %")}<input type="number" id="rockPhi" min="0" max="60" step="0.1" value="${previous?.porePercent ?? 2}"></label>
<label>${t("Флюид, кг/м³", "Fluid, kg/m³")}<input type="number" id="rockFluid" min="0" max="1500" value="${previous?.fluid ?? 1000}"></label></div>
<p>${t("Для сухой породы примите 0, для полного насыщения пресной водой — 1000. Это приближения.", "Use 0 for dry pores or 1000 for full fresh-water saturation. Both are approximations.")}</p></div>
<div class="rockStats"><small>02 / ${t("Прогноз", "Prediction")}</small><h2>${t("Контраст с вмещающей породой", "Contrast with host rock")}</h2>
<div id="modalAnswer" aria-live="polite"></div><button id="modalApply">${t("Передать в 3D-полигон", "Apply to 3D basin")} →</button>
<p>${t("Меняется только контраст плотности тела относительно 2700 кг/м³ с шагом 10 кг/м³. Геометрия и электросопротивление сохраняются. Доступна отмена.", "Updates body density contrast only, relative to 2700 kg/m³ in 10 kg/m³ steps. Geometry and resistivity are retained. Undo is available.")}</p>
<details><summary>${t("Проверить формулу", "Check the equation")}</summary><p>ρₛ = Σ (Nᵢ / N) ρᵢ<br>ρ = (1 − φ) ρₛ + φ ρᶠ</p><p>${t("N — все точки твёрдой части. Доли площади приближают доли объёма при репрезентативной выборке. φ — доля всех пор, включая изолированные. Проницаемость отсюда не следует.", "N counts all solid points. Area estimates volume under representative sampling. φ includes isolated pores. It does not determine permeability.")}</p>
<a href="https://books.gw-project.org/hydrogeologic-properties-of-earth-materials-and-principles-of-groundwater-flow/chapter/total-porosity/">The Groundwater Project · Eq. 3 →</a></details></div></section>
<section class="rockNotes rockPhoto"><img loading="lazy" src="/minerals/granite.png" width="985" height="1024" alt="${t("Гранит с миллиметровой шкалой. Тёмная роговая обманка, кварц и полевой шпат", "Granite with millimetre scale, dark hornblende, quartz and feldspar")}">
<div><small>03 / ${t("Наблюдение", "Observation")}</small><h2>${t("Почему F здесь означает другое?", "Why does F mean something else here?")}</h2>
<p>${t("Найдите на фото гранита тёмное зерно H справа вверху, светлое F рядом с ним и серое Q. Под какой буквой вы запишете каждое из них в таблицу QAPF?", "Find the dark H grain at upper right, a nearby pale F and a grey Q in this granite. How would you record them in the QAPF table?")}</p>
<details><summary>${t("Сверить определение", "Check identification")}</summary><p>${t("H — роговая обманка, её учитывают в M. Q — кварц. На фото F означает полевой шпат. Пока не определена группа A или P, выберите U. В самой диаграмме F означает фельдшпатоиды.", "H is hornblende, counted in M. Q is quartz. Here F denotes feldspar. Record U until you can distinguish A and P. On the diagram F means feldspathoids.")}</p></details>
<p>${t("Фото служит для распознавания. Числа в примерах синтетические. Для надёжного подсчёта нужны репрезентативные сечения.", "The photo is for recognition. Example counts are synthetic. Reliable estimates require representative sections.")}</p>
<a href="https://opentextbc.ca/physicalgeology2ed/chapter/1-4-minerals-and-rocks/">© Steven Earle · 1.4.2</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a><p><a href="https://viva.pressbooks.pub/analyticalmethodsingeosciences/chapter/granodiorite-thin-section-standard/">${t("Сравнить со шлифами гранодиорита разной толщины", "Compare granodiorite sections of different thicknesses")} →</a></p></div></section>`;
  const inputs = Array.from(
    el.querySelectorAll<HTMLInputElement>(".rockRho input"),
  );
  const range = el.querySelector<HTMLInputElement>("#rockK")!,
    out = el.querySelector<HTMLElement>("#modalAnswer")!,
    apply = el.querySelector<HTMLButtonElement>("#modalApply")!;
  const fmt = (n: number) =>
    n.toLocaleString(t("ru", "en"), { maximumFractionDigits: 2 });
  let mode: Mode | undefined;
  function draw() {
    apply.disabled = true;
    range.parentElement!.hidden = !mode?.u;
    if (!mode) {
      out.textContent = t(
        "Проверьте счётчики минералов.",
        "Check mineral counts.",
      );
      return;
    }
    range.max = String(mode.u);
    range.parentElement!.querySelector("output")!.textContent =
      range.value + " / " + mode.u;
    const nums = inputs.map((i) => i.valueAsNumber);
    const d: Modal = {
      kind: "qapf",
      rho: nums.slice(0, 5),
      porePercent: nums[5],
      fluid: nums[6],
      mode,
      k: range.valueAsNumber,
    };
    let r;
    try {
      r = modalDensity(d);
    } catch {
      out.textContent = t(
        "Плотности групп 1000–10 000, флюида 0–1500, пористость 0–60 % с шагом 0,1.",
        "Group densities 1000–10,000, fluid 0–1500, porosity 0–60% in steps of 0.1.",
      );
      return;
    }
    out.innerHTML =
      `<b>Δρ = ${fmt(r.delta)} ${unit}</b><p>QAPF · ${r.ids.join(" / ")}</p>` +
      [
        [t("Твёрдая часть", "Solids"), r.grains],
        [t("Сухая порода", "Dry rock"), r.dry],
        [t("С флюидом", "With fluid"), r.bulk],
      ]
        .map(
          ([label, n]) =>
            `<div>${label} <strong>${fmt(Number(n))} ${unit}</strong></div>`,
        )
        .join("") +
      (mode.u
        ? `<p>${t("При всех распределениях U", "Across U allocations")} · ${fmt(r.low)} – ${fmt(r.high)} ${unit}</p>`
        : "") +
      `<p>${r.transfer === null ? t("За пределами модели", "Outside model range") : "3D · Δρ = " + r.transfer + " " + unit}</p>`;
    try {
      localStorage.setItem(modalKey, JSON.stringify(d));
    } catch {
      out.textContent += t(" Без сохранения", " Not saved");
    }
    apply.disabled = r.transfer === null;
    apply.onclick = () => {
      applyDensity(d);
      location.hash = "volume";
    };
  }
  el.oninput = draw;
  return {
    initial: fromWorld?.mode,
    update(next?: Mode) {
      if (next && (!mode || next.u !== mode.u)) {
        range.max = String(next.u);
        range.value = String(previous?.mode.u === next.u ? previous.k : 0);
        previous = undefined;
      }
      mode = next;
      draw();
    },
  };
}
