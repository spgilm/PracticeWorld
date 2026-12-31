/** Plan an interview trip on a small phone. The displayed offer, booking and ride home follow the player's choices. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("a note, an earlier pickup and a choice of return rides by touch",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"interview-ride","openInterviewRide");
  const picture=screen.locator(".hobby-stage svg").first();
  await tap("write check");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("before I say yes");
  await card.getByRole("button",{name:"Go back"}).tap();
  await expect(say).toContainText("only drive you in the morning");
  await tap("wait next together pickup");
  await expect(say).toContainText("2:40");
  // A time never breaks across two lines.
  expect(await say.textContent()).toMatch(/2\u00a0PM pickup/);
  await tap("arrive soon");
  await expect(picture).toContainText("3:15 PM");
  await tap("change later");
  await expect(picture).not.toContainText("3:15 PM");
  await expect(picture).toContainText("Book rides?");
  await tap("book");
  await expect(picture).toContainText("Booked");
  await expect(say).toContainText("Ride home at 4 PM");
  await tap("next help van short meet");
  await expect(say).toContainText("keep your 3:15");
  await expect(screen.getByRole("button",{name:"Booking a ride",exact:true})).toBeVisible();
  await tap("next"); await expect(picture).toContainText("2 PM"); await expect(picture).toContainText("10 AM");
  await tap("afternoon"); await expect(picture).toContainText("1 PM?"); await expect(picture).not.toContainText("10 AM");
  await tap("check"); await expect(say).toContainText("no ride home yet");
  await tap("friends nia change sam yes earlier"); await expect(say).toContainText("Sam will pick you up at 3:15 PM"); await expect(picture).not.toContainText("Nia");
  await tap("next");
  await expect(say).toContainText("10 AM");
});
test("every round with the keyboard, including a pause and a change of mind",async({page})=>{
  const {keyboard,say}=await openTrip(page,"interview-ride","openInterviewRide"), press=await keyboard();
  await press("day pass next alone arrive soon hold");
  await expect(say).toContainText("No rides are booked");
  await press("next text reschedule keep van switch");
  await expect(say).toContainText("Your van comes at 4 PM");
  await press("next morning check video"); await expect(say).toContainText("hasn’t replied");
});
