const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
const control=(root,name)=>root.getByRole("button",{name,exact:true});
const press=(root,name)=>control(root,name).click();

for(const width of [360,768,1280]) test("fresh dashboard switches activity pages at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto(url);
  await expect(control(page,"Start playing")).toBeVisible();
  await expect(control(page,"Visit the café")).toBeHidden();
  await expect(control(page,"Staff practice")).toBeHidden();
  for(const [name,entry] of [["Places","Visit the café"],["Play","Grow a garden"],["Skills","Delete saved practice"],["Staff","Staff practice"],["Home","My day"]]){
    await press(page,name);
    await expect(control(page,name)).toHaveAttribute("aria-pressed","true");
    await expect(control(page,entry)).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
test("staff can reorder the client's day without marking it done",async({page})=>{
  await page.goto(url);
  await press(page,"Staff");
  await press(page,"Staff practice");
  const dialog=page.getByRole("dialog");
  await press(dialog,"Schedule");
  await press(dialog,"Move up Talk with Morgan");
  await press(dialog,"Close Staff practice");
  await press(page,"Home");
  await press(page,"My day");
  await press(dialog,"First / Then");
  await expect(dialog.getByRole("heading",{name:"First · Talk with Morgan"})).toBeVisible();
});
for(const [entry,exit] of [["My day","Close My day"],["Staff practice","Close Staff practice"],["Audio settings","Close"],["Play preferences","Close preferences"],["Open communication tools","Close communication tools"]]){
  test(entry+" supports backdrop, X and Escape with focus return",async({page})=>{
    await page.goto(url);
    if(entry==="Staff practice")await press(page,"Staff");
    const dialog=page.getByRole("dialog");
    const trigger=control(page,entry);
    for(const method of ["backdrop","X","Escape"]){
      await trigger.click();
      await expect(control(dialog,exit)).toHaveText("×");
      const rect=await dialog.boundingBox();
      await page.mouse.click(rect.x+5,rect.y+5);
      await expect(dialog).toBeVisible();
      if(method==="backdrop")await page.mouse.click(2,2);
      else if(method==="X")await press(dialog,exit);
      else await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
    }
  });
}

test("a delayed close event cannot steal the next keyboard action",async({page})=>{
  await page.goto(url);
  await press(page,"Audio settings");
  const target=control(page,"Explore the student town");
  await target.evaluate(node=>new Promise(resolve=>{
    const dialog=document.querySelector("#audio-tools");
    dialog.addEventListener("close",()=>resolve(),{once:true});
    dialog.close();
    node.focus();
  }));
  await expect(target).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading",{name:"Student town · Explore"})).toBeVisible();
});
