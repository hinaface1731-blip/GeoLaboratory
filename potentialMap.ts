import { type survey, type World } from "./spatial";
type Grid = ReturnType<typeof survey>;
type Key = "delta" | "g" | "gradT" | "gradG";
export const fmt = (n: number) => Number(n.toPrecision(4)).toString();
export function renderMap(
  el: HTMLCanvasElement,
  w: World,
  data: Grid,
  key: Key,
  unit: string,
  label: string,
  reading: number,
  prior?: Grid,
) {
  const c = el.getContext("2d")!,
    v = w.volume;
  const map = data.map.flat();
  const limit =
    Math.max(
      Math.abs(reading),
      ...map.concat(prior?.line ?? [], data.line).map((a) => Math.abs(a[key])),
    ) || 1;
  const color = (x: number) => {
    const f = Math.abs(x / limit);
    const end = x < 0 ? [33, 88, 131] : [175, 58, 24];
    return (
      "rgb(" +
      [251, 246, 218]
        .map((n, i) => Math.round(n + (end[i] - n) * f))
        .join(",") +
      ")"
    );
  };
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.fillStyle = "#fff";
  c.fillRect(0, 0, 640, 585);
  c.font =
    el.clientWidth < 400 ? "21px monospace" : '18px "IBM Plex Mono",monospace';
  function text(
    str: string,
    x: number,
    y: number,
    align: CanvasTextAlign = "center",
  ) {
    c.textAlign = align;
    c.fillStyle = "#183f37";
    c.fillText(str, x, y);
  }
  function line(
    x: number,
    y: number,
    X: number,
    Y: number,
    color: string,
    size = 1,
  ) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = color;
    c.lineWidth = size;
    c.stroke();
  }
  const X = (x: number) => 58 + x * 0.68,
    Y = (y: number) => 300 - y * 0.68;
  for (const a of map) {
    c.fillStyle = color(a[key]);
    c.fillRect(
      Math.max(58, X(a.x) - 3.4),
      Math.max(28, Y(a.y) - 3.4),
      a.x === 0 || a.x === 800 ? 3.5 : 7,
      a.y === 0 || a.y === 400 ? 3.5 : 7,
    );
  }
  for (let x = 0; x <= 800; x += 200) {
    line(X(x), 28, X(x), 300, "#2b362932");
    text(String(x), X(x), 324);
  }
  for (let y = 0; y <= 400; y += 200) {
    line(58, Y(y), 602, Y(y), "#2b362932");
    text(String(y), 49, Y(y) + 6, "right");
  }
  text("N ↑", 58, 20, "left");
  text("E →", 602, 20, "right");
  text(label + " · " + unit, 330, 20);
  c.setLineDash([6, 4]);
  line(58, Y(v.line), 602, Y(v.line), "#142f35", 2);
  c.setLineDash([]);
  for (const [x, y, r] of [
    [X(v.east), Y(v.north), 7],
    [X(w.basin.station), Y(v.line), 10],
  ]) {
    c.beginPath();
    if (r === 7) {
      if (v.shape === "cylinder") {
        line(x, 28, x, 300, "#fcf1d8", 4);
        line(x, 28, x, 300, "#97421e", 2);
        continue;
      }
      c.rect(x - r, y - r, 2 * r, 2 * r);
    } else c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = r === 7 ? "#b64920" : "#122e27";
    c.fill();
    c.strokeStyle = "white";
    c.lineWidth = 2;
    c.stroke();
  }
  for (let i = 0; i < 544; i++) {
    c.fillStyle = color(((i / 543) * 2 - 1) * limit);
    c.fillRect(58 + i, 342, 1, 13);
  }
  text(fmt(-limit), 58, 379, "left");
  text("0", 330, 379);
  text("+" + fmt(limit), 602, 379, "right");
  const H = (a: number) => 479 - (71 * a) / limit;
  for (const k of [-1, 0, 1]) {
    line(58, H(k * limit), 602, H(k * limit), "#abc1b9");
    text(k > 0 ? "+" : k < 0 ? "−" : "0", 42, H(k * limit) + 6);
  }
  function trace(g: Grid, col: string) {
    for (let i = 1; i < g.line.length; i++)
      line(
        X(g.line[i - 1].x),
        H(g.line[i - 1][key]),
        X(g.line[i].x),
        H(g.line[i][key]),
        col,
        3,
      );
  }
  trace(data, "#145449");
  if (prior) {
    c.setLineDash([6, 5]);
    trace(prior, "#bd5828");
    c.setLineDash([]);
  }
  const x = X(w.basin.station);
  line(x, 408, x, 550, "#1c483c88", 2);
  c.beginPath();
  c.arc(x, H(reading), 5, 0, Math.PI * 2);
  c.fillStyle = "#15352e";
  c.fill();
  c.strokeStyle = "white";
  c.lineWidth = 1.5;
  c.stroke();
  text("0", 58, 575);
  text("E → 800", 602, 575, "right");
  text("N = " + v.line, 330, 575);
}
