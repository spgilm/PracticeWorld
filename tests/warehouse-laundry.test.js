const test = require("node:test");
const assert = require("node:assert/strict");
const market = require("../src/market-play.js");
const world = require("../src/personal-world.js");
const shift = (s,type,id) => market.shiftTransition(s,{type,id});
const laundry = (s,type,id) => world.laundryTransition(s,{type,id});
function shipment(seed) {
 let s = market.startShift(seed,"mixed");
 while(s.delivery.length) {
  const id = s.delivery[0];
  s = shift(shift(s,"hold",id),"place",market.shiftSections[id]);
 }
 s = shift(s,"shipment");
 for(const id of s.order) s = shift(s,"retrieve",id);
 return shift(s,"reviewOrder");
}
test("warehouse packing and dispatch conserve stock across seeded manifests",()=>{
 for(let seed=0;seed<128;seed++){
  let s=shipment(seed);
  assert.equal(s.stage,"pack");
  assert.equal(shift(s,"dispatch"),s);
  for(const id of s.order)s=shift(s,"packUnit",id);
  assert.equal(shift(s,"packUnit",s.order[0]),s);
  s=shift(s,"unpackUnit",s.order[0]);
  assert.equal(shift(s,"dispatch"),s);
  s=shift(s,"packUnit",s.order[0]);
  const done=shift(s,"dispatch");
  assert.equal(done.stage,"done");
  assert.equal(done.shelf.length,12-s.order.length);
  assert.equal(shift(done,"dispatch"),done);
 }
});
test("warehouse cancellation restores every picked unit even after packing",()=>{
 let s=shipment(4);
 s=shift(s,"packUnit",s.order[0]);
 const canceled=shift(s,"cancelOrder");
 assert.equal(canceled.shelf.length,12);
 assert.deepEqual(canceled.packed,[]);
 assert.deepEqual(canceled.picked,[]);
});
test("laundry completes every garment exactly once in both seeded levels",()=>{
 for(const level of ["guided","mixed"])for(let seed=0;seed<128;seed++){
  let s=world.startLaundry(seed,level);
  assert.deepEqual(s,world.startLaundry(seed,level));
  const original=[...s.basket];
  for(const id of original){
   const group=world.laundryItems.find(item=>item[0]===id)[3];
   s=laundry(s,"select",id);
   const wrong=world.laundryGroups.find(g=>g!==group);
   assert.deepEqual(laundry(s,"sort",wrong).basket,s.basket);
   s=laundry(s,"sort",group);
  }
  for(const group of new Set(Object.values(s.sorted))){
   s=laundry(s,"load",group);
   assert.equal(laundry(s,"wash").stage,"wash");
   s=laundry(laundry(s,"setting",group),"wash");
   s=laundry(s,"dry");
   for(const id of Object.keys(s.sorted).filter(id=>s.sorted[id]===group))s=laundry(s,"fold",id);
  }
  assert.equal(s.stage,"done");
  assert.deepEqual([...s.folded].sort(),original.sort());
  assert.deepEqual(s.sorted,{});
 }
});
test("laundry sorting is reversible and personal wallet remains unchanged",()=>{
 const initial=world.start();
 let s=world.transition(initial,{type:"startLaundry",seed:42});
 const id=s.laundry.basket[0],group=world.laundryItems.find(item=>item[0]===id)[3];
 for(const action of [{type:"select",id},{type:"sort",id:group},{type:"return",id}])s=world.transition(s,{type:"laundry",action});
 assert.equal(s.laundry.basket.length,3);
 assert.equal(s.wallet,initial.wallet);
 assert.equal(s.painting,initial.painting);
 assert.equal(Object.hasOwn(world.start(),"laundry"),false);
});
