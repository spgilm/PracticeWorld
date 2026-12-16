"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const recreation = require("../src/recreation.js");
const personal = require("../src/personal-world.js");

const act = (state, type, extra = {}) => recreation.transition(state, {type, ...extra});
const compose = (...notes) => notes.reduce((state, id) => act(state, "note", {id}), recreation.start());

test("save and undo preserve the independent melody snapshot", () => {
  const draft = compose("C", "E", "G");
  const saved = act(draft, "saveMelody");
  assert.deepEqual(saved.melodies, [["C", "E", "G"]]);
  assert.notEqual(saved.melodies[0], saved.music);
  const edited = act(act(saved, "undoNote"), "note", {id: "A"});
  assert.deepEqual(edited.music, ["C", "E", "A"]);
  assert.deepEqual(edited.melodies, [["C", "E", "G"]]);
  assert.deepEqual(draft.melodies, []);
});

test("loading a melody requires an empty draft and makes an independent copy", () => {
  const saved = act(compose("D", "G"), "saveMelody");
  assert.equal(act(saved, "loadMelody", {index: 0}), saved);
  const empty = act(saved, "clearMusic");
  const loaded = act(empty, "loadMelody", {index: 0});
  assert.deepEqual(loaded.music, ["D", "G"]);
  assert.notEqual(loaded.music, loaded.melodies[0]);
  assert.deepEqual(act(loaded, "undoNote").melodies, [["D", "G"]]);
});

test("melody collection capacity does not silently discard saved work", () => {
  let state = compose("C");
  for (let i = 0; i < recreation.melodyCollectionLimit; i++) {
    state = act(state, "saveMelody");
  }
  assert.equal(state.melodies.length, 8);
  assert.equal(act(state, "saveMelody"), state);
  const removed = act(state, "removeMelody", {index: 3});
  assert.equal(removed.melodies.length, 7);
  assert.equal(act(removed, "saveMelody").melodies.length, 8);
  assert.equal(state.melodies.length, 8);
});

test("empty melody actions and invalid indices are harmless", () => {
  const empty = recreation.start();
  assert.equal(act(empty, "undoNote"), empty);
  assert.equal(act(empty, "saveMelody"), empty);
  const saved = act(act(compose("A"), "saveMelody"), "clearMusic");
  for (const index of [-1, 1, .5, "0", NaN, undefined]) {
    assert.equal(act(saved, "loadMelody", {index}), saved);
    assert.equal(act(saved, "removeMelody", {index}), saved);
  }
});

test("saved melodies retain the original draft limit and reset independently", () => {
  const draft = compose(...Array(20).fill("G"));
  assert.equal(draft.music.length, recreation.melodyLimit);
  const saved = act(draft, "saveMelody");
  assert.equal(saved.melodies[0].length, 16);
  assert.deepEqual(recreation.start().melodies, []);
  assert.deepEqual(saved.access, recreation.start().access);
});

test("gallery copy is independent of saved artwork and costs no fictional money", () => {
  const tiles = Array(12).fill("teal");
  const gallery = act(recreation.start(), "saveArt", {tiles});
  const blank = personal.start();
  const copy = personal.transition(blank, {type: "loadPainting", tiles: gallery.art[0]});
  assert.deepEqual(copy.painting, tiles);
  assert.notEqual(copy.painting, gallery.art[0]);
  assert.equal(copy.wallet, blank.wallet);
  assert.equal(copy.orders, blank.orders);
  const edited = personal.transition(copy, {type: "paint", cell: 0, color: "blue"});
  assert.equal(edited.painting[0], "blue");
  assert.equal(gallery.art[0][0], "teal");
  assert.equal(blank.painting[0], "cream");
});

test("gallery copy refuses to overwrite a nonblank draft", () => {
  const blank = personal.start();
  const draft = personal.transition(blank, {type: "paint", cell: 4, color: "gold"});
  assert.equal(personal.isBlankPainting(blank), true);
  assert.equal(personal.isBlankPainting(draft), false);
  const action = {type: "loadPainting", tiles: Array(12).fill("blue")};
  assert.equal(personal.transition(draft, action), draft);
  const cleared = personal.transition(draft, {type: "clearPainting"});
  assert.deepEqual(personal.transition(cleared, action).painting, action.tiles);
});

test("gallery copy rejects malformed and sparse painting data", () => {
  for (const tiles of [null, [], Array(12), Array(12).fill("unknown"), Array(13).fill("teal")]) {
    assert.throws(() => personal.transition(personal.start(), {type: "loadPainting", tiles}), /Invalid painting/);
  }
});

test("music pace is optional and independent of saved compositions", () => {
  const saved = act(compose("C", "D"), "saveMelody");
  const gentle = act(saved, "musicPace", {id: "gentle"});
  assert.equal(gentle.musicPace, "gentle");
  assert.equal(recreation.musicPaces.gentle, .40);
  assert.equal(recreation.musicPaces.standard, .24);
  assert.equal(gentle.music, saved.music);
  assert.equal(gentle.melodies, saved.melodies);
  assert.equal(saved.musicPace, "standard");
  assert.equal(recreation.start().musicPace, "standard");
  assert.throws(() => act(saved, "musicPace", {id: "__proto__"}), /Unknown music pace/);
});

test("gentle playback schedules the same notes farther apart without changing the default", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const vm = require("node:vm");
  const scheduled = [];
  class AudioContext {
    constructor() {
      this.currentTime = 10;
      this.state = "running";
      this.destination = {};
    }
    createOscillator() {
      return {
        frequency: {},
        connect(gain) { return gain; },
        start(time) { scheduled.push(time); },
        stop() {},
        disconnect() {}
      };
    }
    createGain() {
      return {
        gain: {setValueAtTime() {}, exponentialRampToValueAtTime() {}},
        connect() {},
        disconnect() {}
      };
    }
  }
  const context = vm.createContext({
    window: {AudioContext},
    announce: () => assert.fail("Unexpected audio error")
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../src/ui-recreation.js"), "utf8"), context);
  context.playRecreationNotes(["C", "E", "G"], recreation.musicPaces.gentle);
  assert.deepEqual(scheduled, [10, 10.4, 10.8]);
  scheduled.length = 0;
  context.playRecreationNotes(["C", "E", "G"]);
  assert.deepEqual(scheduled, [10, 10.24, 10.48]);
});
