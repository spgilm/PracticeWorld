/** Verify the boundary between checking a visit and inviting someone in. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("the door stays closed on a phone until I invite someone", async({page})=>{
  const {tap,say,screen}=await openTrip(page,"my-door","openMyDoor");
  const viewer=screen.locator(".hobby-stage #door-view");
  await tap("open");
  await expect(say).toContainText("stay closed");
  await tap("ask let");
  await expect(say).toContainText("Check first");
  await tap("wait office");
  await expect(viewer).toHaveCount(1);
  await expect(say).toContainText("still get to choose");
  await tap("let");
  await expect(viewer).toHaveCount(0);
  await expect(say).toContainText("invite Ines");
  await tap("next no no next yes");
  await expect(say).toContainText("lease");
  await tap("think");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("take your bag");
  await card.getByRole("button",{name:"Go back"}).tap();
  await expect(viewer).toHaveCount(1);
  await tap("trust together");
  await expect(say).toContainText("takes his bag");
  await expect(screen.getByRole("button",{name:"Someone at my door",exact:true})).toBeVisible();
  await tap("next quiet");
  await expect(say).toContainText("don’t answer");
});
test("a second no and asking for help by keyboard",async({page})=>{
  const {keyboard,say}=await openTrip(page,"my-door","openMyDoor"), press=await keyboard();
  await press("ask office later next no no");
  await expect(say).toContainText("take a break");
  await press("next no go trust");
  await expect(say).toContainText("Someone you trust");
});
