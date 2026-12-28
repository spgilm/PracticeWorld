"use strict";
/** One look (styles/12-one-look.css): the shared values pass contrast, and the look leaves themes, pictures and sizes alone. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
// The file without its comments, so a word in a note can't pass or fail a check.
const look=fs.readFileSync(path.join(root,"styles/12-one-look.css"),"utf8").replace(/\/\*[\s\S]*?\*\//g,"");
// Each rule as [selector, declarations]. The file has no nested blocks besides @font-face.
const rules=[...look.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m=>[m[1].trim(),m[2]]);
const value=name=>{ const m=new RegExp(name+"\\s*:\\s*([^;]+);").exec(look); return m&&m[1].trim(); };

// The WCAG contrast ratio, the same math as tests/contrast.test.js.
const rgb=hex=>{ let h=hex.slice(1); if(h.length===3) h=[...h].map(c=>c+c).join(""); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); };
const linear=v=>{ v/=255; return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4; };
const light=hex=>{ const [r,g,b]=rgb(hex).map(linear); return 0.2126*r+0.7152*g+0.0722*b; };
const ratio=(a,b)=>{ const [hi,lo]=[light(a),light(b)].sort((x,y)=>y-x); return (hi+0.05)/(lo+0.05); };

const names=["--look-ink","--look-paper","--look-surface","--look-calm","--look-line","--look-main","--look-main-hover","--look-main-soft",
  "--look-warm","--look-warm-soft","--look-focus","--look-radius","--look-shadow","--look-gap",
  "--look-text-s","--look-text-m","--look-text-l","--look-text-xl","--look-text-xxl"];

test("every shared value is defined once",()=>{
  for(const name of names) assert.equal(look.split(name+":").length-1,1,name);
});

test("words, edges and the focus ring pass contrast on every surface",()=>{
  const c=name=>value("--look-"+name);
  const at=(ink,paper,min)=>assert.ok(ratio(c(ink),c(paper))>=min,ink+" on "+paper+": "+ratio(c(ink),c(paper)).toFixed(2)+", needs "+min);
  for(const paper of ["paper","surface","main-soft","warm-soft"]){ at("ink",paper,7); at("calm",paper,4.5); }
  at("ink","warm",4.5);
  for(const button of ["main","main-hover"]) at("surface",button,4.5);
  for(const paper of ["paper","surface"]){ at("main",paper,4.5); at("line",paper,3); }
  for(const paper of ["paper","surface","main-soft"]) at("focus",paper,3);
});

test("the new look leaves the themes and pictures alone",()=>{
  assert.doesNotMatch(look,/!important/,"High contrast wins with !important, so this file never uses it");
  assert.doesNotMatch(look,/(^|[;{\s])(fill|stroke)\s*:/,"drawings keep their own colors");
  for(const [selector,body] of rules.filter(([s])=>/:disabled/.test(s))){
    const o=/opacity\s*:\s*([\d.]+)/.exec(body);
    assert.ok(!o||Number(o[1])>=1,selector+" fades a disabled button below readable contrast");
  }
});

test("nothing moves by itself",()=>{
  assert.doesNotMatch(look,/(^|[;{\s])(animation|transition)(-[a-z]+)?\s*:/);
});

test("buttons grow with their words",()=>{
  for(const [selector,body] of rules.filter(([s])=>/button/.test(s)))
    assert.doesNotMatch(body,/(^|[;{\s])(height|width)\s*:/,selector+" sets a fixed size; use min-height or min-width");
});

test("the frame uses the shared values, and where I am shows without color too",()=>{
  const frame=fs.readFileSync(path.join(root,"styles/11-pages.css"),"utf8");
  assert.match(frame,/body:not\(\.high-contrast-play\)>header\{background:var\(--look-ink\)\}/);
  assert.match(frame,/\.main-menu\{[^}]*background:var\(--look-surface\)/);
  const current=/\.main-menu button\[aria-current\]\{([^}]*)\}/.exec(frame)[1];
  assert.match(current,/background:var\(--look-ink\)/,"navy, so teal stays for the one main action");
  assert.match(current,/text-decoration:underline/,"an underline shows where I am without color");
});
