"use strict";
/** Academy assignment links: they round-trip in order and can't assign rules nobody chose. */
const test=require("node:test");
const assert=require("node:assert/strict");
const link=require("../src/academy-link.js");
const catalog={courses:["seizure","privacy","job-coach"],states:["NY","MA"]};

test("assignment links round trip in supervisor order without duplicate courses",()=>{
  const hash=link.encode(["privacy","removed","job-coach","privacy"],"NY",catalog);
  assert.equal(hash,"#academy=courses:privacy,job-coach&state=NY");
  assert.deepEqual(link.decode(hash,catalog),{courses:["privacy","job-coach"],state:"NY"});
  assert.deepEqual(link.decode("#academy=courses:removed,seizure,seizure&state=MA",catalog),{courses:["seizure"],state:"MA"});
});
test("a missing selection, extra fields or unsupported state cannot silently assign other rules",()=>{
  for(const bad of ["","#academy=courses:privacy","#academy=courses:removed&state=NY",
    "#academy=courses:privacy&state=XX","#academy=courses:privacy&state=MA&name=Pat",
    "#academy=courses:privacy&state=MA&state=NY","#academy=courses:<script>&state=NY",
    "#academy=courses:privacy,"+"x".repeat(4096)+"&state=NY"]){
    assert.equal(link.decode(bad,catalog),null);
  }
  assert.equal(link.encode([],"NY",catalog),"");
  assert.equal(link.encode(["seizure"],"XX",catalog),"");
});
