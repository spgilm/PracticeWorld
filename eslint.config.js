"use strict";
/**
 * Looks for likely mistakes. The app's files are classic scripts that share one global scope, so the names each file
 * declares at the top level are collected here first. A name that no file declares is then a real mistake.
 */
const fs = require("node:fs");
const path = require("node:path");
const js = require("@eslint/js");
const espree = require("espree");
const globals = require("globals");

const generated = [
  "src/dialogue-*.js",
  "src/staff-lang-*.js",
  "src/qrcode-vendor.js",
  "src/story-voice-index.js",
  "src/story-list.js",
  "src/search-list.js",
  "src/search-moments.js",
  "src/search-people.js"
];

/** Every name the scripts in src/ share. */
function sharedNames() {
  const names = {};
  // Every script of the app, and the list of states.
  const add = name => (names[name] = "writable");
  // Each script of the app.
  for (const file of [...fs.readdirSync(path.join(__dirname, "src")).filter(f => f.endsWith(".js")), "states/index.js"]) {
    const code = fs.readFileSync(path.join(__dirname, "src", file), "utf8");
    // The names a script makes at its top level can be used by the other scripts.
    for (const part of espree.parse(code, { ecmaVersion: "latest" }).body) {
      if (part.type === "VariableDeclaration") for (const one of part.declarations) for (const name of namesIn(one.id)) add(name);
      else if (part.id) add(part.id.name);
    }
    // The same for names it puts on globalThis.
    for (const [, name] of code.matchAll(/globalThis\.(\w+)\s*=[^=]/g)) add(name);
  }
  return names;
}
/** The names in `a`, `{a, b: c}` or `[a, b]`. */
function namesIn(node) {
  if (!node) return [];
  if (node.type === "Identifier") return [node.name];
  if (node.type === "ObjectPattern") return node.properties.flatMap(p => namesIn(p.value || p.argument));
  if (node.type === "ArrayPattern") return node.elements.flatMap(namesIn);
  return namesIn(node.left || node.argument);
}

const rules = {
  ...js.configs.recommended.rules,
  "no-unused-vars": ["error", { vars: "local", args: "none", caughtErrors: "none", ignoreRestSiblings: true }],
  "no-redeclare": ["error", { builtinGlobals: false }],
  "no-empty": ["error", { allowEmptyCatch: true }],
  // Off: other files may read a shared name later, and hidden characters are stripped from typed text on purpose.
  "no-useless-assignment": "off",
  "no-control-regex": "off",
  "no-self-compare": "error",
  "no-unreachable-loop": "error",
  "no-template-curly-in-string": "error",
  "no-eval": "error",
  "no-implied-eval": "error",
  "no-new-func": "error"
};

module.exports = [
  { ignores: ["dist/**", "research/**", ...generated] },
  {
    files: ["src/**/*.js"],
    languageOptions: {
      sourceType: "script",
      ecmaVersion: "latest",
      globals: { ...globals.browser, module: "readonly", require: "readonly", ...sharedNames() }
    },
    rules
  },
  {
    files: ["scripts/**/*.js", "*.js"],
    languageOptions: { sourceType: "commonjs", ecmaVersion: "latest", globals: { ...globals.node, ...globals.browser, ...sharedNames() } },
    rules
  }
];
