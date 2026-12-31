"use strict";
/**
 * Writes the two lists that let Find something look inside activities, taken from the data modules like search-list.js:
 *   src/search-moments.js  each round of each picture trip, with the words that tell it from the others (822)
 *   src/search-people.js   who is in what, and where someone is only talked about (824)
 * Run after changing a trip, a story, a place or who is in it:
 *   node scripts/search-more.js
 */
const fs = require("node:fs"),
  path = require("node:path");
const { plain } = require("../src/search-index.js"),
  { TRIPS } = require("./draw-steps.js");
const src = path.join(__dirname, "../src");
/** The words of one of the app's files. */
const read = name => fs.readFileSync(path.join(src, name), "utf8");
/** How many words a round is found by, besides its name. */
const WORDS = 18;
/** Words that say nothing about a round, however rare they are. */
const empty = new Set(
  (
    "says said saying say ask asks asked tell tells told look looks looking looked see sees come comes coming came goes gone going got give gives " +
    "take takes taking took put puts make makes made want wants need needs think thinks know knows dont doesnt didnt isnt arent cant wont youre " +
    "youve youll theyre theyll thats theres its ill ive hes shes heres whats lets this that these those there here then than them they your yours " +
    "with without from into onto over under after before again away back just only still also very much more most some any all both each every one " +
    "two three four first next last now later soon time today thing things something nothing anything someone everyone nobody good okay yes not " +
    "nice well sure right left will would could should can may might was were are been being have has had who whom which why how where when what " +
    "and but for the you our her his him she their out off too way let use uses used keep keeps stay stays start starts stop stops start end ends " +
    "please thank thanks because while until behind beside near many other others another both else same new old big small long short few lot little"
  ).split(" ")
);

/** Everyone who can be drawn, apart from the player. */
const names = () =>
  [...read("ui-character.js").matchAll(/^ {2}([A-Z][a-z]+): ?\["#/gm)].map(m => m[1]).filter(name => name !== "Player" && name !== "Gus");

/** The picture trips: the tile each one has, its files, and its rules when they can be walked. */
function trips() {
  const doors = read("doors.js"),
    loader = read("loader.js");
  return Object.entries(TRIPS).map(([group, { open, presses, also = [] }]) => {
    const tile = doors.match(new RegExp('\\["([a-z0-9-]+)", "([^"]+)"[^\\n]*=> ' + open + "\\(\\)\\]")),
      files = [...loader.match(new RegExp("^ {4}" + group + ": \\[([^\\]]*)\\]", "m"))[1].matchAll(/"src\/([^"]+)"/g)].map(m => m[1]),
      rules = files
        .filter(file => !file.startsWith("ui-"))
        .map(file => require("../src/" + file))
        .find(m => m?.rounds && m.start && m.view && m.choose);
    return { id: tile[1], title: tile[2], open, files, rules, paths: [presses, ...also].flat() };
  });
}
/** The words of one step: over the picture, the message to show, and what each button does. */
const wordsOf = view =>
  [view.words, view.message, ...(Array.isArray(view.choices) ? view.choices : []).map(c => c[2] || c[1])].filter(
    text => typeof text === "string"
  );
/**
 * The older trips keep their buttons with the drawing, so their steps can't be walked from the rules alone. This follows the
 * presses that draw-steps.js has for them, and gives the words of one round.
 */
function saidOnPaths(trip, round, paths) {
  const said = [];
  // Each path is a line of presses, maybe with the round it starts at in front.
  for (const path of paths) {
    const from = /^round (\d+): /.exec(path);
    let state = trip.start(from ? from[1] - 1 : 0);
    // Press one thing after another, and keep the words of the steps in this round.
    for (const press of ["", ...path.replace(/^[a-z]+(?: \d+)?: /, "").split(" ")]) {
      const after = press ? trip.choose(state, press) : state;
      state = after?.state || after;
      if (!state?.step) break;
      if (state.round === round) said.push(...wordsOf(trip.view(state) || {}));
    }
  }
  return said;
}
/** Everything a round can say, whichever way it goes: walks every choice from its first step to its last. */
function saidIn(trip, round, paths = []) {
  const seen = new Set(),
    said = new Set(saidOnPaths(trip, round, paths)),
    waiting = [trip.start(round)];
  // Take one step at a time, note its words, and line up every step that can follow it.
  while (waiting.length && seen.size < 5000) {
    const state = waiting.shift(),
      key = JSON.stringify(state);
    if (seen.has(key)) continue;
    seen.add(key);
    const view = trip.view(state) || {},
      choices = Array.isArray(view.choices) ? view.choices : [];
    // Each text once, however many ways lead to it.
    for (const text of wordsOf(view)) said.add(text);
    if (state.step === "done") continue;
    // Each choice may lead to a new step of the same round.
    for (const [id] of choices) {
      const after = trip.choose(state, id),
        next = after?.state || after;
      if (next?.step && next.round === state.round) waiting.push(next);
    }
  }
  return [...said].join(" ");
}
/** Every round: the tile, its number from 0, its name, and the words that few other rounds have. */
function moments() {
  const people = new Set(names().map(n => n.toLowerCase())),
    all = trips()
      .filter(t => t.rules)
      .flatMap(t => t.rules.rounds.map((name, round) => ({ ...t, name, round, words: plain(saidIn(t.rules, round, t.paths)).split(" ") }))),
    inRounds = new Map();
  // Count in how many rounds each word comes up.
  for (const m of all) for (const w of new Set(m.words)) inRounds.set(w, (inRounds.get(w) || 0) + 1);
  return all.map(m => {
    const title = new Set(plain(m.name + " " + m.title).split(" ")),
      times = new Map();
    // Count how often this round uses each word that says something.
    for (const w of m.words)
      if (w.length > 2 && !/\d/.test(w) && !empty.has(w) && !people.has(w) && !title.has(w)) times.set(w, (times.get(w) || 0) + 1);
    const best = [...times]
      .map(([w, n]) => [w, Math.min(n, 4) * Math.log(all.length / inRounds.get(w))])
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
      .slice(0, WORDS)
      .map(([w]) => w);
    return [m.id, m.round, m.name, best.join(" ")];
  });
}

/** Who is in what. `in` is someone you meet there. `named` is someone others only talk about. */
function people() {
  const jobs = require("../src/job-community.js"),
    out = Object.fromEntries(names().map(name => [name, { in: new Set(), named: new Set() }]));
  /** Notes everyone in one activity: the people drawn there, and the names in its words. */
  const note = (key, cast, text) => {
    // Everyone who can be drawn is either there, talked about, or neither.
    for (const name of Object.keys(out))
      if (cast.includes(name)) out[name].in.add(key);
      else if (new RegExp("\\b" + name + "\\b").test(text)) out[name].named.add(key);
  };
  // The person in a story, and the names in its words.
  for (const s of jobs.stories) note("story:" + s.id, s.cast, JSON.stringify([s.card, s.nodes]));
  // The two people in each place in town.
  for (const p of require("../src/town-places.js").places) note("place:" + p.id, p.cast, "");
  // Who each conversation is with.
  for (const c of require("../src/convo.js").list) note("conversation:" + c.id, c.cast || [], JSON.stringify(c.nodes));
  // A long story has the people of all its chapters.
  for (const a of require("../src/chapters.js").arcs)
    note("chapter:" + a.id, [...a.cast, ...a.chapters.flatMap(c => c.cast)], JSON.stringify(a.chapters.map(c => c.nodes)));
  // A trip draws its people in its ui- file, by name.
  for (const t of trips()) {
    const drawn = [
      ...t.files
        .filter(f => f.startsWith("ui-"))
        .map(read)
        .join("\n")
        .matchAll(/"([A-Z][a-z]+)(?:\/[^"]*)?"/g)
    ].map(m => m[1]);
    note("tile:" + t.id, drawn, t.rules ? t.rules.rounds.map((_, i) => saidIn(t.rules, i, t.paths)).join(" ") : "");
  }
  return Object.fromEntries(
    Object.entries(out)
      .filter(([, who]) => who.in.size)
      .map(([name, who]) => [name, { in: [...who.in], named: [...who.named] }])
  );
}

/** What each made file says: its name and its text. */
function files() {
  const opens = Object.fromEntries(
    trips()
      .filter(t => t.rules)
      .map(t => [t.id, t.open])
  );
  /** A made file: what it is, the data under a name, and the line that lets a test read it. */
  const made = (about, name, data) =>
    "/** " + about + " */\nconst " + name + "=" + data + ';\nif(typeof module==="object"&&module.exports) module.exports=' + name + ";\n";
  return {
    "search-moments.js": made(
      "search-moments.js — Made by scripts/search-more.js. Each round of each picture trip: tile, number from 0, name, words only few rounds have.",
      "searchMoments",
      "{\nopens:" +
        JSON.stringify(opens) +
        ",\nrounds:[\n" +
        moments()
          .map(m => JSON.stringify(m))
          .join(",\n") +
        "\n]}"
    ),
    "search-people.js": made(
      "search-people.js — Made by scripts/search-more.js. Who is in what, and where someone is only talked about.",
      "searchPeople",
      "{\n" +
        Object.entries(people())
          .map(([name, who]) => JSON.stringify(name) + ":" + JSON.stringify(who))
          .join(",\n") +
        "\n}"
    )
  };
}
module.exports = { files, moments, people, trips, saidIn };
if (require.main === module) for (const [name, text] of Object.entries(files())) fs.writeFileSync(path.join(src, name), text);
