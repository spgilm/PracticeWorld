/** Daily living: shopping within budget, changing the bus plan and checking before boarding. */
const {test}=require("node:test"),assert=require("node:assert/strict"),Y=require("../src/daily.js"),I=require("../src/dailyart.js");
for(const d of Y.defs){const start=()=>Y.start(d.id),act=(s,type,id)=>Y.transition(s,{type,id});
test(d.id+" starts independent",()=>{const a=start(),b=start();assert.notEqual(a.chosen,b.chosen);assert.equal(a.stage,"choosing");});
test(d.id+" role location gate",()=>{assert.ok(Y.available("learner",d.room).includes(d));assert.deepEqual(Y.available("staff",d.room),[]);assert.ok(!Y.available("learner","quiet").includes(d));});
test(d.id+" illustration coverage",()=>{assert.ok(I.ids.includes(d.art));for(const i of d.items)assert.ok(I.ids.includes(i[2]));});
for(const [id] of d.items){test(d.id+" select and remove "+id,()=>{const a=start(),b=act(a,"select",id);assert.deepEqual(b.chosen,[id]);assert.deepEqual(a.chosen,[]);assert.deepEqual(act(b,"remove",id).chosen,[]);});test(d.id+" duplicate selection "+id,()=>{const s=act(start(),"select",id);assert.deepEqual(act(s,"select",id).chosen,[id]);});}
test(d.id+" unknown item rejected",()=>assert.throws(()=>act(start(),"select","invalid")));
test(d.id+" pause blocks activity",()=>{const a=act(start(),"select",d.items[0][0]),b=act(a,"pause");assert.equal(act(b,"continue"),b);assert.equal(act(b,"reset"),b);assert.deepEqual(act(b,"resume").chosen,a.chosen);});
test(d.id+" empty continue not done",()=>assert.equal(act(start(),"continue").stage,"choosing"));
test(d.id+" complete voluntary selection",()=>{let s=act(start(),"select",d.items[0][0]);s=act(s,"continue");if(s.stage==="review")s=act(s,"continue");assert.equal(s.stage,"done");assert.equal(act(s,"continue"),s);});
test(d.id+" change plan after finish",()=>{let s=act(start(),"select",d.items[0][0]);s=act(s,"continue");if(s.stage==="review")s=act(s,"continue");assert.equal(act(s,"back").stage,"choosing");assert.deepEqual(act(act(s,"back"),"remove",d.items[0][0]).chosen,[]);});
test(d.id+" reset independent",()=>assert.deepEqual(act(act(start(),"select",d.items[0][0]),"reset"),start()));
test(d.id+" help retains state",()=>{const s=act(start(),"select",d.items[0][0]),a=act(s,"help");assert.deepEqual(a.chosen,s.chosen);assert.ok(a.notice.includes(d.person));});
test(d.id+" closed selection cannot change",()=>{let s=act(start(),"select",d.items[0][0]);s=act(s,"continue");assert.deepEqual(act(s,"select",d.items[1][0]).chosen,s.chosen);});
}
test("shopping over budget refused without losing basket",()=>{let s=Y.start("shopping");for(const id of ["bread","milk","apple"])s=Y.transition(s,{type:"select",id});assert.deepEqual(s.chosen,["bread","milk"]);assert.equal(Y.cost(s),9);});
test("shopping remove permits different item",()=>{let s=Y.start("shopping");for(const [type,id] of [["select","bread"],["select","milk"],["remove","milk"],["select","apple"]])s=Y.transition(s,{type,id});assert.equal(Y.cost(s),7);});
test("bus destination replaces previous plan",()=>{let s=Y.start("travel");s=Y.transition(s,{type:"select",id:"home"});s=Y.transition(s,{type:"select",id:"library"});assert.deepEqual(s.chosen,["library"]);});
test("bus checks destination before boarding",()=>{let s=Y.transition(Y.start("travel"),{type:"select",id:"library"});s=Y.transition(s,{type:"continue"});assert.equal(s.stage,"review");assert.match(s.notice,/Library/);assert.equal(Y.actionLabel(s),"Board practice bus");});
test("shopping checkout review",()=>{let s=Y.transition(Y.start("shopping"),{type:"select",id:"apple"});s=Y.transition(s,{type:"continue"});assert.equal(s.stage,"review");assert.equal(Y.actionLabel(s),"Confirm checkout");});
test("unknown recipe",()=>assert.throws(()=>Y.start("__proto__")));
