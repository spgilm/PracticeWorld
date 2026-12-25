/** Should I answer? by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("closing the page, keeping the code and taking a picture down",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"should-answer","openShouldAnswer");
  await tap("link close");
  await expect(say).toContainText("You didn’t pay");
  await tap("report next send");
  await expect(say).toContainText("like a key");
  await tap("no");
  await expect(say).toContainText("You don’t reply");
  await tap("call");
  await expect(say).toContainText("number you already have");
  await tap("warn");
  await expect(say).toContainText("almost sent mine");
  await tap("next other yes all down");
  await expect(say).toContainText("takes it down the same day");
  await expect(screen.getByRole("button",{name:"Your parcel is waiting",exact:true})).toBeVisible();
});
test("the same messages by keyboard",async({page})=>{
  const {keyboard,say}=await openTrip(page,"should-answer","openShouldAnswer"), press=await keyboard();
  await press("look delete next call done next yes mind");
  await expect(say).toContainText("stays on her phone");
});
