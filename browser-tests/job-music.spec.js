/** Hands-on job tasks and the music maker, by touch and keyboard (roadmap items 162 and 171). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();
/** Opens one job task. */
async function task(page,id){ await page.goto(url); await page.evaluate(id=>openJobTasks(id),id); return page.getByRole("dialog",{name:"Hands-on job tasks"}); }

test("ring up a sale and give the right change",async({page})=>{
  const d=await task(page,"register");
  for(let i=0;i<3;i++) await d.locator(".sort-item:not(:disabled)").first().click();
  await expect(d.locator(".receipt li")).toHaveCount(4);
  /** A price on the screen, in cents. */
  const cents=async s=>Math.round(parseFloat((await s.textContent()).replace(/.*\$/,""))*100);
  let change=await cents(d.locator("h4").first())-await cents(d.locator(".receipt .is-total strong"));
  if(change){ await press(d,"Hand over the change"); await expect(d.locator(".task-say")).toContainText("Add $"); }
  for(const v of [500,100,25,10,5,1]) while(change>=v){ await d.locator('.lemon-coin[data-value="'+v+'"]').click(); change-=v; }
  await press(d,"Hand over the change");
  await expect(d.locator(".task-end h4")).toBeFocused();
});
test("bag groceries by keyboard; a heavy thing on soft bread gets a hint",async({page})=>{
  const d=await task(page,"bag");
  const put=async(name,bag)=>{ await d.locator(".sort-item",{hasText:name}).focus(); await page.keyboard.press("Enter"); await d.getByRole("button",{name:"Bag "+bag,exact:true}).focus(); await page.keyboard.press("Enter"); };
  await put("Bread",1); await put("Milk",1);
  await expect(d.locator(".task-say")).toContainText("squash the bread");
  await press(d,"Take out the top one");
  for(const [name,bag] of [["Milk",1],["Canned soup",2],["Orange juice",1],["Apples",2],["Cereal",1],["Bread",2],["Eggs",1],["Chips",2]]) await put(name,bag);
  await expect(d.locator(".task-end")).toContainText("Heavy things first");
  await press(d,/^All jobs/); await press(d,"What needed help");
  await expect(d).toContainText("Heavy things first (1)");
});
test("pack an order to match its slip",async({page})=>{
  const d=await task(page,"pack");
  await d.getByRole("button",{name:"Add one: Red mug"}).click();
  await press(d,"Check it against the slip"); await expect(d.locator(".task-say")).toContainText("Blue mug");
  await d.getByRole("button",{name:"Take out one: Red mug"}).click();
  for(const [name,n] of [["Blue mug",2],["Kitchen towel",1],["Candle",3]]) for(let i=0;i<n;i++) await d.getByRole("button",{name:"Add one: "+name}).click();
  await press(d,"Check it against the slip"); await expect(d.locator(".task-end")).toBeVisible();
});
test("build a beat by keyboard, play it, stop it and save it",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openMusicMaker());
  const d=page.getByRole("dialog",{name:"Beat maker"});
  await press(d,"Clear all");
  await expect(d.locator('.song-pad[aria-pressed="true"]')).toHaveCount(0);
  const pad=d.getByRole("button",{name:"Drum, beat 1",exact:true}); await pad.focus(); await page.keyboard.press("Space");
  await expect(pad).toHaveAttribute("aria-pressed","true");
  await press(d,"Play");
  await expect(d.locator(".song-lights .is-on")).toHaveCount(1);
  const first=await d.locator(".song-lights .is-on").textContent();
  await expect(d.locator(".song-lights .is-on")).not.toHaveText(first);
  await page.evaluate(()=>practiceAudio.stop());
  await expect(d.locator(".song-lights .is-on")).toHaveCount(0);
  await expect(d.getByRole("button",{name:"Play",exact:true})).toBeVisible();
  await press(d,"Save this song");
  await expect(d.getByRole("button",{name:"Open Song 1"})).toBeVisible();
});
