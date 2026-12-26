/** Karaoke night, by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("a cat song, one “Hey!” and a friend’s wrong notes by touch",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"karaoke","openKaraoke");
  const picture=screen.locator(".hobby-stage svg").first();
  await tap("funny nia");
  await expect(picture).toContainText("Me and Nia");
  await tap("drink next");
  await expect(picture).toContainText("My cat is the boss.");
  await tap("duet hey");
  await expect(picture).toContainText("Hey!");
  await tap("mic next hands notes");
  await expect(say).toContainText("All of them?");
  await tap("door");
  await expect(say).toContainText("softer in the hall");
});
test("the same night by keyboard, from the table",async({page})=>{
  const {keyboard,say}=await openTrip(page,"karaoke","openKaraoke"), press=await keyboard();
  await press("slow alone off next minute table next clap loud seat");
  await expect(say).toContainText("sing along from your seat");
});
