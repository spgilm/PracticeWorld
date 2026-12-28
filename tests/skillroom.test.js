/** The skill room: the move animation's geometry and the kitchen's handwashing guidance. */
const {test}=require("node:test"),assert=require("node:assert/strict"),R=require("../src/skillroom.js"),H=require("../src/skillplay.js"),J=require("../src/kitchen.js"),Y=require("../src/daily.js");
for(const [kind,id] of [...J.recipes.map(r=>["kitchen",r.id]),...Y.defs.map(d=>["daily",d.id])]){
const d=H.definition(kind,id),s=kind==="kitchen"?J.transition(J.start(id),{type:"wash"}):Y.start(id),h={...H.initial(kind,id),enabled:true},item=d.items[0].id;
test(id+" room contains each interactive object and destination",()=>{const l=R.layout(kind,id);assert.deepEqual(l.slots.map(x=>x.id),[...(kind==="kitchen"?["sink"]:[]),...d.items.map(i=>i.id),"destination"]);});
test(id+" hotspots fit room",()=>assert.ok(R.layout(kind,id).slots.every(x=>R.bounds(x.box))));
test(id+" hotspots do not overlap",()=>{const a=R.layout(kind,id).slots;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)assert.equal(R.overlap(a[i].box,a[j].box),false);});
test(id+" layout returns independent geometry",()=>{const a=R.layout(kind,id);a.slots[0].box[0]=99;assert.ok(R.bounds(R.layout(kind,id).slots[0].box));});
test(id+" pick animation follows real carried item",()=>{const n=H.operate(h,s,{type:"pick",id:item});assert.deepEqual(R.transfer(kind,id,"pick",h.held,n.hands.held,n.accepted),{item,art:d.items[0].art,from:item,to:"inventory"});});
test(id+" place animation follows committed placement",()=>{const n=H.operate(h,s,{type:"pick",id:item}),z=H.operate(n.hands,s,{type:"place"});assert.deepEqual(R.transfer(kind,id,"place",n.hands.held,z.hands.held,z.accepted),{item,art:d.items[0].art,from:"inventory",to:"destination"});});
test(id+" return animation reverses pick",()=>{const n=H.operate(h,s,{type:"pick",id:item}),z=H.operate(n.hands,s,{type:"return"});assert.equal(R.transfer(kind,id,"return",n.hands.held,z.hands.held,z.accepted).to,item);});
test(id+" rejected transfer does not animate",()=>assert.equal(R.transfer(kind,id,"place",item,item,false),null));
test(id+" spoken guidance identifies held object and destination",()=>{const t=R.instruction(kind,s,{...h,held:item});assert.ok(t.includes(d.items[0].label));assert.ok(t.includes(d.destination));});
}
test("transfer geometry uses centers",()=>assert.deepEqual(R.geometry({x:0,y:0,width:20,height:20},{x:30,y:40,width:40,height:40}),{x:10,y:10,dx:40,dy:50}));
test("transfer rejects hidden geometry",()=>assert.equal(R.geometry({x:0,y:0,width:0,height:20},{x:0,y:0,width:20,height:20}),null));
test("transfer rejects nonfinite geometry",()=>assert.equal(R.geometry({x:NaN,y:0,width:20,height:20},{x:0,y:0,width:20,height:20}),null));
test("kitchen guidance respects handwashing",()=>assert.match(R.instruction("kitchen",J.start("fruit"),{...H.initial("kitchen","fruit"),enabled:true}),/sink/));
test("review guidance respects optional confirmation",()=>assert.match(R.instruction("daily",{...Y.start("shopping"),stage:"review"},{...H.initial("daily","shopping"),enabled:true}),/only if you want/));
