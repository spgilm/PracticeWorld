/** Living on my own in a browser: recipes, the chore chart and the grocery trip. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("a recipe goes on My day, steps through and prints",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ window.printed=null; window.printSheet=t=>{ window.printed=t; }; openRecipes("eggs"); });
  const d=page.locator("dialog.recipes");
  await d.getByRole("button",{name:"Next step"}).click();
  await d.getByRole("button",{name:"Next step"}).click();
  await expect(d.locator(".recipe-step")).toHaveClass(/is-safety/);
  await d.getByRole("button",{name:"Print recipe cards"}).click();
  expect(await page.evaluate(()=>window.printed)).toBe("Scrambled eggs");
  await d.getByRole("button",{name:"Add to My day"}).click();
  await page.keyboard.press("Escape");
  await page.evaluate(()=>dayWorkspace.openMyDay());
  await expect(page.locator("#screen")).toContainText("Scrambled eggs");
});

test("a chore added to Tuesday stays after a reload and prints",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ window.printed=null; window.printSheet=t=>{ window.printed=t; }; openChores(); });
  await page.getByRole("button",{name:"Vacuum on Tuesday"}).click();
  await expect(page.getByRole("button",{name:"Vacuum on Tuesday"})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("button",{name:"Print chore chart"}).click();
  expect(await page.evaluate(()=>window.printed)).toBe("Chore chart");
  await page.reload();
  await page.evaluate(()=>openChores());
  await expect(page.getByRole("button",{name:"Vacuum on Tuesday"})).toHaveAttribute("aria-pressed","true");
});

test("the whole grocery trip can be finished with the keyboard",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openGroceryTrip());
  const d=page.locator("dialog.grocery-trip");
  const press=async loc=>{ await loc.focus(); await page.keyboard.press("Enter"); };
  await press(d.locator('[data-item="milk"]'));
  await press(d.locator('[data-item="peas"]'));
  await press(d.getByRole("button",{name:"Check my budget"}));
  await press(d.getByRole("button",{name:"Go shopping"}));
  await press(d.getByRole("button",{name:"Milk",exact:true}));
  await press(d.getByRole("button",{name:"Frozen peas",exact:true}));
  await press(d.getByRole("button",{name:"Go to the checkout"}));
  await press(d.getByRole("button",{name:"$10 bill"}));
  await press(d.getByRole("button",{name:"Pay",exact:true}));
  await press(d.getByRole("button",{name:"🥛 Milk"}));
  await press(d.getByRole("button",{name:"🧊 Fridge"}));
  await press(d.getByRole("button",{name:"🫛 Frozen peas"}));
  await press(d.getByRole("button",{name:"❄️ Freezer"}));
  await expect(d.locator('[role=status]').first()).toHaveText("All put away. Trip done!");
});

test("fill a day in the pill organizer and get feedback",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openMedRoutine());
  const d=page.locator("dialog.med-routine");
  await expect(d).toContainText("Practice only");
  await d.getByRole("button",{name:"🔵 Pill A"}).click();
  await d.locator('[data-slot="morning"]').click();
  await d.getByRole("button",{name:"Check this day"}).click();
  await expect(d.getByRole("status").last()).toContainText("Morning should have Pill A and Pill B");
  await d.getByRole("button",{name:"⚪ Pill B"}).click();
  await d.locator('[data-slot="morning"]').click();
  await d.getByRole("button",{name:"🔵 Pill A"}).click();
  await d.locator('[data-slot="evening"]').click();
  await d.getByRole("button",{name:"🟡 Pill C"}).click();
  await d.locator('[data-slot="bedtime"]').click();
  await d.getByRole("button",{name:"Check this day"}).click();
  await expect(d.getByRole("status").last()).toContainText("matches the card");
});

test("set 3:45 with the keyboard",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openTimeSkills());
  const d=page.locator("dialog.time-skills");
  await expect(d.locator("h3")).toContainText("quarter to four");
  await d.getByLabel("Hour").fill("3"); await page.keyboard.press("Tab");
  await d.getByLabel(/Minutes/).fill("45"); await page.keyboard.press("Tab");
  await d.getByRole("button",{name:"Check"}).focus(); await page.keyboard.press("Enter");
  await expect(d.getByRole("status").last()).toContainText("Yes!");
});

test("ATM withdrawal and cancel",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openMoney2());
  const d=page.locator("dialog.money2");
  await d.getByRole("button",{name:"Insert card"}).click();
  await d.getByLabel(/PIN/).fill("1234");
  await d.getByRole("button",{name:"Enter"}).click();
  await d.getByRole("button",{name:"Take out cash"}).click();
  await d.getByRole("button",{name:"$40"}).click();
  await expect(d.locator(".atm-screen")).toContainText("Take your cash");
  await d.getByRole("button",{name:"Start again"}).click();
  await d.getByRole("button",{name:"Insert card"}).click();
  await d.getByRole("button",{name:"Cancel"}).click();
  await expect(d.locator(".atm-screen")).toContainText("canceled");
});

test("brush my teeth and the new personal care routines can go on My day",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ dayWorkspace.addToDay("wash-hair"); dayWorkspace.openSteps("wash-hair"); });
  await expect(page.locator(".vs-step-label")).toHaveText("Close the door");
});
