# GeoLab · Astra 0.2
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
python3 -m http.server 5190 --bind 127.0.0.1 &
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
