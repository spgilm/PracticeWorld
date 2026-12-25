/** A day at the fair by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("a dragon, six cans and fireworks with covered ears",async({page})=>{
  const {tap,say}=await openTrip(page,"fair-day","openFairDay");
  await tap("watch try carousel dragon more next play low");
  await expect(say).toContainText("three stay up");
  await tap("more top bear next rest stay ears");
  await expect(say).toContainText("the boom is soft now");
});
test("off the wheel, a snack and the bus home by keyboard",async({page})=>{
  const {keyboard,say}=await openTrip(page,"fair-day","openFairDay"), press=await keyboard();
  await press("wheel down next snack popcorn next home bus");
  await expect(say).toContainText("sends you a picture");
});
