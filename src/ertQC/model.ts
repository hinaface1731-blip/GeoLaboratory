import { electrodes, type Layout } from "../../specimen.ts";
import { wenner } from "../../forward.ts";

export const arrays = ["wenner", "schlumberger", "dipole"] as const;
export type ArrayName = (typeof arrays)[number];
export type Setup = {
  array: ArrayName;
  poor: boolean;
  noise: boolean;
  spike: boolean;
  rho: number;
};
export const initial: Setup = {
  array: "wenner",
  poor: true,
  noise: false,
  spike: false,
  rho: 100,
};
export const limit = 5;
const pitch = 10;
export const badX = 40;

// The row number is an acquisition level. It does not represent an investigation depth.
function survey(array: ArrayName) {
  if (array === "wenner")
    return wenner.map(({ a, n }) => ({
      n,
      A: a,
      M: a + n,
      N: a + 2 * n,
      B: a + 3 * n,
    }));
  return Array.from({ length: 4 }, (_, i) => {
    const n = i + 1;
    const span = array === "schlumberger" ? 2 * n + 1 : n + 2;
    return Array.from({ length: 13 - span }, (_, a) =>
      array === "schlumberger"
        ? { n, A: a, M: a + n, N: a + n + 1, B: a + span }
        : { n, A: a, M: a + n + 1, N: a + n + 2, B: a + 1 },
    );
  }).flat();
}

export function reciprocal(q: Layout): Layout {
  return { A: q.M, B: q.N, M: q.A, N: q.B };
}

function read(q: Layout, s: Setup, offset: number) {
  // Effective two-terminal load at the current source. The receiver is ideal.
  const loaded = s.poor && (q.A === badX || q.B === badX);
  const current = Math.min(0.02, 48 / (loaded ? 48000 : 2000));
  const { factor, delta } = electrodes(q, s.rho, current);
  const voltage = delta + offset;
  const r = voltage / current;
  return { current, voltage, r, apparent: factor * r, factor, loaded };
}

export function acquire(s: Setup) {
  if (
    !arrays.includes(s.array) ||
    ![50, 100, 200].includes(s.rho) ||
    ![s.poor, s.spike, s.noise].every((v) => typeof v === "boolean")
  )
    throw RangeError("ERT QC parameters");
  return survey(s.array).map(({ n, A, B, M, N }, i) => {
    const q = { A: A * pitch, B: B * pitch, M: M * pitch, N: N * pitch };
    const pulse = s.spike && i === 4;
    // Controlled opposing voltage offsets. A fixed event is added to one record.
    const u = s.noise ? 0.00015 : 0;
    const direct = read(q, s, u + (pulse ? 0.02 : 0));
    const inverse = read(reciprocal(q), s, -u);
    const sum = Math.abs(direct.r) + Math.abs(inverse.r);
    const error =
      sum === 0 ? null : (200 * Math.abs(direct.r - inverse.r)) / sum;
    const mid = ((Math.min(A, B, M, N) + Math.max(A, B, M, N)) * pitch) / 2;
    return {
      n,
      q,
      mid,
      direct,
      inverse,
      error,
      flag: error === null || error > limit,
      pulse,
    };
  });
}
