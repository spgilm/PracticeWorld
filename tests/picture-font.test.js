"use strict";
/** The picture font (scripts/picture-font.py): it has the pictures that the app uses, the styles ask for it, and hands take the player's skin tone. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,".."), read=file=>fs.readFileSync(path.join(root,file),"utf8");
const pictures=require("../scripts/picture-list.js"), avatar=require("../src/avatar.js");
const list=JSON.parse(read("scripts/pictures/list.json")), look=read("styles/12-one-look.css");

test("the font has the pictures that the app uses",()=>{
  const missing=pictures.used().filter(name=>!list.includes(name));
  // A new picture may wait for the next build of the font, because the phone's own is there until then. Many of them would mix two styles.
  assert.ok(missing.length<=12,"Run the Picture font workflow with Save. Not in the font: "+missing.join(", "));
});

test("the page loads the font only for characters that are in it",()=>{
  const face=/@font-face\{font-family:"PracticeWorld Pictures"[^}]*\}/.exec(look)[0];
  assert.match(face,/src\/fonts\/practiceworld-pictures\.woff2/); assert.match(face,/font-display:swap/);
  // The range as pairs of first and last.
  const spans=[.../unicode-range:([^;}]+)/.exec(face)[1].matchAll(/U\+([0-9A-F]+)(?:-([0-9A-F]+))?/g)].map(m=>[parseInt(m[1],16),parseInt(m[2]||m[1],16)]);
  /** Whether a character is in the range. */
  const inside=code=>spans.some(([first,last])=>code>=first&&code<=last);
  for(const name of list) for(const code of name.split("-")) assert.ok(inside(parseInt(code,16)),name+" is in the range");
  // Letters and numbers stay out, or every page would load it.
  for(const code of [..."AZaz09.,!?’“…·"].map(c=>c.codePointAt(0))) assert.ok(!inside(code),String.fromCodePoint(code));
});

test("the words come first and the pictures second, also in the reading font",()=>{
  for(const css of [look,read("styles/06-comfort.css")]) assert.match(css,/font-family:"Atkinson Hyperlegible","PracticeWorld Pictures"/);
  assert.match(read("styles/dark.css"),/html\.theme-dark\{[^}]*font-palette:dark/);
});

test("the font stays small, and its license is beside it",()=>{
  assert.ok(fs.statSync(path.join(root,"src/fonts/practiceworld-pictures.woff2")).size<=200*1024);
  assert.match(read("src/fonts/PICTURES.md"),/Twemoji[\s\S]*CC BY 4\.0[\s\S]*What was changed/); assert.match(read("credits.html"),/Twemoji/);
});

test("a picture made of two keeps both as a plan B",()=>{
  // On a phone without the font, the thing and its color stand side by side. A joiner alone would show nothing extra.
  for(const [name,first] of [["1f455-200d-2b1c","👕"],["1f456-200d-2b1b","👖"],["2615-200d-1f7e5","☕"]]){
    assert.ok(list.includes(name)); assert.equal(String.fromCodePoint(parseInt(name.split("-")[0],16)),first);
  }
  assert.equal(pictures.nameOf("👕‍⬜"),"1f455-200d-2b1c"); assert.deepEqual(pictures.picturesIn("A 👕‍⬜ and ❤️, but not ⏸ or 1"),["👕‍⬜","❤️"]);
});

test("hands wear the player's skin tone, with a darker line and their hair color",()=>{
  for(const [id,,tone] of avatar.options.skin){
    const [skin,line,hair]=avatar.pictureColors(avatar.sanitize({...avatar.start(),skin:id}));
    assert.equal(skin,tone); for(const c of [skin,line,hair]) assert.match(c,/^#[0-9a-f]{6}$/i);
    // Darker in every part, so fingers stay apart.
    for(const i of [1,3,5]) assert.ok(parseInt(line.slice(i,i+2),16)<parseInt(skin.slice(i,i+2),16),id);
  }
});
