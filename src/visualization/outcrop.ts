import {
  sectionAt,
  elevation,
  borehole,
  intersection,
  type World,
} from "../../spatial.ts";

export type Property = "rock" | "density" | "rho";
export const pigments = ["#dbac6c", "#55b2ad", "#305952", "#e47239"];
export const X = 54,
  Y = 166,
  tilt = 0.12,
  stretch = 0.88;
export const width = 1024,
  height = 688;
type Point = [number, number];
export function colour(w: World, key: Property, k: number) {
  if (key === "rock") return pigments[k];
  const a = borehole({ ...w, basin: { ...w.basin, station: w.volume.east } });
  const rock = a.intervals[k];
  const value = rock
    ? rock[key]
    : key === "density"
      ? 2700 + w.volume.contrast
      : w.volume.bodyRho;
  const f =
    key === "density"
      ? (value - 300) / 4200
      : Math.log10(value / 10) / Math.log10(500);
  // Piecewise linear approximation to Viridis in sRGB.
  const stops = [
    [68, 1, 84],
    [59, 82, 139],
    [33, 145, 140],
    [94, 201, 98],
    [253, 231, 37],
  ];
  const u = Math.min(4, Math.max(0, 4 * f)),
    i = Math.min(3, Math.floor(u));
  return (
    "rgb(" +
    stops[i]
      .map((x, j) => Math.round(x + (stops[i + 1][j] - x) * (u - i)))
      .join(",") +
    ")"
  );
}
export function identify(w: World, x: number, y: number) {
  const z = (y - Y - tilt * x) / stretch;
  const { surface, top, bed } = sectionAt(w, x, w.volume.line);
  const hit = intersection(w.volume, x, w.volume.line);
  return z < surface || z > 440
    ? null
    : z < top
      ? 0
      : z < bed
        ? 1
        : hit && z >= hit.top && z <= hit.bed
          ? 3
          : 2;
}

// An oblique section. Only the terrain behind the section is projected.
// The front face is an affine transform, also used to locate the pointer.
export function outcrop(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  w: World,
  key: Property,
  showBody = true,
  preview = false,
) {
  const ctx = canvas.getContext("2d")!,
    v = w.volume;
  const scale = canvas.width / width;
  const n = v.line,
    sign = 1,
    span = Math.min(200, 400 - n);
  const p = (x: number, d: number, z: number): Point => [
    X + x + d * 0.72,
    Y + tilt * x - d * 0.48 + stretch * z,
  ];
  const path = (line: Point[], fill = "", stroke = "", weight = 1) => {
    ctx.beginPath();
    for (const [x, y] of line) ctx.lineTo(x, y);
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  };
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  let seed = 119;
  function noise() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const colors = pigments.map((_, k) => colour(w, key, k));
  const wall = (side: boolean, start: number) => {
    const samples = Array.from({ length: 101 }, (_, i) => {
      const x = side ? 800 : start + i * 4,
        d = side ? (span * i) / 100 : 0;
      const a = sectionAt(
        w,
        !side && !start && i === 100 ? 399.999999 : x,
        n + sign * d,
      );
      return [a.surface, a.top, a.bed, 440].map((z) => p(x, d, z));
    });
    for (const k of [2, 1, 0]) {
      const row = (t: number): Point[] =>
        samples.map((r) => [r[k][0], r[k][1] * (1 - t) + r[k + 1][1] * t]);
      path([...row(0), ...row(1).reverse()], colors[k], "#1f382c", 1);
      ctx.save();
      ctx.clip();
      // Stippled cover, bed-parallel sandstone strokes, foliated basement.
      if (k === 2) {
        const u = side ? 854 : X + start;
        for (let i = 0; i < (preview ? 60 : 3300); i++) {
          const x = u + noise() * (side ? 145 : 400),
            y = 90 + noise() * 590;
          const angle = side ? -0.6 : 0.65 + 0.48 * Math.sin(x / 70 + y / 85);
          const length = 3 + noise() ** 3 * 44;
          const dx = Math.cos(angle) * length,
            dy = Math.sin(angle) * length;
          path(
            [
              [x, y],
              [x + dx * 0.5, y + dy * 0.43],
              [x + dx, y + dy],
            ],
            "",
            i % 4 ? "#ebdfb02b" : "#061c1f59",
            noise() * 2,
          );
        }
      } else {
        for (let i = 1; i < 9; i++)
          path(row(i / 9), "", i % 3 ? "#1e453b60" : "#fff4c183", 1.2);
        ctx.fillStyle = "#13252688";
        for (let i = 0; i < (preview ? 0 : 4500); i++)
          ctx.fillRect(noise() * 1024, noise() * 420, noise() * 2.5 + 0.7, 1.3);
      }
      if (side) {
        ctx.fillStyle = "#09292669";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();
    }
  };
  if (span) wall(true, 0);
  wall(false, 0);
  wall(false, 400);
  const r2 = v.radius ** 2 - (v.shape === "sphere" ? (n - v.north) ** 2 : 0);
  if (showBody && r2 > 0) {
    const radius = Math.sqrt(r2);
    ctx.save();
    ctx.translate(...p(v.east, 0, v.depth));
    ctx.transform(1, tilt, 0, stretch, 0, 0);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.fillStyle = colors[3];
    ctx.fill();
    ctx.strokeStyle = "#ffda91";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.clip();
    for (let i = 0; i < (preview ? 40 : 680); i++) {
      const x = noise() * 150 - 75,
        y = noise() * 150 - 75,
        a = noise() * 16;
      path(
        [
          [x, y],
          [x + a, y - 4],
          [x + a * 0.45, y + a],
        ],
        i % 2 ? "#611b0d45" : "#fff6b04d",
      );
    }
    ctx.restore();
  }
  // Vertical discontinuity is confined to the displaced package.
  if (w.basin.offset) {
    const a = sectionAt(w, 400, n),
      b = sectionAt(w, 399.99999, n);
    path(
      [p(400, 0, Math.min(a.top, b.top)), p(400, 0, Math.max(a.bed, b.bed))],
      "",
      "#372d26",
      4,
    );
  }
  // Painted from the far boundary. Contours at 5 m, shade from finite slopes.
  const pigmentsByHeight = new Map<number, string>();
  const rowAt = (y: number) =>
    Float64Array.from({ length: 402 }, (_, i) => elevation(v, i * 2, y));
  // Keep the contact geometry exact while the worker refines the surface.
  if (preview) {
    for (let d = span; d > 0; d -= 10) {
      const edge = (y: number) =>
        Array.from({ length: 81 }, (_, i) =>
          p(10 * i, y, -elevation(v, i * 10, n + y)),
        );
      path(
        [...edge(d), ...edge(Math.max(0, d - 10)).reverse()],
        "#b3c6a6",
        "#b3c6a6",
        1,
      );
    }
  } else {
    let far = rowAt(n + span + 1);
    for (let d = span; d >= 0; d -= 1) {
      const y = n + sign * d,
        row = rowAt(y);
      for (let x = 0; x <= 800; x += 2) {
        const h = row[x / 2],
          dx = row[x / 2 + 1] - h,
          dy = far[x / 2] - h;
        const [u, q] = p(x, d, -h);
        const contour =
          Math.floor(h / 5) !== Math.floor((h + dy) / 5) ||
          Math.floor(h / 5) !== Math.floor((h + dx) / 5);
        const light = Math.max(
          22,
          Math.min(
            89,
            65 + dx * 40 + dy * 21 + noise() * 9 - (contour ? 23 : 0),
          ),
        );
        const hue = Math.round(92 + h * 0.75),
          level = Math.round(light),
          index = hue * 100 + level;
        let color = pigmentsByHeight.get(index);
        if (!color) {
          color = `hsl(${hue} 23% ${level}%)`;
          pigmentsByHeight.set(index, color);
        }
        ctx.fillStyle = color;
        ctx.fillRect(u - 1, q - 1, 3, 2.1);
      }
      far = row;
    }
  }
  for (let x = 0; x <= 800; x += 100) {
    path(
      Array.from({ length: span + 1 }, (_, d) =>
        p(x, d, -elevation(v, x, n + sign * d)),
      ),
      "",
      "#173d3480",
      1,
    );
  }
  for (let d = 0; d <= span; d += 50) {
    path(
      Array.from({ length: 201 }, (_, i) =>
        p(i * 4, d, -elevation(v, i * 4, n + sign * d)),
      ),
      "",
      d ? "#173d3480" : "#183d34",
      d ? 1 : 2,
    );
  }
  for (let x = 0; x <= 800; x += 50) {
    ctx.beginPath();
    ctx.arc(...p(x, 0, -elevation(v, x, n)), 4.4, 0, Math.PI * 2);
    ctx.fillStyle = "#163a33";
    ctx.fill();
    ctx.strokeStyle = "#fff9dc";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  if (preview) return;
  // Seeded grain only on the block. The well, annotation and chart stay sharp.
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < img.data.length; i += 4)
    if (img.data[i + 3]) {
      const offset = (noise() - 0.5) * 27;
      for (let j = 0; j < 3; j++) img.data[i + j] += offset;
    }
  ctx.putImageData(img, 0, 0);
}
