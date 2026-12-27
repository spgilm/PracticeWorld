/** Karaoke night, by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("a cat song, one “Hey!” and a friend’s wrong notes by touch",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"karaoke","openKaraoke");
  const picture=screen.locator(".hobby-stage svg").first();
  await tap("songs funny nia");
  await expect(picture).toContainText("Me and Nia");
  await tap("drink next");
  await expect(picture).toContainText("My cat is the boss.");
  await tap("ready duet hey");
  await expect(picture).toContainText("Hey!");
  await tap("mic next cheer hands notes");
  await expect(say).toContainText("All of them?");
  await tap("door");
  await expect(say).toContainText("softer in the hall");
});
test("Not tonight sticks after Next, by keyboard, all the way to the last song",async({page})=>{
  const {keyboard,say,screen}=await openTrip(page,"karaoke","openKaraoke"), press=await keyboard();
  const picture=screen.locator(".hobby-stage svg").first();
  await press("songs slow alone off next");
  await expect(say).toContainText("softer in the hall");
  await expect(picture).not.toContainText("You’re next!");
  await expect(picture).not.toHaveAccessibleName(/your turn|You’re next|stage/);
  await press("table next listen seat");
  await expect(say).toContainText("watch the last song from your seat");
  await press("next");
  await expect(say).toContainText("pick a song");
});
test("a quiet place from the start and a card that makes no choice",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"karaoke","openKaraoke");
  const picture=screen.locator(".hobby-stage svg").first();
  await tap("hall next");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("time on my own");
  await card.getByRole("button",{name:"Go back"}).tap();
  await expect(say).toContainText("join you");
  await tap("together next");
  await expect(say).toContainText("You and Nia are in the hall");
  await expect(picture).toContainText("Hall");
  await tap("stay");
  await expect(say).toContainText("stay in the hall");
  await expect(picture).toContainText("Hall");
  await expect(picture.locator("[data-tap=next]")).toContainText("Again");
});
test("a friend can sing on his own, and I can stop",async({page})=>{
  const {tap,say}=await openTrip(page,"karaoke","openKaraoke");
  await tap("songs fast shake watch next minute band");
  await expect(say).toContainText("Omar sings");
  await tap("stop next cheer join");
  await expect(say).toContainText("sing along from your seat");
  await tap("loud door");
  await expect(say).toContainText("softer in the hall");
});
