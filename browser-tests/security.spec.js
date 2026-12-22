/** The content security policy: no screen asks for anything it blocks, and it does block what it should (roadmap item 197). */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
test("no screen breaks the security policy",async({page})=>{
  test.setTimeout(240000); const routes=require("./routes.js");
  await page.addInitScript(()=>{ globalThis.blocked=[]; document.addEventListener("securitypolicyviolation",e=>blocked.push(e.violatedDirective+" "+(e.blockedURI||"").slice(0,90))); });
  await page.goto(url); const problems=[];
  for(const name of await routes.list(page)){ await page.evaluate(()=>{ blocked.length=0; }); if(await routes.open(page,name)!==true) continue; const found=await page.evaluate(()=>[...new Set(blocked)]); if(found.length) problems.push(name+": "+found.join(", ")); }
  expect(problems,problems.join("\n")).toEqual([]);
});
test("an added inline script or a script from another site doesn’t run",async({page})=>{
  await page.goto(url);
  const ran=await page.evaluate(async()=>{ const seen=[]; document.addEventListener("securitypolicyviolation",e=>seen.push(e.violatedDirective)); const a=document.createElement("script"); a.textContent="globalThis.evil=1"; document.body.append(a); const b=document.createElement("script"); b.src="https://example.com/x.js"; document.body.append(b); const c=document.createElement("div"); c.innerHTML='<img src="x" onerror="globalThis.evil=2">'; document.body.append(c); await new Promise(r=>setTimeout(r,600)); return {evil:globalThis.evil,seen:seen.length}; });
  expect(ran.evil).toBeUndefined(); expect(ran.seen).toBeGreaterThan(1);
});
for(const name of ["about.html","whats-new.html","case-study.html","stats.html","branches.html","credits.html"]) test(name+" keeps to its policy",async({page})=>{ await page.route("**/rest/v1/**",r=>r.fulfill({json:[]})); await page.addInitScript(()=>{ globalThis.blocked=[]; document.addEventListener("securitypolicyviolation",e=>blocked.push(e.violatedDirective+" "+e.blockedURI)); }); await page.goto(url+name); await page.waitForTimeout(400); expect(await page.evaluate(()=>blocked)).toEqual([]); });
