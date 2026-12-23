"use strict";
/**
 * The app's styles are split by subject in styles/. The build joins them into one style.css, in the order of their
 * numbers, so visitors download one file. A folder without styles/ keeps its own style.css (used by the build tests).
 */
const fs = require("node:fs");
const path = require("node:path");

/** @returns {string[]} The style files, in the order they apply. */
function files(root) {
  const folder = path.join(root, "styles");
  if (!fs.existsSync(folder)) return ["style.css"];
  return fs
    .readdirSync(folder)
    .filter(name => /^\d\d-[a-z-]+\.css$/.test(name))
    .sort()
    .map(name => "styles/" + name);
}
/** Every rule in one string. The joined file sits one folder higher, so its links to fonts lose their "../". */
function read(root) {
  const list = files(root);
  if (list[0] === "style.css") return fs.readFileSync(path.join(root, "style.css"), "utf8");
  return list
    .map(file => fs.readFileSync(path.join(root, file), "utf8").trimEnd() + "\n")
    .join("\n")
    .replace(/url\((["']?)\.\.\//g, "url($1");
}

/** The same rules without comments, blank lines and indents: what visitors download. Quoted text is left alone. */
function slim(css) {
  return css
    .replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\/\*[\s\S]*?\*\//g, (all, quoted) => quoted || "")
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean)
    .join("\n");
}

/** Puts one link to style.css where the page lists the separate files. */
function link(html) {
  let first = true;
  return html.replace(/[ \t]*<link rel="stylesheet" href="styles\/[^"]+">\n?/g, () => {
    if (!first) return "";
    first = false;
    return '<link rel="stylesheet" href="style.css">\n';
  });
}
module.exports = { files, read, slim, link };
