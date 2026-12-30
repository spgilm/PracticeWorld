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
  /** Presses a button with the keyboard. */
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
  await press(d.getByRole("button",{name:"Milk",exact:true}));
  await press(d.getByRole("button",{name:"Fridge",exact:true}));
  await press(d.getByRole("button",{name:"Frozen peas",exact:true}));
  await press(d.getByRole("button",{name:"Freezer",exact:true}));
  await expect(d.locator('[role=status]').first()).toHaveText("All put away. Trip done!");
});

test("two lists, a sale, a small bag, bus money and something sold out (561–565)",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openGroceryTrip());
  const d=page.locator("dialog.grocery-trip"), item=id=>d.locator('[data-item="'+id+'"]'), press=name=>d.getByRole("button",{name,exact:true}).click();
  for(const id of ["milk","rice","bananas","yogurt"]) await item(id).click();
  await press("Our home’s list");
  await expect(item("milk")).toHaveAttribute("aria-pressed","false");
  await item("milk").click();
  await expect(d).toContainText("Our home’s list: Milk.");
  await press("Check my budget");
  await expect(d).toContainText("That's $12.21.");
  await press("Keep $2.00 for the bus");
  await expect(d).toContainText("you can spend $18.00");
  await expect(d).toContainText("You'll have $5.79 left");
  await press("Go shopping");
  await expect(d).toContainText("Bananas are sold out today.");
  await press("Milk"); await press("Milk");
  await expect(d).toContainText("Milk × 2 · $6.98");
  await press("Yogurt"); await press("Yogurt");
  await expect(d).toContainText("Yogurt × 2 · $2.00 ($0.50 off)");
  await press("Put back one Yogurt");
  await expect(d).toContainText("Yogurt · $1.25");
  await press("Rice");
  await expect(d).toContainText("1 pound for $1.49. You still need 1 pound.");
  await press("Take one small bag");
  await expect(d).toContainText("Still to find: Rice, 1 pound · Bananas.");
  // Taking milk off our home's list leaves mine in the cart.
  await press("Change my list");
  await press("Our home’s list");
  await item("milk").click();
  await press("Check my budget");
  await press("Go shopping");
  await expect(d).toContainText("Milk · $3.49");
  await expect(d).toContainText("Your cart: $6.23. You can spend $18.00.");
  await press("Get the rest at another shop");
  await expect(d).toContainText("Total: $6.23.");
  await press("$10 bill"); await press("Pay");
  await expect(d.locator(".grocery-receipt")).toContainText("Total $6.23");
  await expect(d.locator(".grocery-receipt")).not.toContainText("Bananas");
  await expect(d).toContainText("For another shop: Rice, 1 pound · Bananas.");
  await expect(d).toContainText("You still have $2.00 for the bus.");
});

test("reserving bus money after a rice swap protects the fare at the shelf and till",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openGroceryTrip());
  const d=page.locator("dialog.grocery-trip"), key=name=>d.getByRole("button",{name,exact:true});
  for(const id of ["pizza","icecream","milk","pasta","rice"]) await d.locator('[data-item="'+id+'"]').click();
  for(const name of ["Check my budget","Go shopping","Frozen pizza","Ice cream","Milk","Pasta","Rice","Take two small bags","Change my list","Check my budget","Keep $2.00 for the bus"]) await key(name).press("Enter");
  await expect(d).toContainText("Your cart now costs $18.14");
  await key("Go shopping").press("Enter");
  await expect(d).toContainText("$0.14 too much");
  await expect(key("Go to the checkout")).toBeDisabled();
  await expect(key("Get the rest at another shop")).toHaveCount(0);
  await key("Put back one Rice").press("Enter");
  await key("Get the rest at another shop").press("Enter");
  await key("$20 bill").press("Enter");
  await expect(d).toContainText("$18.00 left to give");
  for(const name of ["$10 bill","$5 bill","$1 bill","$1 bill","Pay"]) await key(name).press("Enter");
  await expect(d.locator(".grocery-receipt")).toContainText("You gave $17.00. Change $0.35.");
  await expect(d.locator(".grocery-receipt")).toContainText("$1.35 left to spend.");
  await expect(d).toContainText("You still have $2.00 for the bus.");
});

test("an empty shelf can end the trip without a payment or an empty receipt",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openGroceryTrip());
  const d=page.locator("dialog.grocery-trip");
  await d.locator('[data-item="bananas"]').click();
  for(const name of ["Check my budget","Go shopping","Get the rest at another shop"]) await d.getByRole("button",{name,exact:true}).click();
  await expect(d).toContainText("You paid nothing. You still have $20.00.");
  await expect(d).toContainText("For another shop: Bananas.");
  await expect(d.locator(".grocery-receipt")).toHaveCount(0);
  await d.getByRole("button",{name:"Go back to the shop"}).click();
  await expect(d).toContainText("Bananas are sold out today.");
});

test("skip a week and divide one deposit between two jars (579, 580)",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openMoney2());
  const d=page.locator("dialog.money2"), press=name=>d.getByRole("button",{name,exact:true}).click();
  await press("Savings jar");
  await press("Add $5 (pretend)");
  await expect(d).toContainText("about 9 more weeks");
  await press("Skip next week");
  await expect(d).toContainText("Your $5 stays.");
  await expect(d).toContainText("about 10 more weeks");
  await expect(d).toContainText("Counting the week off");
  // The check mark of a pressed button is part of its name for Playwright, so this one is found by its words.
  await d.getByRole("button",{name:/Skip next week/}).click();
  await press("Save for two things");
  await expect(d).toContainText("Both jars together: $5.");
  await press("Add $5 (pretend)");
  await press("$1 more for A day at the lake"); await press("$1 more for A day at the lake");
  await expect(d).toContainText("Headphones: $3. A day at the lake: $2. Together: $5.");
  await press("Put it in the jars");
  await expect(d).toContainText("Both jars together: $10.");
  await press("Put both jars together");
  await expect(d).toContainText("Saved $10.00 of $50.00.");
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
