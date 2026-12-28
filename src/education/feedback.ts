import type { Topic } from "../../curriculum.ts";
type T = (ru: string, en: string) => string;

// Match the result of a plausible calculation, never infer intent from its sign alone.
export function hint(id: string, x: number, y: number, value: number, t: T) {
  const close = (a: number) =>
    a !== 0 && Number.isFinite(a) && Math.abs(value - a) <= Math.abs(a) * 0.005;
  if (close(y)) return "";
  if (close(-y))
    return t(
      "Проверьте знак и направление оси. ",
      "Check the sign and axis direction. ",
    );
  if (id === "archie" && close(10 / (x / 100)))
    return t(
      "Попробуйте уменьшить пористость вдвое. При m = 2 сопротивление возрастает в четыре раза. ",
      "Try halving porosity. At m = 2 resistivity quadruples. ",
    );
  if (id === "misfit" && close(10 / x))
    return t(
      "Вы нашли нормированный остаток. В χ² входит его квадрат. ",
      "You have a normalized residual. Its square contributes to χ². ",
    );
  if (id === "dipole" && close(y * x))
    return t(
      "Вдоль оси поле диполя убывает как обратный куб расстояния. Проверьте показатель степени. ",
      "The axial dipole field decays with inverse distance cubed. Check the exponent. ",
    );
  if ((id === "salt" || id === "archie") && close(1 / y))
    return t(
      "Проверьте единицы. Проводимость σ в См/м и сопротивление ρ в Ом·м взаимно обратны. ",
      "Check units. Conductivity in S/m and resistivity in Ω·m are reciprocals. ",
    );
  if ((id === "fourier" && close(1 / y)) || (id === "waves" && close(2400 * x)))
    return t(
      "Сопоставьте частоту и период. Длина волны равна скорости, умноженной на период. Один цикл занимает 1/f секунд. ",
      "Distinguish frequency from period. Wavelength equals speed times period. One cycle takes 1/f seconds. ",
    );
  if (id === "echo" && close(2 * y))
    return t(
      "Импульс прошёл путь до границы и обратно. ",
      "The pulse traveled to the reflector and back. ",
    );
  if ([1e-6, 1e-4, 1e-3, 1e-2, 100, 1e3, 1e4, 1e6].some((k) => close(y * k)))
    return t(
      "Порядок величины указывает на возможную ошибку единиц. Сверьте приставки, проценты и единицы ответа. ",
      "The order of magnitude suggests a possible unit error. Check prefixes, percentages and output units. ",
    );
  return "";
}

// One step inside the admitted interval, even at the last slider position.
export function sensitivity(d: Topic, x: number) {
  const a = Math.max(d.lo, x - 1),
    b = Math.min(d.hi, x + 1);
  return { a, b, rate: (d.calc(b) - d.calc(a)) / (b - a) };
}
