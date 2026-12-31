"use strict";
/** The dark theme's colors are made from the light ones (roadmap item 196, scripts/dark-theme.js). */
const test=require("node:test"), assert=require("node:assert/strict"), path=require("node:path");
const D=require("../scripts/dark-theme.js"), styles=require("../scripts/styles.js"), root=path.join(__dirname,"..");
const light=styles.read(root), dark=D.read(root);
/** The contrast between two colors. */
const ratio=(a,b)=>{ const [x,y]=[a,b].map(c=>D.luminance(D.parse(c))).sort((p,q)=>q-p); return (x+.05)/(y+.05); };
/** All rules, also those inside a media query. */
const flat=list=>list.flatMap(r=>r.rules?flat(r.rules):[r]);
/** The values that a rule gives to one property. */
const get=(body,name)=>D.split(body,";").map(l=>[l.slice(0,l.indexOf(":")).trim(),l.slice(l.indexOf(":")+1).trim()]).filter(([p])=>p===name).map(([,v])=>v.replace(/\s*!important$/,"")).pop();
/** Whether a value is a written-out color. */
const plain=v=>/^(#[0-9a-f]{3,8}|white|black)$/i.test(v||"");
// Most rules name a shared value, such as var(--look-ink). This finds the color behind the name, so those pairs are checked too.
const named=Object.fromEntries([...light.matchAll(/(--[a-z-]+):\s*(#[0-9a-f]{3,8})\b/gi)].map(m=>[m[1],m[2]]));
/** The color behind a name such as var(--ink). */
const solid=v=>named[/^var\((--[\w-]+)\)$/.exec(v||"")?.[1]]||v;

test("light surfaces turn dark, dark words turn light, and white words stay white",()=>{
  /** How bright a color is after the dark theme has turned it. */
  const lum=(c,job)=>D.luminance(D.parse(D.turn(c,job)));
  for(const c of ["#fff","#f4f7fb","#fff3cf","#e1f0ff","#dcf5e3","#ffdee4"]) assert.ok(lum(c,"surface")<.03,c);
  for(const c of ["#142b50","#000","#0a615d","#7b302b"]) assert.ok(lum(c,"words")>.5,c);
  assert.equal(D.turn("#ffffff","words"),"#ffffff");
  assert.ok(ratio(D.turn("#0d6a61","surface"),"#fff")>=4.5,"a dark button keeps its white words");
  assert.match(D.turn("rgba(20,40,60,.5)","surface"),/^#[0-9a-f]{8}$/,"see-through colors stay see-through");
});

test("wherever a rule sets words and a surface together, the dark pair is as easy to read",()=>{
  let pairs=0; const low=[];
  for(const r of flat(D.tree(light))){
    const words=solid(get(r.body,"color")), surface=solid(get(r.body,"background"));
    if(!plain(words)||!plain(surface)||D.parse(surface)[3]<1||ratio(words,surface)<4.5) continue;
    pairs++;
    const now=ratio(D.turn(words,"words"),D.turn(surface,"surface"));
    if(now<4.5) low.push(r.head.slice(0,60)+": "+now.toFixed(2)+" was "+ratio(words,surface).toFixed(2));
  }
  assert.ok(pairs>150,pairs+" pairs");
  assert.deepEqual(low,[]);
});

test("every rule keeps its place: same order, one step stronger, never in print or other themes",()=>{
  const css=D.make("a{color:#000}.b,.c .d{background:#fff!important;padding:1px}html body{color:#111}@media print{.b{color:#000}}@media(max-width:9px){.b{color:#000}}html.theme-calm a{color:#000}header .b{background:#101f3b}.b svg{color:#000}");
  const heads=flat(D.tree(css)).map(r=>r.head);
  assert.deepEqual(heads,["html.theme-dark a","html.theme-dark .b,html.theme-dark .c .d","html:is(html.theme-dark) body","html.theme-dark .b","html.theme-dark header .b","html.theme-dark .b svg"]);
  assert.match(css,/\.c \.d\{background:#[0-9a-f]{6}!important\}/); assert.doesNotMatch(css,/padding|print|theme-calm/);
  assert.match(css,/header \.b\{background:#101f3b\}/); assert.match(css,/\.b svg\{color:#000\}/);
});

test("a color variable has a twin for each job it is used for",()=>{
  const css=D.make(":root{--ink:#142b50;--gap:4px}.a{color:var(--ink);border:1px solid var(--ink);background:var(--ink);margin:var(--gap)}");
  assert.match(css,/--ink-surface:#[0-9a-f]{6};--ink-words:#[0-9a-f]{6};--ink-line:#[0-9a-f]{6}/);
  assert.match(css,/color:var\(--ink-words\);border:1px solid var\(--ink-line\);background:var\(--ink-surface\)/); assert.doesNotMatch(css,/--gap/);
});

test("a shared value that points to another one has twins too",()=>{
  // --ink is --look-ink. Without its own twins, words that use it stayed dark on a dark window.
  const css=D.make(":root{--ink:var(--deep);--deep:#142b50;--gap:var(--space);--space:4px}.a{color:var(--ink)}");
  assert.match(css,/--ink-words:var\(--deep-words\)/); assert.match(css,/\.a\{color:var\(--ink-words\)\}/); assert.doesNotMatch(css,/--gap/);
});

test("the whole sheet is sound and small enough to fetch when asked for",()=>{
  assert.doesNotMatch(dark,/undefined|NaN|\{\s*\}/);
  assert.equal(dark.split("{").length,dark.split("}").length);
  assert.ok(require("node:zlib").gzipSync(dark).length<25000);
  assert.ok(!/invert\(/.test(light),"no color filter is left");
});
