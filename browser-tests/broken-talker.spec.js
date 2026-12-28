/** My talker is broken, by touch on a phone and with only the keyboard, and the page it is on. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("showing, pointing and borrowing by touch",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"broken-talker","openBrokenTalker");
  const picture=screen.locator(".hobby-stage svg").first();
  await tap("show own cable");
  await expect(picture).toContainText("Hello");
  await tap("next card");
  await expect(picture).toContainText("Ask me");
  await tap("board touch time longer");
  await expect(say).toContainText("Three days");
  await tap("next nia private borrow few stop");
  await expect(say).toContainText("loud and clear");
  await expect(screen.getByRole("button",{name:"My talk app won’t open",exact:true})).toBeVisible();
});
test("the paper board by keyboard, all the way through",async({page})=>{
  const {keyboard,say}=await openTrip(page,"broken-talker","openBrokenTalker"), press=await keyboard();
  await press("board eat next nia draw again unsure next maker use copy");
  await expect(say).toContainText("points to words on his copy");
});
test("Getting help opens from Practice, and its stories open the right group",async({page})=>{
  await page.goto("http://127.0.0.1:8000/#go=page:getting-help");
  await expect(page.locator("#screen .page-tile")).toHaveText(["Stories","My talker is broken","Let me try first","I need a different helper"]);
  await page.locator(".page-more summary").tap();
  await expect(page.locator('[data-tile="stories-helpers"]')).toHaveText("Police and first responders");
  await page.locator('[data-tile="stories-help"]').tap();
  await expect(page.locator("dialog.skills-practice[open]")).toContainText("They didn’t hear me");
});

test("finish on paper and point to a different clue before answering Gus",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"broken-talker","openBrokenTalker");
  await tap("board more paper");
  await expect(say).toContainText("Talker, broken");
  await tap("help next me yesno unsure next maker use missing meals");
  const clue=screen.locator('[data-tap="point"]');
  await expect(clue).toContainText("Lunch");
  await tap("point");
  await expect(say).toContainText("Do you mean a break?");
  await tap("again time");
  await expect(clue).toContainText("Wait");
  await tap("point rest");
  await expect(say).toContainText("Gus knows you want a break");
});

test("find a familiar layout, ask about the delay and finish with the loaner by keyboard",async({page})=>{
  const {keyboard,screen,say}=await openTrip(page,"broken-talker","openBrokenTalker"), press=await keyboard();
  const before=await page.evaluate(()=>aacBoards.load());
  await press("board more screen later next card yesno unsure next nia private borrow layout");
  const picture=screen.locator(".hobby-stage svg").first();
  await expect(picture).toContainText("Nana");
  await press("match");
  await expect(picture).toContainText("Hello");
  await expect(say).toContainText("Yes at the top");
  await press("date renew");
  await expect(picture).toContainText("No date yet");
  await press("back check");
  await expect(say).toContainText("sound off");
  await press("borrowed");
  await expect(say).toContainText("finish on the loaner");
  expect(await page.evaluate(()=>aacBoards.load())).toEqual(before);
});
