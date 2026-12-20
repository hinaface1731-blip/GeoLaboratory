import {
  geometry,
  headings,
  parseObservations,
  type Measurements,
} from "./observations";
import type { Method } from "./forward";
type T = (a: string, b: string) => string;
export function importer(
  main: HTMLElement,
  method: Method,
  t: T,
  apply: (data: Measurements | null, name: string) => void,
) {
  const panel = main.querySelector<HTMLElement>("#importer")!;
  const required = headings(method),
    grid = geometry(method);
  const messages: Record<string, string> = {
    size: t(
      "Файл CSV должен быть не больше 64 КиБ.",
      "CSV file must be at most 64 KiB.",
    ),
    header: t(
      "Проверьте названия, единицы и уникальность столбцов.",
      "Check column names, units and uniqueness.",
    ),
    numeric: t(
      "Ожидаются числовые столбцы через запятую. Строка",
      "Expected numeric columns separated by commas. Row",
    ),
    missing: t(
      "Пропущено обязательное значение. Строка",
      "Missing required field. Row",
    ),
    geometry: t(
      "Координаты вне сетки опыта. Строка",
      "Location outside survey grid. Row",
    ),
    range: t(
      "Проверьте значение и σ от 10⁻¹² до 10¹². Строка",
      "Check value and σ between 10⁻¹² and 10¹². Row",
    ),
    repeat: t("Повтор точки. Строка", "Duplicate station. Row"),
    incomplete:
      t(
        "Нужна полная сетка. Число строк данных",
        "Full grid required. Number of data rows",
      ) +
      " · " +
      grid.length,
  };
  panel.innerHTML = `<summary>${t("Импорт наблюдений", "Import observations")} · CSV</summary>
 <p>${t("Локальные координаты. Один отсчёт на каждую точку сетки. Столбцы сопоставляются по заголовкам с единицами. UTF-8, разделитель запятая, десятичная точка. До 64 КиБ. Данные обрабатываются в памяти этой вкладки и будут удалены при переходе на другую страницу.", "Local coordinates. Supply one reading per grid point. Headers including units map the columns. UTF-8, comma separator, decimal point. Up to 64 KiB. Data stay in this tab’s memory and are cleared on navigation.")}</p>
 <p>${required.join(", ")}</p>
 ${method === "tem" ? t("Для −dBz/dt укажите соответствующие ток и радиус в панели расчёта.", "For −dBz/dt set the correct current and loop radius in the controls.") : ""}
 <div class="studyActions"><button id="csvTemplate">↓ ${t("Сетка", "Grid")} CSV</button><button id="pickCSV">${t("Выбрать файл", "Choose file")}</button><input type="file" accept=".csv" hidden id="csvInput"><button id="release" hidden>${t("Вернуть синтетику", "Use synthetic data")}</button></div>
 <p role="status" id="parseMessage"></p><div id="previewCSV" class="logWrap"></div><button class="primary" id="acceptCSV" hidden>${t("Применить к расчёту", "Apply observations")}</button>`;
  const get = (id: string) => panel.querySelector<HTMLElement>("#" + id)!;
  const input = get("csvInput") as HTMLInputElement;
  const status = get("parseMessage");
  const preview = get("previewCSV");
  let candidate: Measurements | null = null,
    fileName = "",
    version = 0;
  get("csvTemplate").onclick = () => {
    const a = document.createElement("a");
    a.download = method + "-grid.csv";
    a.href = URL.createObjectURL(
      new Blob(
        [
          [required, ...grid.map((v) => [...v, "", ""])]
            .map((row) => row.join(","))
            .join("\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  get("pickCSV").onclick = () => input.click();
  function clear() {
    version++;
    candidate = null;
    preview.replaceChildren();
    get("acceptCSV").hidden = true;
    status.textContent = "";
  }
  input.onchange = async () => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    clear();
    const ticket = version;
    try {
      if (file.size > 65536 || !file.name.toLowerCase().endsWith(".csv"))
        throw Error("size");
      const text = await file.text();
      if (version !== ticket || !input.isConnected) return;
      candidate = parseObservations(text, method);
      fileName = file.name;
      status.textContent =
        fileName +
        " · " +
        grid.length +
        " " +
        t("измерений. Первые строки", "readings. First rows");
      preview.innerHTML =
        "<table>" +
        [
          required,
          ...grid
            .slice(0, 4)
            .map((v, i) => [...v, candidate!.observed[i], candidate!.sigma[i]]),
        ]
          .map(
            (row) =>
              "<tr>" + row.map((x) => "<td>" + x + "</td>").join("") + "</tr>",
          )
          .join("") +
        "</table>";
      get("acceptCSV").hidden = false;
    } catch (err) {
      if (version !== ticket) return;
      const [key, row] = (err as Error).message.split(" ");
      status.textContent =
        (messages[key] ?? t("Ошибка файла", "File error")) + " " + (row ?? "");
    }
  };
  get("acceptCSV").onclick = () => {
    if (!candidate) return;
    apply(candidate, fileName);
    clear();
    get("release").hidden = false;
    panel.closest("details")!.open = false;
  };
  get("release").onclick = () => {
    clear();
    apply(null, "");
    get("release").hidden = true;
  };
  return () => {
    clear();
    get("release").hidden = true;
  };
}
