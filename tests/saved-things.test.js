/** Saved things: every storage key listed once, kinds deleted separately, each described plainly. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
/** "What is saved here" lists every kind of saved thing (roadmap items 245, 456 and 464). */
const S=require("../src/saved-things.js"), src=path.join(__dirname,"../src");
/** A pretend browser storage, so nothing real is saved. */
const store=entries=>{ const map=new Map(entries); return {get length(){ return map.size; },key:i=>[...map.keys()][i]??null,getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),keys:()=>[...map.keys()]}; };

test("every key in the code is listed once, and nothing is listed that the code doesn’t use",()=>{
  const code=fs.readdirSync(src).filter(f=>f.endsWith(".js")&&!/^(saved-things|search-list|story-list)\.js$/.test(f)).map(f=>fs.readFileSync(path.join(src,f),"utf8")).join("\n");
  const used=[...new Set([...code.matchAll(/["'`]practiceworld\.([A-Za-z0-9._-]+)["'`$]/g)].map(m=>m[1]))]; assert.ok(used.length>70,used.length+" keys");
  const missing=used.filter(name=>!S.kindOf("practiceworld."+name)&&!S.kindOf("practiceworld."+name+"x")); assert.deepEqual(missing,[],"Say in src/saved-things.js what these are");
  const patterns=S.kinds.flatMap(k=>k.keys); assert.equal(new Set(patterns).size,patterns.length);
  for(const name of used) assert.ok(S.kinds.filter(k=>k.keys.some(p=>p.endsWith("*")?name.startsWith(p.slice(0,-1)):p===name)).length<=1,name+" is in two kinds");
  assert.deepEqual(patterns.filter(p=>!used.includes(p.replace(/\*$/,""))),[],"no longer used");
});
test("one kind can be deleted without the others, and some things stay",()=>{
  const s=store([["practiceworld.paint.v1","x".repeat(3000)],["practiceworld.my-stories.v1","{}"],["practiceworld.no-count.v1","true"],["practiceworld.players.v1","{}"],["practiceworld.player.p2","{}"],["practiceworld.old-thing","1"],["something-else","1"]]);
  const seen=S.look(s); assert.deepEqual(seen.map(e=>e.kind.id),["stories","made","privacy","device","other"]); assert.equal(S.sizeWords(seen[1].size),"3 KB"); assert.equal(S.sizeWords(10),"less than 1 KB");
  assert.equal(S.clear(s,"made"),1); assert.equal(s.getItem("practiceworld.my-stories.v1"),"{}");
  assert.equal(S.clear(s,"privacy"),0); assert.equal(S.clear(s,"nope"),0);
  assert.equal(S.clear(s,"all"),2); assert.deepEqual(s.keys(),["practiceworld.no-count.v1","practiceworld.players.v1","practiceworld.player.p2","something-else"]);
});
test("every kind says what it is in a short, plain sentence",()=>{ for(const k of S.kinds){ assert.match(k.title,/^[A-Z]/); assert.match(k.about,/\.$/); assert.ok(k.about.split(/\s+/).length<=16,k.about); } });
