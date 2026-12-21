const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";

// For every visible button on the open screen: does its content (text, emoji, pictures) stay inside its box?
const spills=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.querySelector("main");
  const out=[];
  for(const b of root.querySelectorAll("button")){
    const box=b.getBoundingClientRect();
    if(!box.width||!box.height||getComputedStyle(b).visibility==="hidden") continue;
    const range=document.createRange(); range.selectNodeContents(b);
    const inner=range.getBoundingClientRect();
    if(!inner.width) continue;
    const over=Math.max(box.left-inner.left,inner.right-box.right);
    if(over>3) out.push((b.getAttribute("aria-label")||b.textContent).trim().replace(/\s+/g," ").slice(0,40)+" (+"+Math.round(over)+"px)");
  }
  return out;
};

test("no button's content spills out of its box on a phone, on any Play corner screen",async({page})=>{
  await page.goto(url);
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

test("Home and the footer have no spilling buttons on a phone",async({page})=>{
  await page.goto(url);
  expect(await page.evaluate(spills)).toEqual([]);
  const foot=await page.evaluate(()=>{ const r=[...document.querySelectorAll("footer .footer-links > *")].map(e=>e.getBoundingClientRect()); return {count:r.length,rows:new Set(r.map(x=>Math.round(x.top))).size}; });
  expect(foot).toEqual({count:3,rows:1});
});
