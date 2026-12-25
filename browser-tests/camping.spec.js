/** A night of camping by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("cards by the fire, a raccoon and a cold fire",async({page})=>{
  const {tap,say}=await openTrip(page,"camping","openCamping");
  await tap("cards plugs bear sit");
  await expect(say).toContainText("take out your cards");
  await tap("next listen look out");
  await expect(say).toContainText("wild animal");
  await tap("clap lock next bed");
  await expect(say).toContainText("Water first");
  await tap("water feel more feel stars");
  await expect(say).toContainText("more than you can count");
});
test("the same night by keyboard, and home at the end",async({page})=>{
  const {keyboard,say}=await openTrip(page,"camping","openCamping"), press=await keyboard();
  await press("light jacket radio path next wake watch omar next ask more feel home");
  await expect(say).toContainText("You tried it");
});
