/** Learning paths, staff talks, watch-then-write, teaching plans and team plans on a phone. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/", press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();
/** Opens the staff courses. */
const academy=async page=>{ await page.goto(url); await page.evaluate(()=>openStaffAcademy()); const d=page.locator("dialog.staff-academy"); await expect(d).toBeVisible(); return d; };
const tool=async(page,id)=>{ const d=await academy(page); await d.locator('[data-page="tools"]').click(); await d.locator('[data-tool="'+id+'"]').click(); return d; };

for(const [lang,title] of [["en","First week"],["es","Primera semana"],["pt","Primeira semana"],["ht","Premye semèn"]]) test("a path link opens in "+lang,async({page})=>{
  await page.addInitScript(l=>localStorage.setItem("practiceworld.staff-language",l),lang); await page.goto(url+"#academy=path:first-week&state=TX");
  const d=page.locator("dialog.staff-academy"); await expect(d.getByRole("heading",{name:title,exact:true})).toBeFocused(); await expect(d).toContainText("Texas"); await expect(d.locator(".path-item")).toHaveCount(9);
});
test("finish a course from a path and the path says what is next",async({page})=>{
  const d=await academy(page); await d.locator('[data-path="first-week"]').click(); await expect(d.locator(".path-count").first()).toHaveText("0 of 9 done"); await page.evaluate(()=>academyMarkComplete("person-centered"));
  await d.locator('[data-course="communication"]').click(); await press(d,"Back to the path"); await expect(d.locator('[data-course="communication"]')).toBeFocused(); await expect(d.locator(".path-count").first()).toHaveText("1 of 9 done"); await expect(d.locator(".path-next")).toContainText("Next: ");
});
test("a hard conversation by keyboard, ending with how it felt",async({page})=>{
  const d=await tool(page,"talks"); await expect(d.locator("[data-item]")).toHaveCount(15); await d.locator('[data-item="doctor"]').focus(); await page.keyboard.press("Enter");
  for(const name of [/Turn to Robin/,/Robin can answer that/]){ await d.getByRole("button",{name}).focus(); await page.keyboard.press("Enter"); await expect(d.getByRole("button",{name:"Next",exact:true})).toBeFocused(); await page.keyboard.press("Enter"); }
  await expect(d.getByRole("heading",{name:"This felt good to Robin"})).toBeFocused(); await expect(d.locator(".talk-said")).toContainText("She talked to ME."); await expect(d).toContainText("You brought Robin into the conversation.");
  // The same first answer, on another day: Robin needs more time.
  await d.getByRole("button",{name:"Same choice, another day",exact:true}).focus(); await page.keyboard.press("Enter"); await expect(d.locator(".lesson-feedback")).toContainText("This time it goes differently."); await expect(d.locator(".lesson-feedback")).toContainText("Robin doesn’t say anything."); await expect(d.getByRole("button",{name:"Next",exact:true})).toBeFocused(); await page.keyboard.press("Enter");
  await press(d,/Answer for him/); await press(d,"Next"); await expect(d.getByRole("heading",{name:"Robin felt left out"})).toBeFocused(); await expect(d).toContainText("You turned to Robin first. Then the talk went on without Robin.");
});
test("watch a scene in words, write a poor note, then a good one",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"}); const d=await tool(page,"observe"); await d.locator('[data-item="cup"]').click(); await expect(d.locator(".observe-words")).toContainText("blue cup"); await d.getByText("Read the whole scene").click(); await expect(d.locator(".observe-text li")).toHaveCount(4);
  for(let i=0;i<3;i++) await press(d,"Next moment"); await press(d,"Write what happened"); const box=d.getByRole("textbox",{name:"My practice note"}); await box.fill("Walt was angry because of the coffee."); await press(d,"Check my note"); await expect(d.locator(".observe-result")).toContainText("“because” tells why"); await expect(d.locator(".observe-facts li:not(.is-in)")).toHaveCount(3);
  const sample=await page.evaluate(()=>observeScenes.find("cup").sample); await box.fill(sample); await press(d,"Check my note"); await expect(d.locator(".observe-facts .is-in")).toHaveCount(3); await expect(d).toContainText("Every fact is in, with no guesses.");
});
test("teach a skill: a no stops the try, and the steps go to My day",async({page})=>{
  const d=await tool(page,"plan"); await d.getByText("Write my own steps").click(); await d.getByRole("textbox",{name:/One step on each line/}).fill("Open the box\nTake one out"); await press(d,"Use these steps"); await d.getByRole("button",{name:/^Nia/}).click();
  await press(d,"Nia says no"); await expect(d.getByRole("heading",{name:"Nia said no, so you stopped."})).toBeFocused(); await press(d,"Try again another day"); await expect(d.getByRole("heading",{name:/^Try 2 of 5/})).toBeVisible();
  await d.getByRole("button",{name:/^Guide with your hand/}).click(); await expect(d).toContainText("Ask first"); await press(d,"Ask Nia"); await expect(d.getByRole("button",{name:/^Guide with your hand/})).toBeDisabled();
  for(let i=0;i<2;i++){ await d.getByRole("button",{name:/^Show it/}).click(); await press(d,i?"See how it went":"Next step"); } await expect(d.getByRole("table",{name:"Help at each step"})).toContainText("Take one out"); await press(d,"Send the steps to My day"); expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toContain("Take one out");
});
test("plan three months for a sample team, change it, and find it after a reload",async({page})=>{
  let d=await tool(page,"team"); await press(d,"View sample team"); await press(d,"Plan training for this team"); await expect(d).toContainText("Team codes: DEMO-A, DEMO-B, DEMO-C"); await expect(d.locator(".plan-month")).toHaveCount(3);
  await d.locator(".plan-month").first().locator("select").selectOption("grief"); await expect(d.locator(".plan-month").first()).toContainText("Grief and loss"); d=await tool(page,"huddle"); await expect(d.locator(".plan-month").first()).toContainText("Grief and loss"); expect(await page.evaluate(()=>localStorage.getItem("practiceworld.team-plan.v1"))).not.toContain('"name"');
  await d.locator('[data-item="neighbor"]').click(); await expect(d.locator(".huddle-parts li")).toHaveCount(4);
});
