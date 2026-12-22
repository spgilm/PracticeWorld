const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
const press=(dialog,name)=>dialog.getByRole("button",{name,exact:true}).click();

test("the same choice can go another way on another day, and the map shows both endings",async({page})=>{
  await page.setViewportSize({width:360,height:780});
  await page.goto(url);
  await page.evaluate(()=>openTownEvent("market"));
  const dialog=page.getByRole("dialog",{name:"Farmers market"});
  await press(dialog,"Trying a sample");
  await press(dialog,"Say “Yes, please” and try it");
  await expect(dialog.locator(".lesson-feedback")).toContainText("It’s sweet");
  await press(dialog,"Say “Not today, thank you”");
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
  await press(dialog,"Try it again");
  await press(dialog,"Just wait and see");
  await press(dialog,"Wait inside the café");
  await expect(dialog.locator(".lesson-outcome")).toContainText("I was worried");
});
