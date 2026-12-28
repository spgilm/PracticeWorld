/**
 * build-notes.js — "How it's built" notes: short callouts that explain the engineering behind a
 * screen, each pointing at its source file and tests. {name} placeholders are filled from
 * build-stats.json when it is available.
 */
const buildNotes = (() => {
  const REPO = "https://github.com/spgilm/PracticeWorld/blob/main/";
  const notes = [
    {
      id: "now",
      selector: ".now-strip, .vs-now",
      text: "The Now card reads the saved day and shows the first step not done yet. Saved days are checked on load, so a damaged save falls back to the starter day instead of breaking.",
      files: ["src/day.js", "src/ui-day.js"],
      tests: ["tests/day.test.js", "browser-tests/day.spec.js"]
    },
    {
      id: "pages",
      selector: ".page-tiles",
      text: "Each page shows four pictures, the most used first, and the rest under See more. The order is counted on this device only and worked out when the app opens, so nothing moves while someone is looking.",
      files: ["src/ui-pages.js", "src/most-used.js", "src/topics.js"],
      tests: ["browser-tests/pages.spec.js"]
    },
    {
      id: "guide",
      selector: ".guide-card",
      text: "Gus's tips rotate so none repeats until you've seen them all, and new-feature tips come first. Hide him once and he stays hidden.",
      files: ["src/guide.js", "src/ui-guide.js"],
      tests: ["tests/upgrade-phase1.test.js", "browser-tests/upgrade-phase1.spec.js"]
    },
    {
      id: "audio",
      selector: '[aria-label="Optional audio tools"]',
      text: "{recordedLines} recorded lines load only when a character first speaks, from a CDN pinned to the live commit, with the site as fallback. Speech synthesis covers everything else.",
      files: ["src/loader.js", "src/dialogue-bank.js", "src/audio.js"],
      tests: ["tests/loader.test.js", "browser-tests/dialogue-audit.spec.js"]
    },
    {
      id: "stories",
      selector: "dialog.skills-practice > .audio-tools-header",
      text: "{stories} stories run on one small engine. A test walks every path of every story and checks that each one reaches an ending with feedback.",
      files: ["src/engine.js", "src/job-community.js", "src/ui-job-community.js"],
      tests: ["tests/job-community.test.js", "browser-tests/job-community.spec.js"]
    },
    {
      id: "academy",
      selector: "dialog.staff-academy > .audio-tools-header",
      text: "{courses} courses are data, not code. Staff text can switch language while player screens stay English, and a test fails if any sentence is missing a translation.",
      files: ["src/staff-academy.js", "src/ui-staff-academy.js", "src/i18n.js"],
      tests: ["tests/staff-academy.test.js", "tests/staff-language.test.js"]
    },
    {
      id: "dialogs",
      selector: "dialog.front-door > .audio-tools-header",
      text: "This is a native dialog: focus moves inside, Escape closes it, and focus goes back to where you were.",
      files: ["src/ui-front-door.js", "src/ui-day.js"],
      tests: ["browser-tests/upgrade-phase1.spec.js"]
    },
    {
      id: "offline",
      selector: "footer",
      needs: "service-worker",
      text: "After the first visit the app opens offline: a service worker saves the core files at once and the rest when the page is idle, then checks the network first.",
      files: ["sw.js", "src/pwa.js"],
      tests: ["browser-tests/phase1.spec.js"]
    },
    {
      id: "tests",
      selector: "footer",
      text: "Every change runs more than {unitTests} unit tests and {browserTests} browser tests in GitHub Actions; the live site only updates when they pass.",
      files: [".github/workflows/test.yml", "scripts/build.js"],
      tests: ["tests/build.test.js"]
    }
  ];
  /** Fills {name} placeholders; unknown names become "many" so a note never shows a raw brace. */
  function fill(text, stats = {}) {
    /** Each {name}: a count of the list, a number written with commas, or "many". */
    const out = text.replace(/\{(\w+)\}/g, (m, key) => {
      const v = stats[key];
      return Array.isArray(v) ? String(v.length) : Number.isFinite(v) ? v.toLocaleString("en-US") : "many";
    });
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  const link = path => REPO + path;
  return { REPO, notes, fill, link };
})();
if (typeof module === "object" && module.exports) module.exports = buildNotes;
else globalThis.buildNotes = buildNotes;
