/** Work: job tracks and routines, rights at work, coworker groups and the interview studio. */
const {test,expect}=require("@playwright/test");
const {group}=require("./skills-kit");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("job tracks show a routine and stories, and the routine opens in My day",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("at-work"));
  await press(page,"Stories");
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await group(dialog,"Job tracks");
  await expect(dialog.locator(".track-entry")).toHaveCount(21);
  await press(dialog,"Custodial");
  await expect(dialog.locator(".track-routine")).toContainText("Clean a restroom");
  await expect(dialog.locator(".lesson-entry")).toHaveCount(3);
  await press(dialog,"Mopping the hallway");
  await expect(dialog.locator('.role-scene[data-setting="hallway"]')).toBeVisible();
  await press(dialog,"Put up the wet floor sign");
  await press(dialog,"Leave the sign until it is dry");
  await press(dialog,"Back to scenarios");
  await expect(dialog.locator(".track-routine")).toBeVisible();
  await press(dialog,"Add to My day and see the steps");
  await expect(page.getByRole("heading",{name:"Clean a restroom"})).toBeVisible();
  await expect(page.getByText("Step 1 of 7")).toBeVisible();
});

test("rights at work and coworker groups are there",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("at-work"));
  await press(page,"Stories");
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await group(dialog,"Rights at work");
  await expect(dialog.locator(".lesson-entry")).toHaveCount(5);
  await press(dialog,"My meal break");
  await expect(dialog.locator(".lesson-prompt")).toContainText("30-minute meal break");
  await press(dialog,"Back to scenarios");
  await group(dialog,"Getting along at work");
  await expect(dialog.locator(".lesson-entry")).toHaveCount(5);
});

test("interview studio gives feedback, runs a mock interview and saves strengths",async({page})=>{
  await page.addInitScript(()=>{window.print=()=>{window.__printed=(window.__printed||0)+1;};});
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("find-job"));
  await press(page,"Interview studio");
  const dialog=page.getByRole("dialog",{name:"Interview studio"});
  await press(dialog,"What are you good at?");
  await press(dialog,"I am good at");
  await press(dialog,"Check my answer");
  await expect(dialog.locator(".interview-feedback")).toContainText("Add a little more");
  await dialog.getByLabel("My answer").fill("I am good at sorting. For example, I sorted all the mail at my day program.");
  await press(dialog,"Check my answer");
  await expect(dialog.locator(".interview-feedback")).toContainText("Nice work.");
  await press(dialog,"Mock interview");
  for(let i=0;i<4;i++){await dialog.getByLabel("My answer").fill("I like helping people and I am always on time.");await press(dialog,"Next question");}
  await dialog.getByLabel("My answer").fill("What does a usual day look like?");
  await press(dialog,"Finish the interview");
  await expect(dialog.locator(".interview-summary > li")).toHaveCount(5);
  await press(dialog,"My strengths");
  await dialog.getByLabel("Friendly").check();
  await dialog.getByLabel("Outside").check();
  await press(dialog,"Save my strengths");
  await expect(dialog.getByText("Saved in this browser.")).toBeVisible();
  await press(dialog,"Print my strengths");
  await expect(page.locator("#print-sheet")).toContainText("Friendly");
});

test("money practice: next dollar, paystub and weekly plan",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("money"));
  await press(page,"Money practice");
  const dialog=page.getByRole("dialog",{name:"Money practice"});
  await expect(dialog.getByText("Sandwich costs $4.25.")).toBeVisible();
  for(let i=0;i<4;i++)await press(dialog,"Add a dollar");
  await press(dialog,"Pay");
  await expect(dialog.getByRole("status")).toHaveText("Not enough yet. Add 1 more dollar.");
  await press(dialog,"Add a dollar");
  await press(dialog,"Pay");
  await expect(dialog.getByRole("status")).toContainText("Your change is $0.75");
  await press(dialog,"Read a paystub");
  await press(dialog.locator(".money-question").nth(2),"$245.55");
  await expect(dialog.getByText(/Yes! \$300\.00 minus \$54\.45/)).toBeVisible();
  await press(dialog,"Plan my week");
  await expect(dialog.locator(".money-left")).toHaveText("Planned $240.00. $5.55 is left over.");
  await dialog.getByLabel("Fun").fill("40");
  await expect(dialog.locator(".money-left")).toContainText("more than you have");
});
