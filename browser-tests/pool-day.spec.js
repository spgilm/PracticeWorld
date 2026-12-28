/** A day at the pool, by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("running, diving, the whistle and the covered lift, by touch",async({page})=>{
  const {tap,say}=await openTrip(page,"pool-day","openPoolDay");
  await tap("family run");
  await expect(say).toContainText("wet and slippery");
  await tap("ask dive");
  await expect(say).toContainText("feet first");
  await tap("lift next ask swim wave");
  await expect(say).toContainText("Hold on to this");
  await tap("nia next one");
  await expect(say).toContainText("get out right away");
  await tap("ask steps steps");
  await expect(say).toContainText("Sofia can’t use the steps");
  await tap("desk boss wait");
  await expect(say).toContainText("ready all day");
});
test("the same afternoon by keyboard, ending with Sofia asking for herself",async({page})=>{
  const {keyboard,say}=await openTrip(page,"pool-day","openPoolDay"), press=await keyboard();
  await press("stall read steps next move swim wall break next out lift sofia note lead");
  await expect(say).toContainText("You stay beside her");
});
test("the pool rules sign can be read up close, and Escape or Go back return to the same step (894)",async({page})=>{
  const {tap,say}=await openTrip(page,"pool-day","openPoolDay");
  const trip=page.locator("dialog[open]").first(), read=trip.getByRole("button",{name:"Read the sign",exact:true});
  await expect(read).toBeHidden();
  await tap("family");
  await expect(read).toBeVisible();
  await read.focus();
  await page.keyboard.press("Enter");
  const card=page.getByRole("dialog",{name:"The sign"});
  await expect(card.locator(".trip-sign")).toHaveText("Pool rules. Walk. Swim where Sam can see you.");
  await expect(card.locator("input,textarea")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(read).toBeFocused();
  await expect(say).toContainText("there’s a sign with the rules");
  await read.tap();
  await card.getByRole("button",{name:"Go back",exact:true}).tap();
  await expect(say).toContainText("there’s a sign with the rules");
  await tap("read");
  await expect(read).toBeHidden();
});
test("Sofia waves at the lift before she swims, by keyboard and touch (995)",async({page})=>{
  const {keyboard,say,tap,screen}=await openTrip(page,"pool-day","openPoolDay");
  const press=await keyboard();
  await press("stall read steps next move swim wall break next out lift sofia note bench");
  await expect(say).toContainText("She waves to you by the lift. Then she gets in the water.");
  await expect(screen.locator(".hobby-stage svg").first()).toHaveAttribute("aria-label",/by the lift\. Then she gets in the water/);
  await screen.locator(".trip-rounds summary").tap();
  await screen.getByRole("button",{name:/Time to go/}).tap();
  await tap("out lift desk say");
  await expect(say).toContainText("Sofia waves to you by the lift. Then you swim together.");
  await expect(screen.locator(".hobby-stage svg").first()).toHaveAttribute("aria-label",/by the lift\. Then you swim together/);
});
test("Sofia's note can be read up close, only once she has shown it",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"pool-day","openPoolDay"), close=screen.getByRole("button",{name:"Close view"});
  const picture=screen.locator(".hobby-stage svg").first();
  await tap("stall read steps next move swim wall break next out steps sofia note");
  await expect(say).toContainText("I’ll keep it");
  await expect(close).toBeHidden();
  await tap("bench");
  await expect(close).toBeHidden();
  // The last round starts again from the first.
  await tap("next stall read steps next move swim wall break next out lift desk note");
  await expect(say).toContainText("hands the worker her note herself");
  await close.tap();
  await expect(close).toHaveAttribute("aria-pressed","true");
  await expect(picture).toHaveAttribute("aria-label",/Close view\.$/);
  await expect(picture.locator('text[font-size="44"]')).toHaveText(["The pool lift should be","ready while the pool","is open. – Sofia"]);
  await close.tap();
  await expect(picture.locator('text[font-size="44"]')).toHaveCount(0);
});