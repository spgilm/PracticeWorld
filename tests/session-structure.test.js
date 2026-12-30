"use strict";
/** Session pieces load in order with one owner each, and pausing keeps its order. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
/** The text of a file in the project. */
const read = p => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
test("legacy and session definitions load before shell and have unique ownership", () => {
  const html = read("index.html"), app = read("src/app.js");
  const town = require("../src/loader.js").lazy.townWalk;
  for (const [file, names] of [["ui-legacy", ["renderDSP","renderCommunicationLab"]],["session",["resetPracticeSession","pausePracticeSession"]]]) {
    const i = html.indexOf('src="'+"src/"+file+'.js"');
    // The older staff screens come with the town. The rules for a session are there from the start.
    if (file === "ui-legacy") assert.ok(i < 0 && town.includes("src/" + file + ".js"));
    else assert.ok(i >= 0 && i < html.indexOf('src="src/app.js"'));
    for (const name of names) {
      const declaration = new RegExp("^function "+name+"\\(", "m");
      assert.match(read("src/"+file+".js"), declaration);
      assert.doesNotMatch(app, declaration);
    }
  }
});
test("pause lifecycle preserves mode-specific transition and cancellation order", () => {
  const events = [];
  /** Writes down what happened and pauses. */
  const transition = (s,a) => { events.push(a.type); return {...s,paused:true}; };
  const c = vm.createContext({
    mode:"market-play", marketGame:{}, marketPlay:{transition}, paused:false, response:"",
    render:()=>events.push("render"), focusTitle:()=>events.push("focus"),
    stopSpeech:()=>events.push("stop"), announce:()=>events.push("announce"),
    life:{}, lifeSim:{pause:s=>{events.push("life pause");return {...s,paused:true};}}
  });
  vm.runInContext(read("src/session.js"), c);
  c.pausePracticeSession(); assert.equal(c.marketGame.paused,true);
  assert.deepEqual(events.splice(0),["pause","render","focus"]);
  c.mode="life"; c.pausePracticeSession(); assert.equal(c.life.paused,true);
  assert.deepEqual(events.splice(0),["life pause","stop","render","focus"]);
  c.mode="home"; c.pausePracticeSession(); assert.deepEqual(events.splice(0),["announce"]);
  c.mode="my-day"; c.pausePracticeSession(); assert.deepEqual(events.splice(0),["stop","announce"]);
  c.mode="aac"; c.pausePracticeSession(); assert.equal(c.paused,true);
  assert.equal(c.response,"Of course. Take as much time as you need.");
  assert.deepEqual(events,["stop","render","focus"]);
});
