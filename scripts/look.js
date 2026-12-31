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
 *   theme           "contrast" or "calm", the other two looks in Settings (contrast alone is Plain game boards)
 *   mobility        "wheelchair", "power-chair", "walker" or "crutches"
 *   arms            "short-arm" or "prosthetic-arm", with or without a chair
 *   pair            "wheelchair" or "power-chair" compares this trip with the same route seated
 *   expected        full 40-character commit on a live request. A different build is pending.
 *   key:Tab, key:Shift+Tab, key:Enter, key:Space and key:Escape in press use the keyboard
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
  const names = new Set();
  let slots = 0;
  /** Checks one request in ask.json: a picture name, and a pair, size or setting that is allowed. */
  list.forEach((a, i) => {
    const picture = String(a?.picture ?? ""),
      where = picture || "Request " + (i + 1);
    if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(picture)) wrong.push(where + ": the picture needs a name of small letters, numbers and dashes.");
    else if (
      a.pair !== undefined &&
      (!["wheelchair", "power-chair"].includes(a.pair) ||
        a.mobility ||
        !/^tile:[a-z0-9-]+$/.test(a.open) ||
        (picture + "-" + a.pair).length > 61)
    )
      wrong.push(where + ": a pair needs a tile, a short picture name and one seated view.");
    else if (names.has(picture) || (a.pair && names.has(picture + "-" + a.pair))) wrong.push(where + ": this name is there twice.");
    else if (typeof a.open !== "string" || !/^[a-z-]+(?::[a-zA-Z0-9_-]*)*$/.test(a.open))
      wrong.push(where + ": open needs the name of a screen, like tile:join-in.");
    else if (a.expected !== undefined && (a.live !== true || typeof a.expected !== "string" || !/^[a-f0-9]{40}$/.test(a.expected)))
      wrong.push(where + ": expected needs a full live commit.");
    else if (
      Array.isArray(a.press) &&
      a.press.some(p => typeof p !== "string" || (p.startsWith("key:") && !/^key:(Tab|Shift\+Tab|Enter|Space|Escape)$/.test(p)))
    )
      wrong.push(where + ": use control names, selectors or navigation keys.");
    else if (slots + (a.pair ? 2 : 1) > MOST) wrong.push(where + ": that is more than " + MOST + " at once.");
    else {
      names.add(picture);
      slots++;
      if (a.pair) {
        names.add(picture + "-" + a.pair);
        slots++;
      }
      asks.push({
        ...(a.pair ? { pair: a.pair } : {}),
        ...(a.expected ? { expected: a.expected } : {}),
        ...(["contrast", "calm"].includes(a.theme) ? { theme: a.theme } : {}),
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
    }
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

/** A request can ask for a pair. Both pictures start fresh with identical settings apart from the mobility aid. */
function expand(ask) {
  if (!ask.pair) return [ask];
  const { pair, ...base } = ask;
  return [base, { ...base, picture: base.picture + "-" + pair, mobility: pair }];
}

/** Only authored control IDs, visible button labels and navigation keys. Never read a field's value or a draft. */
function position() {
  const top = [...document.querySelectorAll("dialog[open]")].pop() || document.body;
  /** Words with single spaces and nothing around them. */
  const tidy = s => (s || "").replace(/\s+/g, " ").trim();
  /** What a screen reader would call this control. */
  const label = b => tidy(b.getAttribute("aria-label") || (b.matches("button,summary") ? b.textContent : b.id || b.tagName));
  const active = document.activeElement;
  const keys = [...top.querySelectorAll(".hobby-keys button[data-action]:not(:disabled)")];
  const actions = [...top.querySelectorAll(".hobby-stage [data-tap]")]
    .filter(g => g.getClientRects().length)
    .map(g => {
      const id = g.dataset.tap,
        equivalent = keys.find(b => b.dataset.action === id);
      return [id, equivalent ? label(equivalent) : tidy(g.querySelector("text")?.textContent)];
    });
  const body = !active || active === document.body;
  const offered =
    actions.length > 0 ||
    [...top.querySelectorAll("button[data-action],.lesson-answer,.lesson-choices button,.story-choices button")].some(
      button => !button.disabled && button.getClientRects().length
    );
  return { actions, focus: body ? "document body" : active.dataset.action || label(active), lost: body && offered };
}

/** A missing or changed action at an intermediate step matters even if the final pictures agree. */
function compare(left, right) {
  const differences = [];
  if (!left?.length || !right?.length) return ["Pair incomplete. A route did not open."];
  // Step by step, both trips side by side.
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const a = left[i],
      b = right[i],
      where = i ? "After action " + i : "On opening";
    if (!a || !b) {
      differences.push(where + ": only one route reached this step.");
      break;
    }
    const before = new Map(a.actions),
      after = new Map(b.actions);
    // Every answer that either of them had at this step.
    for (const id of new Set([...before.keys(), ...after.keys()])) {
      if (before.get(id) !== after.get(id))
        differences.push(where + " · " + id + ": " + (before.get(id) ?? "missing") + " → " + (after.get(id) ?? "missing"));
    }
  }
  if (!left.some(s => s.actions.length) && !right.some(s => s.actions.length)) differences.push("No picture actions to compare.");
  return differences;
}

/** Include both pictures, even when an intentional adaptation changes the words of a choice. */
function paired(views) {
  const [standing, seated] = views;
  if (!standing || !seated) return "**Pair incomplete. A picture is missing.**\n";
  const notes = compare(standing.seen.trace, seated.seen.trace);
  const incomplete = views.some(v => v.pending || v.incomplete) || standing.commit !== seated.commit;
  return [
    "### Compare the same route",
    "",
    "| Standing | " + seated.ask.mobility + " |",
    "| --- | --- |",
    "| ![Standing](" + standing.ask.picture + ".jpg) | ![Seated](" + seated.ask.picture + ".jpg) |",
    "",
    ...(incomplete ? ["**Pending. The two runs need complete routes on the same expected build.**"] : []),
    ...(notes.length
      ? notes.map(line => "- Review " + line)
      : incomplete
        ? []
        : ["The picture actions and their names agree at every step."]),
    ""
  ].join("\n");
}

/** Keep an older deployed build useful for diagnosis while marking the evidence as pending. */
function pending(ask, commit) {
  return Boolean(ask.expected && (!ask.live || ask.expected !== commit));
}

/** Record what was actually pressed. Field contents and user-authored text aren't part of a route. */
async function activate(page, press) {
  if (press.startsWith("key:")) {
    const id = await page.evaluate(() => document.activeElement?.dataset.action);
    await page.keyboard.press(press.slice(4));
    return press + (id && ["key:Enter", "key:Space"].includes(press) ? " (" + id + ")" : "");
  }
  const top = (await page.locator("dialog[open]").count()) ? page.locator("dialog[open]").last() : page.locator("body");
  const thing = /^[.[#]/.test(press)
    ? top.locator(press).first()
    : top.getByRole("button", { name: new RegExp(press.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "i") }).first();
  const id = await thing.evaluate(e => e.closest("[data-tap]")?.dataset.tap || e.closest("[data-action]")?.dataset.action);
  await thing.tap();
  return id || press;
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
    { crowded, spills, splitWords } = require("../browser-tests/access-kit.js");
  const page = await context.newPage(),
    said = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", error => said.push("Error on the page: " + error.message));
  // A pretend voice. It reads at once and remembers the words.
  await page.addInitScript(() => {
    globalThis.asked = [];
    /** A pretend voice: it writes down what it was asked to say and is done at once. */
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
  const theme = ask.theme || (ask.dark ? "dark" : "");
  if (theme) await page.addInitScript(t => localStorage.setItem("practiceworld.display.v1", JSON.stringify({ theme: t, on: [] })), theme);
  if (ask.live) {
    await context.route("**/*", route => {
      const request = route.request();
      if (!["GET", "HEAD"].includes(request.method())) return route.abort();
      if (request.isNavigationRequest() && new URL(request.url()).origin !== LIVE) return route.abort();
      return route.continue();
    });
  }
  await page.goto(ask.live ? LIVE + "/" : "http://127.0.0.1:8000/", { timeout: 20000, waitUntil: "domcontentloaded" });
  // Live pages can disallow string evaluation. Use the same direct readiness check as the slow-phone visit.
  const deadline = Date.now() + 8000;
  // Asks every 50 milliseconds whether the app is ready, until there is no time left.
  while (!(await page.evaluate(() => typeof openSearch === "function"))) {
    if (Date.now() >= deadline) throw Error("The public routes did not finish loading.");
    await page.waitForTimeout(50);
  }
  const commit = await page.evaluate(() => globalThis.practiceBuild?.commit),
    from = source(ask.live, page.url(), commit);
  if (!(await routes.list(page)).includes(ask.open)) throw Error("Unknown public route: " + ask.open);
  /** Sets up the page as asked: larger text, high contrast, a wheelchair or arms. */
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
  const trace = [];
  let incomplete = opened !== true;
  /** Records where focus is after an action, and notes lost focus and words split across lines. */
  async function record(action, key) {
    const state = await page.evaluate(position);
    trace.push({ ...state, action, key });
    if (key && state.lost)
      said.push("Focus went to the document body after " + action + " at step " + (trace.length - 1) + " while a choice was available.");
    // Words that were cut in two on this step.
    for (const line of await page.evaluate(splitWords, { choices: true }))
      said.push(ask.open + " · step " + (trace.length - 1) + " · " + line);
  }
  if (incomplete) said.push("This screen didn't open: " + ask.open + " " + (opened || ""));
  else await record("open", false);
  // Presses what was asked for, in order, and stops at the first one that isn't there.
  for (const press of ask.press) {
    if (incomplete) break;
    try {
      const action = await activate(page, press);
      await page.waitForTimeout(200);
      await record(action, press.startsWith("key:"));
    } catch (error) {
      incomplete = true;
      said.push(`Couldn't press "${press}": ` + String(error.message).split("\n")[0]);
    }
  }
  // Some replies wait for a sound to finish. Keep the picture even if the reply never comes.
  if (ask.waitFor && !incomplete) {
    const dialog = page.locator("dialog[open]").last();
    const where = (await dialog.count()) ? dialog : page.locator("#screen");
    try {
      await where.getByText(ask.waitFor).first().waitFor({ state: "visible", timeout: 4000 });
    } catch {
      incomplete = true;
      said.push("Didn't see the expected words: “" + ask.waitFor + "”.");
    }
  }
  await page.waitForTimeout(300);
  await page.screenshot({ path: require("node:path").join(folder, ask.picture + ".jpg"), type: "jpeg", quality: 72 });
  /** What the open window shows now: its title, its words and its choices. */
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
  seen.trace = trace;
  seen.asked = await page.evaluate(() => globalThis.asked);
  // What sticks out of its box or stands too close is written under the picture.
  for (const line of await page.evaluate(spills)) said.push("Spills out: " + line);
  // Things that stand too close together.
  for (const line of await page.evaluate(crowded)) said.push("Looks tight: " + line);
  return { ask, seen, said, from, commit, pending: pending(ask, commit), incomplete };
}

/** One part for each picture, for someone who reads it without the picture too. */
function answer({ ask, seen, said, from, commit, incomplete }) {
  const how = [
    ask.width + " by " + ask.height,
    ask.larger && "Larger text",
    ask.contrast && "high contrast",
    ask.dark && "dark look",
    ask.theme && ask.theme + " look",
    ask.listen && "Listen on",
    ask.mobility && (ask.mobility === "crutches" ? "the player uses crutches" : "the player uses a " + ask.mobility.replace("-", " ")),
    ask.arms && (ask.arms === "short-arm" ? "one shorter arm" : "a prosthetic arm")
  ].filter(Boolean);
  const lines = [
    `${how.join(", ")}. Requested \`${ask.open}\`` + (ask.press.length ? ", then " + ask.press.map(p => `\`${p}\``).join(", ") : "") + "."
  ];
  if (from) lines.unshift("Picture from " + from + ".");
  if (ask.expected)
    lines.unshift(
      pending(ask, commit)
        ? "**Pending. Expected " + ask.expected + " but this picture cannot verify that revision.**"
        : "Live build matches " + ask.expected + "."
    );
  if (incomplete) lines.unshift("**Pending. The requested route was incomplete.**");
  const trace = seen.trace || [];
  if (trace.length) {
    lines.push("Replay in ask.json with `" + JSON.stringify(ask) + "`.");
    lines.push(
      "Completed actions: " +
        (trace
          .slice(1)
          .map(t => "`" + t.action + "`")
          .join(" → ") || "open only") +
        "."
    );
    // The keys that were pressed, and where the focus went.
    for (const [i, t] of trace.entries()) if (t.key) lines.push("Step " + i + " · " + t.action + " · focus on " + t.focus + ".");
  }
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

module.exports = { clean, answer, source, compare, expand, paired, pending, position, look };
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
    // One picture after the other.
    for (const ask of asks) {
      const views = [];
      // A request for a pair is two pictures: walking and seated.
      for (const one of expand(ask)) {
        try {
          const view = await look(browser, one, folder);
          views.push(view);
          parts.push(answer(view));
        } catch (error) {
          parts.push(`## ${one.picture}\n\n**Pending. No picture: ${String(error.message).split("\n")[0]}**\n`);
        }
      }
      if (ask.pair) parts.push(paired(views));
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
