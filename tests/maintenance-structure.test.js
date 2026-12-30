"use strict";
// Structural checks protect classic-script ordering after moving feature renderers.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
/** The text of a file in the project. */
const read = p => fs.readFileSync(path.join(root, p), "utf8");
const styles = require("../scripts/styles.js");
/** The scripts that the page loads, in order. */
const scripts = () => [...read("index.html").matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m => m[1]);

test("all runtime JavaScript is loaded exactly once, with shell startup last", () => {
  const loaded = scripts();
  // State rule files (src/states/<code>.js) load when picked; only their index is in index.html.
  const actual = [...fs.readdirSync(path.join(root, "src")).filter(p => p.endsWith(".js")).map(p => "src/" + p), "src/states/index.js"];
  assert.equal(new Set(loaded).size, loaded.length);
  // Heavy files load on demand (src/loader.js) and are listed there instead of in index.html.
  const lazy = Object.values(require("../src/loader.js").lazy).flat();
  assert.equal(lazy.filter(file => loaded.includes(file)).length, 0, "lazy files must not also be in index.html");
  assert.deepEqual([...loaded, ...lazy].sort(), actual.sort());
  assert.equal(loaded.at(-1), "src/app.js");
  for (const dep of ["ui-utils", "personal-world", "activities", "audio"]) {
    assert.ok(loaded.indexOf("src/" + dep + ".js") < loaded.indexOf("src/app.js"));
  }
});

test("extracted renderer ownership is unique and each feature loads after its domain", () => {
  const loaded = scripts();
  const shell = read("src/app.js");
  const modules = [
    ["ui-aac", "activities", ["installSharedAAC", "resetSharedAAC", "refreshSharedAAC"]]
  ];
  for (const [name, domain, functions] of modules) {
    assert.ok(loaded.indexOf("src/" + domain + ".js") < loaded.indexOf("src/" + name + ".js"));
    assert.ok(loaded.indexOf("src/" + name + ".js") < loaded.indexOf("src/app.js"));
    for (const fn of functions) {
      const declaration = new RegExp("^function " + fn + "\\(", "m");
      assert.match(read("src/" + name + ".js"), declaration);
      assert.doesNotMatch(shell, declaration);
    }
  }
});

test("the adventures load when one is picked, and the long list has each one by its real name", () => {
  const { lazy } = require("../src/loader.js"), { adventures } = require("../src/adventures.js"), shell = read("src/ui-everything.js");
  assert.deepEqual(lazy.adventures, ["src/adventures.js", "src/ui-adventure.js"]);
  assert.match(read("src/ui-adventure.js"), /^function renderAdventure\(/m);
  for (const a of adventures) assert.ok(shell.includes('["' + a.id + '", "' + a.title + '"]'), a.id);
});

test("the older town activities load when one is picked, and the street lists each one by its real name", () => {
  const { lazy } = require("../src/loader.js"), { places } = require("../src/town-leisure.js"), street = read("src/ui-explore.js");
  assert.deepEqual(lazy.leisure, ["src/town-leisure.js", "src/ui-leisure.js"]);
  for (const fn of ["openLeisure", "renderLeisure"]) assert.match(read("src/ui-leisure.js"), new RegExp("^function " + fn + "\\(", "m"));
  for (const p of places) assert.ok(street.includes(p.id + ': "' + p.title + '"'), p.id);
});

test("the personal rooms load when one is opened, and the shell keeps no copy of them", () => {
  const { lazy } = require("../src/loader.js"), shell = read("src/app.js"), rooms = read("src/ui-personal.js");
  assert.deepEqual(lazy.personalRooms, ["src/ui-personal.js"]);
  for (const fn of ["openPersonal", "renderPersonal"]) {
    assert.match(rooms, new RegExp("^function " + fn + "\\(", "m"));
    assert.doesNotMatch(shell, new RegExp("^function " + fn + "\\(", "m"));
  }
});

test("stylesheet navigation retains contiguous numbered cascade sections", () => {
  const sections = [...styles.read(root).matchAll(/^\/\* (\d{2}) · /gm)].map(m => Number(m[1]));
  assert.deepEqual(sections, Array.from({length: 32}, (_, i) => i + 1));
});

test("the page lists every style file in order, and the build swaps them for one", () => {
  const html = read("index.html"), listed = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => m[1]);
  assert.ok(listed.length >= 8);
  assert.deepEqual(listed, styles.files(root));
  const built = styles.link(html);
  assert.deepEqual([...built.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => m[1]), ["style.css"]);
  assert.equal(built.replace(/<link rel="stylesheet"[^>]*>\n/, ""), html.replace(/<link rel="stylesheet"[^>]*>\n/g, ""));
  // Each brace that opens in a file closes in the same file, so no rule is cut in two.
  for (const file of listed) { const css = read(file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/"[^"]*"/g, ""); assert.equal(css.split("{").length, css.split("}").length, file); }
});

test("browser tests ask for reduced motion where Playwright listens", () => {
  // At the top level of test.use it is ignored without a word, and a window that is still opening is measured too small.
  for (const file of fs.readdirSync(path.join(root, "browser-tests")).filter(f => f.endsWith(".js"))) {
    const rest = read("browser-tests/" + file).replace(/contextOptions:\s*\{[^}]*\}/g, "");
    for (const [use] of rest.matchAll(/(?:test\.use\(|const phone\s*=\s*)\{[^;]*;/g)) assert.doesNotMatch(use, /reducedMotion/, file);
  }
});
