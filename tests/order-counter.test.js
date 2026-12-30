/** At the counter, time to choose, ingredient checks and changing a mixed-up order. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const trip = require("../src/order-counter.js"), { start, view, choose } = trip;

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
    assert.match(view(end).words,words);
    assert.deepEqual(take(end,"next"),start(3));
  }
});
test("the right soup waits at the height of the player's hand, and the lower counter is always there (882)",()=>{
  const D=require("../scripts/draw-steps.js"), characterProps=require("../src/character-props.js");
  const reach=characterProps.arm("out","#000","#000",false).match(/d="([^"]+)"/)[1];
  /** The picture where the soup is ready. */
  const soup=mobility=>D.walk("orderCounter",mobility).find(s=>/You get the soup/.test(s.words)).art;
  for(const [mobility,height,hand] of [[undefined,158,true],["wheelchair",214,true],["power-chair",214,true],["walker",158,false]]){
    const art=soup(mobility);
    assert.ok(art.includes(`translate(388 ${height}) scale(0.5)`),mobility+" dish height");
    assert.ok(art.includes('<rect x="326" y="214" width="150" height="13"'),mobility+" lower counter");
    // Hands on a walker stay on the walker.
    assert.equal(art.includes(reach),hand,mobility+" reach");
  }
});

test("when the last sandwich is gone I can see the menu again or leave, and nobody picks for me (571)",()=>{
  const gone=start(3);
  assert.match(view(gone).words,/last one is gone.*didn’t pay/);
  assert.equal(take(gone,"menu").meal,undefined,"nothing is picked in its place");
  hint(take(gone,"menu"),"sandwich",/Soup and salad are still here/);
  for(const way of ["leave","menu leave"]) assert.match(view(take(gone,way)).words,/didn’t order, so you didn’t pay/);
});
test("a change to takeout keeps the same meal and never orders again (574)",()=>{
  for(const meal of ["soup","salad"]){
    const table=take(start(3),"menu "+meal), bag=take(table,"packed");
    assert.equal(bag.meal,meal);
    assert.match(view(bag).words,new RegExp("same "+meal+" in a bag.*don’t order or pay again"));
    assert.match(view(take(table,"stay")).words,new RegExp("finish your "+meal));
    assert.deepEqual(take(bag,"next"),start(4));
  }
});
test("changing the second bag leaves the first one as it was (572)",()=>{
  const bags=take(start(4),"give");
  assert.deepEqual(trip.bags(bags),["soup","salad"]);
  assert.deepEqual(trip.bags(take(bags,"change")),["soup","sandwich"]);
  assert.deepEqual(trip.bags(take(bags,"keep")),["soup","salad"]);
});
test("I match my slip to one of two numbers that look alike, or ask Morgan to show me (573)",()=>{
  assert.deepEqual([trip.mine,trip.theirs],[36,63]);
  const number=take(start(4),"give change");
  hint(number,"theirs",/says 63.*slip says 36/);
  assert.match(view(take(number,"point")).words,/by order 36.*Order 63 stays/);
  assert.equal(take(number,"mine").step,"missing");
  assert.equal(take(number,"point mine").step,"missing");
});
test("only the missing roll changes: it comes, or its money comes back (575)",()=>{
  for(const [change,second] of [["change","sandwich"],["keep","salad"]]){
    const missing=take(start(4),"give "+change+" mine"), whole=trip.prices.soup+trip.prices[second];
    assert.equal(trip.bill(missing),whole+trip.prices.roll);
    const roll=take(missing,"roll"), less=take(missing,"less");
    assert.equal(trip.bill(roll),whole+trip.prices.roll);
    assert.equal(trip.bill(less),whole);
    assert.deepEqual(trip.bags(less),trip.bags(missing));
    assert.match(view(less).words,/\$2 back.*paid \$14.*keep the rest/);
    assert.ok(view(roll).last);
    assert.deepEqual(take(less,"next"),start());
  }
});
