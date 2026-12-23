/** Health tools, movement and Quiet space on a phone (roadmap items 141–150). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();
const stored=(page,key)=>page.evaluate(k=>localStorage.getItem(k),key);

test("the picture and the list make the same pain card, and it is kept only when asked",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openBodyMap());
  const d=page.getByRole("dialog",{name:"Show where it hurts"}), cards=[];
  for(const where of [".body-frame",".body-list"]){
    await d.locator(where).getByRole("button",{name:"Knee",exact:true}).click();
    await d.locator('.pick-chip[data-value="sharp"]').click();
    await d.locator('.pick-chip[data-value="lot"]').click();
    await press(d,"Make my card");
    cards.push(await d.locator(".big-card").textContent());
    expect(await stored(page,"practiceworld.body-card.v1")).toBeNull();
    if(cards.length===1) await press(d,"Start again");
  }
  expect(cards[0]).toBe(cards[1]);
  await press(d,"Keep this");
  expect(await stored(page,"practiceworld.body-card.v1")).toContain("knee");
  await press(d,"Start again");
  await d.locator(".body-frame").getByRole("button",{name:"Chest",exact:true}).click();
  await expect(d.locator(".urgent-now").first()).toContainText("call 911");
});
test("a hospital card is filled in, shown big, printed and cleared",async({page})=>{
  await page.addInitScript(()=>{ window.print=()=>{ window.printed=(window.printed||0)+1; }; });
  await page.goto(url); await page.evaluate(()=>openHealthCards("hospital"));
  const d=page.getByRole("dialog",{name:"My health cards"});
  await press(d,"Print it"); expect(await page.evaluate(()=>window.printed)).toBeUndefined();
  await press(d,"I use pictures"); await press(d,"Loud alarms");
  await press(d,"Show it big");
  const big=page.getByRole("dialog",{name:"My hospital card"});
  await expect(big).toContainText("I use pictures"); await press(big,"Done");
  await press(d,"Print it"); await expect.poll(()=>page.evaluate(()=>window.printed)).toBe(1);
  await expect(page.locator("#print-sheet .card-print")).toHaveCount(2);
  await page.evaluate(()=>dispatchEvent(new Event("afterprint")));
  await press(d,"Clear this card"); await expect(d.locator('.pick-chip[aria-pressed="true"]')).toHaveCount(0);
});
test("a calm plan is made with pictures only and stays after a reload",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openCalmPlan());
  const d=page.getByRole("dialog",{name:"My calm plan"});
  for(const pick of ["Loud noise","I get quiet","My headphones","Give me space"]){ await d.locator(".pick-chip",{hasText:pick}).click(); await press(d,/^(Next|See my plan)$/); }
  await expect(d.locator(".big-card li")).toHaveText(["Loud noise","I get quiet","My headphones","Give me space"]);
  await page.reload(); await page.evaluate(()=>openCalmPlan());
  await expect(d.locator(".big-card li")).toHaveCount(4);
  await d.locator(".urgent-box summary").click(); await expect(d.locator(".urgent-box")).toContainText("988");
});
test("where it hurts can be said without pointing, and one part of a card can go on its own",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openBodyMap()); await press(page.getByRole("dialog",{name:"Show where it hurts"}),"I’d rather not say here"); await expect(page.locator("dialog.show-card")).toContainText("somewhere private");
  await page.evaluate(()=>{ document.querySelectorAll("dialog[open]").forEach(d=>d.close()); return openHealthCards(); });
  const d=page.getByRole("dialog",{name:"My health cards"}); await d.locator(".pick-chip",{hasText:"A check-up"}).click(); await d.locator(".pick-chip",{hasText:"Will it hurt?"}).click();
  await press(d,"Clear this part: Why I’m here"); await expect(d.locator('.pick-chip[aria-pressed="true"]')).toHaveCount(1); await expect(d.getByRole("button",{name:"Clear this part: Why I’m here"})).toBeFocused();
});
test("the calm plan shows one idea at a time, and passing on all of them is fine",async({page})=>{
  await page.goto(url); await page.evaluate(()=>{ localStorage.setItem("practiceworld.calm-plan.v1",JSON.stringify({helps:{picks:["A walk","My music"],own:""}})); return openCalmPlan(); });
  const d=page.getByRole("dialog",{name:"My calm plan"});
  await press(d,"I’d like to use it now"); await expect(d.locator(".calm-idea")).toHaveText("A walk"); await press(d,"Another idea"); await expect(d.locator(".calm-idea")).toHaveText("My music");
  await press(d,"None of these"); await expect(d.locator(".calm-idea")).toContainText("You don’t have to do anything"); await press(d,"Back to my plan"); await press(d,"Change it"); await expect(d.getByRole("button",{name:"Skip this part"})).toBeVisible();
});
test("with reduced motion each move is two still pictures; seated has its own words",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto(url); await page.evaluate(()=>openMovement());
  const d=page.getByRole("dialog",{name:"Move my way"});
  await press(d,"Seated"); await press(d,"Bounce");
  await expect(d.locator(".move-figure")).toHaveCount(2);
  await expect(d.locator(".move-say")).toHaveText("Bounce your heels on the floor.");
  await press(d,"Stop"); await expect(d.getByRole("button",{name:"Start",exact:true})).toBeVisible();
});
test("Quiet space opens over a story, remembers the choice and returns to the same step",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openSkillsPractice("skill-first-day"));
  const story=page.getByRole("dialog",{name:"Work and community practice"});
  await story.locator(".lesson-answer").first().click();
  const at=await story.locator("h3").first().textContent();
  await page.evaluate(()=>openQuietSpace());
  const room=page.getByRole("dialog",{name:"Quiet space"});
  await room.locator(".quiet-picks summary").click();
  await press(room,"Fish tank"); await expect(room.locator("canvas")).toHaveAttribute("aria-label","Fish tank");
  await press(room,"Sorting tray");
  await room.getByRole("button",{name:"Blue stone"}).first().focus(); await page.keyboard.press("Enter");
  await room.getByRole("button",{name:"Cup 2"}).focus(); await page.keyboard.press("Enter");
  await expect(room.locator(".tray-cup").nth(1).locator(".tray-stone")).toHaveCount(1);
  await press(room,"Return to activity");
  await expect(story.locator("h3").first()).toHaveText(at);
  await page.evaluate(()=>openQuietSpace());
  await expect(room.locator(".tray-stone")).toHaveCount(12);
});
test("a memory page keeps words, and deleting it asks first",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openMemoryPage());
  const d=page.getByRole("dialog",{name:"My memory pages"});
  await press(d,"Make a new page");
  await d.getByLabel("Who or what is it about?").fill("Biscuit");
  await press(d,"We used to…"); await page.keyboard.type("sit by the window.");
  await page.reload(); await page.evaluate(()=>openMemoryPage());
  await press(d,"Biscuit"); await expect(d.getByLabel("What I want to remember")).toHaveValue("We used to sit by the window.");
  await press(d,"Delete this page"); await press(d,"No, keep it");
  await press(d,"Delete this page"); await press(d,"Yes, delete it");
  await expect(d.locator(".memory-page-card")).toHaveCount(0);
});
