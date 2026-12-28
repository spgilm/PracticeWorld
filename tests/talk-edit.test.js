/** Talk edits by position, including repeated words, phrase tiles and the message limit. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {edit, sentence} = require("../src/aac-boards.js");

test("replace just the second want and insert before a chosen word without losing the tail", () => {
  const words = Object.freeze(["I", "want", "water", "and", "I", "want", "music"]);
  const changed = edit(words, "replace", 5, 5, "like");
  assert.equal(sentence(changed), "I want water and I like music.");
  assert.deepEqual(edit(changed, "insert", 5, 5, "not"), ["I", "want", "water", "and", "I", "not", "like", "music"]);
  assert.equal(sentence(words), "I want water and I want music.");
  assert.equal(edit(words, "replace", 5, 5, "want"), words);
});

test("a phrase moves by one place with its internal order intact", () => {
  const words = Object.freeze(["a break", "I", "need", "please"]);
  const earlier = edit(words, "earlier", 1, 2);
  assert.equal(sentence(earlier), "I need a break please.");
  assert.deepEqual(edit(earlier, "later", 0, 1), words);
  assert.deepEqual(edit(words, "later", 0), ["I", "a break", "need", "please"]);
  assert.equal(edit(words, "earlier", 0), words);
  assert.equal(edit(words, "later", 2, 3), words);
});

test("24 tiles block insertion but allow replacement, with no changes for an invalid range", () => {
  const full = Object.freeze(Array(24).fill("yes"));
  assert.equal(edit(full, "insert", 1, 1, "no"), full);
  assert.equal(edit(full, "replace", 23, 23, "no").at(-1), "no");
  assert.equal(edit(full.slice(1), "insert", 0, 0, "no").length,24);
  for (const [a,b] of [[-1,0],[1,0],[0,24],[0,0.5]]) assert.equal(edit(full,"replace",a,b,"no"),full);
  assert.equal(edit(full, "replace", 1, 1, "  "), full);
  assert.equal(edit(full, "later", 0), full);
});
