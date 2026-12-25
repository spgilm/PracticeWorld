"use strict";
/** Every way a person can look, drawn in every pose (roadmap item 126). Uses a tiny stand-in for the browser's SVG element. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const avatarKit=require("../src/avatar.js"), characterProps=require("../src/character-props.js"), townPeople=require("../src/town-people.js");
class Node{ constructor(){ this.dataset={}; this.attrs={}; this.innerHTML=""; this.classList={add(){},remove(){}}; this.style={setProperty(){}}; } setAttribute(k,v){ this.attrs[k]=v; } }
const box=vm.createContext({document:{createElementNS:()=>new Node()},avatarKit,characterProps,console});
vm.runInContext(fs.readFileSync(path.join(__dirname,"..","src","ui-character.js"),"utf8")+"\n;globalThis.draw=characterIllustration;globalThis.crop=cropCharacter;globalThis.cast=avatarPalettes;",box);
const figure=(change={},doing)=>box.draw("Player","listening",undefined,{...avatarKit.start(),...change},doing);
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
  const seen=n=>{ const [,,,,style,more={}]=box.cast[n]; return Boolean(more.mobility||more.arms||more.build||more.face||["device","board","hearing-aid","guide-dog","cane"].includes(more.accessory)||["hijab","turban"].includes(style)); };
  for(const n of townPeople.names) assert.ok(box.cast[n],n);
  const some=townPeople.names.filter(seen); assert.ok(some.length*3>=townPeople.names.length,some.length+" of "+townPeople.names.length);
});
