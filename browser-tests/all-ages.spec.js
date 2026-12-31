/** All-ages wording and people of different ages, with age looks in the avatar studio. */
const {test,expect}=require("@playwright/test");
const {group}=require("./skills-kit");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("home pages use all-ages wording",async({page})=>{
  await page.goto(url);
  for(const key of await page.evaluate(()=>mainPages.keys())){
    await page.evaluate(k=>mainPages.show(k),key);
    expect(await page.locator("#screen").innerText()).not.toMatch(/\bstudents?\b/i);
  }
});

test("place cards and practice thumbnails show people of different ages",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("all"));
  // Each place on Main Street has someone in it. They are drawn when they come near the screen.
  const places=page.locator(".street-places");
  await places.scrollIntoViewIfNeeded();
  await expect(places.locator('.scene-person[data-age="older"]').first()).toBeAttached();
  await expect(places.locator('.scene-person:not([data-age="older"])').first()).toBeAttached();
  await expect(places.locator('.scene-person [class*="avatar-mouth-open"]')).toHaveCount(0);
  await press(page,"Practice real situations");
  const dialog=page.getByRole("dialog",{name:"Practice real situations"});
  await expect(dialog.locator(".lesson-entry .scene-person").first()).toBeVisible();
});

test("the avatar studio offers an age look, white hair, a cane and a communication device",async({page})=>{
  await page.setViewportSize({width:320,height:900});
  await page.goto(url);
  await page.evaluate(()=>openAvatarEditor());
  const preview=page.locator(".avatar-editor-preview svg[data-character=Player]");
  await press(page,"Age look");
  await press(page,"Older adult");
  await expect(preview).toHaveAttribute("data-age","older");
  await press(page,"Hair color");
  await press(page,"White");
  await expect(preview).toHaveAttribute("data-appearance-hair","white");
  await press(page,"Accessory");
  await press(page,"Walking cane");
  await expect(preview).toHaveAttribute("data-accessory","cane");
  await press(page,"Communication device");
  await expect(preview).toHaveAttribute("data-accessory","device");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("wheelchair users appear in scenes and can be chosen in the avatar studio",async({page})=>{
  await page.setViewportSize({width:360,height:860});
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("at-work"));
  await press(page,"Stories");
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await group(dialog,"On the job");
  await expect(dialog.locator('[data-story="skill-first-day"] .scene-person[data-mobility="wheelchair"]')).toHaveCount(1);
  await group(dialog,"Money and errands");
  await press(dialog,"Deposit my paycheck");
  const scene=dialog.locator('.role-scene[data-setting="bank"]');
  await expect(scene).toBeVisible();
  await expect(scene).toHaveAttribute("preserveAspectRatio","xMidYMax slice");
  const box=await scene.boundingBox();
  expect(box.width/box.height).toBeLessThanOrEqual(2.05);
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openAvatarEditor());
  const preview=page.locator(".avatar-editor-preview svg[data-character=Player]");
  await expect(preview).toHaveAttribute("data-mobility","walking");
  await press(page,"Mobility");
  await press(page,"Wheelchair");
  await expect(preview).toHaveAttribute("data-mobility","wheelchair");
  await expect(preview.locator(".seated-upper")).toHaveCount(1);
  await press(page,"Close-up");
  await expect(preview).toHaveAttribute("viewBox","0 182 240 248");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("games and the town map show people in their own places",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("all"));
  await press(page,"Make a café snack");
  await expect(page.locator('.cafe-play-welcome .game-stage svg[data-setting="cafe"] .scene-person')).toHaveCount(2);
  await press(page,"Leave café");
  await press(page,"Go grocery shopping");
  await expect(page.locator('.game-stage svg[data-setting="store"] .scene-person[data-character="Casey"]')).toHaveCount(1);
  await press(page,"Leave activity");
  await press(page,"Potted plants");
  await expect(page.locator('.potted-play .hobby-stage svg[data-setting="garden"] .scene-person')).toHaveCount(2);
  await page.goto(url);
  await page.evaluate(()=>openTownWalk());
  await expect(page.locator('.map-tile[data-place="checkout"] svg[data-setting="checkout"] .scene-person')).toHaveCount(1);
  await expect(page.locator('.map-tile[data-place="stock"] svg[data-setting="warehouse"]')).toHaveCount(1);
  await expect(page.getByRole("button",{name:"Make a sandwich"}).locator("svg.daily-art")).toBeVisible();
});
