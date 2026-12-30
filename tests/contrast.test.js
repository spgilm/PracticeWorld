"use strict";
/** Contrast and color-blindness checks for the color tokens in styles/ (roadmap item 94). */
const test=require("node:test");
const assert=require("node:assert/strict");
const css=require("../scripts/styles.js").read(require("node:path").join(__dirname,".."));
const tokens=Object.fromEntries([...css.matchAll(/(--[a-z-]+):\s*(#[0-9a-f]{3,6})\b/gi)].map(m=>[m[1],m[2]]));
/** The three parts of a color. */
const rgb=hex=>{ let h=hex.slice(1); if(h.length===3) h=[...h].map(c=>c+c).join(""); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); };
/** A color part as light, the way WCAG counts it. */
const linear=v=>{ v/=255; return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4; };
/** How bright a color is, from 0 to 1. */
const light=hex=>{ const [r,g,b]=rgb(hex).map(linear); return 0.2126*r+0.7152*g+0.0722*b; };
/** The contrast between two colors. */
const ratio=(a,b)=>{ const [hi,lo]=[light(a),light(b)].sort((x,y)=>y-x); return (hi+0.05)/(lo+0.05); };

test("the contrast math matches the WCAG examples",()=>{
  assert.equal(ratio("#000","#fff").toFixed(1),"21.0");
  assert.equal(ratio("#777777","#ffffff").toFixed(2),"4.48");
});

test("high contrast text is at least 7 to 1, and the focus ring at least 3 to 1 on black and white",()=>{
  for(const name of ["--hc-ink","--hc-link","--hc-off"]) assert.ok(ratio(tokens[name],tokens["--hc-paper"])>=7,name);
  assert.ok(ratio(tokens["--hc-focus"],tokens["--hc-paper"])>=7);
});

test("standard text colors are at least 4.5 to 1 on every tile and paper color",()=>{
  const inks=["--ink","--muted","--sea","--pw-ink","--world-ink"], papers=["--pw-paper","--world-sky","--world-lilac","--world-mint","--world-sun","--world-rose"];
  for(const ink of inks) for(const paper of papers) assert.ok(ratio(tokens[ink],tokens[paper])>=4.5,ink+" on "+paper+": "+ratio(tokens[ink],tokens[paper]).toFixed(2));
});

// Machado, Oliveira and Fernandes (2009), full strength, applied to linear light.
const blind={
  protanopia:[[0.152286,1.052583,-0.204868],[0.114503,0.786281,0.099216],[-0.003882,-0.048116,1.051998]],
  deuteranopia:[[0.367322,0.860646,-0.227968],[0.280085,0.672501,0.047413],[-0.011820,0.042940,0.968881]],
  tritanopia:[[1.255528,-0.076749,-0.178779],[-0.078411,0.930809,0.147602],[0.004733,0.691367,0.303900]]
};
/** Distance in OKLab, times 100. About 2 is just noticeable. */
function lab(linearRgb){
  const [r,g,b]=linearRgb.map(v=>Math.max(0,Math.min(1,v)));
  const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b), m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b), s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  return [
    0.2104542553*l+0.7936177850*m-0.0040720468*s,
    1.9779984951*l-2.4285922050*m+0.4505937099*s,
    0.0259040371*l+0.7827717662*m-0.8086757660*s
  ];
}
/** The color as someone with this kind of color vision sees it. */
const seen=(hex,matrix)=>{ const c=rgb(hex).map(linear); return lab(matrix?matrix.map(row=>row.reduce((a,k,i)=>a+k*c[i],0)):c); };
/** How different two colors look to them. */
const apart=(a,b,matrix)=>{ const x=seen(a,matrix), y=seen(b,matrix); return 100*Math.hypot(...x.map((v,i)=>v-y[i])); };

test("the scan colors stay apart from each other for people with color blindness",()=>{
  const row=/\.scan-row\{outline:4px solid (#[0-9a-f]{6})/.exec(css)[1], now=/\.scan-now\{outline:6px solid (#[0-9a-f]{6})/.exec(css)[1];
  for(const [name,matrix] of [["typical",null],...Object.entries(blind)]) assert.ok(apart(row,now,matrix)>=8,name+": "+apart(row,now,matrix).toFixed(1));
  for(const color of [row,now]) assert.ok(ratio(color,"#ffffff")>=3);
});
