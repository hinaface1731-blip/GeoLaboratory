import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  current,
  readProject,
  restore,
  saveSnapshot,
  results,
  saveNotes,
} from "../src/projects/format.ts";
import { freshOre } from "../src/expeditions/state.ts";
import { base } from "../basin.ts";
import { initialVolume } from "../spatial.ts";
import { identify, X, Y, stretch, tilt } from "../src/visualization/outcrop.ts";
const entries = new Map([
  ["geolab-study/1", "keep"],
  ["completed", "01"],
]);
let fail = false;
Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (k) => entries.get(k) ?? null,
    removeItem: (k) => entries.delete(k),
    setItem: (k, v) => {
      if (fail && k === "geolab-acoustic/1") {
        fail = false;
        throw Error("quota");
      }
      entries.set(k, v);
    },
  },
});
const p = current();
assert.deepEqual(p.world, { basin: base, volume: initialVolume });
p.ore = freshOre(19);
p.basinReference = { ...base, station: 400 };
p.layers = {
  model: { rho: [100], h: [] },
  reference: { rho: [60], h: [] },
  array: "S",
};
p.qc = {
  settings: {
    rho: 100,
    array: "wenner",
    poor: false,
    noise: true,
    spike: true,
  },
  selected: 4,
  prediction: "R",
};
p.solution = { r: 12, h: 62 };
p.journal.notes = "Версия №1";
saveSnapshot(p);
p.world = structuredClone(p.world);
p.world.basin.station = 495;
restore(p);
const loaded = readProject(JSON.parse(JSON.stringify(current())));
assert.deepEqual(loaded.history, p.history);
assert.deepEqual(loaded.basinReference, p.basinReference);
assert.deepEqual(loaded.ore, p.ore);
assert.deepEqual(loaded.journal, p.journal);
assert.deepEqual(results(loaded), results(p));
assert.equal(results(p).line.length, 81);
assert.equal(results(loaded).ertQC.length, 22);
assert.equal(results(loaded).vesLayers.model_ohm_m.length, 25);
assert.equal(results(p).well[3].from, 200);
for (const [k, val] of [
  ["format", "geolab-project/2"],
  ["journal", {}],
  ["history", Array(21).fill(p.history[0])],
  ["units", "ft"],
  ["solution", { r: 0, h: 1 }],
  ["ore", {}],
  ["mt", { ...p.mt, seed: -1 }],
  ["world", null],
  ["qc", { ...p.qc, selected: -1 }],
  ["layers", { ...p.layers, model: { rho: [-2], h: [] } }],
]) {
  const snapshot = new Map(entries);
  assert.throws(() => restore({ ...p, [k]: val }));
  assert.deepEqual(entries, snapshot);
}
const before = new Map(entries);
fail = true;
assert.throws(
  () => restore({ ...p, world: { basin: base, volume: initialVolume } }),
  /quota/,
);
assert.deepEqual(before, entries);
assert.throws(() => saveNotes({ ...p.journal, title: "x".repeat(101) }));
for (const file of ["basin-cement", "equal-mass"]) {
  const raw = JSON.parse(readFileSync("examples/" + file + ".json", "utf-8"));
  const obj = readProject(raw);
  restore(obj);
  assert.deepEqual(current().world, obj.world);
  assert.equal(entries.get("geolab-study/1"), "keep");
  assert.equal(entries.get("completed"), "01");
}
for (let x = 0; x <= 800; x += 5) {
  const w = { ...p.world, basin: { ...base, station: x } };
  for (const a of results({ ...p, world: w, solution: null }).well) {
    const y = Y + tilt * x + (stretch * (a.top + a.bed)) / 2;
    assert.equal(identify(w, x, y), a.kind);
  }
}
assert.ok(X > 0);
console.log(
  "Project migrations, rollback, synthetic results and hit-testing across 161 wells passed",
);
