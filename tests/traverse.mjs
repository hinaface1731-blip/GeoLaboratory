import { base } from "../basin.ts";
import { compareProfile } from "../traverse.ts";
import { wenner } from "../forward.ts";
import ref from "./traverse.json" with { type: "json" };
import assert from "node:assert/strict";
const flat = compareProfile({ ...base, fold: 0, offset: 0, erosion: 0 });
const at = compareProfile({ ...base, station: 400 });
const error = Math.max(...flat.map((r) => Math.abs(r.difference)));
const relative = Math.max(
  ...ref.map(([a, n, v]) =>
    Math.abs(at[wenner.findIndex((d) => d.a === a && d.n === n)].full / v - 1),
  ),
);
console.log("Flat vs 1D, %", error, "Fault vs pyGIMLi, %", 100 * relative);
console.log(at.at(-1));
assert.ok(error < 2);
assert.ok(relative < 0.05);
assert.deepEqual(
  compareProfile({ ...base, station: 0 }).map((r) => r.x),
  compareProfile({ ...base, station: 60 }).map((r) => r.x),
);
assert.notDeepEqual(
  compareProfile({ ...base, station: 400, brine: 70 }).map((r) => r.full),
  at.map((r) => r.full),
);
