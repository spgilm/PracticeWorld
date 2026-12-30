"use strict";
/** Living on my own: recipes, the chore chart, the grocery trip and the pretend pill organizer. */
const test=require("node:test");
const assert=require("node:assert/strict");
const recipes=require("../src/recipes.js");
const chores=require("../src/chores.js");
const grocery=require("../src/grocery-trip.js");
const med=require("../src/med-routine.js");
const time=require("../src/time-skills.js");
const money2=require("../src/money2.js");
const sort=require("../src/game-sort.js");
const day=require("../src/day.js");
const {stories}=require("../src/job-community.js");
const E=require("../src/engine.js");

test("recipes: every step has a picture and every stove recipe has a safety step",()=>{
  assert.equal(recipes.recipes.length,20);
  for(const r of recipes.recipes){
    assert.ok(recipes.levels[r.level],r.id);
    for(const s of r.steps){ assert.ok(s.pic&&s.text,r.id); assert.ok(s.text.length<=60,r.id+": "+s.text); }
    if(r.level!=="no-cook") assert.ok(r.steps.some(s=>s.safety),r.id);
  }
  assert.ok(recipes.recipes.filter(r=>r.level==="stove").every(r=>{ const on=r.steps.findLastIndex(s=>/heat|boil|warm|melt|cook|until/i.test(s.text)&&!/off/i.test(s.text)), off=r.steps.findIndex(s=>/stove off/i.test(s.text)); return off>on; }));
  assert.deepEqual(recipes.allergiesFrom("I'm allergic to dairy and eggs"),["milk","egg"]);
  assert.deepEqual(recipes.allergyWarnings(recipes.find("eggs"),["egg"]),["egg"]);
});

test("chore chart: known days and chores only, no repeats",()=>{
  for(const id of chores.chores) assert.ok(day.find(id),id);
  const c=chores.clean({tue:["dishes","dishes","nope"],xyz:["trash"]});
  assert.deepEqual(c.tue,["dishes"]); assert.equal(c.xyz,undefined); assert.deepEqual(c.mon,[]);
  assert.deepEqual(chores.toggle(chores.toggle(c,"tue","trash"),"tue","dishes").tue,["trash"]);
  assert.equal(chores.clean({tue:chores.chores}).tue.length,chores.chores.length,"every chore fits on one day");
});

test("grocery trip: budget math, paying and putting away",()=>{
  assert.equal(grocery.total(["milk","bread"]),349+279);
  assert.deepEqual(grocery.budget(["milk","bread"],1000),{total:628,left:372,over:false});
  assert.equal(grocery.budget(["pizza","icecream"],1000).over,true);
  assert.deepEqual(grocery.pay(["milk"],500),{ok:true,change:151});
  assert.deepEqual(grocery.pay(["milk"],300),{ok:false,short:49});
  for(const it of grocery.items) assert.ok(grocery.places.some(p=>p[0]===it.place),it.id);
  assert.equal(grocery.putAway("peas","freezer").ok,true);
  assert.match(grocery.putAway("peas","cupboard").hint,/freezer/);
});

test("two lists share one cart, and taking a thing off one list leaves the other one's (561)",()=>{
  let lists={mine:["milk"],home:["milk","eggs"]};
  assert.deepEqual(grocery.planned(lists).map(r=>[r.id,r.n]),[["milk",2],["eggs",1]]);
  assert.equal(grocery.cost(grocery.planned(lists)),2*349+299);
  const cart=grocery.change(grocery.change(grocery.change([],"milk",1),"milk",1),"eggs",1);
  assert.deepEqual(grocery.missing(lists,cart),[]);
  lists=grocery.toggle(lists,"home","milk");
  assert.deepEqual(lists,{mine:["milk"],home:["eggs"]});
  assert.deepEqual(grocery.fit(lists,cart).map(r=>[r.id,r.n]),[["milk",1],["eggs",1]]);
  assert.deepEqual(cart[0],{id:"milk",pack:"full",n:2},"the old cart is not changed");
});
test("a small bag changes what I bought, what I pay and what is still missing (562)",()=>{
  const lists={mine:["rice"],home:[]}, ways=grocery.smaller(lists,[]);
  assert.deepEqual(ways,[{n:1,cost:149,left:1},{n:2,cost:298,left:0}]);
  assert.deepEqual(grocery.missing(lists,[]),[{id:"rice",left:2}]);
  const one=grocery.change([],"rice",1,"small");
  assert.equal(grocery.cost(one),149);
  assert.deepEqual(grocery.missing(lists,one),[{id:"rice",left:1}]);
  assert.deepEqual(grocery.smaller(lists,one),[{n:1,cost:149,left:0}]);
  assert.deepEqual(grocery.missing(lists,grocery.change(one,"rice",1,"small")),[]);
});
test("bus money stays out of what I can spend until I put it back (563)",()=>{
  assert.equal(grocery.spend(2000,true),1800);
  assert.equal(grocery.spend(2000,false),2000);
});
test("the sale is only for a pair, and putting one back takes off only the discount (564)",()=>{
  /** The price of this many full packs of yogurt. */
  const row=n=>grocery.price({id:"yogurt",pack:"full",n});
  assert.deepEqual([1,2,3].map(n=>row(n).cost),[125,200,325]);
  assert.equal(row(2).off,50);
  const cart=[{id:"milk",pack:"full",n:1},{id:"yogurt",pack:"full",n:2}];
  assert.equal(grocery.cost(cart),349+200);
  assert.equal(grocery.cost(grocery.change(cart,"yogurt",-1)),349+125);
  assert.deepEqual(grocery.change([{id:"yogurt",pack:"full",n:1}],"yogurt",-1),[]);
});
test("what is sold out goes on another list, and I pay only for what I took (565)",()=>{
  const lists={mine:["milk",grocery.soldOut],home:[]}, cart=grocery.change([],"milk",1);
  assert.deepEqual(grocery.missing(lists,cart),[{id:grocery.soldOut,left:1}]);
  assert.equal(grocery.cost(cart),349);
  assert.deepEqual(grocery.handOver(349,300),{ok:false,short:49});
});
test("changing the fare checks the small bags in the cart, even when the original list fits (562–563)",()=>{
  const lists={mine:["pizza","icecream","milk","pasta","rice"],home:[]};
  const planned=grocery.planned(lists);
  assert.equal(grocery.cost(planned),1765);
  const cart=grocery.change(planned.filter(row=>row.id!=="rice"),"rice",2,"small");
  assert.deepEqual(grocery.missing(lists,cart),[]);
  assert.deepEqual(grocery.cartBudget(cart,2000,true),{total:1814,available:1800,left:-14});
  assert.deepEqual(grocery.cartBudget(cart,2000,false),{total:1814,available:2000,left:186});
  const one=grocery.change(cart,"rice",-1,"small");
  assert.deepEqual(grocery.cartBudget(one,2000,true),{total:1665,available:1800,left:135});
  assert.deepEqual(grocery.missing(lists,one),[{id:"rice",left:1}]);
});

test("skipping a week keeps what is saved and moves the guess by one week (579)",()=>{
  const jar=money2.cleanJar({goal:"Headphones",target:5000,saved:1000}), rest=money2.skip(jar);
  assert.equal(rest.saved,1000);
  assert.deepEqual([money2.weeksLeft(jar,500),money2.weeksLeft(rest,500)],[8,9]);
  assert.deepEqual(money2.skip(rest),jar);
  assert.equal(money2.add(rest,500).rest,false);
  assert.equal(money2.weeksLeft({...rest,saved:5000},500),0,"a goal that is reached has no weeks left");
});
test("one deposit in two jars, and the money together never changes when it moves (580)",()=>{
  const two=money2.second({goal:"Headphones",target:5000,saved:1000});
  assert.equal(money2.together(two),1000);
  for(const part of [0,100,200,500]){
    const after=money2.add(two,500,part);
    assert.equal(after.other.saved,part);
    assert.equal(money2.together(after),1500);
  }
  assert.equal(money2.together(money2.add(two,500,900)),1500,"never more than the deposit");
  const back=money2.second(money2.add(two,500,200));
  assert.equal(back.other,null); assert.equal(back.saved,1500);
  assert.equal(money2.cleanJar({goal:"Headphones",target:5000,saved:700}).saved,700,"a jar saved before still opens");
});

test("pill organizer: pretend names only, and day checks",()=>{
  const realish=/aspirin|ibuprofen|tylenol|acetaminophen|insulin|metformin|lisinopril|\bmg\b|milligram/i;
  assert.doesNotMatch(JSON.stringify(med),realish);
  for(const p of med.pills) assert.match(p.label,/^Pill [A-Z]$/);
  let org=med.empty();
  assert.equal(med.checkDay(org,"Mon").ok,false);
  for(const [t] of med.times) for(const p of med.card[t]) org=med.toggle(org,"Mon",t,p);
  assert.equal(med.checkDay(org,"Mon").ok,true);
  org=med.toggle(org,"Mon","noon","C");
  assert.deepEqual(med.checkDay(org,"Mon").problems.map(p=>p.time),["noon"]);
});

test("time skills: hand angles, words and leave-by across noon and midnight",()=>{
  assert.deepEqual(time.clockAngles(3,45),{hour:112.5,minute:270});
  assert.deepEqual(time.clockAngles(12,0),{hour:0,minute:0});
  assert.equal(time.toWords(3,45),"quarter to four");
  assert.equal(time.toWords(12,30),"half past twelve");
  assert.equal(time.toWords(11,55),"five to twelve");
  assert.deepEqual(time.leaveBy(12,15,30),{h:11,m:35});
  assert.deepEqual(time.leaveBy(0,10,30),{h:23,m:30});
  assert.equal(time.digital(13,5),"1:05 pm");
});

test("ATM: steps in order, cancel anytime, and never more than the balance",()=>{
  let s=money2.atm({},{type:"insert"}); assert.equal(s.screen,"pin");
  s=money2.atm(s,{type:"pin",pin:"0000"}); assert.equal(s.screen,"pin");
  s=money2.atm(s,{type:"pin",pin:money2.PIN}); assert.equal(s.screen,"menu");
  s=money2.atm(s,{type:"withdraw"}); assert.equal(s.screen,"amount");
  const big=money2.atm({...s,balance:3000},{type:"amount",cents:4000}); assert.equal(big.screen,"amount"); assert.match(big.message,/more than your balance/);
  const cash=money2.atm(s,{type:"amount",cents:4000}); assert.equal(cash.screen,"done"); assert.equal(cash.balance,8000);
  assert.equal(money2.atm(s,{type:"cancel"}).screen,"done");
  let t=money2.atm({},{type:"insert"}); for(let i=0;i<3;i++) t=money2.atm(t,{type:"pin",pin:"9"}); assert.equal(t.screen,"done");
  assert.equal(money2.payBill(4275).ok,true); assert.equal(money2.payBill(100).ok,false);
  assert.equal(money2.weeksLeft({target:5000,saved:1000},500),8);
});

test("washer settings sort set, home safety and apartment life stories",()=>{
  for(const item of sort.sets.washer.items) assert.ok(sort.sets.washer.bins.some(b=>b[0]===item[3]));
  const fire=stories.filter(s=>s.group==="homesafety"&&/fire/i.test(s.title));
  assert.ok(fire.length>=1);
  for(const s of fire) assert.ok(Object.values(s.nodes).some(n=>n.end&&/get out/i.test(n.text)),s.id);
  assert.ok(stories.filter(s=>s.group==="homesafety").length>=5);
  assert.ok(stories.filter(s=>s.group==="apartmentlife").length>=6);
  for(const s of stories.filter(x=>["homesafety","apartmentlife"].includes(x.group))) assert.ok(E.validate(s));
  for(const id of ["shave","wash-hair","period-care","vacuum","bathroom-clean","lock-up"]) assert.ok(day.find(id),id);
});
