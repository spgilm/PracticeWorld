const test=require("node:test"),assert=require("node:assert/strict"),A=require("../src/adventures.js");
for(const d of A.adventures){
 test(d.id+" all choices give feedback and can be changed",()=>{for(let i=0;i<d.steps.length;i++){let s={...A.start(d.id),index:i};for(let j=0;j<d.steps[i].choices.length;j++){const n=A.transition(s,{type:"choose",index:j});assert.equal(n.feedback,d.steps[i].choices[j][1]);assert.equal(n.history.length,1);assert.deepEqual(A.transition(n,{type:"change"}),s);}}});
 test(d.id+" completes without forced choices",()=>{let s=A.start(d.id);for(const step of d.steps)s=A.transition(s,{type:"skip"});assert.equal(s.done,true);assert.deepEqual(s.history,[]);assert.deepEqual(A.transition(s,{type:"reset"}),A.start(d.id));});
 test(d.id+" pause preserves choice and blocks progression",()=>{let s=A.transition(A.start(d.id),{type:"choose",index:0});let p=A.transition(s,{type:"pause"});assert.equal(A.transition(p,{type:"next"}),p);assert.deepEqual(A.transition(p,{type:"resume"}),s);});
 test(d.id+" feedback requires explicit advance",()=>{let s=A.start(d.id);assert.equal(A.transition(s,{type:"next"}),s);for(const step of d.steps){s=A.transition(s,{type:"choose",index:0});assert.equal(A.transition(s,{type:"choose",index:1}),s);s=A.transition(s,{type:"next"});}assert.equal(s.done,true);assert.equal(s.history.length,d.steps.length);});
}
test("rejects unknown adventure and invalid choice",()=>{assert.throws(()=>A.start("unknown"));assert.throws(()=>A.transition(A.start("picnic"),{type:"choose",index:-1}));});

test("all routes support changing, skipping and a consistent recap",()=>{
 function walk(s){
  if(s.done){
   for(const {step,choice} of s.history)assert.ok(A.situation(s,step).choices[choice][0]);
   return;
  }
  const scene=A.situation(s);
  walk(A.transition(s,{type:"skip"}));
  scene.choices.forEach(([,feedback],index)=>{
   const n=A.transition(s,{type:"choose",index});
   assert.equal(n.feedback,feedback);
   assert.deepEqual(A.transition(n,{type:"change"}),s);
   walk(A.transition(n,{type:"next"}));
  });
 }
 for(const d of A.adventures)walk(A.start(d.id));
});
