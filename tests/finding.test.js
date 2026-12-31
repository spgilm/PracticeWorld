"use strict";
/** Finding the right activity (roadmap items 821–840): the made lists, what helps with results, the way through the menu, and a page's first pictures. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const S=require("../src/search-index.js"), H=require("../src/search-help.js"), W=require("../src/way-finder.js"), P=require("../src/page-help.js"), M=require("../src/most-used.js"), T=require("../src/topics.js");
const list=require("../src/search-list.js"), moments=require("../src/search-moments.js"), people=require("../src/search-people.js"), made=require("../scripts/search-more.js");
const read=file=>fs.readFileSync(path.join(__dirname,"../src",file),"utf8"), doors=read("doors.js"), corner=doors+read("ui-play-corner.js"), scenes=read("ui-picture-tiles.js");
/** Every tile as [id, label], from the doors. */
const tiles=[...corner.matchAll(/\[\s*"([a-z0-9-]+)",\s*"([^"]+)",\s*"[a-z]+",\s*"[a-z]+",/g)].map(m=>[m[1],m[2]]);
/** What search has in the app: the saved list, the tiles and the rounds of the trips. */
const all=[
  ...list.map(([type,id,title,words,scene])=>({type,id,title,words,scene})),
  ...tiles.map(([id,title])=>({type:"tile",id,title,words:"",scene:"@"+id})),
  ...moments.rounds.map(([tile,round,title,words])=>({type:"moment",id:tile+"/"+round,title,words,scene:"@"+tile}))
], prepared=S.prepare(all), find=text=>S.find(prepared,text);

test("the lists of moments and people match the trips, stories and places",()=>{
  for(const [file,text] of Object.entries(made.files())) assert.equal(read(file),text,"run node scripts/search-more.js after changing a trip or who is in something: "+file);
  assert.ok(moments.rounds.length>120,moments.rounds.length+" rounds");
  for(const [tile,round,title,words] of moments.rounds){
    assert.ok(new RegExp("\\b"+moments.opens[tile]+"\\b").test(doors),tile+" opens");
    assert.ok(tiles.some(([id])=>id===tile)&&T.pageOf(tile),tile+" has a picture on a page");
    assert.ok(Number.isInteger(round)&&title&&words.split(" ").length>=5,tile+" "+round+" "+title);
  }
});

test("a moment inside a trip is found by what happens there (822)",()=>{
  for(const [text,id] of [["covered lift","pool-day/2"],["locksmith price","lost-keys/1"],["whale","find-group/0"],["fireworks","fair-day/2"]])
    assert.equal(find(text).find(e=>e.type==="moment")?.id,id,text+" → "+find(text).slice(0,4).map(e=>e.title));
  assert.equal(find("covered lift")[0].type,"moment");
  // A whole activity is a better first answer than one part of it.
  assert.notEqual(find("bus")[0].type,"moment");
});

test("an ending comes off, a word the lists have is never taken for a slip, and a sentence works",()=>{
  assert.ok(!find("covered lift").some(e=>/guests|sister/.test(e.title)),"“lift” isn’t “life”");
  assert.ok(find("someone is teasing me").some(e=>/teas/.test(e.title.toLowerCase())));
  assert.equal(find("pharmcy")[0].title,"Pharmacy");
});

test("“locked out” asks of what, and picking a door keeps every other match (821)",()=>{
  const meaning=H.meaningOf("I am locked out"), found=find("locked out");
  assert.equal(meaning.ask,"Locked out of what?");
  assert.equal(H.meaningOf("bus"),null);
  const lifted=H.lift(found,meaning.picks[0].first,all);
  assert.equal(H.keyOf(lifted[0]),"tile:lost-keys");
  for(const e of found) assert.ok(lifted.includes(e),e.title+" is still there");
  assert.equal(new Set(lifted).size,lifted.length);
  for(const m of H.meanings){
    assert.ok(m.picks.length>1&&m.picks.length<=4,m.ask); assert.match(m.ask,/\?$/);
    for(const p of m.picks){
      assert.ok(new RegExp('"?'+p.scene+'"?:').test(scenes),p.scene+" has a picture");
      for(const key of p.first) assert.ok(all.some(e=>H.keyOf(e)===key),key+" exists");
    }
  }
});

test("things to do and stories are two parts of the same results (823)",()=>{
  const found=find("bus"), act=H.only(found,"do"), story=H.only(found,"story");
  assert.ok(H.hasBoth(found)&&act.length&&story.length);
  assert.ok(!act.some(e=>story.includes(e)));
  assert.deepEqual(H.only(found,"all"),found);
  assert.equal(H.hasBoth(story),false);
});

test("a person is in some things and only talked about in others (824)",()=>{
  assert.ok(Object.keys(people).length>20);
  const keys=new Set(all.map(H.keyOf));
  for(const [name,who] of Object.entries(people)){
    assert.ok(who.in.length,name);
    assert.ok(!who.named.some(key=>who.in.includes(key)),name+" is never in both");
    for(const key of [...who.in,...who.named]) assert.ok(keys.has(key),name+": "+key);
  }
  const nia=H.withPerson(all,people.Nia);
  assert.ok(nia.in.some(e=>e.id==="pool-day"));
  assert.equal(H.kindOf(nia.in[0].type),"do","things to do come first");
});

test("why something matched names the word, and says nothing when the name shows it (825)",()=>{
  const place=id=>all.find(e=>e.type==="place"&&e.id===id);
  assert.deepEqual(S.reasons("drugstore",place("pharmacy")),[{typed:"drugstore",found:"pharmacy"}]);
  assert.deepEqual(S.reasons("pharmacy",place("pharmacy")),[]);
  assert.deepEqual(S.reasons("prescription",place("pharmacy")),[{typed:"prescription",found:"prescription"}]);
});

test("one piece comes out and the others stay, and words that have nothing together are counted alone (827, 828)",()=>{
  assert.equal(H.without("Bus Money","Bus"),"Money"); assert.equal(H.without("Bus Money Bus","bus"),"Money Bus"); assert.equal(H.without("Bus","Bus"),"");
  assert.equal(find("bus dentist").length,0);
  const alone=H.alone("bus dentist",w=>find(w).length);
  assert.deepEqual(alone.map(w=>w.word),["bus","dentist"]); for(const w of alone) assert.ok(w.matches>0);
  assert.deepEqual(H.alone("bus zzzz",w=>find(w).length).map(w=>w.word),["bus"]);
  assert.deepEqual(H.alone("bus",()=>5),[]);
});

test("look-alikes exist, say different things and only show when both are there (829)",()=>{
  for(const pair of H.twins){ assert.notEqual(pair[0].does,pair[1].does); for(const t of pair) assert.ok(all.some(e=>H.keyOf(e)===t.key),t.key); }
  const [a,b]=H.twins[0].map(t=>all.find(e=>H.keyOf(e)===t.key));
  assert.equal(H.twinsIn([a,b]),H.twins[0]); assert.equal(H.twinsIn([a]),null);
});

test("every picture on a page can be reached one press at a time (830, 840)",()=>{
  for(const topic of T.all) for(const id of topic.tiles.map(T.idOf)){
    const path=W.pathOf(id);
    assert.equal(path.page,topic.id);
    // Start at Home with nothing open, and do what it says until the picture is pressed.
    let page="home", open=false, presses=0;
    const first={practice:T.practice.map(t=>t.id),play:[...T.play.map(t=>t.id),"town"]};
    for(;;){
      assert.ok(++presses<=6,id+" takes too many presses");
      const here=first[page]||T.find(page)?.tiles.map(T.idOf)||[], step=W.next(path,{page,home:true,shown:open?here:here.slice(0,T.SHOWN)});
      if(step.kind==="tile"&&step.id===id) break;
      if(step.kind==="menu"){ page=step.id; open=false; } else if(step.kind==="more") open=true; else { page=step.id; open=false; }
    }
  }
  assert.equal(W.pathOf("nothing"),null);
  // Inside an activity the menu comes first.
  assert.deepEqual(W.next(W.pathOf("elevator"),{page:"out",home:false,shown:["elevator"]}),{kind:"menu",id:"practice"});
});

test("results that open from another picture lead to that picture",()=>{
  for(const e of all){ const id=H.tileOf(e); if(id&&!["tile","moment"].includes(e.type)) assert.ok(T.pageOf(id),e.type+":"+e.id+" → "+id); }
  assert.equal(H.tileOf({type:"moment",id:"pool-day/2"}),"pool-day"); assert.equal(H.tileOf({type:"setting",id:"Theme"}),null);
});

test("a few pictures at a time never repeats one (837)",()=>{
  const seen=[]; for(let at=0;at<=P.part(6,0,4).last;at++){ const {from,to}=P.part(6,at,4); for(let i=from;i<to;i++) seen.push(i); }
  assert.deepEqual(seen,[0,1,2,3,4,5]);
  assert.deepEqual(P.part(6,9,4),{page:1,last:1,from:4,to:6}); assert.equal(P.part(4,-1,4).page,0);
});

test("Where was I? has the last two other pages, and never the staff page (836)",()=>{
  assert.deepEqual(P.before(["home","practice","staff","out"],"money"),["out","practice"]);
  assert.deepEqual(P.before(["home","play","home"],"play"),["home"]); assert.deepEqual(P.before(["staff"],"home"),[]);
});

test("why a picture is first is one short sentence without counts or dates (833)",()=>{
  const says=[{pinned:true},{favorite:true},{used:true},{used:true,topic:true},{},{id:"again"}].map(x=>P.why({id:"x",...x}));
  assert.equal(new Set(says).size,says.length); for(const s of says){ assert.doesNotMatch(s,/\d/); assert.ok(s.split(" ").length<=9,s); }
});

test("a kept picture holds its place while others move, and what was saved is checked (831, 834)",()=>{
  const id=x=>x;
  assert.deepEqual(M.hold(["e","c","a","b"],id,["a",0]),["a","e","c","b"]);
  assert.deepEqual(M.hold(["a","b"],id,["gone",1]),["a","b"]); assert.deepEqual(M.hold(["a","b"],id,undefined),["a","b"]);
  assert.deepEqual(M.cleanPages({out:{pin:["elevator",2],from:{elevator:[2,5]}},bad:{pin:["x",9]},empty:{},"No Page":{pin:["x",1]}}),{out:{pin:["elevator",2],from:{elevator:[2,5]}}});
  for(const data of [null,[],"x",{out:null},{out:{pin:"x"}}]) assert.deepEqual(M.cleanPages(data),{});
});
