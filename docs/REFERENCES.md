# Источники
- Cagniard L. (1953). Basic theory of the magneto-telluric method of geophysical prospecting. https://doi.org/10.1190/1.1437915 — основа МТ, связь импеданса и кажущегося сопротивления. Проверена библиографическая запись.
- https://em.geosci.xyz/content/maxwell1_fundamentals/harmonic_planewaves_homogeneous/skindepth.html — затухание, масштаб 1/e.
- https://github.com/hinaface1731-blip/mt_inv/tree/6dad4922a97142681c1901b1a68b717e1969d906 — прочитаны mtinv/inv1d.py и тест test_occam_recovers_layer. Вызвана rho_phase_1d для независимого сравнения. Код извне не перенесён. Полный набор тестов mt_inv не запускался.
- DC — собственная суперпозиция потенциалов и ряд отражений, сверка с квадратурой. Добавить первичный библиографический источник до выпуска.

- Kerry Key (2012). Is the fast Hankel transform faster than quadrature? Geophysics 77(3), F21–F30. https://doi.org/10.1190/geo2011-0237.1 — фильтр J₀. Данные извлечены из https://pypi.org/project/libdlf/0.3.0/ (key_201_2012). Проверены метаданные и лицензия фильтра.
- https://docs.scipy.org/doc/scipy/reference/generated/scipy.integrate.quad.html — независимое численное интегрирование для контрольных разрезов.
