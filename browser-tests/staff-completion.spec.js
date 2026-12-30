/** Staff academy finishing touches: the introduction, reduced motion and the glossary. */
const {test,expect}=require("@playwright/test");
const {tool,setup}=require("./academy-kit.js");
const AxeBuilder=require("@axe-core/playwright").default;
const team=require("../src/team-dashboard.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(dialog,name)=>dialog.getByRole("button",{name,exact:true}).click();
/** Opens one staff course. */
async function academy(page,id){
  await page.goto(url);
  await page.evaluate(course=>openStaffAcademy(course),id);
  return page.locator("dialog.staff-academy");
}

test("animated introduction never blocks choices and Skip moves focus",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  const dialog=await academy(page,"communication");
  await press(dialog,"Practice");
  await expect(dialog.locator(".course-cue")).toHaveCSS("animation-duration","6s");
  await press(dialog,"Skip animation");
  await expect(dialog.locator(".lesson-answer").first()).toBeFocused();
  await expect(dialog.locator(".course-moment")).toHaveCount(0);
});
test("reduced motion has a static scene and no skip control",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  const dialog=await academy(page,"seizure");
  await press(dialog,"Practice");
  await expect(dialog.locator(".role-scene")).toBeVisible();
  await expect(dialog.locator(".course-moment,.course-skip")).toHaveCount(0);
});
test("staff glossary searches and restores the result after reading a course",async({page})=>{
  const dialog=await academy(page);
  await expect(dialog.locator(".staff-voice")).not.toBeEmpty();
  await tool(dialog,"Staff glossary");
  await expect(dialog.locator(".staff-terms section")).toHaveCount(5);
  const search=dialog.getByRole("searchbox",{name:"Search terms"});
  await search.fill("PRN");
  await expect(dialog.locator(".staff-terms h4")).toHaveText("PRN");
  await press(dialog,"Medication support");
  await press(dialog,"Back to glossary");
  await expect(search).toHaveValue("PRN");
  await expect(dialog.getByRole("button",{name:"Medication support",exact:true})).toBeFocused();
  await press(dialog,"Back to courses");
  await setup(dialog);
  await dialog.locator("#staff-language").selectOption("es");
  await tool(dialog,"Glosario del personal");
  await dialog.getByRole("searchbox").fill("PRN");
  await expect(dialog.locator(".staff-terms")).toContainText("Según necesidad");
});
test("a local team import displays accessible charts, gaps, history and printable detail",async({page})=>{
  await page.addInitScript(()=>{window.print=()=>{window.__printed=true;};});
  const dialog=await academy(page);
  await tool(dialog,"Team dashboard");
  await press(dialog,"View sample team");
  await expect(dialog).toContainText("Fictional sample team");
  await dialog.locator('input[type=file]').setInputFiles(team.examples().map((p,i)=>({
    name:"record"+i+".json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(p))
  })));
  await expect(dialog).toContainText("Imported practice");
  await expect(dialog.locator("tbody tr")).toHaveCount(3);
  await press(dialog,"Course coverage");
  const row=dialog.locator("tbody tr").filter({hasText:"Being a communication partner"});
  await expect(row.locator("td")).toHaveText("2 / 3");
  expect(Number(await row.locator("rect").getAttribute("width"))).toBeCloseTo(200/3);
  await expect(dialog).toContainText("No completions yet");
  const axe=await new AxeBuilder({page}).include("dialog.staff-academy").analyze();
  expect(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
  await press(dialog,"Recent shifts");
  await expect(dialog.locator("tbody tr")).toHaveCount(6);
  await press(dialog,"Print team dashboard");
  await expect.poll(()=>page.evaluate(()=>window.__printed)).toBe(true);
  await expect(page.locator("#print-sheet table")).toHaveCount(3);
  await page.evaluate(()=>window.dispatchEvent(new Event("afterprint")));
  await press(dialog,"Clear team");
  await expect(dialog.locator("table")).toHaveCount(0);
});
test("team file excludes the print name, notes and answers",async({page})=>{
  const dialog=await academy(page);
  await tool(dialog,"My practice record");
  await dialog.getByLabel("Name to print (not saved)").fill("Private Name");
  await dialog.locator(".team-export summary").click();
  await dialog.getByLabel("Team code").fill("T-01");
  const [file]=await Promise.all([page.waitForEvent("download"),press(dialog,"Download practice file")]);
  const data=JSON.parse(await require("node:fs/promises").readFile(await file.path(),"utf8"));
  expect(Object.keys(data).sort()).toEqual(["code","courses","created","format","history","state"]);
  expect(data.code).toBe("T-01");
  expect(JSON.stringify(data)).not.toContain("Private Name");
});
