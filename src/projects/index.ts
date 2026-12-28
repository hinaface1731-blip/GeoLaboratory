import {
  current,
  readProject,
  restore,
  saveNotes,
  saveSnapshot,
  results,
  type Journal,
  type Project,
} from "./format";
import { profile, download } from "../visualization/profile";
import "./projects.css";

export function projects(root: HTMLElement, en: boolean) {
  const t = (ru: string, eng: string) => (en ? eng : ru);
  const get = <E extends HTMLElement = HTMLElement>(s: string) =>
    root.querySelector<E>(s)!;
  const p = current();
  const { world: w, journal: j } = p;
  const r = results(p);
  const fields: Record<keyof Journal, string> = {
    title: t("Название проекта", "Project name"),
    goal: t("Цель", "Objective"),
    notes: t("Записи и методика", "Notes and methods"),
    interpretation: t("Интерпретация", "Interpretation"),
    conclusions: t("Выводы и ограничения", "Conclusions and limitations"),
  };
  const f = (v: number) => +v.toPrecision(5);
  root.innerHTML = `<section class="project2 wrap"><small><i></i>${t("Полевой журнал", "Field notebook")}</small>
 <h1>${t("Мой проект", "My project")}</h1>
 <div class="reportActions">
 <button id="saveProject" class="geoGo">${t("Сохранить копию", "Save copy")} · .geolab</button>
 <button id="loadProject">${t("Открыть файл", "Open file")}</button><input id="projectFile" type="file" accept=".geolab,.json" hidden>
 <button id="printProject">${t("Печать отчёта", "Print report")}</button><button id="jsonProject">${t("Отчёт", "Report")} · JSON</button>
 </div>
 <p role="status" id="projectStatus">${t("Автосохранение в этом браузере. Для переноса сохраните файл.", "Autosaved in this browser. Download a copy to move your work.")}</p>
 <div class="projectBody"><div class="projectJournal">
 ${(Object.keys(fields) as (keyof Journal)[]).map((k) => `<label>${fields[k]}${k === "title" ? `<input maxlength="100" name="title">` : `<textarea rows="3" maxlength="4000" name="${k}"></textarea>`}<span class="printText" data-text="${k}"></span></label>`).join("")}
 </div><div>
 <h2>${t("Поля источника", "Source fields")}</h2>
 <p>${t("Синтетика. Профиль через скважину, шаг 10 м. Показаны аномалии отдельного тела. Земная поверхность и высота прибора определяют точки расчёта.", "Synthetic profile through the well at 10 m spacing. Only the isolated source contributes. Terrain and instrument height set observation positions.")}</p>
 <div id="projectChart"></div>
 <h2>${t("Скважина", "Borehole")} · E ${w.basin.station} / N ${w.volume.line} ${t("м", "m")}</h2>
 <p>${t("Интервалы от устья рассчитаны по контактам. Сопротивление песчаника получено по закону Арчи для полного насыщения.", "Intervals from the collar follow model contacts. Sandstone resistivity follows Archie’s law at full saturation.")}</p>
 <div class="projectTable"><table><thead><tr><th>${t("Порода", "Rock")}</th><th>${t("Интервал, м", "Interval, m")}</th><th>kg/m³</th><th>Ω·m</th></tr></thead>
 <tbody>${r.well.map((a) => `<tr><td>${[t("Покров", "Cover"), t("Песчаник", "Sandstone"), t("Гранит", "Granite"), t("Тело", "Body")][a.kind]}</td><td>${a.from.toFixed(1)}–${a.to.toFixed(1)}</td><td>${f(a.density)}</td><td>${f(a.rho)}</td></tr>`).join("")}</tbody></table></div>
 <a href="#volume">${t("Изменить модель", "Edit model")} →</a>
 ${
   p.layers && r.vesLayers
     ? `<h2>${t("ВЭЗ · сравнение разрезов", "VES · section comparison")}</h2>
 <p>${p.layers.array === "W" ? t("Веннер", "Wenner") : t("Шлюмберже", "Schlumberger")} · ρ (Ω·m) = ${p.layers.model.rho.join(", ")} · h (m) = ${p.layers.model.h.join(", ") || "∞"}</p>
 <p>${t("Максимальное относительное отклонение от опоры", "Maximum relative deviation from reference")} · ${f(Math.max(...r.vesLayers.model_ohm_m.map((v, i) => Math.abs(v / r.vesLayers!.reference_ohm_m[i] - 1) * 100)))} % · 25 ${t("разносов", "spacings")}</p>`
     : ""
 }
 ${r.ertQC ? `<h2>${t("ЭРТ · взаимность", "ERT · reciprocity")}</h2><p>${t("Повторить измерения при расхождении свыше 5 % или неопределённом отношении", "Repeat readings with disagreement above 5% or undefined ratio")} · ${r.ertQC.filter((v) => v.flag).length} / ${r.ertQC.length}</p>` : ""}
 <h2>${t("Инверсия МТЗ", "MT inversion")}</h2>
 ${
   r.mt
     ? `<p>${p.mt.source === "target" ? t("Отдельная задача", "Independent example") : t("Колонка бассейна N 200", "Basin column N 200")} · ${p.mt.data} · λ = ${p.mt.lambda} · ρ₂ = ${f(r.mt.fit.m.r)} Ω·m · h₂ = ${f(r.mt.fit.m.h)} m · RMS = ${f(r.mt.fit.rms)}</p>
 <p>${t("Нормированные остатки для ln ρₐ и фазы в градусах. В RMS входят только выбранные данные. Горизонтальные слои, статический сдвиг не подбирается.", "Normalized residuals for log resistivity and phase in degrees. Only selected data enter RMS. Horizontal layers, no static shift estimation.")}</p>
 <div class="projectTable"><table><thead><tr><th>Hz</th><th>ρₐ, Ω·m</th><th>φ, °</th><th>ε ln ρₐ</th><th>ε φ</th></tr></thead><tbody>${r.mt.obs.map((o, i) => `<tr>${[o.f, o.rho, o.phase, r.mt!.fit.rows[i].er, r.mt!.fit.rows[i].ep].map((v) => `<td>${f(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
     : ""
 }
 <a href="#mt-inversion">${t("Рассчитать и вернуться с результатом", "Run inversion and return with results")} →</a>
 <h2>${t("Экспедиция", "Expedition")}</h2>
 ${r.expedition ? `<p>${t("Отдельный участок. Баллы", "Independent site. Score")} ${r.expedition.total}/100 · ${t("Затраты", "Spent")} ${r.expedition.spent}/${r.expedition.budget}</p><p id="oreNote"></p>` : ""}
 <a href="#expedition">${t("К полевому заданию", "Open field assignment")} →</a>
 </div></div>
 <div class="projectHistory"><h2>${t("История модели", "Model history")}</h2>
 <p>${t("Последние 20 снимков геометрии и физических параметров. Сравнение заменяет опорный профиль в 3D.", "Last 20 snapshots of geometry and physical parameters. Compare replaces the 3D reference profile.")}</p>
 <button id="projectPin">${t("Создать снимок", "Take snapshot")}</button><div id="projectRows"></div></div></section>`;
  if (r.expedition)
    get("#oreNote").textContent =
      r.expedition.expedition.reason +
      " · " +
      r.expedition.expedition.conclusion;
  const status = get("#projectStatus");
  const error = () =>
    (status.textContent = t(
      "Не удалось сохранить. Выгрузите файл проекта.",
      "Save failed. Download the project file.",
    ));
  function notes() {
    for (const k of Object.keys(j) as (keyof Journal)[]) {
      const el = get<HTMLInputElement>("[name=" + k + "]"),
        printed = get("[data-text=" + k + "]");
      printed.textContent = el.value = j[k];
      el.oninput = () => {
        printed.textContent = j[k] = el.value;
        try {
          saveNotes(j);
          status.textContent = t("Сохранено в браузере", "Saved in browser");
        } catch {
          error();
        }
      };
    }
  }
  notes();
  const chart = () => profile(get("#projectChart"), w, p.reference, en);
  chart();
  function history() {
    const div = get("#projectRows");
    div.replaceChildren();
    p.history.forEach(({ world, time }) => {
      const row = document.createElement("div");
      row.className = "reportActions";
      const compare = document.createElement("button"),
        apply = document.createElement("button");
      compare.textContent = t("Сравнить", "Compare");
      apply.textContent = t("Восстановить", "Restore");
      row.append(
        new Date(time).toLocaleString(en ? "en-GB" : "ru") +
          " · E " +
          world.basin.station +
          " / N " +
          world.volume.line,
        compare,
        apply,
      );
      div.append(row);
      compare.onclick = () => {
        p.reference = world;
        chart();
        try {
          localStorage.setItem(
            "geolab-world/1-reference",
            JSON.stringify(world),
          );
        } catch {
          error();
        }
        get("#projectChart").scrollIntoView({ block: "center" });
      };
      apply.onclick = () => {
        try {
          saveSnapshot(p);
          restore({ ...p, world, recipe: null }, true);
          projects(root, en);
        } catch {
          error();
        }
      };
    });
  }
  history();
  get("#projectPin").onclick = () => {
    try {
      saveSnapshot(p);
      history();
    } catch {
      error();
    }
  };
  const file = get<HTMLInputElement>("#projectFile");
  get("#loadProject").onclick = () => file.click();
  let undo: Project | undefined;
  function open(next: Project) {
    try {
      restore(next);
      projects(root, en);
      const status = get("#projectStatus");
      status.textContent = t("Проект открыт. ", "Project opened. ");
      if (undo) {
        const button = document.createElement("button");
        button.textContent = t("Отменить открытие", "Undo open");
        button.onclick = () => {
          const previous = undo!;
          undo = undefined;
          open(previous);
        };
        status.append(button);
      }
    } catch {
      get("#projectStatus").textContent = t(
        "Не удалось восстановить проект. Проверьте свободное место.",
        "Restore failed. Check available storage.",
      );
    }
  }
  file.onchange = async () => {
    const selected = file.files?.[0];
    if (!selected) return;
    file.value = "";
    try {
      if (selected.size > 2e6) throw RangeError("file size");
      const raw = JSON.parse(await selected.text());
      if (!file.isConnected) return;
      const next = readProject(raw);
      undo = p;
      if (raw.format !== p.format)
        open({
          ...p,
          world: next.world,
          reference: next.reference,
          basinReference: next.basinReference,
          recipe: next.recipe,
          acoustic: next.acoustic,
          solution: p.mt.source === "basin" ? null : p.solution,
        });
      else open(next);
    } catch {
      status.textContent = t(
        "Файл повреждён или формат неизвестен. Проект не изменён.",
        "Invalid file or unknown format. Project unchanged.",
      );
    }
  };
  const write = (name: string, data: unknown) =>
    download(
      name,
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
  get("#saveProject").onclick = () =>
    write("GeoLab.geolab", {
      ...p,
      saved: new Date().toISOString(),
      results: r,
    });
  get("#jsonProject").onclick = () =>
    write("GeoLab-report.json", {
      format: "geolab-report/1",
      project: p,
      results: r,
    });
  get("#printProject").onclick = () => window.print();
}
