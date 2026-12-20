# GeoLab · Astra 0.4
Интерактивный курс электроразведки RU/EN. Учебные синтетические примеры. Не применять для производственных решений.
Bilingual electrical geophysics course. Synthetic examples only. Not for field decisions.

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

Офлайн откройте GeoLab.html в Chromium. Состояние хранится локально отдельно для каждого origin. Для file:// поведение хранилища зависит от браузера. Экспорт CSV содержит таблицу, не весь проект.
Open GeoLab.html locally in Chromium. Progress and sliders use local storage. CSV exports the table only. See docs/ for validation, scope, roadmap and demo.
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
- /#atlas — шесть образцов с лицензиями, увеличение, сравнение и упражнения. Six mineral specimens with photo credits, zoom, comparison and a quiz.

Rebuild the optional sensitivity benchmarks with SciPy 1.17.0 using `python -B tests/sensitivity_reference.py`. The script also regenerates the VES fixtures. Photos retain CC BY-SA 3.0. See THIRD_PARTY_NOTICES.
