const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const click=(root,name)=>root.getByRole("button",{name,exact:true}).click();
async function start(page){
 await page.setViewportSize({width:320,height:800});
 await page.goto("http://127.0.0.1:8000/");
 await click(page,"Practice real situations");
 return page.getByRole("dialog",{name:"Student practice"});
}

test("practice with a friend, revisit a decision and clear history on exit",async({page})=>{
 const d=await start(page);
 await click(d,"Join a conversation");
 await click(d,"Ask to join");
 await click(d,"Start to describe the ending");
 await expect(d.locator(".lesson-feedback")).toContainText("surprise");
 await d.getByText("Review my choices").click();
 await click(d,"Retry choice 1");
 await click(d,"Listen for a while");
 await click(d,"Say I just want to listen");
 await click(d,"Say I’m not sure");
 await click(d,"Take the flyer");
 await d.getByText("Review my choices").click();
 await expect(d.locator("ol li")).toHaveCount(4);
 await expect(d.locator("ol")).not.toContainText("surprise");
 await page.keyboard.press("Escape");
 await expect(page.getByRole("button",{name:"Practice real situations"})).toBeFocused();
 await click(page,"Practice real situations");
 await click(d,"Join a conversation");
 await expect(d.locator(".lesson-feedback")).toHaveCount(0);
});

test("school practice supports two different changes and a hint on a narrow screen",async({page})=>{
 const d=await start(page);
 await click(d,"Education");
 await click(d,"Find a changed class");
 await d.getByText("Show a hint and example").click();
 await expect(d.getByText(/mark the new room/)).toBeVisible();
 await click(d,"Go to room 21");
 await expect(d.locator(".lesson-question")).toContainText("23");
 await click(d,"Try another choice");
 await click(d,"Ask the teacher to point");
 await click(d,"Do this step together");
 await expect(d.locator(".lesson-question")).toContainText("garden");
 await click(d,"Ask for a map to the garden");
 await click(d,"In the garden");
 await expect(d.getByRole("heading",{name:/Outcome/})).toBeVisible();
 expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});

test("a supported stock task changes the handoff and returns to page two",async({page})=>{
 const d=await start(page);
 await click(d,"Work");
 await click(d,"More scenarios");
 await click(d,"Restock a shelf");
 await click(d,"Move all 6 boxes");
 await click(d,"Ask a coworker to count with me");
 await click(d,"Do this step together");
 await click(d,"Replace it with the last good box");
 await click(d,"One damaged box");
 await click(d,"Back to scenarios");
 await expect(d.getByRole("button",{name:"Restock a shelf"})).toBeFocused();
 await click(d,"Previous scenarios");
 await expect(d.getByRole("button",{name:"Practice a job interview"})).toBeVisible();
 await expect(d.locator(".lesson-entry")).toHaveCount(3);
});
