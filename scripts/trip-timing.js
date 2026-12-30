"use strict";
/**
 * Time a fictional Karaoke night from Find something, through Talk and back, then through all three rounds.
 * The expected words and buttons come from the trip rules. Never read a message or measure a real person's session.
 */
const trip = require("../src/karaoke.js");
const path = "songs funny nia drink next ready duet hey mic next cheer hands notes door".split(" ");
const screen = "dialog.karaoke[open]";
/** Where to press for one answer in the picture. */
const picture = key => screen + ' .hobby-stage [data-tap="' + key + '"]';

/** Stop if the route has changed. A hint, a skipped step or the wrong round isn't a redraw. */
function itinerary(keys = path) {
  let state = trip.start();
  const stops = [];
  // Press each answer and stop when one of them doesn't lead on.
  for (const key of [null, ...keys]) {
    if (key !== null) {
      const next = trip.choose(state, key);
      if (next.note || next.state === state) throw Error("Route changed at " + state.step + " / " + key);
      state = next.state;
    }
    const view = trip.view(state);
    const ids = state.step === "done" ? ["next"] : view.choices.map(([id]) => id);
    stops.push({ key, step: state.step, round: state.round, words: view.words, ids });
  }
  return stops;
}

/** Installed inside the page. Time from the real tap until the new target receives hits on two successive frames. */
function watch({ selector, expected, returning }) {
  /** Words without extra spaces, so line breaks don't matter. */
  const normalize = s => (s || "").replace(/\s+/g, " ").trim();
  /** What is on the screen now: the words and the answers in the picture. */
  const read = () => {
    const dialog = document.querySelector("dialog.karaoke[open]");
    const words = normalize(dialog?.querySelector(".hobby-say")?.textContent);
    const ids = dialog ? [...dialog.querySelectorAll(".hobby-stage [data-tap]")].map(e => e.dataset.tap) : [];
    return { words, ids };
  };
  /** Whether this is the step we wait for. */
  const matches = ({ words, ids }) => words === normalize(expected.words) && JSON.stringify(ids) === JSON.stringify(expected.ids);
  /** Whether a control can be used now: not disabled, busy or hidden. */
  const usable = el => {
    if (
      !el ||
      el.closest("[disabled],[inert],[aria-disabled=true],[aria-busy=true]") ||
      !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
      return false;
    const { x, y, width, height } = el.getBoundingClientRect();
    return width > 1 && height > 1 && el.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  };
  globalThis.tripMeasurement = null;
  addEventListener(
    "pointerdown",
    /** Times how long until the expected choice can be used, frame by frame. */
    () => {
      const start = performance.now();
      let previous = null;
      /** Checks one frame. When the choice is ready, it reports the time. */
      function frame() {
        const ms = Math.round(performance.now() - start);
        const choice = document.querySelector(selector);
        const closed = !document.querySelector("#shared-aac[open]");
        const ready = expected ? closed && matches(read()) : true;
        if (ready && usable(choice)) {
          if (previous === choice) {
            globalThis.tripMeasurement = { ms };
            return;
          }
          previous = choice;
        } else previous = null;
        if (returning && closed && !ready && ms > 500 && document.querySelector("dialog.karaoke[open] .hobby-stage [data-tap]")) {
          globalThis.tripMeasurement = { lost: true };
          return;
        }
        if (ms > 20000) {
          globalThis.tripMeasurement = { blocked: true };
          return;
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    },
    { capture: true, once: true }
  );
}

/** Time out explicitly instead of counting a blank picture, disabled control or lost answer as a fast sample. */
async function timed(page, button, selector, expected, returning = false) {
  await page.evaluate(watch, { selector, expected, returning });
  await page.locator(button).tap({ timeout: 15000 });
  // Ask the page directly: its security policy blocks the string evaluation that waitForFunction uses.
  const until = Date.now() + 23000;
  let result = null;
  // Look again until the page has written down a time.
  while ((result = await page.evaluate(() => globalThis.tripMeasurement)) === null) {
    if (Date.now() > until) throw Error("No measurement after " + button + " → " + selector);
    await page.waitForTimeout(50);
  }
  if (result.blocked) throw Error("No usable control after " + button + " → " + selector);
  return result;
}

/** The same device settings apply throughout, including the round trip to the communication board. */
async function measure(page) {
  const route = itinerary(),
    turns = [];
  await page.getByRole("button", { name: "Find something", exact: true }).click();
  await page.locator("#find-box").fill("Karaoke night");
  const start = await timed(page, '[data-find="tile:karaoke"]', picture(route[1].key), route[0]);
  let talk, back;
  // Time each step of the way.
  for (let i = 1; i < route.length; i++) {
    const before = route[i - 1],
      after = route[i],
      next = picture(route[i + 1]?.key || "next");
    const { ms } = await timed(page, picture(after.key), next, after);
    turns.push({ round: before.round + 1, step: before.step, pressed: after.key, available: after.ids, ms });
    // Reopen the song choices exactly as they were. The very next tap has to work.
    if (i === 1) {
      talk = await timed(page, screen + ' .audio-tools-header [aria-label="Talk board"]', "#shared-aac[open] .talk-cell");
      back = await timed(page, '#shared-aac[open] [aria-label="Close talk board"]', next, after, true);
      if (back.lost) return { lost: true };
    }
  }
  return { first: start.ms, talk: talk.ms, back: back.ms, turns };
}

/** Summarize only complete runs and name the slowest decision with the controls it produced. */
function report(samples, visit, line) {
  const lost = samples.filter(s => s.lost).length;
  const complete = samples.filter(
    s =>
      !s.lost &&
      s.turns?.length === path.length &&
      [s.first, s.talk, s.back, ...s.turns.map(t => t.ms)].every(ms => Number.isFinite(ms) && ms >= 0)
  );
  const rows = [
    `| ${visit} | ${complete.length} of ${samples.length} complete | ${lost} lost choices, ${samples.length - complete.length - lost} incomplete |`
  ];
  // A visit that went wrong gets a row that says why.
  for (const s of samples) if (s.error) rows.push("| " + visit + " | Not measured | " + s.error.replaceAll("|", "/") + " |");
  if (!complete.length) return rows;
  // Three times that matter to someone who uses it.
  for (const [field, name] of [
    ["first", "Search to first picture action"],
    ["talk", "Trip to Talk"],
    ["back", "Talk back to the same choice"]
  ]) {
    rows.push(
      line(
        visit + " · " + name,
        complete.map(s => s[field]),
        "ms"
      )
    );
  }
  const turns = complete.flatMap(s => s.turns),
    slow = turns.reduce((a, b) => (a.ms >= b.ms ? a : b));
  rows.push(
    line(
      visit + " · Both Talk transitions",
      complete.map(s => s.talk + s.back),
      "ms"
    )
  );
  rows.push(
    line(
      visit + " · All decisions",
      turns.map(t => t.ms),
      "ms"
    )
  );
  rows.push(
    `| ${visit} · Slowest decision | Round ${slow.round}, ${slow.step} / ${slow.pressed} · ${slow.ms} ms | Available next: ${slow.available.join(", ")} |`
  );
  return rows;
}
module.exports = { itinerary, measure, report };
