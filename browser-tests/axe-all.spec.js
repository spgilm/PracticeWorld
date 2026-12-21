const {test,expect}=require("@playwright/test"),AxeBuilder=require("@axe-core/playwright").default;
const routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** One line per problem: rule, how many places, and the first one with why. */
const describe=(route,violations)=>violations.map(v=>route+" | "+v.impact+" "+v.id+" x"+v.nodes.length+" | "+v.nodes.slice(0,2).map(n=>n.target.join(" ")+" "+(n.any[0]?.message||n.all[0]?.message||n.none[0]?.message||"").slice(0,150)).join(" || "));

async function sweep(page,only){
  const names=await routes.list(page), problems=[], failed=[];
  for(const name of names){
    const opened=await routes.open(page,name);
    if(opened!==true){ failed.push(name+": "+opened); continue; }
    let check=new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]);
    if(only) check=new AxeBuilder({page}).withRules(only);
    const {violations}=await check.analyze();
    problems.push(...describe(name,violations.filter(v=>["serious","critical"].includes(v.impact))));
  }
  return {count:names.length,problems,failed};
}

test("every screen passes the WCAG 2.2 AA rules that axe can check",async({page})=>{
  test.setTimeout(600000);
  await page.goto(url);
  const {count,problems,failed}=await sweep(page);
  console.log("axe-all standard: "+count+" screens, "+problems.length+" problems, "+failed.length+" not opened");
  expect(failed,failed.join("\n")).toEqual([]);
  expect(problems,problems.join("\n")).toEqual([]);
  expect(count).toBeGreaterThan(70);
});

test("text keeps its contrast on every screen in the high-contrast theme",async({page})=>{
  test.setTimeout(600000);
  await page.goto(url);
  await page.evaluate(()=>practiceDisplay.setTheme("contrast"));
  const {count,problems}=await sweep(page,["color-contrast"]);
  console.log("axe-all contrast: "+count+" screens, "+problems.length+" problems");
  expect(problems,problems.join("\n")).toEqual([]);
});
