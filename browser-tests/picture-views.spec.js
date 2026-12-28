/** Focus the picture, what changed and the symbol key (891–893): other views of the same step that never answer for the player. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("a still focus, an outline of what changed and a key that a tap or Escape closes without answering",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"loud-work","openLoudWork");
  const picture=screen.locator(".hobby-stage svg").first(),
    focus=screen.getByRole("button",{name:"Focus the picture"}),
    changed=screen.getByRole("button",{name:"Show what changed"}),
    key=screen.getByRole("button",{name:"What the symbols mean"});
  await expect(changed).toBeHidden();
  await expect(key).toBeHidden();
  await focus.tap();
  await expect(focus).toHaveAttribute("aria-pressed","true");
  await expect(picture.locator(".trip-view mask")).toHaveCount(1);
  // The answers are drawn above the shade.
  expect(await picture.evaluate(svg=>[...svg.children].findIndex(n=>n.matches(".trip-view"))<[...svg.children].findIndex(n=>n.matches("[data-tap]")))).toBe(true);
  await tap("radio");
  await expect(say).toContainText("The radio");
  await expect(picture.locator(".trip-view mask")).toHaveCount(1);
  await changed.tap();
  await expect(changed).toHaveAttribute("aria-pressed","true");
  await expect(picture.locator(".trip-view rect[stroke-dasharray]").first()).toBeAttached();
  await key.tap();
  await expect(picture.locator(".trip-view text")).toHaveText(["Ring: what is too much"]);
  await expect(screen.locator(".trip-symbol-words")).toHaveText("What the symbols mean: Ring: what is too much.");
  // Tapping the picture, even on an answer, only closes the key.
  await picture.locator('[data-tap="say"]').tap();
  await expect(key).toHaveAttribute("aria-pressed","false");
  await expect(picture.locator(".trip-view text")).toHaveCount(0);
  await expect(say).toContainText("The radio");
  await key.tap();
  await page.keyboard.press("Escape");
  await expect(key).toHaveAttribute("aria-pressed","false");
  await expect(screen).toBeVisible();
  await expect(say).toContainText("The radio");
  await focus.tap();
  await expect(focus).toHaveAttribute("aria-pressed","false");
  await expect(picture.locator(".trip-view mask")).toHaveCount(0);
  await tap("say");
  await expect(say).not.toContainText("The radio");
});
