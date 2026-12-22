/** My apartment, the sound of each place, and looking like me (roadmap items 124, 126 and 130). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();

test("change a room by keyboard, find it again later, and open a tool from the room",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openApartment());
  const d=page.getByRole("dialog",{name:"My apartment"});
  await press(d,"Kitchen"); await d.locator(".room-edit summary").focus(); await page.keyboard.press("Enter");
  const before=await d.locator(".room-picture svg").first().innerHTML(), gold=d.getByRole("group",{name:"Towel"}).last().getByRole("button",{name:"Gold"});
  await gold.focus(); await page.keyboard.press("Enter");
  await expect(gold).toHaveAttribute("aria-pressed","true"); expect(await d.locator(".room-picture svg").first().innerHTML()).not.toBe(before);
  await page.reload(); await page.evaluate(()=>openApartment("kitchen"));
  await d.locator(".room-edit summary").click(); await expect(gold).toHaveAttribute("aria-pressed","true");
  await press(d,"Recipes"); await expect(page.locator("dialog[open]").last()).toContainText("Recipes");
});
test("no sound until Play is pressed, and every stop button stops it",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openPlaceSounds());
  const d=page.getByRole("dialog",{name:"The sound of each place"}), words=d.locator(".noise-words");
  await expect(words).toContainText("Level: Quiet"); expect(await page.evaluate(()=>soundFx.hasContext())).toBe(false);
  await press(d,"Play the sound"); await expect(d.getByRole("button",{name:"Stop the sound"})).toBeVisible();
  await press(d,"Busier"); await expect(words).toContainText("Level: Usual"); expect(await page.evaluate(()=>soundFx.playing())).toBe(true);
  await page.evaluate(()=>document.getElementById("audio-stop").click());
  await expect(d.getByRole("button",{name:"Play the sound"})).toBeVisible(); expect(await page.evaluate(()=>soundFx.playing())).toBe(false);
  await press(d,"Bus"); await expect(d.locator(".noise-listen h3")).toHaveText("Listen to Kwame");
  await press(d,"Read it instead"); await expect(d.locator(".noise-said")).toContainText("Pine Street");
  await press(d,"Vine Street"); await expect(d.locator(".noise-listen")).toContainText("You can ask Kwame to say it again");
  await press(d,"Pine Street"); await expect(d.locator(".noise-listen")).toContainText("Yes. Kwame said");
  await press(d,"Play the sound"); await page.keyboard.press("Escape"); await expect(d).toBeHidden();
  // The close event comes a moment after the window hides.
  await expect.poll(()=>page.evaluate(()=>soundFx.playing())).toBe(false);
});
test("the avatar studio has a walker, a prosthetic arm and a hijab, and keeps them together",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openAvatarEditor());
  const look=page.locator(".avatar-editor-preview");
  for(const [part,choice] of [["Mobility","Walker"],["Arms","Prosthetic arm"],["Hair style","Hijab"]]){ await press(page,part); await press(page,choice); }
  await expect(look.locator(".walk-with")).toHaveCount(1); await expect(look.locator('path[fill="#8d9aa8"]')).toHaveCount(1);
});
