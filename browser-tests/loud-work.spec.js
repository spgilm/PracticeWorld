/** Too loud at work by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("saying what is too much, two ideas and a break",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"loud-work","openLoudWork");
  await tap("light else beeps");
  await expect(say).toContainText("beeps again and again");
  await tap("point some next phones more");
  await expect(say).toContainText("Headphones can stay");
  await tap("breaks keep");
  await expect(say).toContainText("Headphones and short breaks");
  await tap("next card stay talk");
  await expect(say).toContainText("glad you took a break");
  await expect(screen.getByRole("button",{name:"The first idea didn’t help",exact:true})).toBeVisible();
});
test("the same day by keyboard, with a call to people who know more",async({page})=>{
  const {keyboard,say}=await openTrip(page,"loud-work","openLoudWork"), press=await keyboard();
  await press("radio say lot next corner other ask next go water home");
  await expect(say).toContainText("See you tomorrow");
});

test("choose an adjustment, hear Omar decline and agree on a different arrangement by keyboard",async({page})=>{
  const {keyboard,say}=await openTrip(page,"loud-work","openLoudWork"),press=await keyboard();
  await press("radio say some next corner keep next go back next compare adjust");
  await expect(say).toContainText("come get you for the huddle");
  await press("next turns try");
  await expect(say).toContainText("I can’t do this");
  await press("apart try agree");
  await expect(say).toContainText("You both agree");
});
