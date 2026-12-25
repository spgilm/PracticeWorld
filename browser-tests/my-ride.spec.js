/** Is this my ride? by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("the right plate, the wrong van and a private question",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"my-ride","openMyRide");
  await tap("other");
  await expect(say).toContainText("BTR 70");
  await tap("mine in");
  await expect(say).toContainText("Ask first");
  await tap("card in buckle next check");
  await expect(say).toContainText("isn’t your ride");
  await tap("no tell next phones keep share");
  await expect(say).toContainText("Dana can see where you are");
  await expect(screen.getByText("no call is made")).toBeVisible();
  await expect(screen.getByRole("button",{name:"Getting in a ride-share car",exact:true})).toBeVisible();
});
test("the same ride by keyboard, with a stop on the way",async({page})=>{
  const {keyboard,say}=await openTrip(page,"my-ride","openMyRide"), press=await keyboard();
  await press("mine who in buckle next who inside next down quiet out");
  await expect(say).toContainText("in front of the bank");
});

test("the player can wait and turn down a matching ride by keyboard",async({page})=>{
  const {keyboard,say}=await openTrip(page,"my-ride","openMyRide"), press=await keyboard();
  await press("mine who");
  await expect(say).toContainText("For Jo");
  await press("time");
  await expect(say).toContainText("Riley waits");
  await press("skip");
  await expect(say).toContainText("stay on the sidewalk");
});
