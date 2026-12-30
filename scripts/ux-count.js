"use strict";
/**
 * Counts how much each screen asks of someone, on a phone and on a laptop: how many choices there are, how many of them show
 * before scrolling, how many screens long the page is and how many words it has. Runs in the Screenshots workflow ("Count the
 * choices on every screen"). The numbers are for docs/UX_EVALUATION.md, to compare one layout with the next.
 */
const fs = require("node:fs"),
  path = require("node:path");
const { chromium } = require("@playwright/test");
const routes = require("../browser-tests/routes.js");
const out = process.argv[2] || "screens-report";
const looks = [
  { name: "phone", width: 390, height: 844 },
  { name: "laptop", width: 1280, height: 800 }
];

/** What is on the screen in use: the window on top, or the whole page. Runs in the page. */
function count() {
  const dialog = [...document.querySelectorAll("dialog[open]")].pop(),
    root = dialog || document.body,
    scroller = dialog || document.scrollingElement;
  /** Whether someone can see it. */
  const shows = n => n.checkVisibility?.({ visibilityProperty: true }) !== false && n.getClientRects().length > 0 && !n.closest("[hidden]");
  const controls = [...root.querySelectorAll("button,a[href],select,summary,input:not([type=hidden]),textarea")].filter(
    n => shows(n) && !n.disabled && !n.closest(".sticker-card,.skip-practice")
  );
  const bottom = innerHeight;
  const first = controls.filter(n => {
    const r = n.getBoundingClientRect();
    return r.top >= 0 && r.top < bottom - 20 && r.width > 1;
  });
  const words = (root.innerText || "").trim().split(/\s+/).length;
  return {
    choices: controls.length,
    first: first.length,
    screens: Math.round((scroller.scrollHeight / (dialog ? dialog.clientHeight : innerHeight)) * 10) / 10,
    words
  };
}

(async () => {
  const browser = await chromium.launch(),
    rows = {};
  // A phone and a laptop.
  for (const look of looks) {
    const page = await (
      await browser.newContext({ viewport: { width: look.width, height: look.height }, reducedMotion: "reduce" })
    ).newPage();
    await page.goto("http://127.0.0.1:8000/");
    // Every screen of the app.
    for (const route of await routes.list(page)) {
      if ((await routes.open(page, route)) !== true) continue;
      await page.evaluate(() => {
        scrollTo(0, 0);
        document.querySelectorAll(".sticker-card").forEach(card => card.remove());
      });
      (rows[route] ||= {})[look.name] = await page.evaluate(count);
    }
  }
  await browser.close();
  /** One screen as a row of the table. */
  const line = ([route, r]) =>
    [
      route,
      ...looks.flatMap(l => (r[l.name] ? [r[l.name].choices, r[l.name].first, r[l.name].screens, r[l.name].words] : ["", "", "", ""]))
    ].join("\t");
  const text = [
    "screen\tphone: choices\tbefore scrolling\tscreens long\twords\tlaptop: choices\tbefore scrolling\tscreens long\twords",
    ...Object.entries(rows).map(line)
  ].join("\n");
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "ux-count.tsv"), text + "\n");
  console.log(text);
})();
