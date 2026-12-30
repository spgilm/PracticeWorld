"use strict";
/** What someone uses most comes first (src/most-used.js): what counts as a habit, how it fades, and what is thrown away. */
const test=require("node:test"), assert=require("node:assert/strict");
const M=require("../src/most-used.js"), T=require("../src/topics.js");
/** Uses an activity on each of these days. */
const uses=(id,days,data={})=>days.reduce((d,day)=>M.add(d,id,day),data);

test("one try changes nothing, and twice is a habit",()=>{
  assert.equal(M.habit(uses("memory",[100]),"memory",100),0);
  assert.equal(M.habit(uses("memory",[100,100]),"memory",100),2);
  assert.ok(M.habit(uses("memory",[90,100]),"memory",100)>0);
  assert.equal(M.habit({},"memory",100),0);
});
test("a habit fades, so a new one can take its place",()=>{
  const old=uses("bowling",[1,2,3,4,5,6]), both=uses("paint",[90,91,92],old);
  assert.ok(Math.abs(M.worth({x:[4,10]},"x",10+M.HALF)-2)<1e-9);
  assert.ok(M.habit(both,"paint",92)>M.habit(both,"bowling",92));
  assert.equal(M.habit(old,"bowling",300),0);
  // A clock that was set back never makes a count grow.
  assert.equal(M.worth({x:[2,50]},"x",10),2);
});
test("the most used comes first, and the rest keeps its usual order",()=>{
  const worth={c:3,e:5};
  assert.deepEqual(M.order(["a","b","c","d","e"],x=>worth[x]||0),["e","c","a","b","d"]);
  assert.deepEqual(M.order(["a","b","c"],()=>0),["a","b","c"]);
});
test("anything that isn't a count is left out",()=>{
  const bad={ok:[2,5],"Bad id":[2,5],minus:[-1,5],text:["2",5],half:[1,5.5],endless:[1/0,5],word:"2",none:null};
  assert.deepEqual(M.clean(bad),{ok:[2,5]});
  for(const data of [null,[],"x",7]) assert.deepEqual(M.clean(data),{});
  assert.equal(M.worth({},"constructor",5),0);
});
test("every activity on a page can be counted",()=>{
  for(const id of T.all.flatMap(t=>t.tiles.map(T.idOf))) assert.deepEqual(Object.keys(M.add({},id,9)),[id]);
});
