"use strict";
/**
 * How long Home takes on a slow phone, over and over, how long it is from a tap to the first choice, and how much of the page one tap
 * redraws (roadmap items 475, 476 and 479).
 * Runs in the "Page speed" workflow against the built site on the same machine: node scripts/startup-report.js [rounds]
 * One number says little, so each line has the middle value and the range.
 */
const { chromium } = require("@playwright/test");
const url = "http://127.0.0.1:8000/",
  rounds = Number(process.argv[2]) || 7;
// About a slow 4G phone: 4 times slower processor, 1.6 Mbit/s, 150 ms for each answer.
const PHONE = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 };
/** The middle one of the measurements. One slow visit doesn't change it the way an average would. */
const middle = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)],
  line = (name, list, unit) => `| ${name} | ${middle(list)} ${unit} | ${Math.min(...list)} to ${Math.max(...list)} ${unit} |`;

/** A fresh phone-sized browser with nothing saved. */
const phone = browser =>
  browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

/** One visit: time until Home can be used, and what was asked for. `then` goes on from there, still on the slow phone. */
async function visit(context, then) {
  const page = await context.newPage(),
    client = await context.newCDPSession(page);
  let requests = 0,
    bytes = 0;
  await client.send("Network.enable");
  await client.send("Network.emulateNetworkConditions", PHONE);
  await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  client.on("Network.loadingFinished", e => {
    requests++;
    bytes += e.encodedDataLength;
  });
  await page.goto(url, { waitUntil: "commit" });
  // The menu is in the page itself. The pictures are drawn by the app, so the first one means it has started.
  await page.locator("#screen .page-tile").first().waitFor();
  const ready = await page.evaluate(() => Math.round(performance.now())),
    asked = requests,
    size = Math.round(bytes / 1024),
    more = then && (await then(page));
  // Let the page save its files for next time.
  await client.send("Network.emulateNetworkConditions", { ...PHONE, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.close();
  return { ready, asked, size, more };
}

/** What someone looks for in Find something, and what they wait for: the first answer or card they can touch. */
const FINDS = [
  ["Pay and tip, a story", "Pay and tip", '[data-find="story:skill-salon-pay"]', "dialog[open] .lesson-answer"],
  ["Memory match, an activity", "Memory match", '[data-find$=":memory"]', "dialog[open] .memory-card"]
];
/** Milliseconds from the finger on a search result until the first choice is drawn and can be used. */
async function firstChoice(page, words, result, choice) {
  await page.getByRole("button", { name: "Find something", exact: true }).click();
  await page.locator("#find-box").fill(words);
  await page.evaluate(choice => {
    globalThis.untilChoice = new Promise((done, fail) =>
      addEventListener(
        "pointerdown",
        () => {
          const from = performance.now();
          (function look() {
            const ms = Math.round(performance.now() - from);
            if ([...document.querySelectorAll(choice)].some(e => e.checkVisibility() && !e.disabled)) done(ms);
            else if (ms > 60000) fail(Error("Never came: " + choice));
            else requestAnimationFrame(look);
          })();
        },
        { capture: true, once: true }
      )
    );
  }, choice);
  await page.locator(result).tap();
  return page.evaluate(() => globalThis.untilChoice);
}
/** Each find has browsers of its own with two visits in each, so one doesn't get the other ready, and Home is measured apart. */
async function choices(browser) {
  const rows = [];
  // Each thing to look for: what is typed, and what should come up.
  for (const [name, words, result, choice] of FINDS) {
    const first = [],
      again = [];
    try {
      // A few rounds, because one measurement says little.
      for (let i = 0; i < rounds; i++) {
        const context = await phone(browser);
        // The same phone twice: the first visit, and then with everything saved.
        for (const list of [first, again]) list.push((await visit(context, page => firstChoice(page, words, result, choice))).more);
        await context.close();
      }
      rows.push(line(name + ": first visit", first, "ms"), line(name + ": second visit", again, "ms"));
    } catch (error) {
      rows.push(`| ${name} | not measured: ${String(error.message).split("\n")[0].slice(0, 80)} | |`);
    }
  }
  return rows;
}

/** What one tap changes. "New" counts the elements that were made again; "there" is everything in the open window. */
const TAPS = [
  ["Home: open Play", () => true, '.main-menu button[data-page="play"]', "#screen"],
  ["Talk board: one word", () => openTalkBoard("core"), ".talk-cell", "dialog[open]"],
  [
    "Story: one choice",
    () => openTownEvent("market"),
    "dialog[open] .story-choices button, dialog[open] .lesson-choices button",
    "dialog[open]"
  ],
  ["Memory match: one card", () => openMemoryGame(), "dialog[open] .memory-card", "dialog[open]"],
  [
    "Paint: one tool",
    async () => {
      await openPaint();
      document.querySelector("dialog[open] .paint-start").click();
    },
    "dialog[open] .paint-tools button, dialog[open] .paint-colors button, dialog[open] [aria-pressed]",
    "dialog[open]"
  ]
];
/** For each tap: how long until the first choice shows and how much of the page is redrawn. */
async function taps(browser) {
  const rows = [];
  // Each button: how long from the tap until its screen is there.
  for (const [name, open, target, root] of TAPS) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }),
      page = await context.newPage();
    try {
      await page.goto(url);
      await page.locator('.main-menu button[data-page="play"]').waitFor();
      await page.evaluate(open);
      await page.locator(target).first().waitFor({ timeout: 8000 });
      const counts = await page.evaluate(
        /** Watches the page for new parts after the tap and reports when the first choice appears. */
        async ([target, root]) => {
          const made = new Set();
          const watch = new MutationObserver(list => {
            // Counts every part that was added to the page.
            for (const m of list)
              // Count everything that was added, with what is inside it.
              for (const n of m.addedNodes) if (n.nodeType === 1) for (const e of [n, ...n.querySelectorAll("*")]) made.add(e);
          });
          watch.observe(document.body, { childList: true, subtree: true });
          const from = performance.now();
          document.querySelector(target).click();
          await new Promise(done => requestAnimationFrame(() => setTimeout(done)));
          const ms = Math.round(performance.now() - from);
          await new Promise(done => setTimeout(done, 300));
          watch.disconnect();
          const all = [...made],
            stayed = all.filter(n => n.isConnected).length;
          return {
            made: stayed,
            gone: all.length - stayed,
            there: [...document.querySelectorAll(root)].pop()?.querySelectorAll("*").length || 0,
            ms
          };
        },
        [target, root]
      );
      rows.push(`| ${name} | ${counts.made} | ${counts.gone} | ${counts.there} | ${counts.ms} ms |`);
    } catch (error) {
      rows.push(`| ${name} | not measured: ${String(error.message).split("\n")[0].slice(0, 80)} | | | |`);
    }
    await context.close();
  }
  return rows;
}

/** Use an isolated context for each cold/warm pair. A failed first visit cannot establish a warm baseline. */
async function trips(browser) {
  const timing = require("./trip-timing.js"),
    cold = [],
    warm = [];
  // A few rounds on a fresh phone each.
  for (let i = 0; i < rounds; i++) {
    const context = await phone(browser);
    try {
      // The first time, and then again with everything saved.
      for (const samples of [cold, warm]) {
        const sample = (await visit(context, timing.measure)).more;
        samples.push(sample);
        if (sample.lost) break;
      }
    } catch (error) {
      (cold.length === i ? cold : warm).push({ error: String(error.message).split("\n")[0].slice(0, 150) });
    } finally {
      if (warm.length === i) warm.push({ error: "First visit incomplete." });
      await context.close();
    }
  }
  return [
    "## Karaoke night on the same slow phone",
    "",
    "A fresh context per pair, then a repeat visit. Only complete paths count. Talk time excludes time on the board. Slowest means the single longest redraw across the complete visits.",
    "",
    "| Visit and transition | Middle or result | Range or details |",
    "|---|---|---|",
    ...timing.report(cold, "First", line),
    ...timing.report(warm, "Repeat", line),
    ""
  ];
}

module.exports = { phone, visit, trips };
if (require.main === module)
  (async () => {
    const browser = await chromium.launch(),
      first = [],
      again = [];
    // A first and a second visit to Home, a few times.
    for (let i = 0; i < rounds; i++) {
      const context = await phone(browser);
      first.push(await visit(context));
      again.push(await visit(context));
      await context.close();
    }
    /** One measurement from every visit. */
    const of = (list, key) => list.map(x => x[key]);
    console.log(
      [
        `## Home on a slow phone, ${rounds} times`,
        "",
        "| | Middle | Range |",
        "|---|---|---|",
        line("First visit: Home can be used", of(first, "ready"), "ms"),
        line("First visit: files asked for", of(first, "asked"), "files"),
        line("First visit: downloaded", of(first, "size"), "KB"),
        line("Second visit: Home can be used", of(again, "ready"), "ms"),
        line("Second visit: downloaded", of(again, "size"), "KB"),
        "",
        `## From a tap in Find something to the first choice, ${rounds} times`,
        "",
        "| | Middle | Range |",
        "|---|---|---|",
        ...(await choices(browser)),
        "",
        ...(await trips(browser)),
        "## What one tap makes again",
        "",
        "| Tap | New elements | Made and thrown away | Elements there | Until the next picture |",
        "|---|---|---|---|---|",
        ...(await taps(browser))
      ].join("\n")
    );
    await browser.close();
  })();
