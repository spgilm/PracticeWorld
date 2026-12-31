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

test("a revised order keeps both blue mugs and needs the towel out before finishing",async({page})=>{
  const d=await task(page,"pack");
  for(const name of ["Blue mug","Blue mug","Kitchen towel","Candle","Candle","Candle"])await press(d,"Add one: "+name);
  await press(d,"The customer cancels the towel");await expect(d.locator(".pack-slip")).toBeFocused();
  await expect(d.locator(".pack-count")).toHaveText(["2","0","1","3","0"]);
  await press(d,"Check it against the slip");await expect(d.locator(".task-say")).toContainText("Take it out");
  await press(d,"Take out one: Kitchen towel");await press(d,"Check it against the slip");await expect(d.locator(".task-end")).toHaveCount(1);
});
test("keep other mail in place across a department check, a wrong desk and a retry",async({page})=>{
  const d=await task(page,"mail");
  await press(d,"Letter for Cruz");await press(d,/1st floor/);
  await press(d,"Check a letter for Lee");await expect(d.getByRole("button",{name:"Lee in Shipping"})).toHaveCount(0);
  await press(d,"Ask which department");await press(d,"Lee in Sales");await expect(d.locator(".task-extra")).toContainText("still have the letter");
  await press(d,"Lee in Shipping");await expect(d.locator(".task-extra")).toContainText("has the letter");
  await expect(d.locator(".sort-inside li")).toHaveText(["✉️ Letter for Cruz"]);
  await expect(d.locator(".sort-inside li > span")).toHaveAttribute("aria-hidden","true");
});
test("Jordan holds a torn ticket without scanning or losing the place",async({page})=>{
  const d=await task(page,"tickets");
  await press(d,/room is torn/);await press(d,"Room 1");await expect(d.locator(".task-extra")).toBeEmpty();
  await press(d,"Ask Jordan");await expect(d.locator(".task-say")).toHaveText("Jordan has the torn ticket. Pick the next one.");await press(d,/Seat B4/);await press(d,"Room 1");
  await expect(d.locator(".task-extra")).toContainText("keeps their place. No scan yet");
  await expect(d.locator(".sort-inside").last()).toContainText("torn");await expect(d.locator(".sort-inside").first()).not.toContainText("torn");
});
test("change bag while holding another item without losing or duplicating groceries",async({page})=>{
  const d=await task(page,"bag");
  await press(d,"Milk");await press(d,"Bag 2");await press(d,"Eggs");
  await press(d,"Use the customer’s bag instead of bag 2");
  const b=d.getByRole("button",{name:"Customer’s bag",exact:true});
  await expect(b).toBeFocused();await page.keyboard.press("Enter");
  await expect(d.locator(".bag-inside li")).toHaveText(["🥛 Milk","🥚 Eggs"]);
  await expect(d.locator(".bag-inside li > span[aria-hidden=true]")).toHaveCount(2);
  await expect(d.locator(".task-say")).toHaveText("In the customer’s bag. Eggs.");
  await press(d,"Take out the top one");await expect(d.locator(".sort-item")).toHaveCount(7);
  await expect(d.locator(".bag-inside li")).toHaveText(["🥛 Milk"]);
  await expect(d.locator(".task-say")).toHaveText("Back on the counter. Eggs.");
});
test("offer once, respect no and only bring the one agreed crate on a retry",async({page})=>{
  const d=await task(page,"shelf");
  await press(d,"Offer to help Omar");await press(d,"Omar says no thanks");await expect(d.locator(".task-extra")).toContainText("leave both");
  await press(d,"Try the other reply");await press(d,"Omar asks for one crate");await press(d,"Bring one crate");
  await expect(d.locator(".task-extra button")).toHaveCount(0);await expect(d.locator(".sort-item")).toHaveCount(6);
});
