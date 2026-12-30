/** State rules, the note coach and the practice shift. */
const {test,expect}=require("@playwright/test");
const {tool,setup}=require("./academy-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();
/** Opens the staff courses. */
const academy=async page=>{
  await page.goto(url);
  await press(page,"For staff and supporters");
  await press(page,"Staff academy");
  return page.getByRole("dialog",{name:"Staff academy"});
};

test("state rules switch to New York and the choice is remembered",async({page})=>{
  let dialog=await academy(page);
  await dialog.locator(".academy-state select").selectOption("NY");
  await press(dialog,"Reporting abuse and neglect");
  await expect(dialog.locator(".academy-state-rules h4")).toHaveText("In New York");
  await expect(dialog.locator(".academy-state-rules")).toContainText("1-855-373-2122");
  await expect(dialog.locator(".academy-checked")).toContainText("Rules last checked");
  await page.reload();
  dialog=await academy(page);
  await expect(dialog.locator(".academy-state select")).toHaveValue("NY");
  for(const key of ["RI","CT","NH"]) await expect(dialog.locator('.academy-state option[value="'+key+'"]')).toHaveCount(1);
});

test("note coach marks judgment words and praises an objective note",async({page})=>{
  const dialog=await academy(page);
  await tool(dialog,"Note coach");
  await expect(dialog.getByRole("heading",{name:"Note coach"})).toBeFocused();
  const box=dialog.getByLabel("My practice note");
  await box.fill("Sam was lazy and refused to get up.");
  await press(dialog,"Check my note");
  await expect(dialog.locator(".coach-preview mark")).toHaveText(["lazy","refused"]);
  await expect(dialog.locator(".coach-flags li")).toHaveCount(2);
  await box.fill("At 9:15 AM Sam stayed in bed and said, “I’m tired.” I offered toast at 9:30 AM and he ate it.");
  await press(dialog,"Check my note");
  await expect(dialog.locator(".coach-ok")).toBeVisible();
});

test("practice shift runs from handoff to the note and saves a score",async({page})=>{
  const dialog=await academy(page);
  await tool(dialog,"Practice shift");
  await press(dialog,"Evening at home");
  await expect(dialog.locator(".shift-progress")).toContainText("Step 1 of 7");
  const good=[
    "Read the log and talk with the staff going off shift",
    "Don’t give it yet. Call the nurse or pharmacy the way your agency’s policy says, and write it down",
    "Respect her answer, offer again later the way her plan allows, and tell the nurse if she still says no",
    "Chop Walt’s meatballs the way his plan says, and sit with him while he eats",
    "Give first aid, check for other injuries, tell your supervisor and write an incident report",
    "Help Robin make his call in private, and ask your supervisor about the sign"];
  for(const [i,label] of good.entries()){
    await expect(dialog.locator(".role-scene .scene-person")).toHaveCount(1);
    await press(dialog,label);
    await expect(dialog.locator(".lesson-feedback")).toContainText("Good choice.");
    await press(dialog,i<good.length-1?"Next":"Write my note");
  }
  await dialog.getByLabel("My note about Rosa’s fall").fill("At 7:15 PM Rosa slipped on the wet bathroom floor and cut her left elbow. She said, “I’m okay.” I cleaned the cut and told my supervisor at 7:25 PM.");
  await press(dialog,"Check my note");
  await expect(dialog.locator(".coach-ok")).toBeVisible();
  await press(dialog,"Finish my shift");
  await expect(dialog.getByRole("heading",{name:"Shift complete"})).toBeFocused();
  await expect(dialog.locator(".academy-result")).toHaveText("You made 6 of 6 good choices.");
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem("practiceworld.academy-shift.v1")).best)).toBe(6);
});

test("practice record lists courses and prints as practice, not certification",async({page})=>{
  await page.addInitScript(()=>{window.__printed=0;window.print=()=>{window.__printed++;};});
  const dialog=await academy(page);
  await press(dialog,"Seizure first aid");
  await press(dialog,"Check");
  const checks=dialog.locator(".academy-check fieldset");
  const answers=["Put something in the person’s mouth","If it lasts longer than 5 minutes","To help keep their airway clear"];
  for(const [i,answer] of answers.entries()) await checks.nth(i).getByLabel(answer,{exact:true}).check();
  await press(dialog,"Check my answers");
  await expect(dialog.locator(".academy-result")).toContainText("3 of 3 correct");
  await press(dialog,"Back to courses");
  await tool(dialog,"My practice record");
  await expect(dialog.locator(".record-table caption")).toContainText("1 of "+require("../src/staff-academy.js").courses.length+" courses practiced");
  await expect(dialog.locator(".record-table tbody tr")).toHaveCount(require("../src/staff-academy.js").courses.length);
  await expect(dialog.locator(".record-table")).toContainText("Seizure first aid");
  await expect(dialog.locator(".record-notice")).toContainText("not a certification");
  await dialog.getByLabel("Name to print (not saved)").fill("Pat Example");
  await press(dialog,"Print my practice record");
  await expect.poll(()=>page.evaluate(()=>window.__printed)).toBe(1);
  await expect(page.locator("#print-sheet")).toContainText("Pat Example");
  await expect(page.locator("#print-sheet")).toContainText("not a certification");
  expect(await page.evaluate(()=>Object.keys(localStorage).some(k=>(localStorage.getItem(k)||"").includes("Pat Example")))).toBe(false);
});

test("overnight on a phone preserves the evening record and reviews the final draft privately",async({page})=>{
  await page.setViewportSize({width:360,height:740});
  const dialog=await academy(page);
  const key="practiceworld.academy-shift.v1";
  const prior={runs:3,best:5,total:6,last:"2026-12-01"};
  await page.evaluate(({key,prior})=>localStorage.setItem(key,JSON.stringify(prior)),{key,prior});
  await tool(dialog,"Practice shift");
  await expect(dialog.locator("[data-shift]")).toHaveCount(5);
  await press(dialog,"Overnight");
  const answers=["Follow her plan and record what you observe now","Ask what would help and offer quiet company","Follow the evacuation plan, call 911 from outside and stay out"];
  for(const [i,answer] of answers.entries()){
    await expect(dialog.getByRole("heading",{name:"Overnight",exact:true})).toBeFocused();
    await expect(dialog.locator(".shift-progress")).toContainText("Step "+(i+1)+" of 4");
    await press(dialog,answer);
    await expect(dialog.locator(".lesson-feedback")).toContainText("Good choice.");
    await press(dialog,i===2?"Write my note":"Next");
  }
  await expect(dialog.locator(".shift-facts li")).toHaveCount(4);
  const area=dialog.getByLabel("My practice note");
  await area.fill("At 12:30 AM Rosa said, “I can't sleep.” I sat with her in the kitchen at her request.");
  await press(dialog,"Check my note");
  await expect(dialog.locator(".coach-ok")).toBeVisible();
  await area.fill("private-draft-only");
  await press(dialog,"Finish my shift");
  await expect(dialog.locator(".academy-result")).toHaveText("You made 3 of 3 good choices.");
  await expect(dialog).toContainText("Your note could be stronger");
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).toEqual(prior);
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain("private-draft-only");
  await press(dialog,"Back to courses");
  await tool(dialog,"My practice record");
  const rows=dialog.locator(".record-shifts p");
  await expect(rows.filter({hasText:"Evening at home"})).toContainText("3 runs, best 5 of 6");
  await expect(rows.filter({hasText:"Overnight"})).toContainText("1 run, best 3 of 3");
  await expect(rows.filter({hasText:"Community outing"})).toContainText("not tried yet");
});
