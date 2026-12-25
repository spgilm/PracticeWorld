"use strict";
/**
 * look.js — Takes the pictures someone asked for in docs/live/ask.json. For whoever builds a screen and can't open the live site.
 * Runs in the Look workflow, on that commit by default. Each picture gets what was read, what is tight and how large the
 * touch areas are, in docs/live/asked/README.md. What was asked before is replaced, so nothing piles up.
 *
 * One request: { "picture": "a-name", "open": "tile:join-in", "press": ["[data-tap=go]", "Words I can use"] }
 *   open   a screen, by its name in browser-tests/routes.js ("tile:…", "page:…", "fn:…", "deep:…")
 *   press  what to press after that, in order: a selector, or the last words of a button
 *   waitFor         words that appear after the last press, e.g. "Tomas hasn’t started" after the clipper sample
 *   width, height   390 by 844 when left out    larger, contrast, dark   true or false
 *   mobility        "wheelchair", "power-chair", "walker" or "crutches"
 *   arms            "short-arm" or "prosthetic-arm", with or without a chair
 *   listen          true turns Listen on first
 *   live            true opens the public PracticeWorld site. Its own build ID goes beside the picture.
 *                   A push can take pictures before Render has deployed it. Leave this off to see changes on that push.
 *
 * It has no ears. It writes down what the app asks the voice to read, with a pretend voice. How that sounds, and what a phone's own
 * screen reader adds, only a person with the phone can tell.
 */
const MOST = 12;
const LIVE = "https://practiceworld.onrender.com";
/** Fills in what is missing and says what can't be done, in words for the one who asked. */
function clean(list) {
  if (!Array.isArray(list)) return { asks: [], wrong: ["ask.json has to be a list."] };
  const wrong = [],
    asks = [],
    size = (v, low, high, usual) => (Number.isInteger(v) ? Math.min(high, Math.max(low, v)) : usual);
  list.forEach((a, i) => {
    const picture = String(a?.picture ?? ""),
      where = picture || "Request " + (i + 1);
    if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(picture)) wrong.push(where + ": the picture needs a name of small letters, numbers and dashes.");
    else if (asks.some(b => b.picture === picture)) wrong.push(where + ": this name is there twice.");
    else if (!/^[a-z-]+(:|$)/.test(String(a.open ?? ""))) wrong.push(where + ": open needs the name of a screen, like tile:join-in.");
    else if (asks.length === MOST) wrong.push(where + ": that is more than " + MOST + " at once.");
    else
      asks.push({
        picture,
        open: a.open,
        press: (Array.isArray(a.press) ? a.press : []).map(String).slice(0, 40),
        waitFor: typeof a.waitFor === "string" ? a.waitFor.trim().slice(0, 160) : "",
        width: size(a.width, 320, 1400, 390),
        height: size(a.height, 480, 1600, 844),
        larger: a.larger === true,
        contrast: a.contrast === true,
        dark: a.dark === true,
        live: a.live === true,
        listen: a.listen === true,
        arms: ["short-arm", "prosthetic-arm"].includes(a.arms) ? a.arms : "",
        mobility: ["wheelchair", "power-chair", "walker", "crutches"].includes(a.mobility) ? a.mobility : ""
      });
  });
  return { asks, wrong };
}

/** Keep the origin fixed. A failed live visit must never turn into a picture of the runner's copy. */
function source(live, url, commit) {
  if (!live) return "the workflow copy";
  if (new URL(url).origin !== LIVE) throw new Error("The live site went to a different address.");
  if (!/^[0-9a-f]{40}$/.test(commit || "")) throw new Error("The live page didn't identify its build.");
  return "the live site at [" + commit.slice(0, 7) + "](https://github.com/spgilm/PracticeWorld/commit/" + commit + ")";
}

/** Opens one screen, presses what was asked for and takes the picture. What went wrong is part of the answer. */
async function look(browser, ask, folder) {
  const context = await browser.newContext({
    viewport: { width: ask.width, height: ask.height },
    hasTouch: true,
    reducedMotion: "reduce",
    colorScheme: ask.dark ? "dark" : "light"
  });
  try {
    return await picture(context, ask, folder);
  } finally {
    await context.close();
  }
}

/** Each request has a fresh page, no accounts and a speech log of its own. */
async function picture(context, ask, folder) {
  const routes = require("../browser-tests/routes.js"),
    { crowded, spills } = require("../browser-tests/access-kit.js");
  const page = await context.newPage(),
    said = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", error => said.push("Error on the page: " + error.message));
  // A pretend voice. It reads at once and remembers the words.
  await page.addInitScript(() => {
    globalThis.asked = [];
    const speak = u => {
      globalThis.asked.push(u.text);
      setTimeout(() => {
        u.onstart?.();
        u.onend?.();
      }, 30);
    };
    const voices = [{ localService: true, lang: "en-US", voiceURI: "pretend", name: "Pretend", default: true }];
    Object.defineProperty(globalThis, "speechSynthesis", {
      value: { getVoices: () => voices, cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}, speak }
    });
    Object.defineProperty(globalThis, "SpeechSynthesisUtterance", {
      value: class {
        constructor(text) {
          this.text = text;
        }
      }
    });
  });
  // The app starts light, also on a dark device. Dark is a setting.
  if (ask.dark) await page.addInitScript(() => localStorage.setItem("practiceworld.display.v1", JSON.stringify({ theme: "dark", on: [] })));
  if (ask.live) {
    await context.route("**/*", route => {
      const request = route.request();
      if (!["GET", "HEAD"].includes(request.method())) return route.abort();
      if (request.isNavigationRequest() && new URL(request.url()).origin !== LIVE) return route.abort();
      return route.continue();
    });
  }
  await page.goto(ask.live ? LIVE + "/" : "http://127.0.0.1:8000/", { timeout: 20000, waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => typeof openSearch === "function");
  const from = source(ask.live, page.url(), await page.evaluate(() => globalThis.practiceBuild?.commit));
  await page.evaluate(({ larger, contrast, mobility, arms }) => {
    if (larger) document.getElementById("large").click();
    if (contrast) document.body.classList.add("high-contrast-play");
    if (mobility || arms)
      globalThis.practiceAvatarProfile = avatarKit.sanitize({
        ...globalThis.practiceAvatarProfile,
        ...(mobility ? { mobility } : {}),
        ...(arms ? { arms } : {})
      });
  }, ask);
  if (ask.listen) await page.locator("#audio-start").click();
  const opened = await routes.open(page, ask.open);
  if (opened !== true) said.push("This screen didn't open: " + ask.open + " " + (opened || ""));
  for (const press of ask.press) {
    const top = (await page.locator("dialog[open]").count()) ? page.locator("dialog[open]").last() : page.locator("body");
    const thing = /^[.[#]/.test(press)
      ? top.locator(press).first()
      : top.getByRole("button", { name: new RegExp(press.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "i") }).first();
    try {
      await thing.tap();
      await page.waitForTimeout(200);
    } catch (error) {
      said.push(`Couldn't press "${press}": ` + String(error.message).split("\n")[0]);
      break;
    }
  }
  // Some replies wait for a sound to finish. Keep the picture even if the reply never comes.
  if (ask.waitFor && !said.length) {
    const dialog = page.locator("dialog[open]").last();
    const where = (await dialog.count()) ? dialog : page.locator("#screen");
    try {
      await where.getByText(ask.waitFor).first().waitFor({ state: "visible", timeout: 4000 });
    } catch {
      said.push("Didn't see the expected words: “" + ask.waitFor + "”.");
    }
  }
  await page.waitForTimeout(300);
  await page.screenshot({ path: require("node:path").join(folder, ask.picture + ".jpg"), type: "jpeg", quality: 72 });
  const seen = await page.evaluate(() => {
    const top = [...document.querySelectorAll("dialog[open]")].pop() || document.getElementById("screen");
    return {
      title: top.querySelector("h2")?.textContent || "",
      words:
        top.querySelector(".hobby-say, .trip-phrase")?.textContent ||
        [
          ...top.querySelectorAll(
            ".academy-practice :is(.lesson-feedback,.lesson-prompt,.lesson-outcome), .academy-walk-after:not([hidden]) > p"
          )
        ]
          .map(line => line.textContent)
          .join(" "),
      areas: [...top.querySelectorAll("[data-tap]")].map(g => {
        const { width, height } = g.getBoundingClientRect(),
          label = g.querySelector("text")?.textContent;
        return (label || g.dataset.tap) + " " + Math.round(width) + "×" + Math.round(height);
      }),
      focus:
        document.activeElement === document.body
          ? ""
          : document.activeElement.matches("dialog")
            ? "the window itself"
            : (document.activeElement.textContent || document.activeElement.id).replace(/\s+/g, " ").trim().slice(0, 60)
    };
  });
  seen.asked = await page.evaluate(() => globalThis.asked);
  for (const line of await page.evaluate(spills)) said.push("Spills out: " + line);
  for (const line of await page.evaluate(crowded)) said.push("Looks tight: " + line);
  return { ask, seen, said, from };
}

/** One part for each picture, for someone who reads it without the picture too. */
function answer({ ask, seen, said, from }) {
  const how = [
    ask.width + " by " + ask.height,
    ask.larger && "Larger text",
    ask.contrast && "high contrast",
    ask.dark && "dark look",
    ask.listen && "Listen on",
    ask.mobility && (ask.mobility === "crutches" ? "the player uses crutches" : "the player uses a " + ask.mobility.replace("-", " ")),
    ask.arms && (ask.arms === "short-arm" ? "one shorter arm" : "a prosthetic arm")
  ].filter(Boolean);
  const lines = [
    `${how.join(", ")}. Opened \`${ask.open}\`` +
      (ask.press.length ? ", then pressed " + ask.press.map(p => `\`${p}\``).join(", ") : "") +
      "."
  ];
  if (from) lines.unshift("Picture from " + from + ".");
  if (ask.waitFor) lines.push("Expected after the last press: “" + ask.waitFor + "”.");
  if (seen.words) lines.push("The words: " + seen.words);
  if (seen.areas.length) lines.push("Touch areas in pixels: " + seen.areas.join(" · "));
  if (seen.focus) lines.push("Focus is on: " + seen.focus);
  lines.push(
    seen.asked?.length
      ? "The app asked the voice to read: " + seen.asked.map(t => `“${t}”`).join(" · ")
      : "The app asked the voice for nothing."
  );
  lines.push(...(said.length ? said.map(line => "**" + line + "**") : ["Nothing spills out or looks tight."]));
  return `## ${ask.picture}\n\n![${seen.title || ask.picture}](${ask.picture}.jpg)\n\n` + lines.map(line => "- " + line + "\n").join("");
}

module.exports = { clean, answer, source };
if (require.main === module) {
  (async () => {
    const fs = require("node:fs"),
      path = require("node:path"),
      { chromium } = require("@playwright/test");
    const root = path.join(__dirname, "..", "docs", "live"),
      folder = path.join(root, "asked");
    let list = null;
    try {
      list = JSON.parse(fs.readFileSync(path.join(root, "ask.json"), "utf8"));
    } catch (error) {
      console.log("ask.json can't be read: " + error.message);
    }
    const { asks, wrong } = clean(list),
      parts = [];
    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });
    const browser = await chromium.launch();
    for (const ask of asks) {
      try {
        parts.push(answer(await look(browser, ask, folder)));
      } catch (error) {
        parts.push(`## ${ask.picture}\n\n**No picture: ${String(error.message).split("\n")[0]}**\n`);
      }
    }
    await browser.close();
    const from = (process.env.GITHUB_SHA || "").slice(0, 7);
    const page = [
      "# The pictures you asked for",
      "",
      `Look ran on ${from || "this version"}. Each picture says where it came from. The list is [ask.json](../ask.json). A new list replaces these.`,
      "",
      ...wrong.map(w => "- **" + w + "**"),
      ...parts
    ].join("\n");
    fs.writeFileSync(path.join(folder, "README.md"), page.trimEnd() + "\n");
    console.log(page);
  })().catch(error => {
    console.error(error);
    process.exit(1);
  });
}
