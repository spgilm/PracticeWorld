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
/** A choice that gives a hint and stays on the same step. */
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
  for(const route of ["show take","home"]) assert.deepEqual(follow(state,route+" next"),C.start(3));
});
test("only what was paid for goes in the bag, and the receipt is Mei’s until the player takes it (888, 889)",()=>{
  const steps=require("../scripts/draw-steps.js").walk("payCheckout");
  /** Whether a marked thing is in the picture. */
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
  for(const s of steps.filter(s=>/^You paid \$\d+\. You have .* You take your bag/.test(s.words))) assert.equal((s.art.match(/<!--item:/g)||[]).length,2,s.words);
});
test("the close view of the counter shows the same things, prices, total and what was taken off as the room view (895)",()=>{
  const steps=require("../scripts/draw-steps.js").walk("payCheckout"), near=steps.filter(s=>s.near);
  assert.deepEqual([...new Set(near.map(s=>s.words.replace(/\$\d+/g,"$").replace(/^The \w+ is back\. /,"")))],["You have $. Your things cost $.","What do you want to take off? You have $.","“No problem,” says Mei. Now it’s $."]);
  assert.ok(steps.every(s=>!s.near||/take off|cost|No problem/.test(s.words)));
  /** Every marked thing of one kind in the picture. */
  const marks=(art,kind)=>[...art.matchAll(new RegExp("<!--"+kind+":(\\w+)-->","g"))].map(m=>m[1]).sort();
  /** Whether the picture has these words, on a sign or on an answer. */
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

test("I can put back what I took off and pick again, and the last choice counts (566)",()=>{
  const pay=follow(C.start(1),"remove coffee"), again=follow(pay,"swap");
  assert.equal(C.view(again).total,2400,"the coffee is back on the bill");
  assert.match(C.view(again).words,/The coffee is back/);
  const last=follow(again,"shampoo"), v=C.view(last);
  assert.equal(v.total,1700);
  assert.deepEqual(v.items,["chicken","coffee"]);
  assert.match(C.view(follow(last,"pay")).words,/paid \$17/);
});
test("a corrected price and a left item each give their own receipt (569)",()=>{
  const tag=C.start(3);
  assert.equal(C.view(tag).total,400+300+550);
  const asked=follow(tag,"ask");
  assert.equal(C.view(asked).total,400+300+C.shelfPrice);
  /** How the round ends when it starts like this. */
  const end=way=>C.view(follow(tag,way+" none card look take"));
  assert.match(end("ask keep").words,/paid \$11\.50 one time.*soup \$4\.50/);
  for(const way of ["skip","ask skip"]){
    assert.match(end(way).words,/paid \$7 one time/);
    assert.doesNotMatch(end(way).words,/soup/);
  }
});
test("a paper bag is on the bill once, and a used box or no bag is free (568)",()=>{
  const sack=follow(C.start(3),"ask keep"), before=C.view(sack).total;
  for(const [kind,extra] of [["paper",C.bagPrice],["box",0],["none",0]]){
    let state=follow(sack,kind);
    for(const id of ["card","look","take"]){
      const v=C.view(state);
      assert.equal(v.total,before+extra,kind+" at "+state.step);
      assert.equal(v.lines.filter(([line])=>line==="bag").length,extra?1:0);
      state=follow(state,id);
    }
    assert.equal(C.view(state).total,before+extra);
  }
});
test("after the reader stops I look at the screen first, and I pay one time (567)",()=>{
  const stopped=follow(C.start(3),"skip box card"), total=C.view(stopped).total;
  stays(stopped,"again",/Look first.*pay twice/);
  stays(stopped,"take",/didn’t say/);
  stays(stopped,"again",/Ask Mei what her screen says/);
  const paid=follow(stopped,"look");
  assert.match(C.view(paid).words,/“Paid” one time.*don’t need to pay again/);
  assert.equal(C.view(paid).total,total);
});
test("a refund on its way is never money I can spend today (570)",()=>{
  const late=C.start(4);
  assert.equal(C.view(late).have,C.onCard);
  assert.match(C.view(late).words,/\$7 refund.*\$16 to spend/);
  const status=follow(late,"ask");
  assert.match(C.view(status).words,/isn’t there yet.*\$16 today/);
  assert.ok(C.prices.coffee+C.prices.chicken<=C.onCard+C.pending&&C.prices.coffee+C.prices.chicken>C.onCard,"only the refund would make it enough");
  stays(status,"both",/That’s \$17.*\$16.*isn’t there yet/);
  const bought=follow(status,"coffee");
  assert.equal(C.view(bought).have,C.onCard-C.prices.coffee);
  for(const route of ["ask coffee","ask home","wait"]){
    const end=follow(late,route);
    assert.match(C.view(end).words,/\$7 is still on its way/);
    assert.ok(C.view(end).last);
    assert.deepEqual(follow(end,"next"),C.start());
  }
});
test("the new rounds draw what was bought in the bag or the box it was put in",()=>{
  const steps=require("../scripts/draw-steps.js").walk("payCheckout"), ends=steps.filter(s=>/one time\. Your receipt/.test(s.words));
  assert.ok(ends.length>=3);
  for(const s of ends) for(const id of ["milk","bread","soup"]) assert.equal(s.art.includes("<!--item:"+id+"-->"),s.words.includes(id+" "),s.words+" "+id);
  for(const s of steps.filter(s=>/reader stopped|Hold your card/.test(s.words))) assert.doesNotMatch(s.art,/>Paid /,"nothing says Paid yet");
});
