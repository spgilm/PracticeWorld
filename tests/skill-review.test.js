"use strict";
/** Reviewing a hands-on skill reports what is where without changing it. */
const {test}=require("node:test");
const assert=require("node:assert/strict");
const H=require("../src/skillplay.js"),J=require("../src/kitchen.js"),Y=require("../src/daily.js");
test("scene review reports empty destination and carried authored item without mutation",()=>{
 const d=Y.defs.find(d=>d.id==="laundry"),s=Y.start(d.id),h={...H.initial("daily",d.id),enabled:true};
 const r=H.operate(h,s,{type:"pick",id:d.items[0][0]});
 const before=JSON.stringify(r);
 assert.equal(H.review(r.hands,r.activity),d.destination+": empty. Carrying: "+d.items[0][1]+".");
 assert.equal(JSON.stringify(r),before);
});
test("review reports committed destination, not returned item",()=>{
 const d=Y.defs.find(d=>d.id==="laundry"),s=Y.start(d.id),h={...H.initial("daily",d.id),enabled:true};
 const picked=H.operate(h,s,{type:"pick",id:d.items[0][0]}),placed=H.operate(picked.hands,picked.activity,{type:"place"});
 assert.equal(H.review(placed.hands,placed.activity),d.destination+": "+d.items[0][1]+". Hands empty.");
});
test("review rejects mismatched activity",()=>{
 assert.throws(()=>H.review(H.initial("daily","laundry"),J.start(J.recipes[0].id)),/Invalid scene state/);
});
