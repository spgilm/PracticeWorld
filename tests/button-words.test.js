"use strict";
/** One word, one meaning (roadmap item 193). The list is in docs/COGNITIVE_REVIEW.md. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,".."), files=fs.readdirSync(path.join(root,"src")).filter(f=>/^(ui-.*|app)\.js$/.test(f));
const labels=files.flatMap(f=>[...fs.readFileSync(path.join(root,"src",f),"utf8").matchAll(/\bbutton\(\s*"([^"]+)"/g)].map(m=>({file:f,text:m[1]})));
/** Words for buttons that this app doesn't use, and the one it uses instead. */
const swaps={Submit:"Send",Continue:"Next",Proceed:"Next",Launch:"Open",Begin:"Start",Commence:"Start",Dismiss:"Close",Abort:"Stop",Terminate:"Stop",Quit:"Stop",Exit:"Close",Erase:"Delete",Discard:"Delete",Click:"Tap",OK:"Okay",Configure:"Change",Invalid:"Try again",Previous:"Previous page"};
test("buttons use one word for one thing",()=>{
  assert.ok(labels.length>500,labels.length+" buttons");
  const wrong=labels.filter(({text})=>Object.hasOwn(swaps,text.split(" ")[0])&&!/^Previous (page|scenarios)/.test(text)).map(({file,text})=>file+": “"+text+"” → "+swaps[text.split(" ")[0]]); assert.deepEqual(wrong,[],wrong.join("\n"));
  const read=labels.filter(({text})=>/^Read (it|this|that) (out|to|for|aloud)/i.test(text)).map(({file,text})=>file+": “"+text+"” → Read aloud"); assert.deepEqual(read,[],read.join("\n"));
});
test("buttons are short, and none ends with a period",()=>{
  const long=labels.filter(({text})=>text.split(/\s+/).length>10).map(({file,text})=>file+": "+text); assert.deepEqual(long,[],long.join("\n"));
  assert.deepEqual(labels.filter(({text})=>/[^.]\.$/.test(text)).map(x=>x.file+": "+x.text),[]);
});
test("anything someone made can be put back after it is removed",()=>{
  // Files where Delete, Remove or Clear takes away something that was saved.
  const saved=["ui-paint.js","ui-comic.js","ui-story-maker.js","ui-music-maker.js","ui-my-tools.js","ui-health.js","ui-aac.js","ui-work.js","ui-rights.js","ui-meeting.js","ui-day-edit.js"];
  for(const f of saved) assert.match(fs.readFileSync(path.join(root,"src",f),"utf8"),/undoNote\(/,f);
  // Photos, videos, recordings, players and accounts are too big to keep a copy of, so those ask first.
  for(const f of ["ui-memory-page.js","ui-profiles.js","ui-interview.js","ui-account.js"]) assert.match(fs.readFileSync(path.join(root,"src",f),"utf8"),/Yes, delete|confirm\(|sure|Delete my account…/,f);
});
