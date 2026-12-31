/** The day of my interview by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("arriving, a question at a time, and a question nobody has to answer",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"interview-day","openInterviewDay");
  await tap("outside desk");
  await expect(say).toContainText("Pat will come");
  await tap("notes next minute");
  await expect(say).toContainText("Nobody is in a hurry");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("one thing at a time");
  await card.getByRole("button",{name:"Go back"}).tap();
  await tap("again pictures help next");
  const law=screen.getByText("can’t ask this before a job offer");
  await expect(law).toBeVisible();
  await expect(say).toContainText("You can keep that private");
  await tap("why");
  await expect(law).toHaveCount(0);
  await expect(screen.getByText("Gus can ask how you would move the boxes.")).toBeVisible();
  await expect(say).toContainText("shouldn’t ask");
  await tap("need");
  await expect(say).toContainText("call you this week");
  await expect(screen.getByRole("button",{name:"Answer interview questions",exact:true})).toBeVisible();
  await tap("next names"); await expect(say).toContainText("asks Amina");
  await tap("shelf"); await expect(say).toContainText("straight rows");
  await tap("next home day");
  await expect(say).toContainText("Thursday");
});
test("the same day by keyboard, all the way to the cart",async({page})=>{
  const {keyboard,say}=await openTrip(page,"interview-day","openInterviewDay"), press=await keyboard();
  await press("desk breathe next again later none"); await expect(say).toContainText("You can skip it.");
  await press("leave next can show");
  await expect(say).toContainText("with the cart");
  await press("next one towels"); await expect(say).toContainText("folded them to fit,” says Pat");
});
