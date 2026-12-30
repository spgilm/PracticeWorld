"use strict";
/**
 * Keep the public menu and the starting points of the optional staff walks in docs/ACTIVITIES.md.
 * Run node scripts/activity-list.js only after reviewing an intentional change. The usual generators leave this file alone.
 */
const fs = require("node:fs");
const path = require("node:path");
const topics = require("../src/topics.js");
const walk = require("../src/walk-first.js");
/** The text of one script of the app. */
const read = file => fs.readFileSync(path.join(__dirname, "..", "src", file + ".js"), "utf8");
const FILE = path.join(__dirname, "..", "docs", "ACTIVITIES.md");

/** Keep arguments too. Two pictures can open the same function with different activities. */
function doors() {
  const groups = new Map(Object.entries(require("../src/doors.js").groups).flatMap(([group, names]) => names.map(name => [name, group])));
  const records = new Map();
  /** Adds one activity with everything it opens. A second one with the same name is a mistake. */
  function add(id, label, body) {
    const calls = [...body.matchAll(/\b(open[A-Z]\w*|launchPractice)\(([^()]*)\)/g)].map(
      ([, name, args]) => (groups.get(name) || "start") + "." + name + "(" + args + ")"
    );
    if (!label || !calls.length || records.has(id)) throw Error("Check the door for " + id);
    records.set(id, { label, target: calls.join(" or ") });
  }
  const source = read("doors");
  const list = source.slice(source.indexOf("const tiles = ["), source.indexOf("for (const [id, label, icon, tone, open]"));
  // The tiles, one line each.
  for (const [, id, label, body] of list.matchAll(/^ {4}\[\s*"([\w-]+)",\s*"([^"]+)",([\s\S]*?)(?=^ {4}\[|^ {2}\];)/gm))
    add(id, label, body);
  const sticker = read("ui-stickers").match(/playCorner\.register\(\{ id: "([^"]+)", label: "([^"]+)", (.*) \}\);/);
  if (!sticker) throw Error("Check the sticker book door");
  add(...sticker.slice(1));

  const pages = read("ui-pages");
  const other = pages.slice(pages.indexOf("const doors = {"), pages.indexOf("/** The words, picture and action"));
  const storyOpen = pages.match(/story = .*?open: \(\) => (\w+)\(group\)/)[1];
  const launch = pages.match(/launch = id => \(\) => (\w+)\(id\)/)[1];
  // The activities that open another way, such as from Settings.
  for (const [, id, body] of other.matchAll(/^ {4}"?([\w-]+)"?: (.+)$/gm)) {
    const group = body.match(/story\("([^"]+)"/)?.[1];
    const label = body.match(/label: "([^"]+)"/)?.[1] || (group && topics.STORIES);
    add(id, label, group ? storyOpen + '("' + group + '")' : body.replace("launch(", launch + "("));
  }
  return records;
}

/** A quick link and the permanent Talk button have a home too. Ranking by use never moves an item between pages. */
function menu(data = topics, links = doors()) {
  const rows = [];
  /** Adds a row for one activity on one page. */
  function put(page, entry) {
    const id = data.idOf(entry),
      door = links.get(id);
    if (!door) throw Error("Missing door for " + id);
    const title = Array.isArray(entry) && entry[1] !== door.label ? entry[1] + " (" + door.label + ")" : door.label;
    rows.push(`| ${page} | \`${id}\` | ${title} | \`${door.target}\` |`);
  }
  // Every page and its tiles.
  for (const t of data.all)
    // Each tile on it.
    for (const entry of t.tiles) put([data.parentOf(t.id), t.id].filter(Boolean).join("/") + " · " + t.title, entry);
  // The choices at the top of a page.
  for (const [page, ids] of Object.entries(data.quick)) for (const id of ids) put(page + "/quick", id);
  // The ones without a tile, with where to find them.
  for (const [id, where] of Object.entries(data.elsewhere)) put(where, id);
  return rows;
}

/** Match the walk to the name and first step of the actual round, including default starts and the two transport formats. */
function opening(trip, round = 0) {
  const start = trip.start(round),
    route = trip.trips?.[round];
  const title = trip.rounds?.[round] ?? trip.rides?.[round]?.title ?? (route && [route.route, route.from, route.to].join(" / "));
  if (!title || start.round !== round || !start.step) throw Error("Unknown starting point for round " + (round + 1));
  return title + " · " + start.step;
}
/** List the starting situation of every existing course offer. */
function walks() {
  const files = { "my-door": "at-my-door", laundromat: "laundry-trip" };
  return Object.entries(walk.courses).map(([course, w]) => {
    const trip = require("../src/" + (files[w.tile] || w.tile) + ".js");
    return `| \`${course}\` | \`${w.tile}\` | \`${w.open}\` | ${w.round === undefined ? "Default" : w.round + 1} | ${opening(trip, w.round)} |`;
  });
}

/** A readable baseline for review. Deliberately independent of the app and its normal regeneration step. */
function text() {
  const entries = menu(),
    starts = walks();
  return [
    "# Where each activity opens",
    "",
    "These " +
      entries.length +
      " entries include Practice, Play, Town, the quick links and Talk. A second name in parentheses is the original tile label. The prefix on a door names the loading group or the initial scripts.",
    "",
    "Keep this list under review. For an intentional change, read the diff from `node scripts/activity-list.js` and commit it with the source. A missing activity needs restoring.",
    "",
    "| Page | ID | Name | Door |",
    "| --- | --- | --- | --- |",
    ...entries,
    "",
    "## Optional walks in staff courses",
    "",
    "Each of the " +
      starts.length +
      " links has a starting point. The round numbers here start at 1. Check the opening against the course question before accepting a change.",
    "",
    "| Course | Activity | Door | Round | Meaning and first step |",
    "| --- | --- | --- | --- | --- |",
    ...starts,
    ""
  ].join("\n");
}
module.exports = { FILE, text, menu, doors, opening, walks };
if (require.main === module) fs.writeFileSync(FILE, text());
