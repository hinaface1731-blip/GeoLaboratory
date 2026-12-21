import assert from "node:assert/strict";
import ref from "./deep.json" with { type: "json" };
import { base } from "../basin.ts";
import { initialVolume, borehole, parseVolume } from "../spatial.ts";
import { deepProfile } from "../deepProfile.ts";
import { wenner } from "../forward.ts";
const w = {
  basin: { ...base, station: 400 },
  volume: { ...initialVolume, shape: "cylinder" },
};
assert.throws(() => deepProfile({ ...w, volume: initialVolume }));
assert.throws(() => deepProfile({ ...w, volume: { ...w.volume, line: 210 } }));
assert.throws(() => parseVolume({ ...w.volume, bodyRho: 1 }));
const { bodyRho, ...old } = w.volume;
assert.equal(parseVolume(old).bodyRho, 50);
assert.equal(
  borehole({ ...w, basin: { ...base, station: 495 } }).intervals[3].rho,
  bodyRho,
);
assert.equal(ref.length, 22);
for (const fine of [false, true]) {
  const survey = deepProfile(w, fine);
  let error = 0,
    difference = 0;
  for (const [a, n, host, full] of ref) {
    const row = survey[wenner.findIndex((d) => d.a === a && d.n === n)];
    error = Math.max(
      error,
      Math.abs(row.full / full - 1) * 100,
      Math.abs(row.host / host - 1) * 100,
    );
    difference = Math.max(
      difference,
      Math.abs(row.delta - 100 * (full / host - 1)),
    );
  }
  console.log(
    fine ? "6.25 m" : "12.5 m",
    "max error percent",
    error,
    "delta error pp",
    difference,
  );
  assert.ok(error < (fine ? 2 : 5) && difference < (fine ? 0.2 : 0.5));
}
const nullModel = deepProfile(
  { ...w, volume: { ...w.volume, bodyRho: 850 } },
  false,
);
assert.ok(nullModel.every((r) => r.full === r.host && r.delta === 0));
