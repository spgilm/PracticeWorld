/** Make a mosaic: six designs of twelve tiles, what is kept, and what gets through from outside. */
const test=require("node:test"),assert=require("node:assert/strict"),M=require("../src/mosaic.js"),art=require("../src/hobby-art.js");
/** A pretend browser storage, so nothing real is saved. */
const memory=()=>{ const kept={}; return {getItem:k=>kept[k]??null,setItem:(k,v)=>{ kept[k]=String(v); }}; };
test("every design has twelve tiles, and its ideas color all of them with known colors",()=>{
  assert.equal(M.names.length,6);
  for(const id of M.names){
    const [name,shapes,ideas]=M.designs[id]; assert.ok(name); assert.equal(shapes.length,M.TILES,id); assert.equal(new Set(shapes).size,M.TILES,id+" has no tile twice");
    for(const n of ideas.keys()){
      const {tiles}=M.now(M.idea(M.choose(M.fresh(),id),n));
      assert.equal(tiles.length,M.TILES,id+" "+n); for(const c of tiles) assert.ok(M.hex[c],id+" "+n+" "+c); assert.ok(new Set(tiles).size>1);
    }
    // After the last idea comes the first one again.
    assert.deepEqual(M.idea(M.choose(M.fresh(),id),ideas.length),M.idea(M.choose(M.fresh(),id),0));
  }
});
test("no shape leaves the picture",()=>{
  for(const id of ["squares","sun","triangles"]) for(const d of M.designs[id][1]) for(const n of d.replace(/h-?[\d.]+|v-?[\d.]+/g,"").match(/-?[\d.]+/g).map(Number)) assert.ok(n>=0&&n<=M.W,id+" "+d);
});
test("a tap colors one tile, and the same color again takes it off",()=>{
  let s=M.color(M.fresh(),4,"blue"); assert.deepEqual(M.now(s).tiles.flatMap((c,i)=>c==="blue"?[i]:[]),[4]);
  s=M.color(s,4,"red"); assert.equal(M.now(s).tiles[4],"red");
  s=M.color(s,4,"red"); assert.ok(M.isBlank(s));
  for(const [i,c] of [[12,"blue"],[-1,"blue"],[1.5,"blue"],[0,"pink"],[0,"constructor"]]) assert.equal(M.color(s,i,c),s);
});
test("each design keeps its own colors",()=>{
  let s=M.color(M.fresh(),0,"blue"); s=M.color(M.choose(s,"boat"),3,"gold");
  assert.equal(M.now(s).tiles[0],"cream"); assert.equal(M.now(M.choose(s,"squares")).tiles[0],"blue"); assert.equal(M.choose(s,"castle"),s);
});
test("a mosaic in the gallery is a copy, there is room for twelve, and it is there after a reload",()=>{
  const storage=memory(); let s=M.hang(M.color(M.fresh(),0,"blue")); s=M.color(s,0,"red");
  assert.equal(s.kept[0].tiles[0],"blue");
  for(let i=0;i<20;i++) s=M.hang(s);
  assert.equal(s.kept.length,M.MOST); assert.equal(M.takeDown(s,0).kept.length,M.MOST-1);
  assert.equal(M.save(storage,s),true); assert.deepEqual(M.load(storage),s);
  assert.deepEqual(M.load({getItem:()=>"{not json"}),M.fresh());
  assert.equal(M.save({setItem(){ throw new Error("full"); }},s),false);
});
test("only known designs and colors get through",()=>{
  const out=M.clean({design:"castle",tiles:{squares:["blue"],boat:Array(12).fill("pink"),sun:Array(12).fill("gold"),other:Array(12).fill("gold")},kept:[{design:"sun",tiles:Array(12).fill("gold")},{design:"sun",tiles:[]},null,"x"]});
  assert.equal(out.design,"squares"); assert.deepEqual(Object.keys(out.tiles),["sun"]); assert.equal(out.kept.length,1);
});
test("words say what a mosaic looks like",()=>{
  assert.equal(M.say(M.now(M.fresh())),"Squares, all cream.");
  assert.equal(M.say(M.now(M.color(M.fresh(),0,"blue"))),"Squares, with blue and cream.");
  assert.equal(M.say(M.now(M.idea(M.choose(M.fresh(),"circles"),0))),"Circles, with gold, red and blue.");
});
test("the newest four things someone made hang on the gallery wall",()=>{
  /** The gallery with this many of the player's pictures. */
  const wall=n=>art.draw("gallery",{art:Array.from({length:n},(_,i)=>({w:400,h:300,svg:'<g id="mine-'+i+'"/>'}))},{phase:"day",season:"none"}).back;
  assert.doesNotMatch(wall(0),/mine-/); assert.match(wall(2),/mine-1/);
  assert.doesNotMatch(wall(5),/mine-0/); assert.match(wall(5),/mine-4/);
});
