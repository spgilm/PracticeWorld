/** Can I borrow some money? Touch the pictures on a phone, then use only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("asking about repayment, lending, and getting help with a separate practice call",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"lend-money","openLendMoney");
  await tap("when no next");
  await expect(say).toContainText("Alex");
  const picture=screen.locator(".hobby-stage");
  await expect(picture).toContainText("$25");
  await expect(picture).toContainText("$10");
  await tap("yes");
  await expect(say).toContainText("$5 left");
  await expect(picture).toContainText("$5");
  await expect(picture).toContainText("$10");
  await expect(picture).not.toContainText("$25");
  await tap("next give");
  await expect(say).toContainText("Keep your card and PIN");
  await expect(screen.locator("[data-tap=give]")).toBeVisible();
  await tap("together later");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("Can you sit with me");
  await card.getByRole("button",{name:"Go back"}).tap();
  await expect(say).toContainText("You didn’t spend it");
  await tap("trust bank");
  await expect(say).toContainText("With Lee beside you");
  await expect(screen.getByRole("button",{name:"I lost my bank card",exact:true})).toBeVisible();
  await tap("next");
  await expect(say).toContainText("Sam");
});
test("keyboard keeps both ways to say no open, including after a hint",async({page})=>{
  const {keyboard,say,screen}=await openTrip(page,"lend-money","openLendMoney"), press=await keyboard();
  await press("yes next first firm");
  await expect(say).toContainText("A friend can hear no");
  await press("next give");
  // "Go to the store together" was the only one with an icon, and it was footprints.
  await expect(screen.locator(".hobby-keys .action-symbol")).toHaveCount(0);
  await expect(say).toContainText("You can go together");
  await press("no later bank private");
  await expect(say).toContainText("You decide who else to tell");
});
