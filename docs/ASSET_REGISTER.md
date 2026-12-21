Проверка пакетов 2026-12-20. Без сторонних фотографий.
- public/block.webp — собственный синтетический рельеф terrain.py, seed 32 (NumPy, SciPy, Pillow), без координат и масштаба. public/contours.svg — процедурные изолинии для фона, не измерения. public/icon.svg — собственный знак.
- node_modules/@fontsource/ibm-plex-{sans,serif,mono} — IBM https://github.com/IBM/plex OFL-1.1. Не менялись, коммерческое использование допускается с условиями лицензии.
- node_modules/lucide — https://lucide.dev Lucide Contributors и Feather, ISC/MIT, коммерческое использование с уведомлением. Без изменения контуров. Тексты в THIRD_PARTY_NOTICES.

0.2 — public/landscape.webp, оригинальная иллюстрация из landscape.py, seed 71, Python + Pillow + NumPy + SciPy. Художественный разрез без масштаба и геопривязки.

0.3 — key201.ts, Kerry Key, 2012, CC BY 4.0. Перенесены узлы и веса J₀ из libdlf 0.3.0 без J₁. Коммерческое использование допускается при атрибуции. См. THIRD_PARTY_NOTICES. surveys.ts, tests/ves_reference.json — собственная синтетика в СИ, генератор tests/ves_reference.py. Нет внешних измерений, географической привязки и персональных данных.

## 0.4 · Минеральные образцы
2026-12-20 по системным часам среды. Все шесть файлов проверены по отдельным страницам Wikimedia Commons. Автор и требуемая атрибуция для каждого — Rob Lavinsky, iRocks.com – CC-BY-SA-3.0. [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) разрешает коммерческое использование с указанием авторства и сохранением лицензии производных работ. Оригинальные JPEG без изменений, включая сборку HTML (кодирование base64). Лицензия фотографий сохраняется независимо от кода. Авторство указано рядом с изображениями и в THIRD_PARTY_NOTICES.
- [public/minerals/Calcite-114508.jpg](https://commons.wikimedia.org/wiki/File:Calcite-114508.jpg)
- [public/minerals/Graphite-233436.jpg](https://commons.wikimedia.org/wiki/File:Graphite-233436.jpg)
- [public/minerals/Hematite-254990.jpg](https://commons.wikimedia.org/wiki/File:Hematite-254990.jpg)
- [public/minerals/Magnetite-118736.jpg](https://commons.wikimedia.org/wiki/File:Magnetite-118736.jpg)
- [public/minerals/Pyrite-200582.jpg](https://commons.wikimedia.org/wiki/File:Pyrite-200582.jpg)
- [public/minerals/Quartz-221141.jpg](https://commons.wikimedia.org/wiki/File:Quartz-221141.jpg)

## 1.3 · Песчаник

Проверка 2026-12-21 по системной дате среды. На каждой странице Commons прочитаны сведения об авторе и основания свободного использования. Все файлы включены локально. Подписи и учебные линии накладываются отдельно. Образцы сняты в разных местах, их связь в уроке иллюстративная. Фотографии не служат источником численных свойств породы.

|Путь и источник|Автор|Статус и коммерческое использование|Обработка|
|---|---|---|---|
|[public/sandstone/outcrop.jpg](https://commons.wikimedia.org/wiki/File:Logan_Formation_Cross_Bedding_Scour.jpg)|Mark A. Wilson, Wilson44691, 28.04.2007|PD-self, автор передал работу в общественное достояние, коммерческое использование разрешено|Версия шириной 1280 px с сервера миниатюр Commons без дополнительного изменения|
|[public/sandstone/grains.jpg](https://commons.wikimedia.org/wiki/File:CoralPinkSandDunesSand.JPG)|Mark A. Wilson, Wilson44691, 24.07.2008|PD-self, коммерческое использование разрешено|Оригинал 1500 × 1125, сохранена масштабная линейка|
|[public/sandstone/slab.jpg](https://commons.wikimedia.org/wiki/File:USDA_Mineral_Sandstone_93c3955.jpg)|Ken Hammond, USDA, 93cs3955|PD-USGov-USDA, работа федерального ведомства в общественном достоянии США, коммерческое использование в США разрешено|Оригинал 640 × 436, без эмблемы или заявления об одобрении ведомством|

Программные схемы studySketch.ts, specimenView.ts, arrayView.ts разработаны для GeoLab. Графика отрисовывается из текущих параметров. Уведомления для встроенных фотографий есть в THIRD_PARTY_NOTICES, заголовок источника на странице образца ведёт на Commons. axe-core 4.14.1 (MPL-2.0) применяется только при тестировании, в браузерную сборку не входит.
