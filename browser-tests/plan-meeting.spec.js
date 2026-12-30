/** At my plan meeting by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("being asked, easy words, and a change after signing",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"plan-meeting","openPlanMeeting");
  await tap("listen card");
  await expect(say).toContainText("This is your meeting");
  await tap("loud next mean");
  await expect(say).toContainText("You can ask again");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("Please use easy words");
  await card.getByRole("button",{name:"Go back"}).tap();
  await tap("draw friends");
  await expect(say).toContainText("Those are your words");
  await tap("next");
  await expect(screen.getByText("You can ask for time before you sign.")).toBeVisible();
  await tap("now");
  await expect(screen.getByText("You can ask for a change, also after you sign.")).toBeVisible();
  await tap("call");
  await expect(say).toContainText("still change it");
  await expect(screen.getByRole("button",{name:"What’s in my plan?",exact:true})).toBeVisible();
  // My item first, then what Jamie wrote down.
  await tap("next first card mine");
  await expect(say).toContainText("Group events aren’t in it");
  await expect(screen.getByRole("button",{name:"What’s in my plan?",exact:true})).toHaveCount(0);
  await tap("next look point own nobody");
  await expect(say).toContainText("stays open until someone says yes");
});
test("the same meeting by keyboard, without signing",async({page})=>{
  const {keyboard,say}=await openTrip(page,"plan-meeting","openPlanMeeting"), press=await keyboard();
  await press("ask like next easy same next read notyet");
  await expect(say).toContainText("How about Friday?");
  await press("next order say ask group next read again differ me");
  await expect(say).toContainText("in two ways");
});
