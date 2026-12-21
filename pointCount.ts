export const sites = Array.from({ length: 20 }, (_, i) => ({
  x: ((i % 5) + 0.5) / 5,
  y: (Math.floor(i / 5) + 0.5) / 4,
}));
export type Mark = "target" | "other" | "uncertain";
export function tally(marks: Mark[]) {
  if (
    !Array.isArray(marks) ||
    marks.length > sites.length ||
    !marks.every((m) => m === "target" || m === "other" || m === "uncertain")
  )
    throw RangeError("marks");
  const target = marks.filter((m) => m === "target").length,
    other = marks.filter((m) => m === "other").length;
  return {
    target,
    other,
    uncertain: marks.length - target - other,
    unread: sites.length - marks.length,
    min: target / sites.length,
    max: (sites.length - other) / sites.length,
  };
}
export type Point = { x: number; y: number };
export function distance(
  a: Point,
  b: Point,
  width: number,
  height: number,
  bar: number,
  mm: number,
) {
  if (
    ![width, height, bar, mm].every((v) => Number.isFinite(v) && v > 0) ||
    bar > width ||
    ![a.x, a.y, b.x, b.y].every((v) => Number.isFinite(v) && v >= 0 && v <= 1)
  )
    throw RangeError("ruler");
  return (Math.hypot((a.x - b.x) * width, (a.y - b.y) * height) * mm) / bar;
}
