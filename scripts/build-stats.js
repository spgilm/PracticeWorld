"use strict";
/**
 * Counts what PracticeWorld contains and how it is tested, for the About page, the case study and
 * "How it's built" notes. Deterministic: the same source gives the same numbers.
 */
const fs = require("node:fs");
const path = require("node:path");

const countIn = (dir, filter, pattern) => {
  if (!fs.existsSync(dir)) return { files: 0, tests: 0 };
  const files = fs.readdirSync(dir).filter(filter).sort();
  const tests = files.reduce((sum, f) => sum + (fs.readFileSync(path.join(dir, f), "utf8").match(pattern) || []).length, 0);
  return { files: files.length, tests };
};
/** One test call per match: test("...", test('...', test(`...`. */
const TEST_CALL = /(^|[^.\w])test\(\s*["'`]/gm;

function collect(root) {
  const want = file => {
    try {
      return require(path.join(root, file));
    } catch {
      return null;
    }
  };
  const unit = countIn(path.join(root, "tests"), f => f.endsWith(".js"), TEST_CALL);
  const browser = countIn(path.join(root, "browser-tests"), f => f.endsWith(".spec.js"), TEST_CALL);
  const src = fs.existsSync(path.join(root, "src"))
    ? fs
        .readdirSync(path.join(root, "src"))
        .filter(f => f.endsWith(".js"))
        .sort()
    : [];
  const lines = src.reduce((n, f) => n + fs.readFileSync(path.join(root, "src", f), "utf8").split("\n").length, 0);
  const day = want("src/day.js"),
    jobs = want("src/job-community.js"),
    academy = want("src/staff-academy.js"),
    voice = want("src/dialogue-index.js");
  return {
    unitTests: unit.tests,
    unitTestFiles: unit.files,
    browserTests: browser.tests,
    browserTestFiles: browser.files,
    browsers: ["Chromium", "WebKit"],
    sourceFiles: src.length,
    sourceLines: lines,
    stories: jobs ? jobs.stories.length : 0,
    activities: day ? day.library.length : 0,
    courses: academy ? academy.courses.length : 0,
    states: academy ? Object.keys(academy.states) : [],
    staffLanguages: ["English", "Español", "Português", "Kreyòl ayisyen"],
    recordedLines: voice ? Object.keys(voice.index).length : 0
  };
}
module.exports = { collect, TEST_CALL };
if (require.main === module) console.log(JSON.stringify(collect(path.resolve(__dirname, "..")), null, 2));
