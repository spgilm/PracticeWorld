/** The checkout totals, both ways to pay and both receipt choices. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const C=require("../src/pay-checkout.js");

/** A valid path has no correction prompts. */
function follow(state,ids){
  for(const id of ids.split(" ")){
    const next=C.choose(state,id);
    assert.equal(next.note,undefined,id+": "+next.note);
    assert.notEqual(next.state,state,id);
    state=next.state;
  }
  return state;
}
function stays(state,id,words){
  const next=C.choose(state,id);
  assert.equal(next.state,state);
  assert.match(next.note,words);
}

test("join at the end and pay without entering a PIN",()=>{
  const line=C.start();
  stays(line,"front",/end of the line/);
  const payment=follow(line,"end belt");
  assert.equal(C.view(payment).total,1250);
  const pin=follow(payment,"card");
  stays(pin,"loud",/only for you.*Cover your hand/);
  stays(pin,"take",/Keep it private/);
  assert.deepEqual(follow(pin,"cover take next"),C.start(1));
  const cash=follow(payment,"cash");
  assert.equal(C.view(cash).change,750);
  assert.equal(C.money(C.view(cash).change),"$7.50");
  for(const option of ["count","put"]) assert.deepEqual(follow(cash,option+" take next"),C.start(1));
});

test("any item brings the total below twenty dollars and only then can I pay",()=>{
  const state=C.start(1);
  assert.equal(C.view(state).total,2400);
  stays(state,"pay",/24.*20.*take something off/);
  const remove=follow(state,"remove");
  for(const [id,total] of [["chicken",1500],["coffee",1600],["shampoo",1700]]){
    const pay=follow(remove,id), v=C.view(pay);
    assert.equal(v.total,total);
    assert.equal(v.change,2000-total);
    assert.ok(!v.items.includes(id));
    assert.deepEqual(follow(pay,"pay next"),C.start(2));
  }
});

test("one extra milk costs four dollars and it is fine to go home",()=>{
  const state=C.start(2), v=C.view(state);
  assert.equal(C.sum(C.receipt),1100);
  assert.equal(v.total,700);
  assert.equal(v.refund,400);
  assert.match(C.view(follow(state,"home")).words,/another day/);
  for(const route of ["show take","home"]) assert.deepEqual(follow(state,route+" next"),C.start());
});
test("only what was paid for goes in the bag, and the receipt is Mei’s until the player takes it (888, 889)",()=>{
  const steps=require("../scripts/draw-steps.js").walk("payCheckout");
  const has=(s,mark)=>s.art.includes("<!--"+mark+"-->");
  const bag=steps.find(s=>s.words==="Take your bag and receipt.");
  for(const id of ["bread","milk","soup"]) assert.ok(has(bag,"item:"+id),id);
  assert.ok(has(bag,"receipt:offered")); assert.ok(!has(bag,"receipt:taken"));
  for(const s of steps.filter(s=>/How do you want to pay|PIN|You get \$/.test(s.words))) assert.ok(!/<!--receipt:/.test(s.art),s.words);
  assert.ok(has(steps.find(s=>s.words==="You have your bag and receipt."),"receipt:taken"));
  for(const [removed,kept] of [["chicken",["coffee","shampoo"]],["coffee",["chicken","shampoo"]],["shampoo",["chicken","coffee"]]]){
    const done=steps.find(s=>/^You paid \$\d+\. You have/.test(s.words)&&!has(s,"item:"+removed)&&kept.every(id=>has(s,"item:"+id)));
    assert.ok(done,"a bag without "+removed);
  }
  for(const s of steps.filter(s=>/^You paid \$\d+\. You have/.test(s.words))) assert.equal((s.art.match(/<!--item:/g)||[]).length,2,s.words);
});
test("the close view of the counter shows the same things, prices, total and what was taken off as the room view (895)",()=>{
  const steps=require("../scripts/draw-steps.js").walk("payCheckout"), near=steps.filter(s=>s.near);
  assert.deepEqual([...new Set(near.map(s=>s.words.replace(/\$\d+/g,"$")))],["You have $. Your things cost $.","What do you want to take off? You have $.","“No problem,” says Mei. Now it’s $."]);
  assert.ok(steps.every(s=>!s.near||/take off|cost|No problem/.test(s.words)));
  const marks=(art,kind)=>[...art.matchAll(new RegExp("<!--"+kind+":(\\w+)-->","g"))].map(m=>m[1]).sort();
  const shows=(s,art,words)=>art.includes(">"+words+"<")||s.targets.some(t=>t.tag===words);
  for(const s of near){
    assert.deepEqual(marks(s.near,"item"),marks(s.art,"item"),s.words);
    assert.deepEqual(marks(s.near,"aside"),marks(s.art,"aside"),s.words);
    for(const id of [...marks(s.art,"item"),...marks(s.art,"aside")]){
      const price=C.money(C.prices[id]);
      assert.ok(shows(s,s.near,price),id+" up close");
      assert.ok(shows(s,s.art,price)||shows(s,s.art,"Off "+price),id+" in the room");
    }
    const total=s.art.match(/>(\$\d+)<\/text>/)?.[1];
    if(total) assert.ok(s.near.includes(">"+total+"</text>"),"the same total");
    assert.ok(!s.near.includes('data-player="true"'));
  }
  // What was taken off is in sight in both views, never as something being bought.
  for(const s of near.filter(s=>/No problem/.test(s.words))) assert.equal(marks(s.art,"aside").length,1,s.words);
});
