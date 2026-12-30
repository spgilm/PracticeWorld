/** Pictures for illustrations and actions, and none that could mislead for an unknown label. */
const {test}=require("node:test"),assert=require("node:assert/strict"),V=require("../src/visual.js");
for(const [id,kind] of [["town","town"],["residence","room"],["work","shop"],["community","town"],["daily","room"],["cafe","shop"],["library","shop"]])test("illustration "+id+" identifies setting",()=>{const s=V.scene(id);assert.equal(s.kind,kind);for(const k of ["sky","ground","wall","roof"])assert.match(s[k],/^#[0-9a-f]{6}$/);});
for(const [label,id] of [["Pick up Apples","pick"],["Place Book","place"],["Return Cereal","return"],["Retrieve Book","return"],["Talk to Jordan","person"],["Approach Casey","person"],["Go to Grocery store","move"],["Move north","up"],["Move up","up"],["Move south","down"],["Move down","down"],["Move east","move"],["Move west","left"],["Move to another seat","move"],["Take a break","pause"],["Resume exploration","resume"],["End practice","back"]])test("visual action "+label,()=>assert.equal(V.actionIcon(label),V.icon(id)));
test("earlier points left and later points right",()=>{ assert.equal(V.actionIcon("Move earlier"),V.icon("left")); assert.equal(V.actionIcon("Move later"),V.icon("move")); assert.notEqual(V.icon("left"),V.icon("move")); });
test("unknown label has no misleading visual",()=>assert.equal(V.actionIcon("Other"),""));
test("unknown scene rejected",()=>assert.equal(V.scene("__proto__"),null));
test("communication modes distinct symbols",()=>assert.equal(new Set(["choice","text","aac"].map(V.icon)).size,3));
test("going somewhere has an arrow and no feet, because many players use wheels",()=>assert.equal(V.icon("move"),"→"));
test("Move back has no arrow, since a forward arrow would say the opposite",()=>assert.equal(V.actionIcon("Move back"),""));
