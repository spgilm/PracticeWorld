"use strict";
// Structural checks protect classic-script ordering after moving feature renderers.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");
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
  for (const dep of ["ui-utils", "adventures", "town-leisure", "personal-world", "activities", "audio"]) {
    assert.ok(loaded.indexOf("src/" + dep + ".js") < loaded.indexOf("src/app.js"));
  }
});

test("extracted renderer ownership is unique and each feature loads after its domain", () => {
  const loaded = scripts();
  const shell = read("src/app.js");
  const modules = [
    ["ui-adventure", "adventures", ["renderAdventure"]],
    ["ui-leisure", "town-leisure", ["openLeisure", "renderLeisure"]],
    ["ui-personal", "personal-world", ["openPersonal", "renderPersonal"]],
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

test("stylesheet navigation retains contiguous numbered cascade sections", () => {
  const sections = [...read("style.css").matchAll(/^\/\* (\d{2}) · /gm)].map(m => Number(m[1]));
  assert.deepEqual(sections, Array.from({length: 32}, (_, i) => i + 1));
});
