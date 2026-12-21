1. #demo0 — 24 В, 6 Ом. Удвойте R, проверьте 2 А и 48 Вт.
2. #demo2 — сравните разнос 100 м при разной мощности. #demo4 — сравните ρₐ и фазу на 100 Гц.
3. #demo5 — сброс, seed 42. Запишите A и B. Добавьте частоты, откройте таблицу, покажите модель. Не принимайте лучшую пару за истину.
English prompt: Can two layers of different thickness explain the same observations? Start with three frequencies. Add the higher band and compare the surviving models. Even a close fit can be wrong.

0.2. На главной при h=100 м должно быть 28,32 Ом·м. Увеличьте h и перейдите в ВЭЗ, сравните точку a=100 м. В лаборатории МТ выберите три слоя, сбросьте параметры и сравните минимум ρₐ и максимум фазы. Это отдельный пример, а не инверсия данных с главной.

## 0.3 · Неоднозначность за две минуты
1. В #ves выберите H, затем K. Укажите, где кривая имеет минимум или максимум. Смените установку и обратите внимание на горизонтальную ось.
2. Откройте examples/ves-equivalence.json. В двух запусках сравните RMS и модель второго слоя. Предложите предсказать, какое свойство останется близким.
3. Сопоставьте h₂/ρ₂, нажмите «Показать ответ». Обсудите, почему ни одно решение точно не восстановило мощность. Предложите независимую проверку границы скважиной.

## 0.4
На старте переместите зонд на середину профиля и сравните φ с |E|. Перейдите к ВЭЗ, откройте чувствительность и перемещайте указатель от 1 до 1000 м. Сравните, как меняется вклад первого слоя и основания. В атласе сопоставьте магнетит и гематит, затем решите задания без формул-подсказок.

## 0.5 · Что можно узнать по одной кривой?
1. В «Полигоне» сбросьте параметры. Пройдите четыре этапа. Сравните положение кровли до и после эрозии. Переместите скважину с 395 на 400 м. Объясните скачок глубины и ограничение 1D у разлома.
2. Сбросьте параметры и зафиксируйте модель при x = 275 м. Измените цемент с 7 до 12 %. Пористость падает, плотность растёт, ρ песчаника меняется с 93,33 до 140,58 Ом·м. Этот шаг сохранён в examples/basin-cement.json.
3. Увеличьте цемент до 13 %. Нажмите «Подобрать смесь». Доля более концентрированной воды вырастет с 25 до 63 %. Сопоставьте электрические кривые и гравитацию. Сохранённая пара находится в examples/basin-equivalence.json.
4. Верните эталон и обнулите смещение восточного блока. На западе локальная колонка останется прежней. Гравитация реагирует на изменение соседнего блока. Обсудите, насколько надёжно это сравнение при неопределённой геометрии и шуме.

## 1.0 · Сценарий на 3–5 минут

До демонстрации распакуйте автономную сборку. Проверьте локальный адрес и офлайн-расчёты. Откройте вкладки #earth, #mission-ore и #ert. История привязана к адресу и профилю браузера. Для посетителей используйте отдельный профиль. В #demo0 доступна кнопка полного экрана, клавиша Esc выводит из него.

1. На полигоне при исходных параметрах нажмите x = 400 м в блоке ЭРТ. Спросите, что видит измерение по разные стороны от разлома. Объясните относительное отличие от 1D и погрешность сетки.
2. В #ert переместите кровлю блока на 15 м. Запустите инверсию и попробуйте второе решение. Покажите разницу геометрии блока и номера разноса n. При 100 Ом·м в блоке сигнал не определяет его местоположение.
3. В #mission-ore начните вариант заново. Сделайте гравиметрические измерения в точках 200, 400 и 600 м. У моделей с одинаковым центром и плотностью равны прогнозы. Переключите метод на ΔBz и снимите показание в предполагаемом центре. Сравните вероятности и χ², выберите гипотезу и пробурите скважину. Расшифруйте интервал. Скачайте JSON.
4. Обсудите неопределённость и стоимость. В #mission-void даже данные на двух высотах не различают эквивалентные тела. Смотрите также #chapter-5 и #library.

English narration. A sounding assumes a stack of laterally continuous layers. Our fault breaks that assumption. Compare the same array against the local column and the entire section. Next, change burial depth and distinguish the spacing index from depth. In the ore mission, two equally dense bodies can explain the gravity observations at the same location. Where should we measure the magnetic field? Commit to a model before drilling. A successful borehole tests one prediction. It cannot verify every assumption.

### Abstract for a teaching demonstration

GeoLab pairs browser-based geophysical forward models with prediction tasks and synthetic survey design. A faulted sedimentary section links pore chemistry, bulk properties, gravity, and electrical observations. Students compare a Fourier-domain 2.5D finite-volume solution against local 1D soundings and examine how model assumptions affect interpretation. A separate discrete search makes competing hypotheses visible before virtual drilling. On a reference fault traverse, the maximum relative difference between the teaching solver and an independent pyGIMLi mesh was 0.216% across 22 Wenner observations. A central-loop transient test against Geoana spans 39 data. These checks establish numerical agreement on selected examples. Student learning outcomes have not been measured.

Для стенда используйте изображения разреза, ЭРТ и профиля в docs/screens/v1. Публичного адреса и QR-кода нет.

## 1.5 · Грань и спайность за 90 секунд
В #atlas-fluorite покажите исходный снимок и скрытый фон. Откройте модель спайности флюорита. Предложите угадать число направлений до поворота модели. Перейдите к галиту и сфалериту. Сопоставьте пары граней и углы с последним листом печатного атласа. Объясните, почему у трёх кубических минералов разное число направлений.
