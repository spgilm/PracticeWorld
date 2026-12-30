/** picture-list.js — Lists every small picture (emoji) the app draws, so scripts/picture-font.py can put them all in the
 * picture font. By hand: node scripts/picture-list.js prints the list as JSON. */
"use strict";
const fs = require("fs"),
  path = require("path");
const root = path.resolve(__dirname, "..");

/** Every script and data file in a folder and the folders in it. Recorded voices hold no pictures and are large. */
function filesIn(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) return filesIn(full);
    return /\.(js|json)$/.test(entry.name) && !/^dialogue-(clips|extra)/.test(entry.name) ? [full] : [];
  });
}

/** Whether these letters are a picture. A plain sign such as ⏸ stays text unless the "draw me" mark (FE0F) follows it. */
const isPicture = letters =>
  /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(letters) &&
  (/\p{Emoji_Presentation}|\uFE0F/u.test(letters) || letters.includes("\u200D"));

/** The pictures in a text, in order. A picture made of several parts, such as two people holding hands, counts as one. */
const picturesIn = text =>
  [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text)].map(part => part.segment).filter(isPicture);

/** One name for a picture, from its code points without the "draw me" mark: 1f4c5, or 1f9d1-200d-1f373. */
const nameOf = letters =>
  [...letters]
    .map(letter => letter.codePointAt(0).toString(16))
    .filter(code => code !== "fe0f")
    .join("-");

/** Every picture the app uses, once each and in a fixed order. */
function used() {
  const names = new Set();
  // Every script, and the page itself.
  for (const file of [path.join(root, "index.html"), ...filesIn(path.join(root, "src"))])
    // Each picture in it.
    for (const letters of picturesIn(fs.readFileSync(file, "utf8"))) names.add(nameOf(letters));
  return [...names].sort();
}

module.exports = { used, picturesIn, nameOf };
if (require.main === module) console.log(JSON.stringify(used()));
