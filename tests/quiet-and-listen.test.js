"use strict";
/** Page 43: what Quiet remembers, listening bit by bit, going on after a stop, slower for one trip, quiet for one game and where sounds come from. */
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const Q=require("../src/quiet-space.js"),L=require("../src/listen-ways.js"),P=require("../src/place-sounds.js"),A=require("../src/audio.js"),V=require("../src/story-voice.js"),{sentenceStart}=require("../src/read-highlight.js");
/** The text of a file in the project. */
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");

test("Quiet remembers what comes first, the pictures held still and the color, and nothing odd (842, 843, 844)",()=>{
  for(const odd of [null,undefined,3,"x",[],{first:"tv",shade:"neon",still:"x"}]) assert.deepEqual(Q.cleanKeep(odd),{first:"",shade:"",still:{}});
  assert.deepEqual(Q.cleanKeep({first:"fish",shade:"warm",still:{fish:12.345,rain:-1,tray:3,none:2,stars:"4",waves:NaN},more:1}),{first:"fish",shade:"warm",still:{fish:12.3}});
  // The same moment is always the same picture, so it can be held and found again.
  for(const [kind] of Q.kinds) assert.deepEqual(Q.frame(kind,12.3),Q.frame(kind,12.3),kind);
  assert.equal(Q.moves("fish"),true); assert.equal(Q.moves("tray"),false); assert.equal(Q.moves("none"),false);
});

test("the two colors around the picture are dark, about as bright as each other, and easy to read on (843)",()=>{
  /** How bright a color is, from 0 to 1, the way WCAG counts it. */
  const light=hex=>{ const [r,g,b]=[1,3,5].map(i=>{ const v=parseInt(hex.slice(i,i+2),16)/255; return v<=.04045?v/12.92:((v+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; };
  const css=read("styles/09-newer-screens.css"), seen=[];
  for(const [id] of Q.shades.filter(s=>s[0])){
    const [,back,words]=new RegExp("dialog\\.quiet-space\\[data-shade="+id+"\\]\\{background:(#\\w{6});color:(#\\w{6})\\}").exec(css);
    seen.push(light(back)); assert.ok((light(words)+.05)/(light(back)+.05)>=7,id);
  }
  assert.equal(seen.length,2); assert.ok(Math.abs(seen[0]-seen[1])<.01,"one isn't brighter than the other");
});

test("a text is cut into whole sentences, with a quote and its speaker together (846)",()=>{
  assert.deepEqual(L.sentences("“Water, stir, water,” says Omar. He gives you the bucket. Ssss! And now?"),["“Water, stir, water,” says Omar.","He gives you the bucket.","Ssss!","And now?"]);
  assert.deepEqual(L.sentences("“Where to?” asks Pat. It costs $4.50. The bus comes at 2 p.m. every day."),["“Where to?” asks Pat.","It costs $4.50.","The bus comes at 2 p.m. every day."]);
  assert.deepEqual(L.sentences(""),[]); assert.deepEqual(L.sentences("  No end here "),["No end here"]);
  assert.equal(L.move(-1,1,3),0); assert.equal(L.move(2,1,3),2); assert.equal(L.move(0,-1,3),0);
});

test("reading along uses shorter phrases, and no word is lost (848)",()=>{
  assert.deepEqual(L.phrases("You’re going camping with Omar and Nia, for one night. Your bag has room for three things."),["You’re going camping with Omar and Nia,","for one night.","Your bag has room for three things."]);
  assert.deepEqual(L.phrases("You pay $1,250 for the new phone."),["You pay $1,250 for the new phone."]);
  const trip=require("../src/camping.js");
  for(let round=0;round<trip.rounds.length;round++){ const words=trip.view(trip.start(round)).words; for(const cut of [L.sentences,L.phrases]) assert.equal(cut(words).join(" "),words.replace(/\s+/g," ").trim()); }
});

test("only what changed is offered when a step repeats some of the words before it (847)",()=>{
  assert.deepEqual(L.changed("You stir it with a shovel. And now?","It stops hissing. And now?"),["It stops hissing."]);
  assert.deepEqual(L.changed("The bus is late.","You get on."),[],"everything is new"); assert.deepEqual(L.changed("You wait.","You wait."),[],"nothing is new"); assert.deepEqual(L.changed("","You wait."),[]);
});

test("a reading goes on from the sentence it stopped in (851)",()=>{
  const text="Robin shows you the job board. You like animals. “What time?” asks Pat.";
  assert.equal(sentenceStart(text,0),0); assert.equal(sentenceStart(text,text.indexOf("board")),0);
  assert.equal(sentenceStart(text,text.indexOf("You")),text.indexOf("You")); assert.equal(sentenceStart(text,text.indexOf("animals")),text.indexOf("You"));
  // The recording begins at the same share of the line as the highlighted word.
  for(const m of text.matchAll(/\S+/g)) assert.equal(V.wordAt(text,V.shareAt(text,m.index)+1e-9),m.index); assert.equal(V.shareAt(text,0),0); assert.equal(V.shareAt("",0),0);
});

test("one trip can be slower, and the person's own speed stays (850, 855)",()=>{
  const said=[]; class U{ constructor(text){ this.text=text; } }
  const c=A.controller({getVoices:()=>[{voiceURI:"a",lang:"en-US",localService:true}],cancel(){},speak:u=>said.push(u)},U);
  c.setRate(1.25); c.speak("One",{authored:true,pace:.7}); c.speak("Two",{authored:true}); c.speak("Three",{pace:.7});
  assert.equal(said[0].rate,1.25*.7); assert.equal(said[1].rate,1.25); assert.equal(said[2].rate,1.25*.7);
  c.setRate(.6); c.speak("Four",{pace:.7}); assert.equal(said[3].rate,.5,"never slower than that");
});

test("a recording that stops partway says so, and one that never started doesn't (853)",async()=>{
  const {player}=require("../src/dialogue-bank.js"), errors=[], media=[];
  const p=player(()=>{ const m={play:async()=>{},pause(){}}; media.push(m); return m; },{error:(message,text,settings,begun)=>errors.push(begun)});
  const line=["Take as much time as you need.",{authored:true,character:"Jordan"}];
  assert.equal(p.play(...line),true); media[0].onerror(); assert.equal(p.play(...line),true); media[1].onplaying(); media[1].onerror();
  assert.deepEqual(errors,[false,true]); assert.equal(p.isActive(),false);
});

/** The sound effects with a pretend device and pretend saved settings. */
function sounds(saved={}){
  const kept=new Map(Object.entries(saved)), made=[], param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
  const node=()=>({frequency:param(),Q:param(),gain:param(),connect:n=>n,start(){ made.push(1); },stop(){}});
  const box={module:{exports:{}},localStorage:{getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,v)},setTimeout:()=>0,clearTimeout(){},
    AudioContext:class{ constructor(){ return {state:"running",sampleRate:24,currentTime:0,destination:{},createBuffer:()=>({getChannelData:()=>new Float32Array(48)}),createBufferSource:node,createBiquadFilter:node,createGain:node,createOscillator:node}; } }};
  vm.runInNewContext(read("src/sound-fx.js"),box); return {fx:box.module.exports,made,kept};
}
test("one game can be quiet while the others keep their sounds (856)",()=>{
  const {fx,made,kept}=sounds({"practiceworld.sounds.v1":'{"on":true}'});
  assert.equal(fx.play("whoosh",{game:"bowling"}),true); fx.setQuietGame("bowling",true);
  assert.equal(fx.play("whoosh",{game:"bowling"}),false); assert.equal(fx.play("whoosh",{game:"golf"}),true); assert.equal(fx.play("chime"),true); assert.equal(made.length,3);
  assert.equal(kept.get("practiceworld.quiet-games.v1"),'["bowling"]'); fx.setQuietGame("bowling",false); assert.equal(fx.play("clatter",{game:"bowling"}),true);
  assert.equal(JSON.stringify(sounds({"practiceworld.quiet-games.v1":"{oops"}).fx.quietGames()),"[]");
});
test("after a return with no sound, only what someone asks for plays (841)",()=>{
  const {fx}=sounds({"practiceworld.sounds.v1":'{"on":true}'}); fx.hush(true);
  assert.equal(fx.play("tap"),false); assert.equal(fx.ambient("cafe"),false); assert.equal(fx.play("chime",{asked:true}),true); assert.equal(fx.ambient("cafe",{asked:true}),true);
  fx.stopAmbient(); fx.hush(false); assert.equal(fx.play("tap"),true);
});

test("each sound of a place is somewhere in its picture, and is one of the sounds that play there (857, 858)",()=>{
  assert.deepEqual(Object.keys(P.spots).sort(),P.tries.map(t=>t[0]).sort());
  for(const [place,list] of Object.entries(P.spots)){
    const tones=P.recipe(place).extras.map(e=>e[0]);
    for(const [name,where,tone,x,y,w,h] of list){ assert.ok(name&&where,place); assert.ok(tone==="bed"||tones.includes(tone),place+" "+name); assert.ok(x>=0&&y>=0&&w>=40&&h>=30&&x+w<=720&&y+h<=360,place+" "+name); }
    assert.equal(new Set(list.map(s=>s[0])).size,list.length);
  }
});
