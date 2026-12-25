/** The list of pictures someone asks for: a slip in it gets a plain answer, and never stops the others. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const L=require("../scripts/look.js");

test("only an explicit live request uses the public site and identifies its own build",()=>{
  const {asks}=L.clean([undefined, true, "true", "https://example.org"].map((live,i)=>({picture:"site-"+i,open:"academy",live})));
  assert.deepEqual(asks.map(a=>a.live),[false,true,false,false]);
  const live="https://practiceworld.onrender.com/", sha="f7".repeat(20);
  assert.equal(L.source(false,"http://127.0.0.1:8000/",null),"the workflow copy");
  assert.throws(()=>L.source(true,"https://practiceworld.onrender.com.example.org/",sha),/different address/);
  assert.throws(()=>L.source(true,live,null),/identify its build/);
  const words=L.answer({ask:asks[1],seen:{title:"Staff academy",words:"Casey calls her bank.",areas:[]},said:[],from:L.source(true,live,sha)});
  assert.ok(words.includes("live site"));
  assert.ok(words.includes("commit/"+sha));
  assert.ok(words.includes("Casey calls her bank."));
});

test("a request gets the usual phone size, and odd values are put right",()=>{
  const {asks,wrong}=L.clean([{picture:"a",open:"tile:join-in"},{picture:"b",open:"page:out",width:12,height:9999,larger:"yes",mobility:"skateboard",press:"Next"}]);
  assert.deepEqual(wrong,[]);
  assert.deepEqual([asks[0].width,asks[0].height,asks[0].press],[390,844,[]]);
  assert.deepEqual([asks[1].width,asks[1].height,asks[1].larger,asks[1].mobility,asks[1].press],[320,1600,false,"",[]]);
});

test("a request that can't work is explained, and the rest goes on",()=>{
  const {asks,wrong}=L.clean([{picture:"../secret",open:"tile:a"},{picture:"no-screen"},{picture:"ok",open:"tile:a"},{picture:"ok",open:"tile:b"},null]);
  assert.deepEqual(asks.map(a=>a.picture),["ok"]);
  assert.equal(wrong.length,4);
  assert.match(wrong[0],/small letters/); assert.match(wrong[1],/name of a screen/); assert.match(wrong[2],/twice/);
  assert.deepEqual(L.clean({}).asks,[]);
  assert.equal(L.clean(Array.from({length:14},(_,i)=>({picture:"p"+i,open:"tile:a"}))).asks.length,12);
});

test("Look can show an arm choice with or without a chair",()=>{
  const {asks}=L.clean(["short-arm","prosthetic-arm","other"].map((arms,i)=>({picture:"arm-"+i,open:"tile:smoke-alarm",arms,mobility:i===1?"power-chair":""})));
  assert.deepEqual(asks.map(a=>[a.arms,a.mobility]),[["short-arm",""],["prosthetic-arm","power-chair"],["",""]]);
  const report=L.answer({ask:asks[1],seen:{title:"The smoke alarm",words:"",areas:[]},said:[]});
  assert.match(report,/power chair, a prosthetic arm/);
});

test("waiting for a reply does not turn expected words into heard or seen words",()=>{
  const {asks}=L.clean([{picture:"clippers",open:"tile:haircut",waitFor:"  Tomas hasn’t started  "},{picture:"plain",open:"academy",waitFor:1}]);
  assert.equal(asks[0].waitFor,"Tomas hasn’t started");
  assert.equal(asks[1].waitFor,"");
  const report=L.answer({ask:asks[0],seen:{title:"A haircut my way",words:"Can I use the clippers?",areas:[]},said:["Didn't see the expected words."]});
  assert.match(report,/Expected after the last press: “Tomas hasn’t started”/);
  assert.match(report,/Didn't see the expected words/);
  assert.match(report,/The words: Can I use the clippers/);
  assert.match(report,/asked the voice for nothing/);
});

test("the answer can be read without the picture",()=>{
  const {asks}=L.clean([{picture:"table",open:"tile:join-in",press:["[data-tap=over]"],width:320,larger:true,mobility:"power-chair"}]);
  const words=L.answer({ask:asks[0],seen:{title:"Join a group",words:"You’re at the table.",areas:["Hi 60×80"],focus:""},said:[]});
  for(const part of ["asked the voice for nothing","320 by 844","Larger text","a power chair","[data-tap=over]","You’re at the table.","Hi 60×80","Nothing spills out"]) assert.ok(words.includes(part),part);
  assert.match(L.answer({ask:asks[0],seen:{title:"",words:"",areas:[],focus:""},said:["Couldn't press it"]}),/\*\*Couldn't press it\*\*/);
  assert.match(L.answer({ask:asks[0],seen:{title:"",words:"",areas:[],focus:"",asked:["No, thanks.","Sure."]},said:[]}),/to read: “No, thanks\.” · “Sure\.”/);
});
