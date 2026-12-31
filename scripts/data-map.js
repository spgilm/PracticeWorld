"use strict";
/**
 * Writes docs/DATA_MAP.md: everything the app keeps, what sort of data it is, and where it can go (roadmap item 456).
 *   node scripts/data-map.js
 * tests/data-map.test.js fails when the page is out of date.
 */
const fs = require("node:fs");
const path = require("node:path");
const FILE = path.join(__dirname, "..", "docs", "DATA_MAP.md");
const TYPES = {
  private: "Private: health, meetings, own pictures, or who uses this device",
  yours: "Yours: something the person wrote or made",
  progress: "Progress: what was played or finished",
  choice: "Choice: a setting"
};
/** Held only while a screen is open. Closing it, or the app, forgets it. */
const MEMORY = [
  ["What was asked last in Find something, and the result that was opened", "Until the app closes"],
  ["The last pages, for Where was I?, and a mark or one part of Everything", "Until the app closes"],
  ["Talk board message", "Until it is cleared, the player is switched or the app closes"],
  ["Words for now on the talk board", "Until practice starts over"],
  ["“Say it my way” answers", "Until the next step of the story or talk"],
  ["Staff practice notes, handoffs and plans", "Until the page changes. They can be printed"],
  ["A comic, painting, picture or story that wasn’t kept", "Until the maker closes. It asks first"],
  ["Messages in the practice inbox and texts", "Until the window closes"]
];
/** The text of DATA_MAP.md: every saved key, what kind of data it is, and whether it can sync. */
function text() {
  const saved = require("../src/saved-things.js"),
    sync = Object.values(require("../src/sync.js").KEYS);
  const lines = [
    "# What the app keeps",
    "",
    "Made by `scripts/data-map.js`. Don’t edit it by hand. A test compares this list with every key in the code.",
    "",
    "Everything is in this browser. **Backup** means it goes into a backup file when someone makes one and ticks that kind. **Account** means it can be copied to an optional account, only after someone signs in and turns syncing on. Nothing goes to an account by itself.",
    ""
  ];
  // A table for each kind of thing that is kept.
  for (const [id, about] of Object.entries(TYPES)) {
    lines.push(
      "## " + about,
      "",
      "| Kind | Saved as | Backup | Account | Can be deleted in “What is saved here” |",
      "| --- | --- | --- | --- | --- |"
    );
    // A row for each thing in it: where it is kept, and whether it is in a backup or an account.
    for (const kind of saved.kinds.filter(k => k.type === id)) {
      const cloud = sync.filter(k => saved.kindOf(k) === kind).map(k => "`" + k.slice(saved.PREFIX.length) + "`");
      lines.push(
        "| " +
          [
            kind.title,
            kind.keys.map(k => "`" + k + "`").join(", "),
            "yes",
            cloud.join(", ") || "never",
            kind.stays ? "No. " + kind.stays : "yes"
          ].join(" | ") +
          " |"
      );
    }
    lines.push("");
  }
  lines.push("## Never saved", "", "| What | How long it lasts |", "| --- | --- |", ...MEMORY.map(r => "| " + r.join(" | ") + " |"), "");
  lines.push(
    "## In an optional account",
    "",
    "The keys in the Account column, up to 100 KB for each player, and photos up to 20 MB if someone turns those on. Each person can open only their own rows. Deleting the account deletes the copy.",
    ""
  );
  return lines.join("\n");
}
module.exports = { FILE, TYPES, text };
if (require.main === module) {
  fs.writeFileSync(FILE, text());
  console.log("Wrote docs/DATA_MAP.md");
}
