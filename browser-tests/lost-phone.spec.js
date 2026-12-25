/** Where is my phone? by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("looking in two places, calling from the desk and keeping the PIN",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"lost-phone","openLostPhone");
  await tap("ring coat");
  await expect(say).toContainText("Only your keys");
  await tap("sofa spot next desk card lock");
  await expect(say).toContainText("555-0148");
  await tap("next send");
  await expect(say).toContainText("Keep your PIN");
  await tap("who block wait tell pin");
  await expect(say).toContainText("looked away");
  await expect(screen.getByRole("button",{name:"I left my phone on the bus",exact:true})).toBeVisible();
});
test("the same search by keyboard",async({page})=>{
  const {keyboard,say}=await openTrip(page,"lost-phone","openLostPhone"), press=await keyboard();
  await press("bag think sofa same next back stay next quiet stop");
  await expect(say).toContainText("Your number is stopped");
});
