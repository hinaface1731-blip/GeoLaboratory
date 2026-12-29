# GeoLab · рабочая ветка следующей версии

Основа — Astra 1.10.0. Это предварительная учебная сборка. [Состояние разработки](docs/PROGRESS.md) · [Результаты и ограничения](docs/REPORT_2.0.md) · [Архитектура](docs/ARCHITECTURE.md) · [Дорожная карта](docs/ROADMAP_2.0.md).

В [автономном комплекте](docs/OFFLINE.md) запустите `python3 serve.py` (Windows — `py serve.py`) и откройте [стартовый разрез](http://127.0.0.1:8765/). Переместите скважину с 275 на 495 м. При исходной модели интервал тела составит 200–340 м от устья. Гравитация и магнитное поле относятся к отдельному источнику. Сохраните снимок в «Моих проектах», затем измените модель и сравните графики. Для работы с исходниками нужны Node.js 24, npm и Python 3. Выполните `npm ci`, затем `npm run pages` и `python3 serve.py`. Команда pages создаёт локальные файлы без публикации.

In the offline package run `python3 serve.py`, then open [the cross-section](http://127.0.0.1:8765/) and switch RU to EN. Move the well to E = 495 m, compare fields and save a project. Synthetic teaching data only. This is a development build based on Astra 1.10.0.

|Маршрут / Route|Задача / Activity|
|---|---|
|#learn · #home|Карта курса и личный прогресс / Course map and progress|
|#lab · [#mt-inversion](docs/MT.md)|Лаборатории и неоднозначность МТЗ / Labs and MT equivalence|
|[#ves-layers](docs/VES_LAYERS.md) · [#ert-qc](docs/ERT_QC.md)|Подавление пласта и взаимность / Layer suppression and reciprocity|
|[#expedition](docs/ORE.md)|Бюджет, контроль и решение о бурении / Budget, QC and drilling decision|
|[#projects](docs/ARCHITECTURE.md)|Файлы .geolab, снимки и отчёт / Projects, snapshots and report|
|[#teacher](docs/TEACHER.md)|Варианты и журнал / Assignments and gradebook|
|[#conference](docs/DEMO_SCRIPT.md)|Показ на шесть минут / Six-minute presentation|

## Справка предыдущей версии

# GeoLab · Astra 1.10
Учебная версия RU/EN. 24 вводных опыта, 48 расчётных занятий, 6 опытов по электроразведке, 8 разборов, 3 полевые задачи и итоговая работа. Курс охватывает выбранные темы всех 18 направлений §8. Полная программа и невыполненные требования сохраняются в [матрице](docs/IMPLEMENTATION_MATRIX.md). Все численные примеры учебные. Не применять для производственных решений.

Bilingual teaching release. 24 introductory experiments, 48 quantitative lessons, six electrical experiments, eight case studies, three field missions and a final assessment. Coverage within each field is selective. Educational use only. See [scope and limitations](docs/IMPLEMENTATION_MATRIX.md).

## Быстрый запуск / Quick start
В автономном комплекте запустите `python3 serve.py` (Windows — `py serve.py`) и откройте http://127.0.0.1:8765/#learn. Сервер отдаёт только GeoLab.html. Облачный профиль не нужен. Выгрузите результаты, заметки и отчёты до очистки хранилища браузера.

With the offline bundle, run `python3 serve.py` or `py serve.py` on Windows and open http://127.0.0.1:8765/#learn. No internet connection or account is needed. The launcher serves only GeoLab.html. Export progress, notes and reports before clearing browser data.

| Путь / Route | Работа / Activity |
|---|---|
| #learn · #chapter-1 … #chapter-8 | Карта, разборы, конспект / Map, cases and notes |
| #study-scale · #study-svd | Масштаб и разрешение / Map scale and resolution |
| #exam-42 · #library | Итоговая работа и источники / Assessment and sources |
| #history | Складка, разлом, размыв и скважины / Folding, faulting, erosion and wells |
| #earth | Связанный разрез и профиль ЭРТ / Basin and ERT traverse |
| #volume | 3D, поля, скважина, поток и трассы / 3D, fields, well, flow and traces |
| #ves | Сравнение априорных моделей / Prior sensitivity |
| #ert · #tem · #seismic | Синтез, импорт, инверсия / Simulation, import and inversion |
| #mission-water · #mission-ore · #mission-void | Полевые задачи / Field missions |
| #demo0 | Режим показа / Presentation |

[Путеводитель по курсу](docs/COURSE.md) · [Поддержка CSV](docs/OBSERVATIONS.md) · [Проверка расчётов](docs/SCIENTIFIC_VALIDATION.md)

## Сборка из исходников / Source build

Node 24, npm, Python 3 for standalone packaging. Chromium at /usr/bin/chromium for E2E.

```sh
npm ci
npm test
npm run lint
npm run build
python3 offline.py
npm run dev -- --host 127.0.0.1
# second terminal
npm run e2e
```

http://127.0.0.1:5173/ · #learn0 → #learn5 · #lab · #about · #demo5

Состояние хранится локально отдельно для каждого origin. Для file:// поведение хранилища зависит от браузера. Экспорт CSV содержит таблицу, не весь проект.
Progress and sliders use local storage. CSV exports the table only. See docs/ for validation, scope, roadmap and demo.
No redistribution license granted for original work. Third-party terms in THIRD_PARTY_NOTICES.

## 0.2
- / — стартовая страница / welcome
- /#home — главная, прогресс и управляемый разрез ВЭЗ / progress & interactive VES
- /#learn — курс / course
- /#lab4 — переключение двух- и трёхслойной модели МТ / two- and three-layer MT

## 0.3 · ВЭЗ / VES
Перейдите в Лаборатории → Многослойное ВЭЗ (#ves). Выберите «Открыть проект», загрузите examples/ves-equivalence.json. Сравните мощности второго слоя, продольную проводимость и нормированные невязки. Нажмите «Показать ответ». Локальное сохранение возвращает параметры, история запусков переносится через JSON. Сброс и переключение режимов очищают сравнение.
Open Labs → Layered VES (#ves) and load examples/ves-equivalence.json via Open project. Compare thickness, longitudinal conductance and normalized residuals. Reveal the hidden model. Local storage retains settings. Save JSON to preserve both runs before switching modes or resetting.

Independent reference fixtures can be regenerated with Python and SciPy 1.17.0 using `python tests/ves_reference.py`. No Python packages are required to run the browser solver. Test scripts start a loopback-only ephemeral server for the standalone HTML.

## 0.4 · Электрическое поле, чувствительность и минералы
- /#field — перемещайте зонд в разрезе мышью, касанием или ползунками. Move the probe by pointer, touch or sliders.
- /#ves — выберите точку кривой и откройте чувствительность. Select a curve sample and expand parameter sensitivity.
- /#atlas — 18 образцов с лицензиями, увеличение, сравнение и упражнения. Six mineral specimens with photo credits, zoom, comparison and a quiz.

Rebuild the optional sensitivity benchmarks with SciPy 1.17.0 using `python -B tests/sensitivity_reference.py`. The script also regenerates the VES fixtures. Photos retain CC BY-SA 3.0. See THIRD_PARTY_NOTICES.

## 0.5 · Полигон / Basin
Откройте «Полигон» (#earth). Выберите скважину на профиле. Зафиксируйте модель, измените цементацию, затем подберите смесь воды. Сравните Δg, ВЭЗ и МТ. Кнопка «Открыть JSON» загружает examples/basin-cement.json или examples/basin-equivalence.json вместе с эталоном. Ход опыта приведён в docs/DEMO_SCRIPT.md. Допущения и численные тесты описаны в docs/SCIENTIFIC_VALIDATION.md.

Open Basin (#earth), pin a reference, vary calcite cement and match the fluid mix. Compare 2D gravity with local 1D Wenner and MT predictions. Load examples/basin-equivalence.json for a worked comparison. The VES editor receives an independent copy. The basin accepts synthetic model files only.

## Новые практикумы / New experiments

Откройте `#volume` и загрузите `examples/equal-mass.json` кнопкой ↑ JSON. Две сферы дают одинаковый гравитационный профиль. Сравните магнитный отклик и длину пересечения. В `#ves` откройте `examples/ves-prior.json` для двух инверсий с одинаковым стартом. [Инструкции](docs/COURSE.md) и [снимок экрана](docs/screens/volume1440.webp).

Open `#volume` and import `examples/equal-mass.json` with ↑ JSON. The spheres have equal gravity responses. Compare magnetic anomalies and well intercepts. In `#ves` open `examples/ves-prior.json` to compare two fits from the same start. Electrical solvers only use the central section without the deep source.

## 1.2 · Глубинный профиль / Deep ERT
Загрузите examples/deep-cylinder.json в #volume. Откройте «Электрический отклик тела» и выберите «Рассчитать ЭРТ». Доступны две сетки, фоновый и целевой расчёты, 22 измерения и CSV. [Практикум](docs/COURSE.md) · [Снимок](docs/screens/deep1440.webp).

Load examples/deep-cylinder.json in #volume, then select Compute ERT. The 600 m profile supports a strike-invariant cylinder on the central section. Earlier models without source resistivity default to 50 Ω·m.

### GitHub Pages
Run `npm run pages` followed by `npm run test:pages`. Publish only the contents of dist/pages. Branch gh-pages contains index.html, licenses.txt and .nojekyll. Select Settings → Pages → Deploy from a branch → gh-pages → / (root). Check plan eligibility for a private repository. Keep source visibility unchanged. Browser data is local to the origin and will not automatically transfer between localhost and GitHub Pages.

## 1.3 · Иллюстрированный практикум / Illustrated practical

В #lab0 соберите показания виртуальной цепи. В #specimen переключайте снимки обнажения, песка и среза. Нажмите «Показать разбор» и проверьте свои наблюдения. Измерьте сопротивление модельного керна, сохраните CSV до перехода на другую страницу. В #array поменяйте местами M и N и сравните с обменом AB и MN. Перемещайте ползунок в #study-fault или #study-dip, чтобы сопоставить геометрию, формулу и график. Ссылки на внешние источники требуют сети, иллюстрации работают локально.

Start with the virtual circuit at #lab0. At #specimen select a photograph and reveal the interpretation. Record plug measurements and export CSV before leaving. At #array swap M and N, then exchange pairs. At #study-fault or #study-dip compare the changing diagram, equation and plot. The images run offline. External references require network access.

Run `npm run pages` before `npm run test:access` for the axe-core audit. Results cover a sample of screens and WCAG checks. Manual accessibility evaluation is still needed. See [assets](docs/ASSET_REGISTER.md), [examples](docs/COURSE.md) and [QA rubric](docs/QA_REPORT.md).

## 1.4 · Минералогия / Mineralogy

Откройте «Обучение» → «Минералогия» или `#atlas-lab`. Введите FeS2 и сравните результаты по твёрдости. В «Составе породы» замените магнетит галитом. Проследите, как меняется знак Δg. Кнопка применения переносит округлённый контраст плотности в текущий полигон. Для отмены используйте ↶ на полигоне. После применения рецепт сохраняется в JSON. Введите контраст вручную, чтобы отвязать состав. Подробный разбор есть в docs/COURSE.md.

Open Learn → Mineralogy or `#atlas-lab`. Search 18 specimens by name or formula, compare scratch ranges, inspect paired thin-section photographs and predict gravity from solid volume fractions and water-filled porosity. Apply transfers only the rounded density contrast to the saved survey. Undo is available there. Applied recipes persist in the active model and its JSON until the contrast is edited manually. Try examples/magnetite-mix.json and examples/hematite-mix.json. Image sources and licences are recorded in docs/ASSET_REGISTER.md.

## 1.5 · Кристаллы / Crystals

Откройте #atlas-crystal-fluorite. Выберите галит, флюорит или сфалерит. Потяните за модель или меняйте поворот и наклон ползунками. Сравните индексы граней A и B. Нажмите «Открыть образец», увеличьте фотографию и выберите светлый фон, тёмный или оригинал. Контуры вручную приближены к видимой границе образца. Для наблюдений на краях используйте исходный снимок.

Open #atlas-crystal-fluorite to compare ideal cubic cleavage forms. Drag or use both sliders, then choose planes A and B. Open the specimen photograph for light, dark and original views. Use Original for details near the silhouette. Petrographic slides and field photographs retain their context.

After `npm run pages`, run `npm run plates` for two printable A4 PDFs in dist/plates. Each has 18 specimen records linked to the full photograph and the corresponding mineral data sheet, plus three exercises. The offline ZIP includes both PDFs. The site branch only carries the app and notices.

## 1.6 · Шлифы и вода / Thin sections and water

Откройте «Обучение» → «Петрография» (#atlas-thin). Для пяти шлифов доступны парные микрофотографии. В XPL запишите попадания по 20 точкам. В PPL переместите концы измерителя мышью, касанием или стрелками. Скачайте разметку и длину в отдельных CSV. Разметка хранится в браузере для каждого шлифа. Положение линейки временное.

В разделе «Геохимия» (#atlas-water) сравните растворение кальцита в равновесии с газом при разном давлении CO₂. Измените состав воды, сопоставьте результаты с PHREEQC, перенесите допустимый вариант в #earth. Изменяются два параметра общего песчаника. Перенос заменяет прежнюю степень растворения. На экране полигона можно сразу вернуть предыдущий состав. До изменений скачайте JSON для долгосрочного хранения.

Open Learn → Petrography (#atlas-thin) for five paired fields, a 20-point grid, a calibrated ruler and CSV exports. Marks persist per section on this browser. Ruler positions are temporary. Learn → Geochemistry (#atlas-water) compares ideal and Davies calcite equilibria against PHREEQC. Applying a solution replaces the survey sandstone’s salinity and reaction extent. Immediate undo is available in #earth. The field photographs and the synthetic borehole are independent examples.

Run `npm run pages` before `npm run workbook` and `npm run plates`. The PDFs are written to dist/plates. The browser build needs no Python chemistry package. The optional external validation in benchmarks/carbonate.py requires phreeqpy 0.6.0 and the linked USGS database. Details in docs/SCIENTIFIC_VALIDATION.md.

## 1.7 · Магматические породы / Igneous rocks

[Практикум](docs/QAPF.md) открывается по маршруту `#atlas-rocks`. В нём можно разобрать состав крупнозернистой интрузивной породы, проверить неоднозначность и выгрузить CSV. Дополнительная работа к блоку 3. Счётчик 48 основных занятий не меняется.

Open `#atlas-rocks` to classify ordinary coarse-grained plutonic rocks by point counts. Inspect all 27 fields, allocate ambiguous feldspars, change mean An and export CSV. Includes a simplified binary plagioclase formula. Volcanic rocks, special rock groups and bulk oxide analyses are outside the scope. Run `node tests/qap.mjs`, then `npm run pages` and `node tests/rocks.mjs` with Chromium installed.

Сборка комплекта для студента из корня проекта в среде с Python 3 и Chromium по пути /usr/bin/chromium

```sh
npm run pages && npm run plates && npm run workbook && npm run qapbook && npm run foundations
python3 bundle.py
```

Архив создаётся рядом с каталогом проекта. Повторный запуск заменяет архив той же версии. После npm run pages пересоберите PDF, поскольку Vite очищает dist.

## 1.8 · От состава к гравитации / From composition to gravity

В #atlas-rocks исходные доли минералов вместе с пористостью и плотностью флюида задают контраст тела для #volume. [Объяснения и контрольные задания](docs/READING.md) связаны с открытыми учебниками. Для проверки локальной библиотеки используйте python3 library.py. Отдельная загрузка полных учебников для пользователей приложения не требуется.

Use #atlas-rocks to propagate point counts into grain density, dry and saturated bulk density and a 3D gravity scenario. Review the assumed group densities before applying. Only density contrast changes. The model stores counts, allocation, densities and porosity in project JSON. Run node tests/modal.mjs and, after npm run pages, node tests/modalUI.mjs.

## 1.9 · Земля в движении / Earth in motion

«Обучение» → «Начать с основ» или `#basic-scale`. [Учебный маршрут](docs/FOUNDATIONS.md) связывает 24 опыта с самостоятельными задачами. Выберите запуск, паузу или ручное изменение ползунка. Счётчик вводных тем хранится отдельно от 48 расчётов и шести лабораторных работ. В двух 32-страничных тетрадях используются задачи варианта 19. Адрес под каждой задачей открывает соответствующий вариант после добавления к URL приложения.

Go to Learn → Start with the basics. Explore 24 animated diagrams, make a prediction, check the reasoning and follow the calculation link. Use Foundations-en.pdf to work through variant 19. The two progress reports count conceptual checks and graded work separately.

```sh
npm run pages
npm run foundations
node tests/checkPrint.mjs
node tests/coursePreview.mjs
```

The optional PDF check requires pdftotext from Poppler. The 32-second Russian preview requires FFmpeg with librsvg and libx264. Its output is dist/GeoLab-motion-ru.mp4. Neither tool is needed to study. The release includes the original diagrams and textbook references. Local study copies of external books stay outside the Git repository.

## 1.10 · История разреза / Basin history

Откройте «Главная» → «История разреза» или `#history`. Переключите порядок деформаций и сравните подошву. Проверьте долю размытого пласта в скважинах E 275 и E 500. Изменения геометрии и положения скважины применяются к общему полигону. Если хотите вернуться к прежней модели, нажмите «Вернуть исходные значения» до выхода со страницы. [Практикум](docs/HISTORY.md) и History-ru.pdf содержат расчёт на стандартном примере.

Open Home → Basin history or `#history`. Compare both deformation sequences and drill at E 275 and E 500. Edits affect the shared basin. Use Restore initial values before leaving the page to roll back. History-en.pdf contains the default two-well worksheet and solution. The animation uses relative stages and cannot date the hiatus.

After `npm run pages`, run `node tests/history.mjs`, `node tests/historyUI.mjs` and `npm run historybook`. The two printouts require Chromium and pdftotext. Optional `node tests/historyPreview.mjs` renders the 20 s Russian clip with FFmpeg (librsvg and libx264). Run the print and video scripts after the last Vite build, which replaces dist.
