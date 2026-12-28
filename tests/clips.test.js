"use strict";
/** The short clips on the About page (roadmap item 109). */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,".."), clips=require("../scripts/clips.json"), html=fs.readFileSync(path.join(root,"about.html"),"utf8");

test("every clip is on the About page with a name and words that say what it shows",()=>{
  assert.equal(clips.length,6);
  const figures=html.match(/<figure class="clip">[\s\S]*?<\/figure>/g)||[];
  assert.equal(figures.length,clips.length);
  /** Each clip on the About page has its words, label and poster. */
  clips.forEach((c,i)=>{
    const f=figures[i], file="media/video/clip-"+c.id;
    assert.ok(f.includes(`<strong id="clip-${c.id}">${c.title}</strong> ${c.text}`),c.id+" words");
    assert.ok(f.includes(`aria-labelledby="clip-${c.id}"`)&&f.includes(`data-poster="${file}.jpg"`),c.id);
    assert.ok(c.text.split(/\s+/).length>=10,c.id+" says enough");
    assert.match(f,/ muted playsinline controls preload="none"/,c.id+" loads nothing early, and works without script");
    assert.doesNotMatch(f,/autoplay|loop/,c.id);
  });
});

test("the clips are small: under 3 MB a set, stills included",()=>{
  for(const type of ["mp4","webm"]){
    const total=clips.reduce((n,c)=>n+fs.statSync(path.join(root,"media/video/clip-"+c.id+"."+type)).size+fs.statSync(path.join(root,"media/video/clip-"+c.id+".jpg")).size,0);
    assert.ok(total>50000&&total<3e6,type+" "+total);
  }
});

test("the filming script has something to do for each clip",()=>{
  const script=fs.readFileSync(path.join(root,"scripts/clips.js"),"utf8");
  for(const c of clips) assert.match(script,new RegExp("\\n\\s+"+c.id+": \\["),c.id);
});
