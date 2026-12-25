/** Can they see my screen? by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("one window, a private message and a stranger who wants the bank",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"share-screen","openShareScreen");
  await tap("all");
  await expect(say).toContainText("your bank, too");
  await tap("one space next stop private quiet next share bank");
  await expect(say).toContainText("Keep your bank closed");
  await tap("stop dana");
  await expect(say).toContainText("Dana looks at the computer with you");
  await expect(screen.getByRole("button",{name:"Can you share your screen?",exact:true})).toBeVisible();
});
test("the same calls by keyboard",async({page})=>{
  const {keyboard,say}=await openTrip(page,"share-screen","openShareScreen"), press=await keyboard();
  await press("tell dogs next on fine enough next who hang rest");
  await expect(say).toContainText("hang up again");
});
