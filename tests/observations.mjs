import { parseObservations, headings, geometry } from "../observations.ts";
import { experiment, predict } from "../forward.ts";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
for (const [method, params] of [
  ["ert", [80, 15, 200]],
  ["tem", [80, 50, 10]],
  ["seismic", [35, 1200, 3400]],
]) {
  const r = experiment({ method, params, noise: 2, seed: 8 }, false);
  const header = headings(method);
  const grid = geometry(method);
  const values = grid.map((x, i) => [...x, r.observed[i], r.sigma[i]]);
  const csv = [header, ...values].map((row) => row.join(",")).join("\n");
  if (process.env.GENERATE)
    writeFileSync("examples/" + method + "-survey.csv", csv + "\n");
  const ordered = [header, ...values.slice().reverse()]
    .map((v) => v.slice().reverse().join(","))
    .join("\r\n");
  assert.deepEqual(parseObservations(ordered, method), {
    observed: r.observed,
    sigma: r.sigma,
  });
  assert.throws(
    () => parseObservations(csv + "\n" + values[0].join(","), method),
    /repeat/,
  );
  for (const bad of ["NaN", "=10+1", "Infinity", "1e999", "1/2", "-1", "", "0"])
    assert.throws(() =>
      parseObservations(
        [header, ...values.slice(1), [...grid[0], 2, bad]].join("\n"),
        method,
      ),
    );
  assert.throws(
    () => parseObservations(csv.slice(0, csv.lastIndexOf("\n")), method),
    /incomplete/,
  );
  assert.throws(
    () => parseObservations(csv.replace(header[0], "foo"), method),
    /header/,
  );
  assert.throws(
    () =>
      parseObservations(
        csv.replace("\n" + grid[0][0] + ",", "\n23456,"),
        method,
      ),
    /geometry/,
  );
  assert.throws(() => parseObservations("1".repeat(65537), method), /size/);
  if (method === "tem") {
    const test = experiment(
      { method, params: [10, 50, 10], seed: 0, noise: 0 },
      true,
      undefined,
      parseObservations(csv, method),
    );
    assert.deepEqual(test.observed, r.observed);
    assert.deepEqual(test.fits[0].params, params);
    assert.notDeepEqual(test.observed, predict(method, params));
  }
}
console.log("Import passed");
