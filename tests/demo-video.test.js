"use strict";
/** The tour video: its transcript on the case study, its size and that it never plays by itself. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,"..");
const scenes=require("../scripts/demo-scenes.js");
const page=fs.readFileSync(path.join(root,"case-study.html"),"utf8");

test("the case study shows every tour caption, in order, as a transcript",()=>{
  const block=/<details class="transcript">[\s\S]*?<\/details>/.exec(page)[0];
  const shown=[...block.matchAll(/<li>(.*?)<\/li>/g)].map(m=>m[1].replaceAll("&amp;","&"));
  assert.deepEqual(shown,scenes.map(([,text])=>text));
});

test("the tour video is small, has a still picture and never plays by itself",()=>{
  for(const name of ["tour.mp4","tour.webm"]) assert.ok(fs.statSync(path.join(root,"media/video",name)).size<8e6,name);
  assert.ok(fs.statSync(path.join(root,"media/video/tour.jpg")).size<2e5);
  const tag=/<video[^>]*>/.exec(page)[0];
  assert.match(tag,/controls/); assert.match(tag,/preload="none"/); assert.doesNotMatch(tag,/autoplay/);
});
