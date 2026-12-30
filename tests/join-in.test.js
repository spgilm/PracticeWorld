/** Joining, watching and leaving are all valid. A private question never asks for input. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { start, view, choose } = require("../src/join-in.js");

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

test("watch at a distance, then approach on your own time", () => {
  const watching = take(start(), "watch");
  assert.equal(watching.step, "watch");
  assert.match(view(watching).words, /when you’re ready/);
  hint(watching, "play", /when you’re ready/);
  const table = take(watching, "over");
  assert.equal(view(table).message, "Can I join?");
  hint(table, "take", /still playing.*Ask first/);
  assert.equal(take(table, "wave").step, "invite");
});

test("speech, a gesture and a card each invite me to the next game without committing me to play", () => {
  for (const how of ["hi", "wave", "card"]) {
    const invite = take(start(), "over " + how);
    assert.match(view(invite).words, /Sure! Next round/);
    const drink = take(invite, "drink");
    assert.equal(drink.step, "drink");
    hint(drink, "play", /Go back/);
    const deal = take(drink, "back");
    assert.deepEqual(deal, take(invite, "wait"));
    assert.match(view(take(deal, "play")).words, /first card/);
    assert.match(view(take(deal, "watch")).words, /choose to watch/);
    for (const action of ["play", "watch"]) {
      assert.deepEqual(take(deal, action + " next"), start(1));
    }
  }
});

test("asking when is optional, and each of the three ways to leave has its own ending", () => {
  for (const answer of ["when", "ok"]) {
    const plans = take(start(1), answer);
    assert.equal(view(plans).words.includes("ten minutes"), answer === "when");
    assert.match(view(plans).words, /still welcome/);
    for (const [id, result] of [["later", /room for you/], ["else", /book/], ["home", /head home/]]) {
      const end = take(plans, id);
      assert.match(view(end).words, result);
      assert.deepEqual(take(end, "next"), start(2));
    }
  }
});

test("Kofi accepts every answer. No choice gives him an address. Every step has a message", () => {
  const hug = start(2);
  assert.match(view(hug).message, /No, thanks/);
  for (const [id, result] of [["hug", /share a hug/], ["wave", /wave instead/], ["no", /gives you space/]]) {
    const reply = take(hug, id);
    assert.match(view(reply).words, /Sure/);
    assert.match(view(reply).words, result);
    assert.ok(view(reply).message);
    const question = take(reply, "next");
    assert.equal(view(question).message, "I don’t share that yet.");
    hint(question, "address", /Keep your address private/);
    hint(question, "next", /asks where you live/);
    for (const ending of ["game", "private"]) {
      const done = take(question, ending);
      assert.equal(view(done).last, true);
      assert.match(view(done).words, /No problem/);
      assert.match(view(done).words, ending === "game" ? /card game/ : /leaves it there/);
      assert.ok(view(done).message);
      assert.deepEqual(take(done, "next"), start());
    }
  }
});

test("watch to the end or deal just once without joining the next hand (621–622)",()=>{
  const bye=take(start(),"watch stay");
  assert.match(view(bye).words,/whole game.*leave/);
  hint(bye,"play",/leave/);
  for(const how of ["bye","leave"]) assert.deepEqual(take(bye,how+" next"),start(1));
  const deal=take(start(),"over card wait once");
  assert.match(view(deal).message,/one deal/);
  hint(deal,"play",/once/);
  assert.match(view(take(deal,"handBack")).words,/takes back the deck/);
});
test("people can pass on a chat and each newcomer makes their own choice (623, 625)",()=>{
  const pair=take(start(1),"quiet");
  assert.match(view(take(pair,"kwame")).words,/says yes/);
  const declined=take(pair,"ines");
  hint(declined,"kwame",/stay here/);
  assert.deepEqual(take(declined,"break"),take(pair,"break"));
  assert.equal(take(declined,"ok home").ending,"home");
  for(const how of ["tell","point"]){
    const turn=take(start(),"over wave wait play");
    const visitor=take(turn,"nia");
    assert.match(view(visitor).message,/Ines’s turn/);
    assert.match(view(take(visitor,how)).words,/Nia says.*watch/);
    assert.match(view(take(turn,"sam "+how)).words,/Sam says.*wait/);
  }
});
test("try both distances after declining a hug and keep the choice while answering (624)",()=>{
  const far=take(start(2),"no space");
  assert.deepEqual(take(far,"near far"),far);
  const end=take(far,"near next private");
  assert.equal(end.choice,"no");
  assert.equal(end.distance,"near");
  assert.deepEqual(take(end,"next"),start());
});
