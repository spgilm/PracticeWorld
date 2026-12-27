/** Let me try first, by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("a jar, an arm and one bag by touch",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"let-me-try","openLetMeTry");
  await tap("try towel");
  await expect(say).toContainText("You did it with the towel");
  await tap("back next okay stop ask");
  await expect(say).toContainText("Now she knows");
  await tap("next one swap cold why");
  await expect(say).toContainText("back on the low shelf");
  await expect(screen.getByRole("button",{name:"When people help too much",exact:true})).toBeVisible();
});
test("the same evening by keyboard, with other answers",async({page})=>{
  const {keyboard,say}=await openTrip(page,"let-me-try","openLetMeTry"), press=await keyboard();
  await press("both job next step leave next door enough");
  await expect(say).toContainText("where you like it");
});
