import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { topics, exercise } from "../curriculum.ts";
import {
  assignment,
  response,
  questions,
  review,
  csv,
} from "../src/education/teacherData.ts";
import { freshOre, acquire, oreReport } from "../src/expeditions/state.ts";
const t = (ru, en) => en;
const tasks = assignment({
  format: "geolab-assignment/1",
  labs: topics.map((d) => d.id),
  seed: 9999,
  paired: true,
});
const q = questions(tasks);
assert.equal(q.length, 96);
for (let i = 0; i < 96; i += 2) {
  assert.notEqual(q[i].task, q[i + 1].task);
  assert.ok(Number.isFinite(q[i].answer));
}
assert.throws(() => assignment({ ...tasks, labs: ["dip", "dip"] }));
assert.throws(() => assignment({ ...tasks, seed: -1 }));
assert.throws(() => response({ assignment: tasks, values: [] }));
assert.ok(csv([[" -1", " =CMD"]]).includes("' =CMD"));
const exam = {
  format: "geolab-exam/1",
  seed: 15,
  total: 500,
  report: [
    "sampling",
    "dip",
    "archie",
    "moveout",
    "sphere",
    "misfit",
    "fourier",
    "joint",
  ].map((id) => {
    const e = exercise(
      topics.find((d) => d.id === id),
      15,
    );
    return {
      id,
      task: e.task,
      input: String(e.answer),
      choice: "x",
      reason: false,
    };
  }),
};
assert.equal(review(exam, t).earned, 8);
const edited = structuredClone(exam);
edited.report[0].reason = true;
assert.equal(review(edited, t).earned, 8);
edited.report[0].choice = "An independent benchmark";
edited.report[1].choice = "В более крутом пласте";
assert.equal(review(edited, t).earned, 10);
const ore = acquire({
  ...freshOre(),
  plan: [
    { m: 0, p: 0 },
    { m: 1, p: 0 },
  ],
});
const final = oreReport({
  ...ore,
  stage: "report",
  quality: "none",
  reason: "Insufficient data",
  uncertainty: "location",
});
assert.equal(review({ ...final, total: -1 }, t).earned, final.total);
const offline = process.env.TEACHER_HTML;
const url = offline
  ? "http://127.0.0.1/GeoLab.html"
  : (process.env.TEACHER_URL ?? "http://127.0.0.1:5173/");
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 850 } });
  const errors = [];
  p.setDefaultTimeout(5000);
  p.on("pageerror", (err) => errors.push(err.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const serialize = (data) => ({
    name: "student.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data)),
  });
  const download = async (id) => {
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.click("#teacher" + id),
    ]);
    return readFile(await file.path(), "utf8");
  };
  const snap = async (name) => {
    await p.evaluate(() => document.fonts.ready);
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.TEACHER_SHOTS)
      await p.screenshot({
        path: process.env.TEACHER_SHOTS + "/teacher" + name + ".png",
        fullPage: true,
      });
  };
  if (offline) {
    const body = await readFile(offline);
    await p.route(url, (route) =>
      route.fulfill({ body, contentType: "text/html; charset=utf-8" }),
    );
    await p.context().setOffline(true);
  }
  await p.goto(url.split("#")[0] + "#teacher", { timeout: 30000 });
  await p.waitForSelector("#teacherSeed");
  await snap("");
  await p.fill("#teacherSeed", "-1");
  assert.equal(await p.isDisabled("#teacherExport"), true);
  await p.fill("#teacherSeed", "35");
  await p.selectOption("#teacherLevel", { index: 1 });
  await p.click("#teacherPicker summary");
  await p.check('[name=lab][value="sampling"]');
  await p.click("#teacherPicker summary");
  const a = assignment(JSON.parse(await download("Export")));
  assert.equal(a.labs.length, 4);
  assert.equal(a.paired, true);
  await p.setInputFiles("#teacherImport", serialize(a));
  await p.fill('[name="student"]', "=test");
  const items = questions(a);
  for (const [i, it] of items.entries())
    await p.fill('[name="v' + i + '"]', String(it.answer));
  await p.fill('[name="conclusion"]', "<img src=x> synthetic result");
  await p.reload();
  await p.click("#teacherGrade");
  assert.match(await p.innerText("#teacherScore"), /8 \/ 8/);
  const r = response(JSON.parse(await download("Report")));
  await p.fill('[name="v0"]', "bad");
  assert.ok(await p.isHidden("#teacherReport"));
  await p.click("#teacherBack");
  await p.setInputFiles("#teacherImport", [
    serialize(r),
    serialize(exam),
    serialize(final),
  ]);
  await p.waitForSelector("#teacherBook details:nth-of-type(3)");
  await p.click("#teacherBook details:first-of-type summary");
  assert.equal(await p.locator("#teacherBook img").count(), 0);
  await p.fill("#teacherBook textarea", 'Explain, "more"');
  await p.click("#lang");
  await p.setViewportSize({ width: 320, height: 568 });
  await snap("320");
  await p.click("#teacherBook details:first-of-type summary");
  await snap("Review");
  const table = await download("CSV");
  assert.match(table, /'=test/);
  assert.ok(table.includes('Explain, ""more""'));
  await p.setInputFiles("#teacherImport", [
    serialize(r),
    serialize({ invalid: true }),
  ]);
  await p.waitForFunction(() =>
    document.querySelector("#teacherStatus").textContent.includes("JSON"),
  );
  assert.equal(await p.locator("#teacherBook details").count(), 3);
  assert.deepEqual(errors, []);
  console.log(
    "Teacher: 48 paired exercises, assignment, reload, review, ore, exam, CSV and bad import passed",
    url,
  );
} finally {
  await b.close();
}
