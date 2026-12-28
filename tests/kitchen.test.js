/** Kitchen actions follow the recipe and can be paused. */
const {test}=require("node:test"),assert=require("node:assert/strict"),J=require("../src/kitchen.js");
for(const r of J.recipes){const start=()=>J.start(r.id),act=(s,type,id)=>J.transition(s,{type,id});
test(r.id+" initial choice",()=>{assert.deepEqual(start().items,[]);assert.equal(start().washed,false);});
test(r.id+" wash first",()=>{const s=start();assert.deepEqual(act(s,"add",r.ingredients[0][0]).items,[]);assert.equal(act(s,"wash").washed,true);});
for(const [id] of r.ingredients){test(r.id+" reversible "+id,()=>{const s=act(start(),"wash"),n=act(s,"add",id);assert.deepEqual(n.items,[id]);assert.deepEqual(s.items,[]);assert.deepEqual(act(n,"add",id).items,[id]);assert.deepEqual(act(n,"remove",id).items,[]);});}
test(r.id+" pause retains food",()=>{const s=act(act(start(),"wash"),"add",r.ingredients[0][0]),p=act(s,"pause");assert.equal(act(p,"reset"),p);assert.deepEqual(act(p,"resume").items,s.items);});
test(r.id+" finish optional selection",()=>{const s=act(act(start(),"wash"),"add",r.ingredients[0][0]);assert.equal(act(s,"finish").finished,true);assert.equal(act(start(),"finish").finished,false);});
test(r.id+" revise after finish",()=>{const id=r.ingredients[0][0],s=act(act(act(start(),"wash"),"add",id),"finish");assert.equal(act(s,"remove",id).finished,false);});
test(r.id+" reset",()=>assert.deepEqual(act(act(start(),"wash"),"reset"),start()));
test(r.id+" unknown ingredient rejected",()=>assert.throws(()=>act(start(),"add","bad")));
}
