"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),R=require("../src/recreation.js");
const act=(s,type,id)=>R.transition(s,{type,id});
test("all 16 origin and destination combinations have accurate signs and voluntary stops",()=>{
 let trips=0,steps=0,exits=0;
 for(let stop=0;stop<R.stops.length;stop++)for(const destination of R.stops){
 const initial={...R.start(),stop};let s=act(initial,"destination",destination);
 const remaining=(R.stops.indexOf(destination)-stop+R.stops.length)%R.stops.length;
 const before=JSON.stringify(s),r=R.transitRoute(s);assert.equal(JSON.stringify(s),before);assert.equal(r.remaining,remaining);assert.equal(r.arrived,remaining===0);
 assert.equal(r.signs.filter(x=>x.current).length,1);assert.equal(r.signs.filter(x=>x.destination).length,1);assert.ok(r.signs.every(x=>x.icon&&x.description));
 s=act(s,"board");for(let i=remaining;i>0;i--){
 const route=R.transitRoute(s);assert.equal(route.remaining,i);assert.equal(route.next,R.stops[(s.stop+1)%R.stops.length]);assert.equal(route.signs.filter(x=>x.next).length,1);
 const exit=act(s,"leave");assert.equal(R.transitRoute(exit).destination,null);assert.equal(exit.stop,s.stop);assert.equal(exit.riding,false);exits++;
 s=act(s,"advance");steps++;
 }
 assert.equal(R.transitRoute(s).arrived,true);assert.equal(s.stop,R.stops.indexOf(destination));assert.equal(s.music,initial.music);trips++;
 }
 assert.deepEqual({trips,steps,exits},{trips:16,steps:24,exits:24});console.log("PW_TRANSIT_SIGNS "+JSON.stringify({trips,steps,exits}));
});
test("route reading does not create a destination or move the bus",()=>{
 const s=R.start(),r=R.transitRoute(s);assert.equal(r.current,"Town square");assert.equal(r.destination,null);assert.equal(r.remaining,null);assert.equal(r.next,null);assert.equal(r.arrived,false);
 assert.deepEqual(s,R.start());assert.throws(()=>R.transitRoute({...s,stop:4}));assert.throws(()=>R.transitRoute({...s,destination:"Invalid"}));
});
