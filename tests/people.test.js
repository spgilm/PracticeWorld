"use strict";
/** Every way a person can look, drawn in every pose (roadmap item 126). Uses a tiny stand-in for the browser's SVG element. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const avatarKit=require("../src/avatar.js"), characterProps=require("../src/character-props.js"), clothes=require("../src/clothes.js"), townPeople=require("../src/town-people.js");
class Node{ constructor(){ this.dataset={}; this.attrs={}; this.innerHTML=""; this.classList={add(){},remove(){}}; this.style={setProperty(){}}; } setAttribute(k,v){ this.attrs[k]=v; } }
const box=vm.createContext({document:{createElementNS:()=>new Node()},avatarKit,characterProps,clothes,console});
vm.runInContext(fs.readFileSync(path.join(__dirname,"..","src","ui-character.js"),"utf8")+"\n;globalThis.draw=characterIllustration;globalThis.crop=cropCharacter;globalThis.cast=avatarPalettes;globalThis.worn=wornBelow;",box);
/** Draws the player with this look. */
const figure=(change={},doing)=>box.draw("Player","listening",undefined,{...avatarKit.start(),...change},doing);
/** The drawing is complete, with nothing missing. */
const clean=(svg,note)=>{ assert.ok(svg.innerHTML.length>1500,note); assert.doesNotMatch(svg.innerHTML,/undefined|NaN|null/,note); };
const poses=[undefined,"wave","ears","cup","box","umbrella","up|hip"];

test("every option draws in every pose, standing and sitting",()=>{
  for(const [key,list] of Object.entries(avatarKit.options)) for(const [id] of list) for(const mobility of ["walking","wheelchair","walker"]) for(const doing of poses)
    clean(figure({mobility,[key]:id},doing),key+" "+id+" "+mobility+" "+doing);
});
test("hands that hold a walker or crutches never hold a prop too",()=>{
  for(const mobility of ["walker","crutches"]) assert.equal(figure({mobility},"cup").dataset.doing,undefined,mobility);
  assert.equal(figure({},"cup").dataset.doing,"cup");
  assert.match(figure({mobility:"walker"}).innerHTML,/walk-with/); assert.doesNotMatch(figure({mobility:"wheelchair"}).innerHTML,/walk-with/);
});
test("hands over the ears are drawn in front of the head, also in a chair",()=>{
  for(const mobility of ["walking","wheelchair","power-chair"]){
    const art=figure({mobility},"ears").innerHTML;
    assert.equal(art.split("hands-on-ears").length,2,mobility);
    const head=art.indexOf("M80 79Q64 68"); assert.ok(head>0,"the ears are part of the face");
    assert.ok(art.indexOf("hands-on-ears")>head,mobility);
  }
  for(const traits of [{mobility:"walker"},{mobility:"crutches"},{accessory:"board"},{accessory:"device"}]){
    assert.equal(figure(traits,"ears").dataset.doing,undefined,"hands stay on the aid");
    assert.equal(figure(traits,"wave").dataset.doing,undefined,"use the stop card");
  }
});
test("a gesture keeps the player's own arms, including with a power chair or cane",()=>{
  for(const mobility of ["walking","wheelchair","power-chair"]){
    /** The hands on the ears, for this kind of arm. */
    const ears=arms=>figure({mobility,arms},"ears").innerHTML.split("hands-on-ears")[1];
    assert.match(ears("prosthetic-arm"),/fill="#8d9aa8"/,mobility);
    assert.doesNotMatch(ears("both"),/fill="#8d9aa8"/,mobility);
    const short=figure({mobility,arms:"short-arm"},"up|hip").innerHTML;
    assert.ok(short.includes("M20 210Q14 246"),mobility);
  }
  const cane=figure({arms:"short-arm",accessory:"cane"},"ears");
  assert.ok(cane.innerHTML.includes("M20 210Q14 246"));
  assert.equal(cane.dataset.doing,undefined);
});
test("a service dog can sit beside a wheelchair, and close-ups move with where the head is",()=>{
  const dog=figure({mobility:"wheelchair",accessory:"service-dog"}); assert.match(dog.innerHTML,/service-dog/); assert.equal(dog.attrs.overflow,"visible");
  assert.equal(box.crop(dog,"0 0 240 248").attrs.viewBox,"0 182 240 248"); assert.equal(dog.attrs.overflow,"hidden","a close-up shows only the close-up");
  assert.equal(box.crop(figure({mobility:"power-chair"}),"0 0 240 248").attrs.viewBox,"0 182 240 248");
  assert.equal(box.crop(figure({build:"short"}),"0 0 240 248").attrs.viewBox,"0 80 240 248"); assert.equal(box.crop(figure(),"0 0 240 248").attrs.viewBox,"0 0 240 248");
});
test("a power chair looks like one: a joystick, and no big wheels to push",()=>{
  const rims=/ry="112"/, power=figure({mobility:"power-chair"}).innerHTML, manual=figure({mobility:"wheelchair"}).innerHTML;
  assert.match(power,/joystick/); assert.doesNotMatch(power,rims);
  assert.match(manual,rims); assert.doesNotMatch(manual,/joystick/);
  assert.match(box.draw("Sofia","listening").innerHTML,/joystick/,"Sofia uses a power chair");
});
test("brows and beards keep their own color under a head covering",()=>{
  for(const style of ["hijab","turban"]){ const art=figure({style,hair:"purple",facial:"beard"}).innerHTML; assert.ok(art.includes("#2b2326")); assert.ok(art.includes("#7755aa")); }
});
test("at least a third of the people in town have a disability, an aid, a head covering or a build you can see",()=>{
  /** Whether someone in town has something you can see, such as an aid. */
  const seen=n=>{ const [,,,,style,more={}]=box.cast[n]; return Boolean(more.mobility||more.arms||more.build||more.face||["device","board","hearing-aid","guide-dog","cane"].includes(more.accessory)||["hijab","turban"].includes(style)); };
  for(const n of townPeople.names) assert.ok(box.cast[n],n);
  const some=townPeople.names.filter(seen); assert.ok(some.length*3>=townPeople.names.length,some.length+" of "+townPeople.names.length);
});
test("a stop hand is a flat palm at shoulder height, with a sleeve, a prosthesis or neither (884)",()=>{
  assert.ok(characterProps.known("stop")&&characterProps.poses.includes("stop"));
  /** Each shape of a drawing with its color. */
  const paths=art=>[...art.matchAll(/<path d="([^"]+)" fill="([^"]+)"\/>/g)].map(m=>({d:m[1],fill:m[2]}));
  /** How high a shape goes. */
  const top=d=>Math.min(...[...d.matchAll(/[MLQ](-?\d+) (-?\d+)/g)].map(m=>+m[2]));
  for(const [hand,shirt,long] of [["#c48d68","#2c736c",false],["#c48d68","#2c736c",true],["#8d9aa8","#2c736c",false]]){
    const [sleeve,forearm,palm]=paths(characterProps.arm("stop",hand,shirt,long));
    assert.equal(sleeve.fill,shirt);
    assert.equal(forearm.fill,long?shirt:hand);
    assert.equal(palm.fill,hand);
    // The palm is above the shoulder line (y 135), so a counter or a seated pose doesn't hide it.
    assert.ok(top(palm.d)<100&&top(palm.d)>60,top(palm.d));
  }
});
test("looking toward someone turns the eyes and face only, never a chair, walker, dog or board (881)",()=>{
  /** Draws the player with a face turned this way. */
  const look=(change,way)=>box.draw("Player","listening",undefined,{...avatarKit.start(),...change},undefined,way).innerHTML;
  for(const change of [{mobility:"wheelchair"},{mobility:"walker"},{accessory:"guide-dog"},{accessory:"board"},{}]){
    const ahead=look(change), left=look(change,"left"), right=look(change,"right");
    assert.notEqual(left,ahead); assert.notEqual(right,ahead);
    assert.match(left,/class="face-front" transform="translate\(-5\.1 0\)"/); assert.match(right,/class="face-front" transform="translate\(5\.1 0\)"/);
    // Take the turned face out again, and the rest of the person is exactly the same.
    const still=art=>art.replace(/<g class="face-front"[^>]*>/,"").replace(/<g transform="translate\(-?3 0\)">/g,"").replace(/(<circle cx="101" cy="81" r="1\.1" fill="white"\/>)<\/g>/g,"$1");
    assert.equal(still(left).length-ahead.length,"</g>".length,JSON.stringify(change));
  }
  assert.doesNotMatch(look({}),/face-front/);
});
test("everyone in town can be known by their clothes",()=>{
  const looks=new Map(), tees=[];
  for(const [name,[,,color,pants,,more={}]] of Object.entries(box.cast)){
    if(name==="Player") continue;
    const top=more.top||"tee"; assert.ok(clothes.known(top),name+" wears "+top);
    if(top==="tee") tees.push(name);
    // The same top in the same color would make two people look like one.
    const look=top+" "+color; assert.equal(looks.get(look),undefined,name+" and "+looks.get(look)); looks.set(look,name);
    assert.notEqual(pants,color,name);
    if(more.stance) assert.ok(clothes.stances.includes(more.stance),name);
  }
  assert.ok(tees.length<=6,"a plain T-shirt: "+tees);
});
test("only two free hands go in a pocket, on a hip or together, and doing something comes first",()=>{
  const stands=Object.entries(box.cast).filter(([,p])=>p[5]?.stance).map(([name])=>name);
  assert.ok(stands.length>=12);
  for(const name of stands){
    const more=box.cast[name][5];
    assert.ok(!["walker","crutches","wheelchair","power-chair"].includes(more.mobility)&&!["device","board","cane","guide-dog"].includes(more.accessory)&&more.arms!=="short-arm",name);
    /** How many arms hang down. */
    const hanging=doing=>box.draw(name,"listening",undefined,undefined,doing).innerHTML.split(/class="(?:avatar-gesture|resting-arm)"/).length-1;
    assert.equal(hanging(),more.stance==="together"?0:1,name);
    // Trips ask for arms that hang down, because they draw things in the hands.
    assert.equal(hanging("rest|rest"),2,name);
    assert.equal(hanging("wave"),1,name);
  }
});
test("someone who sits wears the same pants, shorts or skirt",()=>{
  for(const [kind] of avatarKit.options.legs) for(const y of [500,318]){
    const look={color:"#123456",skin:"#dca878",shoes:"#a24830"}, seated=clothes.lap(kind,look,y), standing=clothes.legs(kind,look);
    for(const art of [seated,standing]){ assert.ok(art.includes("#123456")&&art.includes("#a24830"),kind); assert.doesNotMatch(art,/undefined|NaN/); }
    // Skin shows below shorts and a skirt, and not below pants.
    assert.equal(standing.includes("#dca878"),["shorts","skirt"].includes(kind),kind);
    assert.equal(seated.includes("translate(0 -182)"),y===318);
  }
  assert.equal(box.worn("Rosa").kind,"skirt"); assert.equal(box.worn("Player").kind,"pants"); assert.equal(box.worn("Nobody").color,box.cast.Jordan[3]);
  // A saved look from before there were skirts still works.
  assert.equal(avatarKit.sanitize({top:"hoodie",pants:"sand"}).legs,"pants");
});
test("in the snow, neighbors wear long sleeves and cover their legs, and the player keeps their own look",()=>{
  /** Someone's skin color, and how often it shows. */
  const shows=(name,draft)=>box.draw(name,"listening",undefined,draft).innerHTML.split('"'+box.cast[name][0]+'"').length-1;
  for(const name of ["Nia","Riley","Kofi","Jamie","Andre"]) assert.ok(shows(name,{cold:true})<shows(name),name);
  assert.equal(figure({legs:"shorts",cold:true}).innerHTML,figure({legs:"shorts"}).innerHTML);
});
