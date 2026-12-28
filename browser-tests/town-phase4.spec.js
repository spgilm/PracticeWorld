/** Main Street: walk to the pharmacy, finish a story and add its routine. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("walk from the town square to the pharmacy, finish a story and add the routine",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openTownWalk());
  await page.getByRole("button",{name:"Go to Town square"}).click();
  await page.getByRole("button",{name:"Walk to Main Street"}).click();
  await page.locator('dialog.main-street [data-place="pharmacy"]').click();
  const place=page.locator('dialog.town-place[data-place="pharmacy"]');
  await expect(place).toContainText("Gus says");
  await place.getByRole("button",{name:"Pick up a prescription"}).click();
  await place.getByRole("button",{name:"Say my date of birth"}).click();
  await place.getByRole("button",{name:"Ask when to take it"}).click();
  // The story goes on at home, in another place.
  await expect(place.locator(".story-time")).toHaveText("Later, at home");
  await expect(place.locator(".role-scene")).toHaveAttribute("data-setting","home");
  await place.getByRole("button",{name:"Call Priya before I take one"}).click();
  await expect(place.locator(".lesson-outcome")).toContainText("call first");
  await place.getByRole("button",{name:"Back to Pharmacy"}).click();
  await place.getByRole("button",{name:"Add “Pick up my medicine” to My day"}).click();
  await page.keyboard.press("Escape");
  await page.evaluate(()=>dayWorkspace.openMyDay());
  await expect(page.locator("#screen")).toContainText("Pick up my medicine");
});

test("every new scene draws without ids and stays small",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>practiceLoader.loadGroup("townArt"));
  const sizes=await page.evaluate(()=>townPlaces.places.map(p=>{ const svg=placeArt.draw(p.setting,"x"); return {id:p.id,ids:svg.querySelectorAll("[id]").length,size:svg.outerHTML.length,setting:svg.dataset.setting}; }));
  for(const s of sizes){ expect(s.ids,s.id).toBe(0); expect(s.size,s.id).toBeLessThan(40000); }
});
