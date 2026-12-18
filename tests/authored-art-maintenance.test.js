"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const C=require("../src/character.js"),L=require("../src/life.js"),A=require("../src/avatar.js");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
function svgStub(){
 return {attributes:{},dataset:{},classList:{add(){}},innerHTML:"",
  setAttribute(key,value){this.attributes[key]=value;},
  insertAdjacentHTML(position,html){assert.equal(position,"beforeend");this.innerHTML+=html;}};
}
test("shared exact phrase normalization retains the historical matching semantics",()=>{
 for(const [input,expected] of [["  PLEASE  REPEAT THAT! ","please repeat that"],["That’s not what I meant?","that's not what i meant"],["No, thank you.","no, thank you"],[" \t ",""]]){
  assert.equal(C.normalizeMessage(input),expected);
 }
 assert.equal(C.intent("Please   repeat that!"),"repeat");
 assert.equal(C.intent(null),null);
});
test("displayed life follow-up rows and typed matching share closing fallback",()=>{
 const e=L.events[0],state={turn:1,replyKey:e.id+":999",reply:"Previous authored line"};
 const labels=L.followup(state,e);
 assert.ok(labels.includes("Thank you."));
 assert.equal(L.authoredFollowup(state,e,"  THANK YOU! ").reply,"You're welcome.");
 assert.equal(L.authoredFollowup(state,e,"not an authored option"),null);
 const invalidTail={...state,replyKey:"tail:"+e.id+":999:999"};
 assert.deepEqual(L.followup(invalidTail,e),labels);
});
test("recreation art creates fresh SVGs but generates static piano markup only once",()=>{
 let calls=0;
 const countedArray={from(...args){calls++;return Array.from(...args);}};
 const context=vm.createContext({document:{createElementNS:svgStub},Array:countedArray});
 vm.runInContext(read("src/ui-recreation.js"),context);
 assert.equal(calls,1);
 const first=context.recreationArt("music");
 for(let i=0;i<100;i++){
  const next=context.recreationArt("music");
  assert.notEqual(next,first);
  assert.equal(next.innerHTML,first.innerHTML);
  assert.equal(next.attributes["aria-hidden"],"true");
 }
 assert.equal(calls,1);
 assert.equal(context.recreationArt("unknown").innerHTML,context.recreationArt("photo").innerHTML);
 console.log("PW_RECREATION_ART_GENERATION "+JSON.stringify({renders:101,previousPerRenderGenerations:101,currentGenerations:calls}));
});
test("character art preserves separate mutable DOM for identical authored appearances",()=>{
 const context=vm.createContext({document:{createElementNS:svgStub},avatarKit:A});
 vm.runInContext(read("src/ui-character.js"),context);
 const first=context.characterIllustration("Jordan","waiting");
 const second=context.characterIllustration("Jordan","waiting");
 assert.notEqual(first,second);
 assert.equal(first.innerHTML,second.innerHTML);
 first.dataset.speaking="true";
 assert.equal(second.dataset.speaking,"false");
 assert.equal(second.attributes["aria-hidden"],"true");
 const player=context.characterIllustration("Player","listening",undefined,{...A.start(),accessory:"headphones"});
 assert.equal(player.dataset.accessory,"headphones");
 assert.match(player.innerHTML,/#365789/);
});
