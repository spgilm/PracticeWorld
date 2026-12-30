/** Use a supporter plan, then take it back. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/", press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();
test("use a plan, undo it, and find both where they were",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openSupporterCorner()); const d=page.locator("dialog.supporter-corner"); await expect(d.locator(".ten-list li")).toHaveCount(5); await press(d,"Plans"); await d.locator('[data-plan="move-out"]').click();
  /** What is on My day and in My goals now. */
  const saved=()=>page.evaluate(()=>({day:["laundry","dishes","trash"].map(id=>dayWorkspace.hasToday(id)),goals:goalLibrary.load()})), before=await saved(); await press(d,"Use this plan"); await expect(d.getByRole("button",{name:"Undo",exact:true})).toBeFocused(); const during=await saved(); expect(during.day).toEqual([true,true,true]); expect(during.goals).toContain("live-own");
  await press(d,"Undo"); expect(await saved()).toEqual(before); await expect(d.getByRole("button",{name:"Use this plan"})).toBeEnabled();
});
test("a supporter who comes in through the welcome screen lands on the tips",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openFrontDoor()); await page.getByRole("button",{name:/I'm a supporter/}).click(); const d=page.locator("dialog.supporter-corner"); await expect(d).toBeVisible(); await press(d,"Tips"); await d.getByText("Money and shopping").click(); await expect(d).toContainText("Don’t reach for the money.");
});
