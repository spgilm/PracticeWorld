"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../src/ui-skills.js"), "utf8");

function helperFixture(paused = false) {
  const calls = [];
  const context = vm.createContext({
    helper: {person: "Jordan", reply: "Before"},
    helperText: "Private draft",
    helperTokens: ["my", "words"],
    H: {reply: (previous, state, value, method) => {
      calls.push(["transition", value, method]);
      return {...previous, reply: "Authored response", paused};
    }},
    document: {getElementById: () => ({checked: true})},
    characterKit: {tone: () => "calm"},
    practiceAudio: {readAuthored: (text, settings) => calls.push(["speech", text, settings.character, settings.tone])},
    render: () => calls.push("render"),
    focusTitle: () => calls.push("focus"),
    announce: text => calls.push(["announce", text])
  });
  vm.runInContext(source, context);
  return {context, calls};
}

test("skill repair retains the unsubmitted draft and narrates only the authored reply", () => {
  const {context, calls} = helperFixture();
  context.sendSkillHelperReply({id: "shopping"}, "Please repeat", "text", true);
  assert.equal(context.helperText, "Private draft");
  assert.deepEqual(Array.from(context.helperTokens), ["my", "words"]);
  assert.deepEqual(calls, [
    ["transition", "Please repeat", "text"], "render", "focus",
    ["announce", "Authored response"], ["speech", "Authored response", "Jordan", "calm"]
  ]);
});

test("committed skill reply clears drafts and paused conversation skips automatic speech", () => {
  const {context, calls} = helperFixture(true);
  context.sendSkillHelperReply({id: "shopping"}, "stop", "aac", false);
  assert.equal(context.helperText, "");
  assert.equal(context.helperTokens.length, 0);
  assert.deepEqual(calls, [
    ["transition", "stop", "aac"], "render", "focus", ["announce", "Authored response"]
  ]);
});

test("invalid skill reply retains the draft and does not redraw", () => {
  const {context, calls} = helperFixture();
  context.H.reply = () => { throw Error("Invalid response"); };
  context.sendSkillHelperReply({id: "shopping"}, "", "text", false);
  assert.equal(context.helperText, "Private draft");
  assert.deepEqual(Array.from(context.helperTokens), ["my", "words"]);
  assert.deepEqual(calls, [["announce", "Invalid response"]]);
});
