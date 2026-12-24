"use strict";
/**
 * How long Home takes on a slow phone, over and over, and how much of the page one tap redraws (roadmap items 475, 476 and 479).
 * Runs in the "Page speed" workflow against the built site on the same machine: node scripts/startup-report.js [rounds]
 * One number says little, so each line has the middle value and the range.
 */
const { chromium } = require("@playwright/test");
const url = "http://127.0.0.1:8000/",
  rounds = Number(process.argv[2]) || 7;
// About a slow 4G phone: 4 times slower processor, 1.6 Mbit/s, 150 ms for each answer.
const PHONE = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 };
const middle = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)],
  line = (name, list, unit) => `| ${name} | ${middle(list)} ${unit} | ${Math.min(...list)} to ${Math.max(...list)} ${unit} |`;

/** One visit: time until Home can be used, and what was asked for. */
async function visit(context) {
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
    size = Math.round(bytes / 1024);
  // Let the page save its files for next time.
  await client.send("Network.emulateNetworkConditions", { ...PHONE, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.close();
  return { ready, asked, size };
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
async function taps(browser) {
  const rows = [];
  for (const [name, open, target, root] of TAPS) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }),
      page = await context.newPage();
    try {
      await page.goto(url);
      await page.locator('.main-menu button[data-page="play"]').waitFor();
      await page.evaluate(open);
      await page.locator(target).first().waitFor({ timeout: 8000 });
      const counts = await page.evaluate(
        async ([target, root]) => {
          const made = new Set();
          const watch = new MutationObserver(list => {
            for (const m of list)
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

(async () => {
  const browser = await chromium.launch(),
    first = [],
    again = [];
  for (let i = 0; i < rounds; i++) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true
    });
    first.push(await visit(context));
    again.push(await visit(context));
    await context.close();
  }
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
      "## What one tap makes again",
      "",
      "| Tap | New elements | Made and thrown away | Elements there | Until the next picture |",
      "|---|---|---|---|---|",
      ...(await taps(browser))
    ].join("\n")
  );
  await browser.close();
})();
