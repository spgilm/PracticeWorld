/** No dead ends: screens opened from search or a link can always go back. */
const {test,expect}=require("@playwright/test");
// Buttons that did nothing, or broke, when every button on every screen was pressed (the look-over of December 23, 2026).
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Fails the test when the page reports an error. */
const noErrors=page=>{ const errors=[]; page.on("pageerror",e=>errors.push(e.message)); return errors; };

test("a hobby opened from search or a link can still go back to town",async({page})=>{
  const errors=noErrors(page);
  await page.goto(url);
  for(const [open,id] of [["openRecreation","transit"],["openPersonal","festival"],["openPersonal","apartment"],["openCenter",""],["openDowntown",""]]){
    await page.goto(url);
    await page.evaluate(([f,x])=>window[f](x||undefined),[open,id]);
    await page.getByRole("button",{name:/^Return to town/}).first().click();
    await expect(page.locator(".explore-where"),open+" "+id).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("the photo walk opened from a link closes back to the original page",async({page})=>{
  const errors=noErrors(page);
  await page.goto(url);
  await page.evaluate(()=>openRecreation("photo"));
  const d=page.getByRole("dialog",{name:"Photography walk"});
  await d.getByRole("button",{name:"Close Photography walk"}).click();
  await expect(d).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("closing the avatar editor works when it was opened twice",async({page})=>{
  const errors=noErrors(page);
  await page.goto(url);
  await page.evaluate(()=>{ openAvatarEditor(); openAvatarEditor(); });
  await page.getByRole("button",{name:"Cancel changes",exact:true}).click();
  await expect(page.locator(".avatar-studio")).toHaveCount(0);
  await expect(page.locator(".world-home")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a button that can't help yet says why",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openJobApplication());
  let dialog=page.getByRole("dialog",{name:"Job application (pretend)"});
  await dialog.getByRole("button",{name:"Fill from my resume",exact:true}).click();
  await expect(dialog.getByText("Your resume is empty. Make it first, or type here.",{exact:true})).toBeVisible();
  await page.evaluate(()=>{ document.querySelectorAll("dialog[open]").forEach(d=>d.close()); goalLibrary.save(goalLibrary.goals.slice(0,goalLibrary.MAX).map(g=>g.id)); openGoals(); });
  dialog=page.getByRole("dialog").last();
  await expect(dialog.getByText("You have 10 goals. Take one off to pick another.",{exact:true})).toBeVisible();
});

test("a new sticker shows on the window it was earned in, not behind it",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openMemoryGame());
  await expect(page.locator("dialog.game-memory[open] .sticker-card")).toHaveCount(1);
});
