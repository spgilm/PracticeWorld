#!/usr/bin/env node
"use strict";
/**
 * posters.js — Shows every poster on one page, and lists the activities that don't have one yet.
 *   node scripts/posters.js                 the list of activities that still use a scene
 *   node scripts/posters.js sheet.html      also writes a page with every poster and its name, to open in a browser
 * How to draw one: docs/STYLE_GUIDE.md#posters.
 */
const fs = require("node:fs"),
  path = require("node:path");
const root = path.join(__dirname, "..");
const posters = require("../src/posters.js");
const topics = require("../src/topics.js");

/** The name of every activity on a page of the menu, once each, in the order of the pages. */
const activities = () => [...new Set(topics.all.flatMap(topic => topic.tiles.map(topics.idOf)))];
/** The ones without a poster. They show a scene of the place until then. */
const missing = () => activities().filter(id => !posters.has(id));

/** A page with every poster the way a tile shows it: the picture, and the bar with its name. */
function sheet() {
  const tiles = Object.keys(posters.bars).map(name => {
    const { color, words } = posters.bar(name),
      art = fs.readFileSync(path.join(root, posters.file(name)), "utf8");
    return `<figure style="background:${color};color:${words}">${art}<figcaption>${name}</figcaption></figure>`;
  });
  return `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>PracticeWorld posters</title>
<style>body{margin:16px;background:#e6eff8;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px;font:700 16px system-ui}
figure{margin:0;border-radius:18px;overflow:hidden;text-align:center}svg{display:block;width:100%;height:auto}figcaption{padding:12px}</style>
${tiles.join("\n")}</html>\n`;
}

if (require.main === module) {
  const file = process.argv[2],
    left = missing();
  if (file) fs.writeFileSync(file, sheet());
  console.log(Object.keys(posters.bars).length + " posters. " + left.length + " activities still use a scene:");
  console.log(left.join(", "));
}
module.exports = { activities, missing, sheet };
