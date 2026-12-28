/** At the counter, time to choose, ingredient checks and changing a mixed-up order. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { start, view, choose } = require("../src/order-counter.js");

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

test("the next customer can go first, and the player keeps all three choices",()=>{
  const menu=start(),waiting=take(menu,"time");
  assert.match(view(waiting).words,/next person orders first/);
  const back=take(waiting,"ready");
  assert.match(view(back).words,/your turn again/);
  assert.equal(take(back,"time ready time").step,"wait");
  for(const id of ["order","ask"]){
    const options=take(back,id);
    if(id==="ask") assert.match(view(options).words,/I like the soup.*any dish/);
    for(const dish of ["soup","sandwich","salad"]){
      const choice=take(options,dish);
      assert.ok(view(choice).message.includes(dish));
      for(const service of ["here","go"]){
        const end=take(choice,service);
        assert.equal(end.meal,dish);
        assert.equal(end.ending,service);
        assert.match(view(end).words,service==="here"?/table/:/packed to go/);
        assert.deepEqual(take(end,"next"),start(1));
      }
    }
  }
});

test("both allergy choices check a label and preparation without guessing about safety",()=>{
  const need=start(1);
  assert.match(view(need).message,/nut allergy.*touch nuts/i);
  hint(need,"hope",/Ask first.*serious/);
  const unsure=take(need,"ask");
  assert.match(view(unsure).message,/ingredients and how/);
  for(const id of ["check","other"]){
    const end=take(unsure,id);
    assert.match(view(end).words,/label.*how it’s made.*unsure.*don’t eat/);
    assert.doesNotMatch(view(end).words,/safe to eat|nut.free/i);
    assert.match(view(end).message,/touch this food/);
    assert.deepEqual(take(end,"next"),start(2));
  }
});

test("getting soup, keeping a wanted salad and actually leaving are all endings",()=>{
  const mix=start(2);
  assert.match(view(mix).message,/I ordered soup/);
  assert.match(view(take(mix,"leave")).words,/paid for soup.*can also leave/);
  for(const [path,words] of [["tell",/soup you ordered/],["eat",/meets your needs.*keep it/],["leave tell",/soup you ordered/],["leave leave",/decide to leave/]]){
    const end=take(mix,path);
    assert.equal(end.step,"done");
    assert.ok(view(end).last);
    assert.match(view(end).words,words);
    assert.deepEqual(take(end,"next"),start());
  }
});
test("the right soup waits at the height of the player's hand, and the lower counter is always there (882)",()=>{
  const D=require("../scripts/draw-steps.js"), characterProps=require("../src/character-props.js");
  const reach=characterProps.arm("out","#000","#000",false).match(/d="([^"]+)"/)[1];
  const soup=mobility=>D.walk("orderCounter",mobility).find(s=>/You get the soup/.test(s.words)).art;
  for(const [mobility,height,hand] of [[undefined,158,true],["wheelchair",214,true],["power-chair",214,true],["walker",158,false]]){
    const art=soup(mobility);
    assert.ok(art.includes(`translate(388 ${height}) scale(0.5)`),mobility+" dish height");
    assert.ok(art.includes('<rect x="326" y="214" width="150" height="13"'),mobility+" lower counter");
    // Hands on a walker stay on the walker.
    assert.equal(art.includes(reach),hand,mobility+" reach");
  }
});
