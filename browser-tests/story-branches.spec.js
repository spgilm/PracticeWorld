/** Story branches: another way on another day, the map of endings, and choices that come back. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(dialog,name)=>dialog.getByRole("button",{name,exact:true}).click();

test("go at a quiet hour, or to the hall when it rains (757, 760)",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openTownEvent("market"));
  const market=page.getByRole("dialog",{name:"Farmers market"}), art=()=>market.locator(".role-scene").first().getAttribute("data-setting");
  expect(await art()).toBe("marketbusy"); await press(market,"Quiet hour"); expect(await art()).toBe("marketquiet");
  await expect(market.getByRole("button",{name:"Quiet hour"})).toBeFocused(); await expect(market).toContainText("only two stalls");
  await press(market,"Paying at a stall"); expect(await art()).toBe("marketquiet"); await page.keyboard.press("Escape");
  await page.evaluate(()=>openTownEvent("movie")); const movie=page.getByRole("dialog",{name:"Movie in the park"});
  await expect(movie.getByRole("button",{name:"The movie moved inside"})).toHaveCount(0); await press(movie,"Rain"); await press(movie,"The movie moved inside"); await expect(movie).toContainText("full of wet coats");
  await page.keyboard.press("Escape"); await page.evaluate(()=>openTownEvent("movie")); await press(movie,"Not today"); await expect(movie).toBeHidden();
});
test("the same choice can go another way on another day, and the map shows both endings",async({page})=>{
  await page.setViewportSize({width:360,height:780});
  await page.goto(url);
  await page.evaluate(()=>openTownEvent("market"));
  const dialog=page.getByRole("dialog",{name:"Farmers market"});
  await press(dialog,"Trying a sample");
  await press(dialog,"Say “Yes, please” and try it");
  await expect(dialog.locator(".lesson-feedback")).toContainText("It’s sweet");
  await press(dialog,"Say “Not today, thank you”");
  await dialog.getByText("See the map of this story").click();
  const map=dialog.getByRole("img",{name:/^Map of this story\. You made 2 choices and found 1 of 6 endings/});
  await expect(map).toBeVisible();
  await expect(map.locator(".map-end")).toHaveCount(6);
  await expect(map.locator(".map-end.is-here")).toHaveCount(1);
  expect(await map.evaluate(svg=>{ const a=svg.getBoundingClientRect(), b=svg.parentElement.getBoundingClientRect(); return a.left>=b.left&&a.right<=b.right; })).toBe(true);
  await press(dialog,"Same choice, another day");
  await expect(dialog.locator(".story-another")).toHaveText("Same choice, another day. This time it goes differently.");
  await expect(dialog.locator(".lesson-feedback")).toContainText("You don’t like it much");
  await expect(dialog.getByRole("heading",{name:"Trying a sample · Choice 2"})).toBeFocused();
  await press(dialog,"Say “It’s not for me, but thanks”");
  await dialog.getByText("Endings I found").click();
  await expect(dialog.locator(".story-path li",{hasText:"Nobody was upset"})).toBeVisible();
  await expect(dialog.locator(".map-end.is-found")).toHaveCount(1);
});

test("a choice comes back later: another day, another place, and words that remember",async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  await page.goto(url);
  await page.evaluate(()=>openTownEvent("snow"));
  const dialog=page.getByRole("dialog",{name:"Snow day"}), scene=dialog.locator(".role-scene");
  await press(dialog,"The bus is late");
  await expect(scene).toHaveAttribute("data-setting","street");
  await press(dialog,"Text my supervisor that I’ll be late");
  await press(dialog,"Wait inside the café");
  await expect(dialog.locator(".story-time")).toHaveText("Almost an hour later");
  await expect(scene).toHaveAttribute("data-setting","store");
  await expect(scene.locator('[data-character="Pat"]')).toHaveCount(1);
  await expect(dialog.locator(".lesson-outcome")).toContainText("Thanks for telling me");
  // The map is under the picture, and the buttons are under the words.
  const at=q=>dialog.locator(q).evaluate(el=>{ const r=el.getBoundingClientRect(); return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}; });
  const picture=await at(".story-scene"), map=await at(".story-path"), words=await at(".story-words"), nav=await at(".is-end>.day-actions");
  expect(map.top).toBeGreaterThanOrEqual(picture.bottom); expect(map.right).toBeLessThanOrEqual(words.left); expect(nav.top).toBeGreaterThanOrEqual(words.bottom); expect(nav.top-words.bottom).toBeLessThan(40); expect(nav.left).toBeGreaterThanOrEqual(map.right);
  await press(dialog,"Try it again");
  await press(dialog,"Just wait and see");
  await press(dialog,"Wait inside the café");
  await expect(dialog.locator(".lesson-outcome")).toContainText("I was worried");
});

test("a place saved in a story is there after a reload, can go on or start over, and is gone at the end",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-roommate"));
  const dialog=page.locator("dialog[open]").last();
  await expect(dialog.getByRole("button",{name:"Save my place"})).toHaveCount(0);
  await press(dialog,"Ask Sam to talk about a dish plan");
  await press(dialog,"Save my place");
  await expect(dialog.getByRole("button",{name:"Place saved"})).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.story-places.v1"))).toContain('"picks":[[0,0]]');
  await page.reload();
  await page.evaluate(()=>openSkillsPractice("skill-roommate"));
  await expect(dialog.getByRole("heading",{name:/Your saved place/})).toBeFocused();
  await expect(dialog.locator(".lesson-prompt")).toHaveText("What plan do you suggest?");
  await press(dialog,"Go on from here");
  await expect(dialog.getByRole("heading",{name:/Choice 2/})).toBeFocused();
  await press(dialog,"Take turns by day of the week");
  await expect(dialog.getByRole("heading",{name:/Outcome/})).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.story-places.v1"))).toBe("{}");
});

test("a staff scenario answers another way the second time, in the staff language too",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:800});
  await page.goto(url);
  await page.evaluate(()=>openStaffAcademy("falls"));
  const dialog=page.locator("dialog.staff-academy"), first="Turn on another light, move the basket and offer to walk with her";
  await press(dialog,"Practice");
  await press(dialog,first);
  await expect(dialog.locator(".lesson-feedback")).toContainText("Rosa takes your arm");
  await press(dialog,"Ask when it started, and tell the nurse today");
  await press(dialog,"Same choice, another day");
  await expect(dialog.locator(".story-another")).toContainText("This time it goes differently");
  await expect(dialog.locator(".lesson-feedback")).toContainText("“Leave me alone. I can walk,” says Rosa.");
  await press(dialog,"Walk ahead of her, turn on the light and clear the way");
  await expect(dialog.locator(".lesson-prompt")).toContainText("dizzy all week");
  await page.keyboard.press("Escape");
  await page.evaluate(()=>{ practiceLanguage.set("es"); return practiceLanguage.prepare(); });
  await page.evaluate(()=>openStaffAcademy("falls"));
  await press(dialog,"Practicar");
  await press(dialog,await page.evaluate(label=>staffT(label),first));
  await expect(dialog.locator(".lesson-feedback")).toBeVisible();
});
