/** Join a group by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openJoinIn==="function");
  expect(await routes.open(page,"tile:join-in")).toBe(true);
});

test("Join a group on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.join-in[open]"), say=screen.locator(".hobby-say");
  /** Taps each picture area in turn (ids separated by spaces), checking first that it is on screen, at least 44 pixels and its words fit. */
  async function tap(ids){
    for(const id of ids.split(" ")){
      const area=screen.locator('[data-tap="'+id+'"]');
      await area.scrollIntoViewIfNeeded();
      await expect(area).toBeInViewport({ratio:1});
      const box=await area.boundingBox();
      expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
      // Check actual rendered type as well as the drawing tool’s conservative estimate.
      const inset=await area.evaluate(g=>{
        const text=g.querySelector("text");
        return (text.previousElementSibling.getBBox().width-text.getComputedTextLength())/2;
      });
      expect(inset).toBeGreaterThanOrEqual(5);
      await area.tap();
    }
  }
  await tap("watch");
  await expect(say).toContainText("when you’re ready");
  // The first game earns a sticker. Its card would lie over the choices, so it waits until the window closes.
  await expect(page.locator(".sticker-card")).toHaveCount(0);
  await tap("over take");
  await expect(say).toContainText("Ask first");
  await tap("card drink back watch");
  await expect(say).toContainText("choose to watch");
  await tap("next when");
  await expect(say).toContainText("ten minutes");
  await tap("home");
  await expect(say).toContainText("head home");
  await tap("next no");
  await expect(say).toContainText("gives you space");
  await tap("next address");
  await expect(say).toContainText("Keep your address private");
  await expect(screen.locator("input,textarea")).toHaveCount(0);
  await tap("private");
  await expect(say).toContainText("No problem");
  const story=screen.getByRole("button",{name:"Someone wants a hug"});
  await expect(story).toBeVisible();
  await tap("next");
  await expect(story).toHaveCount(0);
  await expect(say).toContainText("Three people");
  await page.keyboard.press("Escape");
  await expect(screen).toHaveCount(0);
  await expect(page.locator(".sticker-card")).toContainText("Game on");
});

test("Join a group by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.join-in[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
  await keys.locator("summary").focus();
  if(!await keys.evaluate(k=>k.open)) await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  /** Reaches each answer button in turn with Tab or Shift+Tab, checks that its part of the picture is outlined, then presses Enter. */
  async function press(ids){
    for(const id of ids.split(" ")){
      const target=keys.locator('[data-action="'+id+'"]');
      const delta=await target.evaluate(b=>{
        const buttons=[...b.parentElement.querySelectorAll("button")];
        return buttons.indexOf(b)-buttons.indexOf(document.activeElement);
      });
      for(let i=0;i<Math.abs(delta);i++) await page.keyboard.press(delta<0?"Shift+Tab":"Tab");
      await expect(target).toBeFocused();
      await expect(screen.locator(".hobby-stage [data-focus]")).toHaveCount(1);
      await expect(screen.locator(".hobby-stage [data-focus]")).toHaveAttribute("data-focus",id);
      await page.keyboard.press("Enter");
    }
  }
  await press("over take wave wait play");
  await expect(say).toContainText("first card");
  await press("next ok else");
  await expect(say).toContainText("book");
  await press("next wave");
  await expect(say).toContainText("wave instead");
  await press("next address game");
  await expect(say).toContainText("card game");
  await press("next");
  await expect(keys.getByRole("button",{name:"Watch first"})).toBeFocused();
});

test("I can show a refusal without choosing it or giving personal details",async({page})=>{
  const d=page.locator("dialog.join-in[open]"), menu=d.locator(".trip-rounds"), say=d.locator(".hobby-say");
  await menu.locator("summary").tap();
  await menu.getByRole("button",{name:/My space/}).tap();
  await expect(say).toBeFocused();
  /** Shows the line to say on a card, and closes it again. */
  async function show(line){
    await d.getByRole("button",{name:"Words I can use"}).tap();
    const card=page.locator("dialog.trip-card[open]");
    await expect(card.locator(".trip-phrase")).toContainText(line);
    await card.getByRole("button",{name:"Go back"}).tap();
  }
  await show("No, thanks. I don’t hug.");
  await expect(say).toContainText("your choice");
  await expect(d.locator("[data-tap]")).toHaveCount(3);
  await d.locator('[data-tap="no"]').tap();
  await show("Thanks for giving me space.");
  await d.locator('[data-tap="next"]').tap();
  await show("I don’t share that yet.");
  await expect(say).toContainText("where you live");
  await expect(d.locator("[data-tap]")).toHaveCount(3);
  await d.locator('[data-tap="game"]').tap();
  await show("What game are you playing?");
  await expect(say).toContainText("No problem");
});

test("watch, take a solo break, then move only my own marker",async({page})=>{
  const d=page.locator("dialog.join-in[open]"), say=d.locator(".hobby-say");
  /** Follow the picture controls in order. */
  async function tap(ids){
    for(const id of ids.split(" ")) await d.locator('[data-tap="'+id+'"]').tap();
  }
  await tap("watch stay");
  await expect(say).toContainText("whole game");
  await expect(d.locator("[data-tap=play]")).toHaveCount(0);
  await tap("leave next quiet ines");
  await expect(say).toContainText("stay here");
  await tap("break");
  await expect(say).toContainText("by yourself");
  await tap("next no space");
  const me=d.locator(".hobby-stage [data-player=true]"), kofi=d.locator('.hobby-stage [data-person="Kofi"]');
  const before=await me.getAttribute("transform"), other=await kofi.getAttribute("transform");
  expect(other).toBeTruthy();
  await tap("near");
  await expect(me).not.toHaveAttribute("transform",before);
  await expect(kofi).toHaveAttribute("transform",other);
  await tap("far");
  await expect(me).toHaveAttribute("transform",before);
  await tap("near next private next over card wait play nia point");
  await expect(say).toContainText("I’ll watch");
});

test("the small phone route opens on the closer spot and can switch back by keyboard",async({page})=>{
  await page.setViewportSize({width:320,height:844});
  expect(await routes.open(page,"deep:group-space")).toBe(true);
  const d=page.locator("dialog.join-in[open]"), keys=d.locator(".hobby-keys");
  await expect(d.locator(".hobby-say")).toContainText("You’re closer. Kofi stays on his spot.");
  if(!await keys.evaluate(k=>k.open)) await keys.locator("summary").press("Enter");
  await keys.locator('[data-action="far"]').press("Enter");
  await expect(d.locator(".hobby-say")).toContainText("You’re farther away. Kofi stays on his spot.");
});
