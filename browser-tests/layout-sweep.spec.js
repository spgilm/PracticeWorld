const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";

const {spills,crooked,everyTab,overflow}=require("./access-kit.js");

// The second pass is wider than the WCAG 1.4.12 text spacing: letters, words, lines and the reading font at once.
for(const [name,options] of [["",[]],[" with extra wide text spacing",["letters-wider","lines-wider","easy-font"]]]) test("no button's content spills out of its box on a phone, on any Play corner screen"+name,async({page})=>{
  await page.goto(url);
  await page.evaluate(list=>list.forEach(o=>practiceDisplay.setOption(o,true)),options);
  const screens=await page.evaluate(()=>[...playCorner.tiles.map(t=>"tile:"+t.id),"fn:openStaffAcademy","fn:openAccount","fn:openWhosPlaying"]);
  const problems=[];
  for(const name of screens){
    const opened=await page.evaluate(n=>{
      document.querySelectorAll("dialog[open]").forEach(d=>d.close());
      try { const [kind,id]=n.split(":"); if(kind==="tile") playCorner.tiles.find(t=>t.id===id).open(); else globalThis[id](); return true; } catch { return false; }
    },name);
    if(!opened) continue;
    await page.waitForTimeout(250);
    const found=await page.evaluate(spills);
    if(found.length) problems.push(name+": "+found.join("; "));
  }
  expect(problems).toEqual([]);
});

for(const [size,options] of [[{width:360,height:780},[]],[{width:390,height:844},["letters-wider","easy-font"]],[{width:700,height:900},[]],[{width:1280,height:800},[]]])
test("talk board tiles hold their words, centered and all one size, at "+size.width+(options.length?" with wide letters":""),async({page})=>{
  await page.setViewportSize(size);
  await page.goto(url);
  await page.evaluate(list=>list.forEach(o=>practiceDisplay.setOption(o,true)),options);
  for(const id of ["core","quick","feelings","senses","phrases","places","mine"]){
    await page.evaluate(id=>{ document.getElementById("shared-aac").close(); openTalkBoard(id); },id);
    expect(await page.evaluate(spills),id).toEqual([]);
    expect(await page.evaluate(splitWords),id).toEqual([]);
    const tiles=await page.locator(".talk-cell").evaluateAll(all=>all.map(b=>{ const r=b.getBoundingClientRect(), t=document.createRange(); t.selectNodeContents(b.lastElementChild); const w=t.getBoundingClientRect(); return {size:Math.round(r.width)+"x"+Math.round(r.height),off:Math.abs((w.left+w.right)/2-(r.left+r.right)/2),align:getComputedStyle(b).textAlign}; }));
    expect(tiles.filter(t=>t.off>2||t.align!=="center"),id).toEqual([]);
    if(id==="phrases"||id==="places") expect(new Set(tiles.map(t=>t.size)).size,id).toBe(1);
  }
});

test("a phone shows at least three rows of words when the talk board opens",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openTalkBoard("core"));
  const rows=await page.locator(".talk-cell").evaluateAll(all=>new Set(all.map(b=>b.getBoundingClientRect()).filter(r=>r.bottom<=innerHeight-12).map(r=>Math.round(r.top))).size);
  expect(rows).toBeGreaterThanOrEqual(3);
});

test("Home and the footer have no spilling buttons on a phone",async({page})=>{
  await page.goto(url);
  expect(await page.evaluate(spills)).toEqual([]);
  const foot=await page.evaluate(()=>{ const r=[...document.querySelectorAll("footer .footer-links > *")].map(e=>e.getBoundingClientRect()); return {count:r.length,rows:new Set(r.map(x=>Math.round(x.top))).size}; });
  expect(foot).toEqual({count:3,rows:1});
});

// A word split across lines ("bathr" / "oom") is hard to read and usually means a column collapsed.
const splitWords=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.querySelector("main"), out=new Set();
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()){
    const parent=n.parentElement;
    // Headings meant only for screen readers are one pixel wide.
    if(!parent.getClientRects().length||parent.getBoundingClientRect().width<8||parent.closest("svg,a,script,style,textarea,select")) continue;
    for(const m of n.data.matchAll(/[A-Za-z’']{3,18}/g)){
      const range=document.createRange(); range.setStart(n,m.index); range.setEnd(n,m.index+m[0].length);
      if(new Set([...range.getClientRects()].filter(r=>r.width>1).map(r=>Math.round(r.top))).size>1) out.add(m[0]);
    }
  }
  return [...out].slice(0,8);
};
test("no word is split across two lines on a phone, on any screen",async({page})=>{
  const routes=require("./routes.js");
  test.setTimeout(600000);
  await page.goto(url);
  const problems=[];
  for(const name of await routes.list(page)){
    if(await routes.open(page,name)!==true) continue;
    const found=await page.evaluate(splitWords);
    if(found.length) problems.push(name+": "+found.join(", "));
  }
  expect(problems,problems.join("\n")).toEqual([]);
});

// The sweeps open each window on its first page. This presses every other tab too, inner ones included (found by Sean on the
// talk board: long phrases sat to the left and one ran out of its box).
for(const [name,size] of [["a small phone",{width:360,height:780}],["a laptop",{width:1280,height:800}]])
test("every tab in every window keeps its words whole, centered and inside their buttons on "+name,async({page})=>{
  const routes=require("./routes.js"), problems=[], seen=new Set();
  test.setTimeout(600000);
  await page.setViewportSize(size);
  await page.goto(url);
  for(const route of await routes.list(page)){
    if(await routes.open(page,route)!==true) continue;
    await everyTab(page,seen,async tab=>{
      for(const [what,check] of [["spills",spills],["split words",splitWords],["to the left",crooked],["too wide",overflow]]){
        const found=await page.evaluate(check);
        if(found.length) problems.push(tab+": "+what+": "+found.slice(0,4).join("; "));
      }
    });
  }
  expect(seen.size).toBeGreaterThan(100);
  expect(problems,problems.join("\n")).toEqual([]);
});

test("picking a practice group on a phone brings its stories into view",async({page})=>{
  await page.setViewportSize({width:360,height:780});
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice());
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await dialog.getByRole("button",{name:"Out and about",exact:true}).click();
  await expect(dialog.getByRole("button",{name:"Restaurant",exact:true})).toBeInViewport();
  await dialog.getByRole("button",{name:"Restaurant",exact:true}).click();
  await expect(dialog.getByRole("heading",{name:"Restaurant",exact:true})).toBeInViewport();
  await expect(dialog.locator(".lesson-entry").first()).toBeInViewport();
  // Revealing the stories must not scroll the native close control out of reach.
  const close=dialog.getByRole("button",{name:"Close Work and community practice"});
  await expect(close).toBeInViewport({ratio:1});
  await expect(dialog.getByRole("heading",{name:"Work and community practice"})).toBeInViewport({ratio:1});
  await dialog.getByRole("button",{name:"Quiet space",exact:true}).scrollIntoViewIfNeeded();
  await expect(close).toBeInViewport({ratio:1});
  await close.click();
  await expect(dialog).not.toBeVisible();
});

// Scenes are cropped to fit their box. People should never lose their heads to that.
const cutHeads=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.querySelector("main"), out=[];
  for(const svg of root.querySelectorAll("svg:has(.scene-person)")){
    const box=svg.getBoundingClientRect(), frame=svg.parentElement.getBoundingClientRect();
    if(!box.width||getComputedStyle(svg).display==="none") continue;
    const top=Math.max(box.top,getComputedStyle(svg.parentElement).overflow==="hidden"?frame.top:-1e9);
    for(const person of svg.querySelectorAll(".scene-person")){ const r=person.getBoundingClientRect(); if(r.height&&r.top<top-2) out.push(person.dataset.character+" in "+(svg.dataset.setting||"?")+" by "+Math.round(top-r.top)+"px"); }
  }
  return out.slice(0,6);
};
for(const [name,width,height] of [["phone",390,844],["laptop",1280,800]]) test("no one's head is cut off in any scene on a "+name,async({page})=>{
  const routes=require("./routes.js");
  test.setTimeout(600000);
  await page.setViewportSize({width,height});
  await page.goto(url);
  const problems=[];
  for(const route of await routes.list(page)){
    if(await routes.open(page,route)!==true) continue;
    const found=await page.evaluate(cutHeads);
    if(found.length) problems.push(route+": "+found.join(", "));
  }
  expect(problems,problems.join("\n")).toEqual([]);
});
