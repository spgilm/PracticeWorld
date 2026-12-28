/** Everyday adventures: choices can be changed or skipped, and every route and ending is reachable. */
const test=require("node:test"),assert=require("node:assert/strict"),A=require("../src/adventures.js");
for(const d of A.adventures){
 test(d.id+" all choices give feedback and can be changed",()=>{for(let i=0;i<d.steps.length;i++){let s={...A.start(d.id),index:i};for(let j=0;j<d.steps[i].choices.length;j++){const n=A.transition(s,{type:"choose",index:j});assert.equal(n.feedback,d.steps[i].choices[j][1]);assert.equal(n.history.length,1);assert.deepEqual(A.transition(n,{type:"change"}),s);}}});
 test(d.id+" completes without forced choices",()=>{let s=A.start(d.id);for(const step of d.steps)s=A.transition(s,{type:"skip"});assert.equal(s.done,true);assert.deepEqual(s.history,[]);assert.deepEqual(A.transition(s,{type:"reset"}),A.start(d.id));});
 test(d.id+" pause preserves choice and blocks progression",()=>{let s=A.transition(A.start(d.id),{type:"choose",index:0});let p=A.transition(s,{type:"pause"});assert.equal(A.transition(p,{type:"next"}),p);assert.deepEqual(A.transition(p,{type:"resume"}),s);});
 test(d.id+" feedback requires explicit advance",()=>{let s=A.start(d.id);assert.equal(A.transition(s,{type:"next"}),s);for(const step of d.steps){s=A.transition(s,{type:"choose",index:0});assert.equal(A.transition(s,{type:"choose",index:1}),s);s=A.transition(s,{type:"next"});}assert.equal(s.done,true);assert.equal(s.history.length,d.steps.length);});
}
test("rejects unknown adventure and invalid choice",()=>{assert.throws(()=>A.start("unknown"));assert.throws(()=>A.transition(A.start("picnic"),{type:"choose",index:-1}));});

test("all routes support changing, skipping and a consistent recap",()=>{
 /** Walks every choice of an adventure to its ending, checking each step on the way. */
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

const branches = [
  ["picnic", 1, /Not today/, /Sam is busy/],
  ["market", 0, /another customer/, /seller is busy/],
  ["library", 0, /checked out/, /due back next week/],
  ["concert", 0, /bus is canceled/, /replacement shuttle/]
];
for (const [id, choice, response, middle] of branches) {
  test(id + " same choice has another response and a different next scene", () => {
    const initial = A.start(id), first = A.transition(initial, { type: "choose", index: choice });
    assert.equal(A.canTryAnother(initial), false);
    assert.equal(A.canTryAnother(first), true);
    const alternate = A.transition(first, { type: "another" });
    assert.match(alternate.feedback, response);
    assert.equal(alternate.history[0].choice, first.history[0].choice);
    assert.equal(alternate.history[0].way, 1);
    assert.equal(first.history[0].way, undefined);
    assert.deepEqual(A.transition(alternate, { type: "another" }), first);
    assert.deepEqual(A.transition(alternate, { type: "change" }), initial);
    const paused = A.transition(alternate, { type: "pause" });
    assert.equal(A.transition(paused, { type: "another" }), paused);
    assert.deepEqual(A.transition(paused, { type: "resume" }), alternate);
    const next = A.transition(alternate, { type: "next" });
    assert.match(A.situation(next).prompt, middle);
    assert.notEqual(A.situation(next).prompt, A.situation(A.transition(first, { type: "next" })).prompt);
    assert.equal(A.canTryAnother(next), false);
    assert.equal(A.transition(next, { type: "another" }), next);
  });

  test(id + " alternate middle choices and skip lead to coherent distinct scenes and real endings", () => {
    const start = A.start(id), selected = A.transition(start, { type: "choose", index: choice });
    const middle = A.transition(A.transition(selected, { type: "another" }), { type: "next" });
    const scenes = [], endings = new Set();
    for (const index of [0, 1, 2, null]) {
      const final = index === null ? A.transition(middle, { type: "skip" }) :
        A.transition(A.transition(middle, { type: "choose", index }), { type: "next" });
      const scene = A.situation(final);
      scenes.push(scene.prompt);
      assert.equal(final.index, 2);
      assert.equal(A.ending(final), null);
      for (let j = 0; j < scene.choices.length; j++) {
        const picked = A.transition(final, { type: "choose", index: j });
        assert.deepEqual(A.transition(picked, { type: "change" }), final);
        const finished = A.transition(picked, { type: "next" });
        const outcome = A.ending(finished);
        assert.equal(finished.done, true);
        assert.equal(outcome.text, scene.choices[j][1]);
        endings.add(outcome.id);
        assert.deepEqual(A.transition(finished, { type: "reset" }), start);
      }
      assert.equal(A.ending(A.transition(final, { type: "skip" })).id, "done-skipped");
    }
    assert.equal(new Set(scenes).size, 4);
    assert.equal(endings.size, 12);
  });
}

test("the scenario inventory walks every authored adventure response and distinct ending", () => {
  const { adventureGraph } = require("../scripts/scenario-catalog.js");
  const { requireCoverage } = require("../scripts/scenario-audit.js");
  for (const adventure of A.adventures) {
    const graph = adventureGraph(adventure), report = requireCoverage(graph);
    assert.equal(report.steps.min, 3, adventure.id);
    assert.equal(report.steps.max, 3, adventure.id);
    assert.ok(report.endings.length >= 16, adventure.id);
    assert.equal(graph.nodes[graph.start].choices.filter(choice => choice.or?.length).length, 1, adventure.id);
    assert.ok(report.endings.includes("done-skipped"), adventure.id);
    for (const list of Object.values(report.missing)) assert.deepEqual(list, [], adventure.id);
  }
});
