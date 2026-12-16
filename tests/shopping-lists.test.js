"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),M=require("../src/market-play.js"),P=require("../src/personal-world.js");
const act=(s,type,id)=>M.transition(s,{type,id});
test("all optional shopping lists derive basket progress without changing stock",()=>{
 let cases=0;for(const id of Object.keys(M.shoppingLists))for(let mask=0;mask<64;mask++){
 let s=act(M.start(),"shoppingList",id);for(let i=0;i<M.goods.length;i++)if(mask&(1<<i))s=act(s,"add",M.goods[i][0]);
 const before=JSON.stringify(s);assert.deepEqual(M.listProgress(s).map(p=>p.id),M.shoppingLists[id].items);
 for(const p of M.listProgress(s))assert.equal(p.inBasket,s.basket.includes(p.id));assert.equal(JSON.stringify(s),before);
 const cleared=act(s,"shoppingList",null);assert.equal(cleared.basket,s.basket);assert.equal(cleared.pantry,s.pantry);assert.deepEqual(M.listProgress(cleared),[]);cases++;
 }assert.equal(cases,192);console.log("PW_SHOPPING_LISTS "+cases);
});
test("list is optional, duplicates and removal reflect actual stock, incomplete checkout still works",()=>{
 let s=act(M.start(),"shoppingList","picnic");s=act(act(s,"add","bread"),"add","bread");s=act(s,"remove","bread");assert.equal(M.listProgress(s)[0].inBasket,true);
 s=act(s,"remove","bread");assert.equal(M.listProgress(s)[0].inBasket,false);
 s=act(act(s,"add","juice"),"review");const paid=M.checkout(s,P.start(),P.purchase);
 assert.equal(paid.accepted,true);assert.equal(paid.world.wallet,18);assert.deepEqual(paid.state.pantry,["juice"]);assert.equal(paid.state.shoppingList,"picnic");assert.ok(M.listProgress(paid.state).every(p=>!p.inBasket));
 const paused=act(s,"pause");assert.equal(act(paused,"shoppingList","drinks"),paused);assert.throws(()=>act(s,"shoppingList","invalid"));
});
