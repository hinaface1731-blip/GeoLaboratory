import assert from "node:assert/strict";
import { base } from "../basin.ts";
import { initialVolume } from "../spatial.ts";
import {
  synthetic,
  acousticBounds,
  velocities,
  ricker,
  reflectivity,
  dt,
} from "../acoustic.ts";
const w = {
  basin: { ...base, station: 495, fold: 0, offset: 0, erosion: 0 },
  volume: initialVolume,
};
const a = { ...velocities, cover: 2000, frequency: 100 };
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-12, [x, y].join(" vs "));
close(ricker(0, 25), 1);
close(ricker(1 / (Math.sqrt(2) * Math.PI * 35), 35), 0);
close(ricker(-0.032, 35), ricker(0.032, 35));
close(reflectivity(4, 8), 1 / 3);
close(reflectivity(8, 4), -1 / 3);
assert.throws(() => reflectivity(0, 0));
const { events, trace, layers } = synthetic(w, a);
assert.equal(events.length, 4);
close(events[0].time, 0.022);
close(trace[44], events[0].coefficient);
close(events[3].time - events[2].time, 280 / a.source);
close(events[2].coefficient, -events[3].coefficient);
for (let i = 0; i < trace.length; i++) {
  const expected = events.reduce((sum, e) => {
    const x = 100 * Math.PI * (i * dt - e.time);
    return sum + e.coefficient * (1 - 2 * x * x) * Math.exp(-x * x);
  }, 0);
  close(trace[i], expected);
}
const faster = synthetic(w, { ...a, cover: 2200 });
close(faster.events[0].time, 0.02);
assert.ok(
  synthetic({ ...w, basin: { ...w.basin, cement: 15 } }, a).layers[1].vp >
    layers[1].vp,
);
assert.throws(() => synthetic(w, { ...a, frequency: 0 }));
const slow = Object.fromEntries(
  Object.entries(acousticBounds).map(([k, row]) => [k, row[0]]),
);
for (const line of [0, 200, 400])
  for (const plunge of [-20, 20]) {
    const result = synthetic(
      {
        ...w,
        basin: { ...w.basin, cement: 1, offset: 45, fold: 14, thickness: 85 },
        volume: {
          ...initialVolume,
          line,
          plunge,
          depth: 350,
          radius: 75,
          shape: "cylinder",
          relief: 80,
        },
      },
      slow,
    );
    assert.ok(result.events.at(-1).time < 0.6);
  }
console.log(
  "Acoustic impedance, two-way times, Ricker samples and polarity passed",
);
