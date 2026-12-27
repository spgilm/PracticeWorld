/** I lost my keys, by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("the window, a stranger, the price and the mat only get a reason, by touch",async({page})=>{
  const {tap,say}=await openTrip(page,"lost-keys","openLostKeys");
  await tap("window");
  await expect(say).toContainText("You could fall");
  await tap("look man");
  await expect(say).toContainText("Don’t let a stranger open your door");
  await tap("walt cafe");
  await expect(say).toContainText("Walt texts");
  await tap("next search yes");
  await expect(say).toContainText("Ask the price first");
  await tap("cost come alone his");
  await expect(say).toContainText("a card with his photo");
  await tap("keep");
  await expect(say).toContainText("You keep your ID");
  await tap("next walt mat");
  await expect(say).toContainText("first place someone would look");
  await tap("robin sign");
  await expect(say).toContainText("Keys?");
});
test("the same keys by keyboard, ending at the hook",async({page})=>{
  const {keyboard,say}=await openTrip(page,"lost-keys","openLostKeys"), press=await keyboard();
  await press("look robin omar next omar cost come omar id next walt robin hook");
  await expect(say).toContainText("they’re right there");
});
