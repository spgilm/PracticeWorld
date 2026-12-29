"use strict";
/**
 * Opens every screen and presses every button on it, one at a time, on a phone-sized page. Writes pressed.txt with:
 *   error      something broke while the button worked
 *   nothing    the button changed nothing anyone could see or hear
 *   tight      the screen it led to has words that spill, split or crowd
 * Runs in the Screenshots workflow ("Photograph every screen"). It is for a person to judge and never blocks a release:
 * a button may be right to do nothing, such as "Stop reading" when nothing is being read.
 */
const fs = require("node:fs"),
  path = require("node:path");
const { chromium } = require("@playwright/test");
const routes = require("../browser-tests/routes.js"),
  { crowded, spills, splitWords, overflow } = require("../browser-tests/access-kit.js");
const out = process.argv[2] || "all-screens";
const HELPERS = 4;
const report = [];
const pressed = new Set();

/** Counts what a person would hear or get but the page doesn't show: speech, sounds, printing and new windows. */
function listen() {
  window.unseen = 0;
  /** Counts what a button does outside the page, such as printing, so it isn't reported as doing nothing. */
  const count = () => {
    window.unseen++;
  };
  window.print = count;
  window.open = () => {
    count();
    return null;
  };
  if (window.speechSynthesis) {
    window.speechSynthesis.speak = count;
    window.speechSynthesis.cancel = count;
  }
  HTMLMediaElement.prototype.play = () => {
    count();
    return Promise.resolve();
  };
  HTMLAnchorElement.prototype.click = count;
  if (window.AudioScheduledSourceNode) {
    const start = AudioScheduledSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start = function (...when) {
      count();
      return start.apply(this, when);
    };
  }
}
/** Everything a press could change, as one string. Runs in the page. */
function look() {
  const drawings = [...document.querySelectorAll("canvas")].map(c => c.toDataURL().length + c.toDataURL().slice(-200)).join();
  const fields = [...document.querySelectorAll("input,select,textarea")].map(f => f.value + f.checked).join();
  const scrolled = [...document.querySelectorAll("dialog[open]")].map(d => d.scrollTop).join();
  const body = document.body.innerHTML + document.documentElement.className + document.body.className;
  let sum = 0;
  // One number for all the text, so any change in it shows.
  for (let i = 0; i < body.length; i++) sum = (sum * 31 + body.charCodeAt(i)) | 0;
  return [body.length, sum, fields, drawings, scrolled, scrollY, window.unseen, location.hash].join("|");
}
/** The buttons on the screen in use, as [place in the list, name]. Runs in the page. */
function buttons() {
  const root = [...document.querySelectorAll("dialog[open]")].pop() || document.querySelector("#screen");
  const title = root.querySelector("h2")?.textContent || "";
  return [...root.querySelectorAll("button,summary")].map((b, i) => {
    const name = (b.getAttribute("aria-label") || b.textContent).trim().replace(/\s+/g, " ").slice(0, 70);
    const usable = b.checkVisibility?.() !== false && !b.disabled && b.getAttribute("aria-disabled") !== "true";
    return usable ? [i, name, title] : null;
  });
}

/** Opens each screen in `list` and presses its buttons one at a time, noting errors, buttons that change nothing and screens that are tight. */
async function work(browser, list) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await context.addInitScript(listen);
  const page = await context.newPage();
  let errors = [];
  page.on("pageerror", error => errors.push(String(error.message || error)));
  page.on(
    "console",
    message => message.type() === "error" && !/Failed to load resource/.test(message.text()) && errors.push(message.text())
  );
  page.on("dialog", dialog => dialog.accept().catch(() => {}));
  /** Opens the app new, with the sticker card out of the way. */
  const fresh = async () => {
    await page.goto("http://127.0.0.1:8000/");
    await page.addStyleTag({ content: "aside.sticker-card{display:none!important}" });
    await routes.list(page);
  };
  // Every screen, each from a new start.
  for (let route = list.shift(); route; route = list.shift()) {
    await fresh();
    if ((await routes.open(page, route)) !== true) continue;
    const found = (await page.evaluate(buttons)).filter(Boolean);
    // Every button on it.
    for (const [place, name, title] of found) {
      // The same button in the same window is pressed once, whichever way the window was opened.
      const key = title + " / " + name;
      if (pressed.has(key) || /^(Close|×)/.test(name)) continue;
      pressed.add(key);
      errors = [];
      try {
        if ((await routes.open(page, route)) !== true) await fresh().then(() => routes.open(page, route));
        const before = await page.evaluate(look);
        const there = await page.evaluate(
          /** Presses the button with this label in the top window, if it can be seen. */
          ([i, label]) => {
            const root = [...document.querySelectorAll("dialog[open]")].pop() || document.querySelector("#screen");
            const all = [...root.querySelectorAll("button,summary")];
            /** The name of a button, the way it was written down before. */
            const nameOf = b => (b.getAttribute("aria-label") || b.textContent).trim().replace(/\s+/g, " ").slice(0, 70);
            const target = all[i] && nameOf(all[i]) === label ? all[i] : all.find(b => nameOf(b) === label);
            if (target && target.checkVisibility?.() !== false) target.click();
            return Boolean(target);
          },
          [place, name]
        );
        if (!there) continue;
        await page.waitForTimeout(150);
        let after = await page.evaluate(look);
        if (after === before) {
          await page.waitForTimeout(700);
          after = await page.evaluate(look);
        }
        if (after === before) report.push(["nothing", route, name].join(" | "));
        // Four ways a screen can look wrong after a press.
        for (const [what, check] of [
          ["spills", spills],
          ["split word", splitWords],
          ["too wide", overflow],
          ["crowded", crowded]
        ])
          // What that check found, one line each.
          for (const line of await page.evaluate(check)) report.push(["tight", route, name, what + ": " + line].join(" | "));
      } catch (error) {
        report.push(["error", route, name, "the page went away: " + String(error.message).split("\n")[0]].join(" | "));
        await fresh();
      }
      // Each different error once.
      for (const error of new Set(errors)) report.push(["error", route, name, error.split("\n")[0]].join(" | "));
    }
  }
  await context.close();
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:8000/");
  const list = await routes.list(page);
  await page.close();
  await Promise.all(Array.from({ length: HELPERS }, () => work(browser, list)));
  fs.mkdirSync(out, { recursive: true });
  // The same tight spot shows up after many presses, so each is listed once.
  const told = new Set();
  const lines = report.sort().filter(line => {
    const key = line.startsWith("tight") ? line.split(" | ")[3] : line;
    return !told.has(key) && told.add(key);
  });
  fs.writeFileSync(path.join(out, "pressed.txt"), lines.join("\n") + "\n");
  console.log(pressed.size + " buttons pressed, " + lines.length + " lines to read");
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});
