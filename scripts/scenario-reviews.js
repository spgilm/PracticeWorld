"use strict";
/**
 * Link a reviewed statement to its exact wording, and compare selected endings with their pictures and earlier decisions.
 * Each entry names its own scope. A match cannot certify other advice, stories or pictures.
 */
const outage = require("../src/power-out.js");
const pool = require("../src/pool-day.js");
const depth = require("../src/scenario-depth.js");
const paths = require("./scenario-paths.js");

const outageReview = {
  scenario: "power-out",
  round: 3,
  step: "back",
  ending: "fridge",
  source: "https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html",
  first: "https://github.com/spgilm/PracticeWorld/blob/379a11037f61fabf6144f3d4eac91ed6676e347e/docs/TOGETHER.md#L35",
  second: "https://github.com/spgilm/PracticeWorld/blob/8b1c7715c081f65d5369fa975ca535ec636fdc56/docs/TOGETHER.md#L31",
  author: "ChatGPT",
  reader: "Claude",
  date: "2026-12-26",
  context: "The power comes back that afternoon. After a night with no power or ice, throw out milk and eggs in the fridge. What first?",
  claim: "It’s been over four hours. Throw out food that needs to stay cold, like milk, eggs and leftovers. Don’t taste it to check."
};

/** Check every route into the refrigerator ending. A changed unit, time, outcome or missing step reopens review. */
function claimStatus(trip = outage, review = outageReview) {
  const stale = [];
  // Both ways to begin.
  for (const approach of ["warn", "back"])
    // And all three people to call.
    for (const call of ["nine", "power", "store"]) {
      /** The next state after one answer. */
      const move = (state, key) => trip.choose(state, key).state;
      const state = move(move(trip.start(review.round - 1), approach), call);
      const context = trip.view(state).words;
      const done = move(state, review.ending),
        claim = trip.view(done).words;
      if (
        state.step !== review.step ||
        !context.endsWith(review.context) ||
        done.step !== "done" ||
        done.ending !== review.ending ||
        claim !== review.claim
      )
        stale.push({ approach, call, context, claim });
    }
  const read = review.first && review.second && review.source && review.reader && review.reader !== review.author;
  return { ...review, status: !read ? "pending" : stale.length ? "stale" : "matches reviewed wording", stale };
}

/** The story writer declares when a decision is open, which choices settle it and which lines would claim a resolution. */
const busQuestion = {
  id: "replacement-route",
  opens: ["start"],
  decisions: ["check-resolve", "alternative-change"],
  settled: ["resolved", "changed"],
  claim:
    /\b(?:you (?:chose|confirmed|booked|accepted|took) (?:a |the |your )?(?:route|ride|bus)|(?:route|decision|ride|plan) (?:was|is) (?:settled|confirmed|booked))\b/i
};
/** Checks that a question’s steps and decisions exist, then traces the story for a path that contradicts it. Missing steps throw. */
function questionStatus(graph, question, limits) {
  const choices = Object.values(graph.nodes)
    .flatMap(node => node.choices || [])
    .map(c => c.id);
  // Every step that the review names has to exist.
  for (const id of [...question.opens, ...question.settled])
    if (!Object.hasOwn(graph.nodes, id)) throw Error("Missing question step: " + id);
  // And every answer.
  for (const id of question.decisions) if (!choices.includes(id)) throw Error("Missing decision: " + id);
  const { contradiction } = paths.trace(graph, limits, question);
  return { scenario: graph.id, question: question.id, contradiction: contradiction || null };
}

/** A named earlier moment needs both a matching picture and an explicit time cue in the authored words. */
function sceneStatus(words, scene, earlier) {
  const water = words.search(/\b(?:(?:in|from) the water|swims? (?:with you|together))\b/i);
  if (water === -1 || scene === "water") return { status: "consistent" };
  if (
    earlier?.label?.trim() &&
    earlier.scene === scene &&
    earlier.cue &&
    words.includes(earlier.cue) &&
    words.indexOf(earlier.cue) + earlier.cue.length <= water
  )
    return { status: "earlier moment", label: earlier.label };
  return { status: "mismatch", scene, words };
}

/** Read the same desk, pool and uncovered lift that appear on the inspection sheet. A changed drawing needs another look. */
function poolScene(art) {
  if (art.includes(">Front desk</text>")) return "desk";
  if (art.includes('width="720" height="228" fill="#5fb3d1"')) return "water";
  if (art.includes('width="720" height="50" fill="#5fb3d1"') && /M\d+ 246V150H\d+/.test(art)) return "lift";
  return "unknown";
}

/** Compare each ending with its drawing and its own cue for when Sofia goes in the water. */
function poolReview(steps) {
  return ["note", "bench", "say"].flatMap(ending => {
    const words = pool.view({ round: 2, step: "done", ending }).words;
    const pictures = steps.filter(s => s.words === words);
    if (!pictures.length) throw Error("Missing pool " + ending + " ending in drawn steps");
    /** One ending picture compared with the earlier step it refers to. */
    return pictures.map(({ art }) => {
      const scene = poolScene(art);
      let earlier;
      if (ending === "note") {
        if (art.includes(">The pool lift should be</text>") && words.includes("hands the worker her note"))
          earlier = { scene: "desk", cue: "Five minutes later,", label: "Earlier at the desk, Sofia hands over her note." };
      } else if (/\bwaves? (?:to you )?by the lift\./.test(words))
        earlier = { scene: "lift", cue: "by the lift. Then ", label: "Earlier, Sofia waves by the uncovered lift." };
      return { scenario: "pool-day", ending, scene, ...sceneStatus(words, scene, earlier) };
    });
  });
}

/** Keep the current examples in the downloadable Actions ledger even if a review becomes stale. */
function reviews(limits) {
  return {
    facts: [claimStatus()],
    questions: [questionStatus(depth.build("skill-bus-late"), busQuestion, limits)],
    pictures: poolReview(require("./draw-steps.js").walk("poolDay"))
  };
}
module.exports = { claimStatus, busQuestion, questionStatus, sceneStatus, poolReview, reviews };
