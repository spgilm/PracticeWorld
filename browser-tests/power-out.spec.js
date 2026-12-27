/** The power went out, by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("candles, Omar, the fridge and a fallen line, by touch",async({page})=>{
  const {tap,say}=await openTrip(page,"power-out","openPowerOut");
  await tap("candle");
  await expect(say).toContainText("can start a fire");
  await tap("torch omar help");
  await expect(say).toContainText("holds the flashlight");
  await tap("next shelf");
  await expect(say).toContainText("about four hours");
  await tap("unplug cards next poke");
  await expect(say).toContainText("Never touch a power line");
  await expect(say).toContainText("wood can carry electricity");
  await tap("back nine");
  await expect(say).toContainText("throw out milk and eggs");
  await tap("plug");
  await expect(say).toContainText("come back");
});
test("after a night without power the picture and words both warn against tasting",async({page})=>{
  const {screen,tap,say}=await openTrip(page,"power-out","openPowerOut");
  await screen.locator(".trip-rounds summary").tap();
  await screen.getByRole("button",{name:/A line is down/}).tap();
  await tap("warn power fridge");
  await expect(say).toContainText("Don’t taste it to check");
  await expect(screen.locator(".hobby-stage svg").first()).toContainText("Don’t taste it.");
});
test("the same night by keyboard, ending with a text to Robin",async({page})=>{
  const {keyboard,say}=await openTrip(page,"power-out","openPowerOut"), press=await keyboard();
  await press("phone app robin next ice ask bed next warn store robin");
  await expect(say).toContainText("Great news");
});
