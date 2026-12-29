# Источники
- Cagniard L. (1953). Basic theory of the magneto-telluric method of geophysical prospecting. https://doi.org/10.1190/1.1437915 — основа МТ, связь импеданса и кажущегося сопротивления. Проверена библиографическая запись.
- https://em.geosci.xyz/content/maxwell1_fundamentals/harmonic_planewaves_homogeneous/skindepth.html — затухание, масштаб 1/e.
- https://github.com/hinaface1731-blip/mt_inv/tree/6dad4922a97142681c1901b1a68b717e1969d906 — прочитаны mtinv/inv1d.py и тест test_occam_recovers_layer. Вызвана rho_phase_1d для независимого сравнения. Код извне не перенесён. Полный набор тестов mt_inv не запускался.
- DC — собственная суперпозиция потенциалов и ряд отражений, сверка с квадратурой. Добавить первичный библиографический источник до выпуска.

- Kerry Key (2012). Is the fast Hankel transform faster than quadrature? Geophysics 77(3), F21–F30. https://doi.org/10.1190/geo2011-0237.1 — фильтр J₀. Данные извлечены из https://pypi.org/project/libdlf/0.3.0/ (key_201_2012). Проверены метаданные и лицензия фильтра.
- https://docs.scipy.org/doc/scipy/reference/generated/scipy.integrate.quad.html — независимое численное интегрирование для контрольных разрезов.

## 0.4
- [OpenStax, University Physics vol. 2, §7.3](https://openstax.org/books/university-physics-volume-2/pages/7-3-calculations-of-electric-potential) — скалярная суперпозиция. Геометрический коэффициент для проводящего полупространства проверен отдельно по [GeoSci, Current and Voltage in a Halfspace](https://gpg.geosci.xyz/content/DC_resistivity/DC_basic_principles_current_voltage_halfspace.html).
- GeoSci — [установки](https://gpg.geosci.xyz/content/DC_resistivity/DC_surveys.html), [электрические свойства](https://gpg.geosci.xyz/content/DC_resistivity/DC_physical_properties.html), [восприимчивость](https://gpg.geosci.xyz/content/physical_properties/magnetics_susceptibility_duplicate.html), [остаточная намагниченность](https://gpg.geosci.xyz/content/magnetics/magnetics_basic_principles.html), [поляризация](https://gpg.geosci.xyz/content/induced_polarization/induced_polarization_physical_properties.html). Применены качественные зависимости, численные свойства пород по виду минерала не назначались.
- Handbook of Mineralogy — справочные листы [магнетит](https://www.handbookofmineralogy.org/pdfs/magnetite.pdf), [гематит](https://www.handbookofmineralogy.org/pdfs/hematite.pdf), [пирит](https://www.handbookofmineralogy.org/pdfs/pyrite.pdf), [кальцит](https://www.handbookofmineralogy.org/pdfs/calcite.pdf), [графит](https://www.handbookofmineralogy.org/pdfs/graphite.pdf), [кварц](https://www.handbookofmineralogy.org/pdfs/quartz.pdf). Проверены формулы, черта, твёрдость, спайность и магнитные признаки. Размеры и происхождение взяты из описаний фотографий. Ссылки приведены в ASSET_REGISTER.md.

## 0.5 · Открытые материалы для полигона
- Steven Earle, Physical Geology, 2nd ed., [относительный возраст и несогласия](https://opentextbc.ca/physicalgeology2ed/chapter/8-2-relative-dating-methods/) и [разломы](https://opentextbc.ca/physicalgeology2ed/chapter/12-3-fracturing-and-faulting/). Последовательность событий синтетическая.
- GeoSci.xyz, [гравитация](https://gpg.geosci.xyz/content/gravity/gravity_basics.html) и [электрические свойства](https://gpg.geosci.xyz/content/DC_resistivity/DC_physical_properties.html). Интеграл призмы выведен для принятой ориентации осей.
- [pyGIMLi, resistivityArchie](https://www.pygimli.org/_modules/pygimli/physics/petro/resistivity/) для сопоставления параметров закона Арчи.
- aqion, [таблица ионных проводимостей](https://www.aqion.de/site/194) и [предел разбавления](https://www.aqion.de/site/77).
- The Groundwater Project, [Hydraulic Conductivity](https://books.gw-project.org/hydrogeologic-properties-of-earth-materials-and-principles-of-groundwater-flow/chapter/hydraulic-conductivity/). Коэффициент фильтрации задан отдельно от электропроводности.

Значения параметров бассейна учебные. Иллюстрации разреза и условные знаки построены программно.

## 1.0
- [GeoSci, Seismic](https://gpg.geosci.xyz/content/seismic/index.html) и [Elastic properties](https://gpg.geosci.xyz/content/seismic/elastic_properties.html) — упругие свойства, годографы.
- [EM GeoSci, Inversion](https://em.geosci.xyz/content/inversion/index.html) — постановка и ограничения обратной задачи.
- [Geostatistics Lessons, J. Deutsch, 2015](https://geostatisticslessons.com/lessons/variogramparameters) — пары, лаги, направления. [H. Markvoort and C. Deutsch, 2024](https://geostatisticslessons.com/lessons/krigingweights) — веса и избыточность. Задача для двух точек выведена для линейной вариограммы.
- [Penn State GEOG 160](https://courses.ems.psu.edu/geog160/) — картография и привязка. [NIST/SEMATECH](https://www.itl.nist.gov/div898/handbook/) — статистическая справочная литература.
- [pyGIMLi](https://www.pygimli.org/) 1.6.1, pygimli.physics.ert.simulate — независимые эталоны для блока и разлома. [Geoana](https://geoana.simpeg.xyz/) 0.9.0, geoana.em.tdem.simple_functions.vertical_magnetic_flux_time_deriv_horizontal_loop — аналитический контроль TEM. В рабочем приложении нет зависимости от этих Python-пакетов. Скрипты и численные эталоны в tests.

## 1.1
- [Geoana 0.9.0](https://pypi.org/project/geoana/0.9.0/) — сверка сферы по гравитационному полю и магнитному потенциалу. Диагностика различий между функциями приведена в SCIENTIFIC_VALIDATION.md.
- [Geophysics for Practicing Geoscientists, Waves at interfaces](https://gpg.geosci.xyz/content/seismic/waves_at_interfaces.html) — коэффициент отражения в нормальном падении.
- [Bruges, wavelets.py](https://github.com/agilescientific/bruges/blob/main/bruges/filters/wavelets.py) — сверена нормировка импульса Рикера. Код сторонних решателей не включён в приложение.
- Wyllie M. R. J., Gregory A. R., Gardner L. W. (1956). Elastic wave velocities in heterogeneous and porous media. https://doi.org/10.1190/1.1438217 — библиографическая ссылка на модель усреднения времени пробега.

## 1.3
- Фотографии песчаника, песка и косой слоистости — постраничная проверка лицензий и атрибуция в ASSET_REGISTER.md.
- [Archie, 1942. The Electrical Resistivity Log as an Aid in Determining Some Reservoir Characteristics](https://doi.org/10.2118/942054-G) — библиографическая ссылка на эмпирическую модель. В опыте используются заданные коэффициенты.
- [axe-core](https://github.com/dequelabs/axe-core) — автоматизированная проверка части правил WCAG. Воспроизведение приведено в QA_REPORT.md.

## QAPF · 1.7

Gillespie M. R., Styles M. T. (1999). [BGS Rock Classification Scheme, Volume 1. Classification of igneous rocks](https://nora.nerc.ac.uk/id/eprint/3223/1/RR99006.pdf). British Geological Survey, Research Report RR 99–06, §§3.1, 5.1.3, figs. 11–12. Группы минералов, доли, поля, корневые названия и условие разделения по An. В приложении на точной границе перечислены все соседние поля.

## 1.8

[Открытые учебники и проверенные фрагменты](READING.md) · [Реестр файлов издателей](library.json). Локальные копии и извлечённые тексты остаются вне Git.

## 1.9

[Пять дополнительных учебников и разделы для сверки](READING.md) · [План занятий](FOUNDATIONS.md). Для неопределённости измерений и объединения оценок применены [NIST, интервал для среднего](https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm) и [NIST, взвешенный метод наименьших квадратов](https://www.itl.nist.gov/div898/handbook/pmd/section1/pmd143.htm). Для дискретизации — [MIT OpenCourseWare, Signals and Systems, lecture 16](https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/lecture-16-sampling/).

## Итерация академии · feature/geolab-2-academy

Первый уровень опирается на [National Park Service, Grand Canyon](https://www.nps.gov/grca/learn/nature/geologicformations.htm), [EarthScope, USArray](https://www.usarray.org/), [USGS, Aquifers and Groundwater](https://www.usgs.gov/special-topics/water-science-school/science/aquifers-and-groundwater) и [S. Earle, Physical Geology, 2e](https://opentextbc.ca/physicalgeology2ed/). Дополнительные источники по [геофизическим методам](https://gpg.geosci.xyz/) и [инверсии](https://em.geosci.xyz/content/inversion/index.html). Численные задания созданы специально для уроков. Полевые данные этих проектов не использованы.

Запрос из среды сборки к странице USGS вернул HTTP 403. Для дополнительного чтения доступна проверенная [глава 14.1 «Подземные воды и водоносные горизонты»](https://opentextbc.ca/physicalgeology2ed/chapter/14-1-groundwater-and-aquifers/). Уроки и графики работают без внешних страниц.
