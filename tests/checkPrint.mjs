import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { basics } from "../foundations.ts";
import { exercise, assess } from "../curriculum.ts";
for (const lang of ["ru", "en"]) {
  const text = execFileSync(
    "pdftotext",
    ["-layout", "dist/plates/Foundations-" + lang + ".pdf", "-"],
    { encoding: "utf8" },
  );
  assert.doesNotMatch(text, /undefined|NaN|�/);
  const pages = text.split("\f").filter((x) => x.trim());
  assert.equal(pages.length, 32);
  const read = (str) =>
    Number(str.replaceAll(/\s/g, "").replaceAll(",", lang === "ru" ? "." : ""));
  const pairs = (page) =>
    page
      .split("\n")
      .filter((line) => line.includes("→") && line.includes("≈"))
      .map((line) => {
        const match = line.match(/=\s*([0-9., ]+).*→.*≈\s*([0-9., ]+)/);
        assert.ok(match, line);
        return [read(match[1]), read(match[2])];
      });
  for (const [i, u] of basics.entries()) {
    const worksheet = pages[i + 2];
    assert.ok(worksheet.includes("#study-" + u.id + "~19"));
    const examples = pairs(worksheet);
    assert.equal(examples.length, 1);
    const [[x, y]] = examples;
    assert.equal(x, u.start);
    assert.equal(assess(String(y), u.d.calc(x)), "correct");
    const keys = pairs(pages[26 + Math.floor(i / 4)]);
    assert.equal(keys.length, 4);
    const [v, z] = keys[i % 4],
      e = exercise(u.d, 19);
    assert.equal(v, e.task);
    assert.equal(assess(String(z), e.answer), "correct");
    const assignment = worksheet
      .split("\n")
      .find(
        (s) =>
          s.includes("→") && s.includes(lang === "ru" ? "найдите" : "find"),
      );
    assert.ok(assignment, u.id);
    assert.equal(read(assignment.match(/=\s*([0-9., ]+)/)[1]), e.task);
  }
  console.log(
    lang,
    "32 PDF pages, 24 examples, assignments and solutions match online variant 19",
  );
}
