/** I need a different helper, by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("a note, one thing and a week with Kofi by touch",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"other-helper","openOtherHelper");
  const picture=screen.locator(".hobby-stage svg").first();
  await tap("note private");
  await expect(picture).toContainText("11 AM");
  await tap("wait next when part lunch");
  await expect(say).toContainText("he did one thing");
  await tap("next both no kofi");
  await expect(say).toContainText("Kofi helps you for a week");
  await tap("quiet keep");
  await expect(say).toContainText("The mornings were quiet");
  await expect(screen.getByRole("button",{name:"I want someone else to help me",exact:true})).toBeVisible();
});
test("the same days by keyboard, with other answers",async({page})=>{
  const {keyboard,say}=await openTrip(page,"other-helper","openOtherHelper"), press=await keyboard();
  await press("pause myself next boss always next bea fun none");
  await expect(say).toContainText("We’ll keep looking");
});

test("ask Taylor about lunch and decline both helpers",async({page})=>{
  const {tap,say}=await openTrip(page,"other-helper","openOtherHelper");
  await tap("pause myself next when boss always next both days later");
  await expect(say).toContainText("don’t have to pick either");
  await tap("none");
  await expect(say).toContainText("We’ll keep looking");
});
