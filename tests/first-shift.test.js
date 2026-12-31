/** Start my shift — guidance, repeated requests, both ways to report a spill and an untimed pause. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { start, view, choose } = require("../src/first-shift.js");

/** Follow an accepted path and guard against accidentally treating a hint as progress. */
function take(state, ids) {
  for (const id of ids.split(" ")) {
    const next = choose(state, id);
    assert.equal(next.note, undefined, state.step + " / " + id);
    state = next.state;
    assert.ok(view(state).words);
  }
  return state;
}

/** A hint keeps the same picture and the same choices. */
function hint(state, id, reason) {
  const next = choose(state, id);
  assert.equal(next.state, state);
  assert.match(next.note, reason);
}

test("clock in before starting, then read or ask as often as needed", () => {
  const first = start();
  hint(first, "floor", /Clock in first.*hours count/);
  const list = take(first, "clock wear");
  assert.match(view(list).words, /Fill the shelf.*Sweep.*Break at 10/);
  const read = take(list, "read read");
  assert.equal(read.step, "list");
  const ask = take(read, "ask ask");
  assert.match(view(ask).words, /Sofia.*shelf first/);
  assert.equal(view(ask).message, "What do I do first?");
  assert.match(view(take(ask, "start")).words, /ready.*shelf is first/);
  assert.deepEqual(take(list, "start next"), start(1));
});

test("asking twice still lets me try and either fix the label or show it to Sofia", () => {
  hint(start(1), "guess", /Everyone asks at a new job/);
  const shown = take(start(1), "ask again again");
  assert.match(view(shown).words, /again.*Print.*Peel/);
  const label = take(shown, "try");
  assert.match(view(label).words, /crooked/);
  for (const [id, result] of [["retry", /straight/], ["show", /together/]]) {
    const done = take(label, id);
    assert.match(view(done).words, result);
    assert.match(view(done).words, /Good that you checked/);
    assert.deepEqual(take(done, "next"), start(2));
  }
});

test("reporting first brings a sign, and posting a sign first still needs a report", () => {
  const spill = start(2);
  hint(spill, "leave", /Someone could slip.*sign.*tell Sofia/);
  const sign = take(spill, "sign");
  assert.equal(sign.step, "warn");
  hint(sign, "broom", /Let Sofia know/);
  assert.match(view(take(sign, "tell")).words, /sees the sign/);
  assert.match(view(take(spill, "tell")).words, /puts up a sign/);
  for (const path of ["sign tell", "tell"]) {
    const check = take(spill, path);
    assert.match(view(check).words, /Are you OK/);
    const rest = take(check, "minute");
    assert.equal(rest.step, "break");
    hint(rest, "next", /time you need/);
    hint(rest, "broom", /time you need/);
    const clean = take(rest, "ready");
    assert.deepEqual(clean, take(check, "ok"));
    hint(clean, "hands", /Glass can cut you.*broom/);
    const end = take(clean, "broom");
    assert.match(view(end).words, /Things break. It’s OK/);
    assert.equal(view(end).last, true);
    assert.deepEqual(take(end, "next"), start());
  }
});

test("661 and 665: waiting preserves the list, and a handoff starts after the last section I actually filled",()=>{
  const start4=start(3);
  hint(start4,"fill",/Sofia’s list/);
  assert.match(view(take(start4,"wait leave")).words,/stays/);
  const shelves=take(start4,"check wait check accept swept");
  hint(shelves,"pass",/Section 1 is empty/);
  for(const n of [1,2]){
    const end=take(shelves,"fill ".repeat(n)+"pass");
    assert.match(view(end).words,new RegExp("Last filled section "+n+". Start with section "+(n+1)));
    assert.match(view(end).message,new RegExp("Section "+(n+1)));
  }
  assert.match(view(take(shelves,"fill fill fill")).words,/All three/);
});
test("662–664: a different view, a repeated demonstration and an interruption never print a second label",()=>{
  for(const size of ["large","picture"]){
    const label=take(start(4),size);
    assert.equal(label.format,size);
    assert.match(view(label).words,/Soup · Shelf 3 · \$2/);
    const demo=take(label,"silent repeat watch forward repeat watch back forward try");
    assert.equal(demo.printed,undefined);
    for(const reply of ["answer","later"]){
      const ready=take(demo,"print "+reply+" resume");
      hint(ready,"print",/already printed/);
      const end=take(ready,"peel");
      assert.equal(end.printed,1);assert.equal(end.format,size);
      assert.deepEqual(take(end,"next"),start());
    }
  }
});
