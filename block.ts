import { sectionAt, elevation, type World } from "./spatial";
export const pigments = ["#dcac72", "#71aaa1", "#345c59", "#c7542c"];
export const camera = {
  yaw: -26,
  pitch: 26,
  zoom: 100,
  opacity: 88,
  cut: true,
  light: false,
  vertical: 1,
  showBody: true,
};
type Point = [number, number];
export function drawBlock(
  canvas: HTMLCanvasElement,
  w: World,
  cam: typeof camera,
  m: string,
) {
  const c = canvas.getContext("2d")!,
    v = w.volume;
  const a = (cam.yaw * Math.PI) / 180,
    b = (cam.pitch * Math.PI) / 180;
  const cos = Math.cos(a),
    sin = Math.sin(a),
    s = Math.sin(b),
    t = Math.cos(b);
  const south = cos >= 0,
    west = sin >= 0;
  const front = cam.cut ? v.line : south ? 0 : 400,
    back = south ? 400 : 0,
    side = west ? 0 : 800;
  const scale =
    (Math.min(
      810 / (800 * Math.abs(cos) + 400 * Math.abs(sin)),
      523 / (s * (800 * Math.abs(sin) + 400 * Math.abs(cos)) + t * 520 * cam.vertical),
    ) *
      cam.zoom) /
    100;
  const resolution=canvas.width/900;
  c.setTransform(resolution,0,0,resolution,0,0);
  c.clearRect(0, 0, 900, 600);
  const p = (x: number, y: number, z: number): Point => [
    450 + scale * ((x - 400) * cos - (y - 200) * sin),
    298 + scale * (t * cam.vertical * (z - 190) - s * ((x - 400) * sin + (y - 200) * cos)),
  ];
  function path(points: Point[], fill: string, stroke = fill, width = 0.6) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  const label = (txt: string, [x, y]: Point) => {
    c.fillStyle = "#153e38";
    c.font =
      canvas.clientWidth < 500
        ? "500 27px monospace"
        : '500 17px "IBM Plex Mono",monospace';
    c.textAlign = "center";
    c.fillText(txt, x, y);
  };
  const floor = [
    p(0, front, 440),
    p(800, front, 440),
    p(800, back, 440),
    p(0, back, 440),
  ];
  c.shadowColor = "#24473944";
  c.shadowBlur = cam.light ? 0 : 42;
  c.shadowOffsetY = 23;
  path(floor, "#345c59");
  c.shadowColor = "transparent";
  const wall = (fixedX: boolean) => {
    const point = (u: number, z: number) =>
      fixedX ? p(side, u, z) : p(u, front, z);
    for (let i = 0; i < (fixedX ? 1 : 2); i++) {
      const samples = Array.from({ length: 81 }, (_, j) => {
        const u = fixedX ? front + ((back - front) * j) / 80 : 400 * i + j * 5;
        const h = fixedX
          ? sectionAt(w, side, u)
          : sectionAt(w, !i && j === 80 ? 399.999999 : u, front);
        return { u, z: [h.surface, h.top, h.bed, 440] };
      });
      for (let k = 2; k >= 0; k--) {
        const row = (f: number) =>
          samples.map(({ u, z }) => point(u, z[k] + f * (z[k + 1] - z[k])));
        const poly = row(0).concat(row(1).reverse());
        path(poly, pigments[k], "#214440", 1);
        if (fixedX) path(poly, "#08292342", "");
        c.save();
        c.clip();
        if (k === 1) {
          for (let j = 1; j < 7; j++) path(row(j / 7), "", "#20474255", 1.2);
        } else {
          c.fillStyle = k ? "#cdede638" : "#82512770";
          for (let j = 0; j < (cam.light ? 200 : 1750); j++) {
            const x = (j * 279.67) % 900,
              y = (j * 138.53 + j * j * 0.27) % 600;
            c.fillRect(x, y, k ? 1.6 : 4, k ? 1.6 : 2);
          }
        }
        c.restore();
      }
    }
  };
  const station = w.basin.station;
  const wellStart = p(station, v.line, -elevation(v, station, v.line)),
    wellEnd = p(station, v.line, 440);
  function body(y: number, r: number, ghost = false) {
    const ring = Array.from({ length: 100 }, (_, j) => {
      const u = (j * Math.PI) / 50;
      return p(v.east + r * Math.cos(u), y, v.depth + r * Math.sin(u));
    });
    if (ghost) c.setLineDash([6, 5]);
    path(ring, ghost ? "" : pigments[3], "#ffe2b4", 2);
    if (!ghost)
      for (const d of [0.45, 0.78])
        path(
          ring.map(([x, z]) => {
            const [cx, cz] = p(v.east, y, v.depth);
            return [cx + (x - cx) * d, cz + (z - cz) * d];
          }),
          "",
          "#ffb77088",
          1,
        );
    c.setLineDash([]);
  }
  const sphere = v.shape === "sphere";
  if (cam.showBody && !sphere) {
    for (let j = 0; j <= 60; j++)
      body(back + ((front - back) * j) / 60, v.radius);
  } else if (cam.showBody && (v.north - front) * (south ? 1 : -1) >= 0) {
    const [x, y] = p(v.east, v.north, v.depth),
      r = v.radius * scale;
    const g = c.createRadialGradient(x - 0.35 * r, y - 0.45 * r, 0, x, y, r);
    g.addColorStop(0, "#ffd092");
    g.addColorStop(0.54, "#ce5825");
    g.addColorStop(1, "#812f20");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y, r, r * Math.hypot(s, t*cam.vertical), 0, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = cam.opacity / 100;
  wall(true);
  wall(false);
  const z = (x: number, y: number) => -elevation(v, x, y);
  const top = (x: number, y: number) => p(x, y, z(x, y));
  const rows = cam.light ? 16 : 40;
  const cols = rows * 2;
  for (let i = 0; i < rows; i++) {
    const y = back + ((front - back) * i) / rows,
      Y = y + (front - back) / rows;
    for (let j = 0; j < cols; j++) {
      const dx=800/cols, x = (west ? cols-1-j : j)*dx,
        X = x + dx;
      const light =
        72 -
        z(x, y) * 0.22 -
        (z(X, y) - z(x, y)) * 20 / dx +
        (z(x, y + 1) - z(x, y)) * 12;
      path(
        [top(x, y), top(X, y), top(X, Y), top(x, Y)],
        "hsl(89 22% " + light + "%)",
        undefined,
        1,
      );
    }
  }
  for (let j = 0; j <= 8; j++) {
    const x = 100 * j;
    path(
      Array.from({ length: 41 }, (_, i) =>
        top(x, front + ((back - front) * i) / 40),
      ),
      "",
      j === 4 ? "#733e2d" : "#2e504849",
      j === 4 ? 2 : 1,
    );
  }
  for (let y = 0; y <= 400; y += 50)
    if ((y - front) * (back - y) >= 0)
      path(
        Array.from({ length: 81 }, (_, i) => top(i * 10, y)),
        "",
        "#2e504849",
        1,
      );
  c.globalAlpha = 1;
  const r2 = v.radius ** 2 - (sphere ? (front - v.north) ** 2 : 0);
  if (cam.showBody && r2 > 0 && Math.abs(cos*t)>0.001) body(front, Math.sqrt(r2));
  path([wellStart, wellEnd], "", "#fcf5dc", 5);
  c.setLineDash([8, 4]);
  path([wellStart, wellEnd], "", "#172e28", 2.4);
  c.setLineDash([]);
  c.fillStyle = "#173c35";
  c.beginPath();
  c.arc(...wellStart, 6, 0, Math.PI * 2);
  c.fill();
  if(Math.abs(cos)>0.2) for (const x of [0, 400, 800]) {
    const [u, h] = p(x, front, 440);
    if(u>22 && u<878 && h<565) label(x + "", [u, h + 23]);
  }
  const arrow = (dx: number, dy: number, title: string) => {
    const x = 70 + 43 * dx,
      y = 65 + 43 * dy;
    path(
      [
        [70, 65],
        [x, y],
      ],
      "",
      "#184339",
      2,
    );
    label(title, [70 + 59 * dx, 70 + 59 * dy]);
  };
  arrow(cos, -sin, "E");
  arrow(-sin, -cos, "N");
  const bar = scale > 1.15 ? 50 : 100;
  path(
    [
      [870 - bar * scale, 565],
      [870, 565],
    ],
    "",
    "#184339",
    4,
  );
  label(bar+" " + m, [870 - bar * scale / 2, 553]);
}
