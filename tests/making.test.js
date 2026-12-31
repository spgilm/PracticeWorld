"use strict";
/** Making things my way: the paint studio, mosaics, comics and beats (roadmap items 761–780). */
const test=require("node:test"), assert=require("node:assert/strict");
const P=require("../src/paint.js"), M=require("../src/mosaic.js"), K=require("../src/comic.js"), S=require("../src/music-maker.js"), maker=require("../src/story-maker.js");
/** A pretend browser storage, so nothing real is saved. */
const store=()=>{ const m=new Map(); return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}; };
/** A painting with these things on it, one after the other. */
const painted=(...items)=>items.reduce(P.add,P.open(P.blank()));
/** How many times `part` is in `text`. */
const times=(text,part)=>text.split(part).length-1;
const red="#c9302c", blue="#3a7bd0", flower={t:"stamp",id:"flower",x:100,y:100,s:1};

// ---- Paint studio ----
test("a mirrored stroke and its twin are one thing to undo, and one on the mirror line has no twin (761)",()=>{
  const line={t:"line",c:red,w:4,p:[10,20,50,60],m:"side"}, h=painted(line);
  assert.equal(h.doc.items.length,1); assert.equal(P.say(h.doc),"2 lines."); assert.match(P.draw(h.doc),/matrix\(-1 0 0 1 600 0\)/);
  assert.equal(P.undo(h).doc.items.length,0);
  const middle=painted({...line,p:[300,0,300,400]}); assert.equal(P.say(middle.doc),"1 line."); assert.doesNotMatch(P.draw(middle.doc),/matrix/);
  assert.match(P.draw(painted({...line,m:"up"}).doc),/matrix\(1 0 0 -1 0 400\)/); assert.equal("m" in painted({...line,m:"toString"}).doc.items[0],false);
});
test("a stamp that moves keeps its place in the order, and one Undo puts it back (762)",()=>{
  let h=painted(flower,{t:"shape",id:"star",c:red,x:120,y:100,s:1}); const over=doc=>P.draw(doc).indexOf('fill="'+red+'"')>P.draw(doc).indexOf("#e08ab0");
  h=P.add(h,{t:"move",i:0,x:140,y:100}); h=P.add(h,{t:"move",i:0,x:180,y:120});
  assert.equal(h.doc.items.length,3,"two moves in a row are one"); assert.match(P.draw(h.doc),/translate\(180 120\)/); assert.ok(over(h.doc),"the star is still on top");
  assert.deepEqual(P.movable(h.doc).map(x=>[x.name,x.x]),[["Star 1",120],["Flower 1",180]]);
  assert.match(P.draw(P.undo(h).doc),/translate\(100 100\)/); assert.match(P.draw(P.redo(P.undo(h)).doc),/translate\(180 120\)/);
  for(const i of [9,-1,2,"0"]) assert.equal(P.add(h,{t:"move",i,x:1,y:1}),h,"nothing to move at "+i);
});
test("a saved move still points at its stamp when something before it can't be read (762)",()=>{
  const doc=P.clean({items:[{t:"rocket"},flower,{t:"move",i:1,x:50,y:60},{t:"move",i:0,x:1,y:1}]});
  assert.deepEqual(doc.items.map(i=>i.t),["stamp","move"]); assert.equal(doc.items[1].i,0); assert.deepEqual(P.clean(doc),doc);
});
test("a stencil cuts what is painted while it is on, and nothing else (763)",()=>{
  const h=painted({t:"line",c:red,w:12,p:[0,0,600,400],in:"heart"},{t:"line",c:blue,w:12,p:[0,400,600,0]}), art=P.draw(h.doc);
  assert.equal(times(art,"clip-path="),1); assert.equal(times(art,"<clipPath"),1); assert.match(P.say(h.doc),/Some of it is inside a heart\./);
  const name=art.match(/clipPath id="([^"]+)"/)[1]; assert.ok(art.includes("url(#"+name+")")); assert.ok(!P.draw(h.doc).includes(name),"two pictures never share a name");
  assert.equal("in" in painted({...flower,in:"rocket"}).doc.items[0],false); for(const id of P.stencils) assert.match(P.outline(id),/^<path transform=/);
});
test("the colors in a picture are listed once, newest first, and the picture stays the same (764)",()=>{
  const h=painted({t:"line",c:red,w:4,p:[0,0,9,9]},flower,{t:"shape",id:"heart",c:red,x:9,y:9,s:1}), before=JSON.stringify(h.doc);
  assert.deepEqual(P.colorsOf(h.doc),[[red,"heart"],["#e08ab0","flower"],["#f2b632","flower"]]); assert.equal(JSON.stringify(h.doc),before);
  const sail=[blue,red].reduce((x,c)=>P.add(x,{t:"fill",r:0,c}),P.open(P.blank("sail"))); assert.deepEqual(P.colorsOf(sail.doc),[[red,"sky"]],"a part has only its last color");
});
test("new paper goes under the picture and comes off with one Undo (765)",()=>{
  const h=P.add(painted(flower),{t:"paper",c:"#f2b632"}); assert.match(P.draw(h.doc),/<rect width="600" height="400" fill="#f2b632"\/>/); assert.equal(P.say(h.doc),"1 flower. On yellow paper.");
  assert.match(P.draw(P.undo(h).doc),/height="400" fill="#ffffff"/); const s=store(); assert.equal(P.save(s,[{id:"p1",doc:h.doc}]),""); assert.deepEqual(P.load(s)[0].doc,h.doc);
});

// ---- Mosaic ----
/** The first idea for a design. */
const mosaic=(id="squares")=>M.idea(M.choose(M.fresh(),id),0);
test("two tiles trade colors, and nothing else changes (766)",()=>{
  const s=mosaic(), out=M.swap(s,0,1); assert.deepEqual(M.now(out).tiles.slice(0,2),M.now(s).tiles.slice(0,2).reverse()); assert.deepEqual(M.now(out).tiles.slice(2),M.now(s).tiles.slice(2)); assert.deepEqual(M.now(M.swap(out,0,1)).tiles,M.now(s).tiles);
  for(const [a,b] of [[0,0],[0,12],[-1,3]]) assert.equal(M.swap(s,a,b),s); assert.equal(M.swap(M.lock(s,0),0,1).tiles,M.lock(s,0).tiles,"a tile that stays can't trade");
});
test("a border changes only the tiles on the outside, and the two colors take turns (767)",()=>{
  for(const id of M.names){
    const s=mosaic(id), around=M.edges[id], next=M.now(M.border(s,"plum","cream")).tiles; assert.equal(new Set(around).size,around.length);
    next.forEach((c,i)=>assert.equal(c,around.includes(i)?around.indexOf(i)%2?"cream":"plum":M.now(s).tiles[i],id+" "+i));
  }
  // In the plain grid the outside is every tile but the two in the middle.
  assert.deepEqual([5,6].filter(i=>M.edges.squares.includes(i)),[]); assert.equal(M.edges.squares.length,10); assert.equal(M.border(mosaic(),"pink","cream").tiles.squares.includes("pink"),false);
});
test("tiles that stay keep their color when an idea or a border comes, and Start over lets them go (768)",()=>{
  let s=M.lock(M.lock(mosaic(),5),0); const was=M.now(s).tiles; assert.deepEqual(M.locked(s),[0,5]);
  for(const next of [M.idea(s,1),M.idea(s,2),M.border(s,"red","blue")]) assert.deepEqual([0,5].map(i=>M.now(next).tiles[i]),[was[0],was[5]]);
  assert.notDeepEqual(M.now(M.idea(s,1)).tiles,was); assert.equal(M.color(s,0,"red"),s); assert.deepEqual(M.locked(M.choose(s,"boat")),[],"each design has its own");
  const kept=store(); M.save(kept,s); assert.deepEqual(M.locked(M.load(kept)),[0,5]); assert.equal("locks" in M.unlock(s),false); assert.equal("locks" in M.lock(M.lock(mosaic(),3),3),false);
  s=M.restart(M.pattern(s,"cream","dots")); assert.ok(M.isBlank(s)); assert.deepEqual(M.locked(s),[]); assert.equal(M.now(s).patterns,undefined);
});
test("stripes or dots go with a color, come back after a reload and are in the words (769)",()=>{
  const s=M.pattern(M.pattern(mosaic(),"teal","stripes"),"gold","dots"), now=M.now(s); assert.equal(M.say(now),"Squares, with dotted gold and striped teal.");
  const art=M.draw(now); assert.equal(times(art,"<pattern "),2); assert.equal(times(art,'pointer-events="none"/>'),12,"every tile has its pattern"); assert.equal(times(M.draw(M.now(mosaic())),"<pattern "),0);
  const kept=store(); M.save(kept,s); assert.deepEqual(M.now(M.load(kept)),now); assert.equal(M.now(M.pattern(s,"teal","")).patterns.teal,undefined); assert.equal(M.pattern(s,"pink","dots"),s);
  assert.deepEqual(M.clean({patterns:{squares:{teal:"zigzag",pink:"dots",gold:"constructor"}}}),M.fresh());
});
test("a second version hangs beside the first, and a full gallery loses nothing (770)",()=>{
  let s=M.hang(mosaic("boat")); s=M.hang(M.choose(s,"squares")); s=M.color(M.choose(s,"boat"),0,"red"); assert.equal(M.relative(s),0);
  const both=M.hang(s,M.relative(s)); assert.deepEqual(both.kept.map(m=>m.design),["boat","boat","squares"]); assert.equal(both.kept[1].tiles[0],"red");
  assert.deepEqual(M.hangInstead(s,0).kept.map(m=>m.tiles[0]),["red","cream"]); assert.ok(M.same(both.kept[1],M.now(s))); assert.equal(M.same(both.kept[0],M.now(s)),false);
  while(!M.isFull(s)) s=M.hang(s); assert.equal(s.kept.length,M.MOST); assert.equal(M.hang(M.color(s,1,"green")).kept,s.kept);
});

// ---- Comic maker ----
/** A box with two people who both say something. */
const box=(more={})=>({place:"park",text:"At noon",who:[{n:"Sam",m:"happy",d:"wave",say:"Hello!"},{n:"Player",m:"",d:"cup",say:"Hi, Sam!"}],...more});
/** One clean box. */
const one=more=>K.clean({boxes:[box(more)]}).boxes[0];
test("a box without words says what people do and carries no hidden words (771)",()=>{
  const b=one({quiet:true}); assert.equal(K.say(b,0),"Box 1. Park. Sam, happy, waving. Me, with a cup. Nobody says a word. "); assert.doesNotMatch(JSON.stringify(b),/Hello|noon/);
});
test("the second person can talk first, in reading and in a story, and nobody moves (772)",()=>{
  const b=one({turn:true}); assert.deepEqual(K.talkers(b).map(p=>p.n),["Player","Sam"]); assert.deepEqual(b.who.map(p=>p.n),["Sam","Player"]); assert.match(K.say(b,0),/I say: “Hi, Sam!” Sam says: “Hello!”/);
  assert.match(K.toStory(K.clean({boxes:[box({turn:true})]}),maker.places.map(p=>p[0]),maker.people).parts[0].text,/You say.*Sam says/); assert.equal("turn" in one({turn:true,who:[{n:"Sam",say:"Hi"}]}),false);
});
test("the same room again is a copy, and there are never more than six boxes (773)",()=>{
  const c=K.clean({boxes:[box({close:"one"}),{place:"home",who:[]}]}), next=K.reuse(c,0); assert.deepEqual(next.boxes.map(b=>b.place),["park","park","home"]);
  assert.deepEqual(next.boxes[1],{place:"park",who:[{n:"Sam",m:"happy",d:"wave",say:""},{n:"Player",m:"",d:"cup",say:""}],text:""}); next.boxes[1].who[0].m="sad"; assert.equal(c.boxes[0].who[0].m,"happy");
  const full=K.clean({boxes:Array(6).fill(box())}); assert.equal(K.reuse(full,2),full);
});
test("a close-up is only there for someone in the box, or something in their hands (774)",()=>{
  assert.match(K.say(one({close:"two"}),0),/Close-up of Me\./); assert.match(K.say(one({close:"hands"}),0),/Close-up of the cup\./); assert.equal("close" in one({close:"constructor"}),false);
  assert.equal("close" in one({close:"two",who:[{n:"Sam"}]}),false); assert.equal("close" in one({close:"hands",who:[{n:"Sam",d:"wave"}]}),false,"a wave is nothing to hold");
});
test("one of two endings can be kept, or both, and the comic it came from doesn't change (775)",()=>{
  const c=K.clean({id:"c1",boxes:[box(),box({text:"The end"})],other:{place:"home",text:"Or not",who:[]}}), before=JSON.stringify(c);
  assert.equal(K.endWith(c,"first").boxes.at(-1).text,"The end"); assert.equal("other" in K.endWith(c,"first"),false); assert.equal(K.endWith(c,"other").boxes.at(-1).text,"Or not"); assert.equal(K.endWith(c,"other").boxes.length,2); assert.equal(K.endWith(c,"both"),c); assert.equal(JSON.stringify(c),before);
});

// ---- Beat maker ----
test("one sound alone leaves the song as it is (776)",()=>{
  const s=S.idea(3), alone=S.heard(s,"drum"); assert.deepEqual(alone.beats.drum,s.beats.drum); assert.equal(S.count(alone),s.beats.drum.filter(Boolean).length); assert.equal(S.heard(s,""),s); assert.deepEqual(s,S.idea(3));
});
test("a row moves around the end, and the other five stay (777)",()=>{
  let s=S.toggle(S.idea(3),"clap",7); if(!s.beats.clap[7]) s=S.toggle(s,"clap",7); const later=S.shift(s,"clap",1); assert.equal(later.beats.clap[0],true); assert.deepEqual(S.shift(later,"clap",-1),s);
  for(const [id] of S.sounds) if(id!=="clap") assert.equal(later.beats[id],s.beats[id]); let round=s; for(let i=0;i<S.STEPS;i++) round=S.shift(round,"clap",1); assert.deepEqual(round,s);
});
test("a song keeps two parts, and an empty second part isn't saved (778)",()=>{
  const s=S.setPart(S.idea(3),2,S.idea(5).beats); assert.deepEqual(S.part(s,1).beats,S.idea(3).beats); assert.deepEqual(S.part(s,2).beats,S.idea(5).beats);
  const kept=store(); S.save(kept,[{...S.clean(s),name:"Song 1"}]); assert.deepEqual(S.load(kept)[0],{...s,name:"Song 1"}); assert.equal("two" in S.clean(S.setPart(s,2,S.empty().beats)),false); assert.equal(S.count(S.part(S.idea(3),2)),0);
});
test("a sound can be softer or off, never louder than before, and its pads stay (779)",()=>{
  assert.equal(S.volumes[S.FULL][1],1); assert.ok(S.volumes.every(([,v],i)=>v<=1&&(!i||v>S.volumes[i-1][1]))); let s=S.setLevel(S.idea(3),"drum",0); assert.equal(S.levelOf(s,"drum"),0); assert.equal(S.levelOf(s,"clap"),S.FULL); assert.deepEqual(s.beats,S.idea(3).beats);
  assert.deepEqual(S.clean(s),s); assert.deepEqual(S.setLevel(s,"drum",S.FULL),S.idea(3)); assert.equal("levels" in S.clean({...s,levels:{drum:9,clap:-1,constructor:1}}),false);
});
test("an answer starts as a copy of beats 1 to 4, and Undo brings back only the last four (780)",()=>{
  const s=S.idea(3), r=S.reply(s); for(const [id] of S.sounds) assert.deepEqual(r.beats[id].slice(4),s.beats[id].slice(0,4));
  const changed=S.toggle(r,"drum",1), back=S.lastHalf(changed,s); assert.deepEqual(back.beats.drum.slice(0,4),changed.beats.drum.slice(0,4)); assert.deepEqual(back.beats.drum.slice(4),s.beats.drum.slice(4));
});
