/** Walk the dog by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("a hot street, a shy dog and a squirrel",async({page})=>{
  const {tap,say}=await openTrip(page,"dog-walk","openDogWalk");
  await tap("ask leash street");
  await expect(say).toContainText("too hot for his paws");
  await tap("grass next look time side next chase help treat home tell");
  await expect(say).toContainText("He did that to me, too!");
});
test("the same walk by keyboard",async({page})=>{
  const {keyboard,say}=await openTrip(page,"dog-walk","openDogWalk"), press=await keyboard();
  await press("leash evening next no next call slow sit");
  await expect(say).toContainText("his head on your foot");
});
