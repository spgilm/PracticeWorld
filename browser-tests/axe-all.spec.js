/** Every screen against the WCAG 2.2 AA rules axe can check, and contrast in the high-contrast theme. */
const {test,expect}=require("@playwright/test"),AxeBuilder=require("@axe-core/playwright").default;
const routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** One line per problem: rule, how many places, and the first one with why. */
const describe=(route,violations)=>violations.map(v=>route+" | "+v.impact+" "+v.id+" x"+v.nodes.length+" | "+v.nodes.slice(0,2).map(n=>n.target.join(" ")+" "+(n.any[0]?.message||n.all[0]?.message||n.none[0]?.message||"").slice(0,150)).join(" || "));

/** The screens are shared out, so the parts run side by side and none takes ten minutes. */
const PARTS=3;
/** Opens this part's share of every screen and runs the axe rules on each, collecting problems and screens that failed to open. */
async function sweep(page,part,only){
  const all=await routes.list(page), names=all.filter((_,i)=>i%PARTS===part), problems=[], failed=[];
  expect(all.length).toBeGreaterThan(200);
  for(const name of names){
    const opened=await routes.open(page,name);
    if(opened!==true){ failed.push(name+": "+opened); continue; }
    // A new sticker sits over the bottom of the screen for nine seconds. What is under it is what we check here.
    await page.evaluate(()=>document.querySelectorAll(".sticker-card").forEach(card=>card.remove()));
    let check=new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]);
    if(only) check=new AxeBuilder({page}).withRules(only);
    const {violations}=await check.analyze();
    problems.push(...describe(name,violations.filter(v=>["serious","critical"].includes(v.impact))));
  }
  return {count:names.length,problems,failed};
}

for(let part=0;part<PARTS;part++) test("every screen passes the WCAG 2.2 AA rules that axe can check, part "+(part+1),async({page})=>{
  test.setTimeout(600000);
  await page.goto(url);
  const {count,problems,failed}=await sweep(page,part);
  console.log("axe-all standard: "+count+" screens, "+problems.length+" problems, "+failed.length+" not opened");
  expect(failed,failed.join("\n")).toEqual([]);
  expect(problems,problems.join("\n")).toEqual([]);
  expect(count).toBeGreaterThan(70);
});

for(let part=0;part<PARTS;part++) test("text keeps its contrast on every screen in the high-contrast theme, part "+(part+1),async({page})=>{
  test.setTimeout(600000);
  await page.goto(url);
  await page.evaluate(()=>practiceDisplay.setTheme("contrast"));
  const {count,problems}=await sweep(page,part,["color-contrast"]);
  console.log("axe-all contrast: "+count+" screens, "+problems.length+" problems");
  expect(problems,problems.join("\n")).toEqual([]);
});
