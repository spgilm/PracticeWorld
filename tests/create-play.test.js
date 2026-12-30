"use strict";
/** Paint, jigsaw, word games, playing together, cooking, the garden, comics, daily surprises and pet school (roadmap items 172–180). */
const test=require("node:test"), assert=require("node:assert/strict");
const P=require("../src/paint.js"), J=require("../src/jigsaw.js"), W=require("../src/word-games.js"), T=require("../src/together.js"), C=require("../src/cook-along.js"), R=require("../src/recipes.js"), G=require("../src/garden.js"), K=require("../src/comic.js"), D=require("../src/daily-surprise.js"), S=require("../src/pet-school.js"), pets=require("../src/pet-care.js"), maker=require("../src/story-maker.js");
/** A pretend browser storage, so nothing real is saved. */
const store=()=>{ const m=new Map(); return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}; };
/** Numbers from 0 to 1 that are the same every run. */
const dice=seed=>()=>{ seed=(seed*9301+49297)%233280; return seed/233280; };

test("paint: undo and redo go back and forth, and a new thing clears what was undone",()=>{
  let h=P.open(P.blank("fish")); h=P.add(h,{t:"fill",r:2,c:"#c9302c"}); h=P.add(h,{t:"stamp",id:"sun",x:50,y:50,s:1}); const two=h.doc;
  h=P.undo(h); assert.equal(h.doc.items.length,1); h=P.redo(h); assert.deepEqual(h.doc,two); h=P.undo(P.undo(P.undo(h))); assert.equal(h.doc.items.length,0); assert.equal(P.redo(h).doc.items.length,1);
  h=P.add(h,{t:"shape",id:"star",c:"#c9302c",x:9,y:9,s:1}); assert.equal(h.undone.length,0);
});
test("paint: only known things get on the page, long lines get thinner, and there is a limit",()=>{
  let h=P.open(P.blank()); for(const bad of [null,{t:"line",p:[1]},{t:"stamp",id:"__proto__"},{t:"fill",r:0,c:"#c9302c"},{t:"script"}]) assert.equal(P.add(h,bad),h);
  h=P.add(h,{t:"line",c:"javascript:1",w:999,p:Array.from({length:1200},(_,i)=>i%2?100:i/4)}); const line=h.doc.items[0]; assert.equal(line.c,P.colors[0][0]); assert.equal(line.w,4); assert.ok(line.p.length<=1000&&line.p.length%2===0);
  for(let i=0;i<P.MOST_ITEMS+20;i++) h=P.add(h,{t:"stamp",id:"leaf",x:i,y:i,s:1}); assert.equal(h.doc.items.length,P.MOST_ITEMS); assert.doesNotMatch(P.draw(h.doc),/undefined|NaN/);
  const s=store(); assert.equal(P.save(s,[{id:"p1",doc:h.doc}]),""); assert.deepEqual(P.load(s)[0].doc,h.doc); assert.deepEqual(P.load({getItem:()=>"{no"}),[]);
});
test("paint: every drawing has named parts that each take a color",()=>{
  for(const [id,[name,parts]] of Object.entries(P.drawings)){ assert.ok(name); assert.equal(new Set(parts.map(p=>p[0])).size,parts.length,id); parts.forEach((_,i)=>assert.match(P.draw(P.add(P.open(P.blank(id)),{t:"fill",r:i,c:"#7a4fb0"}).doc),new RegExp('data-part="'+i+'"[^>]*fill="#7a4fb0"'))); }
});
test("ink lies on top and lets a tap through, and a part keeps its number wherever it is drawn",()=>{
  const g=P.draw(P.blank("guitar")), at=n=>g.indexOf('data-part="'+n+'"'), names=P.drawings.guitar[1].map(p=>p[0]);
  assert.ok(at(names.indexOf("Neck"))>at(names.indexOf("Body")),"the neck is over the body");
  assert.match(g,/pointer-events="none">.*<\/g><\/g>$/);
  // Pictures that were kept before the new drawing: these numbers can't change.
  assert.deepEqual(names.slice(2,7),["Neck","Head","Body","Hole","Bridge"]);
});
test("jigsaw: neighbors share one edge, so pieces always fit back together",()=>{
  for(const n of Object.keys(J.sizes).map(Number)) for(let seed=1;seed<6;seed++){
    const z=J.cut(n,seed); assert.equal(z.pieces.length,n);
    for(const p of z.pieces){ const right=z.pieces.find(q=>q.r===p.r&&q.c===p.c+1), below=z.pieces.find(q=>q.c===p.c&&q.r===p.r+1); assert.equal(p.edges.right,right?right.edges.left:0); assert.equal(p.edges.bottom,below?below.edges.top:0); assert.doesNotMatch(J.outline(p,z),/NaN|undefined/); }
    let s=J.start(n,seed); assert.notDeepEqual(s.tray,z.pieces.map(p=>p.i)); assert.equal(J.put(s,s.tray[0],(s.tray[0]+1)%n).fits,false); while(!J.done(s)){ const i=J.hint(s); s=J.put(s,i,i).state; } assert.equal(s.placed.length,n);
  }
});
test("words: every crossword holds together, spells its words and has a picture for each clue",()=>{
  for(const set of Object.keys(W.sets)) for(const short of [true,false]) for(let seed=1;seed<25;seed++){
    const c=W.crossword(set,seed,short); assert.ok(c.entries.length>=3,set+" "+seed); assert.ok(c.across<=9&&c.down<=10);
    for(const e of c.entries){ assert.equal(W.cellsOf(e).map(k=>c.cells[k]).join(""),e.word); assert.ok(e.pic); assert.ok(c.entries.some(o=>o!==e&&W.cellsOf(o).some(k=>W.cellsOf(e).includes(k))),e.word+" crosses something"); }
    for(const k of Object.keys(c.cells)) assert.ok(c.entries.some(e=>W.cellsOf(e).includes(k)));
  }
});
test("words: each round has its answer once, and odd one out says why",()=>{
  for(const set of Object.keys(W.sets)) for(const r of W.match(set,3)){ assert.equal(new Set(r.options).size,3); assert.ok(r.options.includes(r.word)); }
  for(const r of W.oddRounds(5)){ assert.equal(r.options.length,4); assert.equal(r.options.filter(o=>o.name===r.answer).length,1); assert.ok(r.why.endsWith(".")); }
});
test("together: four in a row finds lines each way, and the character always plays a legal move",()=>{
  const F=T.four, play=list=>list.reduce((s,c)=>F.play(s,c),F.start());
  assert.equal(play([0,1,0,1,0,1,0]).won,1); assert.equal(play([0,0,1,1,2,2,3]).won,1); assert.equal(play([0,1,1,2,2,3,2,3,3,6,3]).won,1); assert.equal(F.play(play([0,0,0,0,0,0]),0).turn,play([0,0,0,0,0,0]).turn,"a full column does nothing");
  for(let seed=1;seed<40;seed++){ const r=dice(seed); let s=F.start(), n=0; while(!F.over(s)){ const m=F.think(s,r); assert.ok(F.moves(s).includes(m.move)); assert.ok(m.say); s=F.play(s,m.move); assert.ok(++n<=42); } }
});
test("together: checkers moves are legal, jumps take a piece, kings go both ways, and every game ends",()=>{
  const X=T.checkers, blank=()=>({cells:Array(64).fill(0),turn:1,must:null,quiet:0});
  assert.equal(X.moves(X.start()).length,7); const s=blank(); s.cells[44]=1; s.cells[35]=2; s.cells[1]=2; const jump=X.moves(s).find(m=>m.took===35); assert.ok(jump); const n=X.play(s,jump); assert.equal(n.cells[35],0); assert.equal(n.turn,2);
  const two=blank(); two.cells[44]=1; two.cells[35]=2; two.cells[17]=2; const mid=X.play(two,X.moves(two).find(m=>m.took===35)); assert.equal(mid.turn,1,"a second jump is waiting"); assert.equal(mid.must,26); assert.equal(X.stop(mid).turn,2,"and it is a choice");
  const k=blank(); k.cells[27]=3; assert.equal(X.moves(k).length,4); assert.equal(X.play(k,{from:27,to:28}),k,"an illegal move changes nothing");
  for(let seed=1;seed<25;seed++){ const r=dice(seed); let g=X.start(), i=0; while(!X.result(g)){ const m=X.think(g,r); assert.ok(X.moves(g).some(a=>a.from===m.move.from&&a.to===m.move.to)); g=X.play(g,m.move); assert.ok(++i<3000); } }
});
test("together: a pair means another turn, and the deck has kind questions with no repeats",()=>{
  const G2=T.pairs; let s=G2.start(4,dice(3)); const a=0, b=s.cards.findIndex((c,i)=>i&&c.name===s.cards[0].name), x=s.cards.findIndex((c,i)=>i&&c.name!==s.cards[0].name);
  s=G2.settle(G2.flip(G2.flip(s,a),b)); assert.equal(s.turn,1); assert.equal(G2.score(s,1),1); const y=s.cards.findIndex((c,i)=>i!==x&&s.found[i]===undefined&&c.name!==s.cards[x].name); s=G2.settle(G2.flip(G2.flip(s,x),y)); assert.equal(s.turn,2); assert.equal(s.up.length,0);
  let n=0; const r=dice(9); while(!G2.over(s)){ s=G2.settle(G2.flip(s,G2.think(s,r))); assert.ok(++n<4000); } assert.equal(G2.score(s,1)+G2.score(s,2),4); assert.equal(new Set(T.questions).size,T.questions.length); for(const q of T.questions) assert.match(q,/\?$/);
});
test("cooking: every recipe can be finished, safety is never skipped, and the stove ends up off",()=>{
  for(const r of R.recipes){
    let s=C.start(r), taps=0, hot=false; while(!C.done(s)){ const step=C.now(s); if(step.safety||step.action==="off"){ assert.equal(C.canSkip(s),false,r.id); assert.equal(C.skip(s),s); } s=C.tap(s); hot||=s.stove; assert.doesNotMatch(C.art(s),/undefined|NaN/); assert.ok(++taps<120); }
    assert.equal(s.stove,false,r.id); if(r.level==="stove") assert.ok(hot,r.id+" uses the stove"); else assert.equal(hot,false,r.id);
    let quick=C.start(r); for(let i=0;i<200&&!C.done(quick);i++) quick=C.canSkip(quick)?C.skip(quick):C.tap(quick); assert.ok(C.done(quick)); assert.equal(quick.stove,false);
  }
  assert.deepEqual(R.allergyWarnings(R.find("hummus"),R.allergiesFrom("no sesame please")),["sesame"]); assert.deepEqual(R.allergyWarnings(R.find("fried-rice"),R.allergiesFrom("allergic to soy")),["soy"]);
});
test("garden: growth follows the dates, never goes back, and nothing dies",()=>{
  /** A day as a date. */
  const day=(m,d,y=2027)=>new Date(y,m-1,d); let s=G.visit(G.fresh(),day(7,1)).state; s=G.plant(s,0,"tomato"); s=G.plant(s,1,"kale"); assert.equal(G.stage(s.plots[0]),0);
  const wet=G.water(s,0,day(7,1)); assert.ok(wet.plots[0].g>0); assert.equal(G.water(wet,0,day(7,1)),wet,"once a day");
  const later=G.visit(s,day(7,8)); assert.equal(later.days,7); assert.ok(G.ready(later.state.plots[0]),"tomatoes like summer"); assert.ok(later.state.plots[1].g<later.state.plots[0].g);
  const back=G.visit(later.state,day(6,1)); assert.deepEqual(back.state.plots,later.state.plots); assert.equal(back.days,0);
  const away=G.visit(later.state,day(1,20,2028)); assert.ok(away.state.plots.slice(0,2).every(G.ready)); assert.match(G.away(away.days),/watered/);
  const winter=G.plant(G.visit(G.fresh(),day(12,1)).state,0,"tomato"), slow=G.visit(winter,day(12,9)).state.plots[0].g; assert.equal(slow,4); assert.ok(G.visit(winter,day(3,8,2028)).state.plots[0].g>slow);
  let p=G.pick(later.state,0); assert.equal(p.basket.tomato,5); assert.equal(p.plots[0],null); assert.equal(G.sell(p,"tomato").jar,375); assert.equal(G.share(p,"tomato").shared,5); assert.equal(G.sell(G.share(p,"tomato"),"tomato").jar,0);
  for(const x of G.kinds) for(let g=0;g<=x.need;g+=.5) assert.doesNotMatch(G.art({k:x.id,g,w:""},g>2),/undefined|NaN/,x.id); assert.deepEqual(G.clean({plots:[{k:"gold",g:1}],basket:{tomato:-2},jar:"x"}),G.fresh());
});
test("comics: saved and shared ones come back the same, text has limits, and each box has words for it",()=>{
  for(const {comic} of K.ideas){ const c=K.clean({...comic,id:"c1"}); assert.deepEqual(K.clean(JSON.parse(JSON.stringify(c))),c); const s=store(); K.save(s,[c]); assert.deepEqual(K.load(s),[c]); c.boxes.forEach((b,i)=>assert.match(K.say(b,i),new RegExp("^Box "+(i+1)+"\\."))); assert.ok(maker.clean(K.toStory(c,maker.places.map(p=>p[0]),maker.people)).parts.length===c.boxes.length); }
  const wild=K.clean({title:"x".repeat(200),boxes:Array(9).fill({place:"moon",who:[{n:"Batman"},{n:"Sam",m:"evil",d:"wave",say:"<b>"+"y".repeat(300)}],text:"z"})}); assert.equal(wild.boxes.length,K.BOXES); assert.equal(wild.title.length,K.TITLE); assert.equal(wild.boxes[0].place,"home"); assert.deepEqual(wild.boxes[0].who.map(p=>[p.n,p.m,p.d]),[["Sam","","wave"]]); assert.ok(wild.boxes[0].who[0].say.length<=K.SAY&&!/[<>]/.test(wild.boxes[0].who[0].say)); assert.equal(K.clean({boxes:[]}),null);
});
test("surprises: 120 of them, no repeats within 60 days, never the same kind two days running",()=>{
  assert.equal(D.items.length,120); assert.equal(new Set(D.items.map(x=>x.ask)).size,120);
  const start=new Date(2027,0,1), seen=[]; for(let i=0;i<200;i++){ const it=D.on(new Date(2027,0,1+i)); assert.ok(!seen.slice(-60).includes(it.id)); if(seen.length) assert.notEqual(D.items[seen.at(-1)].kind,it.kind); seen.push(it.id); }
  const week=D.week(start); assert.equal(week.length,7); assert.equal(week[0].item,D.on(start)); for(const x of D.items) for(const line of [x.ask,x.answer].filter(Boolean)) assert.ok(line.split(/(?<=[.!?])\s+/).every(s=>s.split(" ").length<=16),line);
});
test("pet school: every pet has every pose, and no try ever goes backward",()=>{
  for(const kind of pets.kinds){ for(const pose of S.poses) assert.doesNotMatch(S.pose(z=>pets.art(kind,"older",z),pose),/undefined|NaN/,kind+" "+pose); for(const stage of ["young","grown","older"]) assert.match(pets.art(kind,stage),/scene-pet/); for(const l of S.lessons) assert.ok(l.does[kind],kind+" "+l.id); }
  let all={}, rested=false; for(const t of ["loud","rest","show","once","praise"]){ const before=S.level(all,"turtle","sit"), r=S.attempt(all,"turtle","sit",t,rested,"Your turtle"); assert.ok(S.level(r.all,"turtle","sit")>=before); assert.match(r.text,/^Your turtle /); all=r.all; rested=r.rested; } assert.ok(S.knows(all,"turtle","sit")); assert.deepEqual(S.clean({dog:{sit:99,fly:2},cow:{sit:1}}),{dog:{sit:S.ENOUGH}});
});
