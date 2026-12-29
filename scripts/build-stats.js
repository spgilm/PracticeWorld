"use strict";
/**
 * Counts what PracticeWorld contains and how it is tested, for the About page, the case study and
 * "How it's built" notes. Deterministic: the same source gives the same numbers.
 */
const fs = require("node:fs");
const path = require("node:path");

/** How many files there are, and the numbers of a real run. */
const filesIn = (dir, filter) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter(filter).length : 0);
/**
 * Tests that ran and passed in one run in GitHub Actions, from its logs. Counting the calls in the source gives far too few, because
 * many tests repeat for every story, course or screen. The pages say "more than", rounded down, so it stays true as tests are added.
 */
const ran = require("./test-counts.json");
/** "More than 350" stays true for longer than "362", so counts are rounded down to fifty. */
const atLeast = n => Math.floor(n / 50) * 50;

/** Counts what the app contains and how it is tested, reading the source files under `root`. */
function collect(root) {
  /** Loads a file of the app, or gives null when it isn't there. */
  const want = file => {
    try {
      return require(path.join(root, file));
    } catch {
      return null;
    }
  };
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
    unitTests: atLeast(ran.unit),
    unitTestFiles: filesIn(path.join(root, "tests"), f => f.endsWith(".test.js")),
    browserTests: atLeast(ran.browser),
    browserTestFiles: filesIn(path.join(root, "browser-tests"), f => f.endsWith(".spec.js")),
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
module.exports = { collect, ran, atLeast };
if (require.main === module) console.log(JSON.stringify(collect(path.resolve(__dirname, "..")), null, 2));
