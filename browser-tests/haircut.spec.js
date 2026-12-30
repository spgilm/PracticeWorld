/** A haircut my way by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openHaircut==="function");
  expect(await routes.open(page,"tile:haircut")).toBe(true);
});

test("A haircut my way on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.haircut[open]"), say=screen.locator(".hobby-say");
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
  /** Records each time the clippers sound plays, and with what settings. */
  await page.evaluate(()=>{
    window.clipPresses=[];
    const play=soundFx.play;
    soundFx.play=(name,params)=>{
      if(name==="clippers")window.clipPresses.push(params);
      return play(name,params);
    };
  });
  await tap("photo");
  await expect(say).toContainText("buzz");
  await expect(say).toContainText("listen before you choose");
  expect(await page.evaluate(()=>window.clipPresses.length)).toBe(0);
  await tap("hear hear");
  await expect(screen.locator("[data-tap=scissors]")).toBeVisible();
  expect(await page.evaluate(()=>window.clipPresses.map(x=>[x.asked,x.signal.aborted]))).toEqual([[true,true],[true,false]]);
  // Afterwards it says that nobody started cutting.
  await expect(say).toContainText("hasn’t started");
  await tap("scissors");
  expect(await page.evaluate(()=>window.clipPresses.every(x=>x.signal.aborted))).toBe(true);
  await expect(say).toContainText("only scissors");
  await tap("next still hand");
  await expect(say).toContainText("Tomas stops");
  await tap("headphones next fine");
  await expect(say).toContainText("Are you sure?");
  await tap("stop");
  await expect(say).toContainText("Tomas stops");
  await expect(screen.getByRole("button",{name:"I don't like how it looks"})).toBeVisible();
  await tap("next little yes");
  expect(await page.evaluate(()=>window.clipPresses.length)).toBe(2);
});

test("A haircut my way by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.haircut[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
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
  await press("say hear");
  await expect(keys.locator('[data-action="hear"]')).toBeFocused();
  await press("yes next still stop rest");
  await expect(say).toContainText("decide when");
  await press("next say even");
  await expect(say).toContainText("evens it out");
  await press("next");
  await expect(keys.getByRole("button",{name:"Tell Tomas what I want"})).toBeFocused();
  await press("little scissors next");
  const player=screen.locator(".hobby-stage [data-player=true]");
  const resting=await player.innerHTML();
  await press("hand");
  expect(await player.innerHTML()).not.toBe(resting);
  await press("more");
  expect(await player.innerHTML()).toBe(resting);
  await expect(say).toContainText("ear alone");
});

test("a blocked sound leaves an explanation and all three choices, and a round change cancels its request",async({page})=>{
  const dialog=page.locator("dialog.haircut[open]");
  await page.evaluate(()=>{
    const play=soundFx.play;
    soundFx.play=(name,options)=>{
      if(name!=="clippers")return play(name,options);
      window.salonAudio=options;
      return false;
    };
  });
  /** Taps an answer in the picture. */
  const tap=id=>dialog.locator('[data-tap="'+id+'"]').tap();
  await tap("photo");
  await tap("hear");
  await expect(dialog.getByText("Sound unavailable.",{exact:false})).toBeVisible();
  await expect(dialog.locator("[data-tap]")).toHaveCount(3);
  await dialog.locator(".trip-rounds summary").tap();
  await dialog.getByRole("button",{name:/That’s too much/}).tap();
  expect(await page.evaluate(()=>window.salonAudio.signal.aborted)).toBe(true);
  await expect(dialog.getByText("Sound unavailable.",{exact:false})).toBeHidden();
  await expect(dialog.locator(".hobby-say")).toContainText("bends your ear");
});

test("the stop card works for both tools and Tomas leaves the mirror to me",async({page})=>{
  const d=page.locator("dialog.haircut[open]"), say=d.locator(".hobby-say"), tomas=d.locator('.hobby-stage [data-person="Tomas"]');
  /** Follow the picture choices without using speech. */
  async function tap(ids){
    for(const id of ids.split(" ")) await d.locator('[data-tap="'+id+'"]').tap();
  }
  await d.locator(".trip-rounds summary").tap();
  await d.getByRole("button",{name:/Plan in the mirror/}).tap();
  await tap("chin change ears keep card off");
  await expect(say).toContainText("takes off the cape and waits");
  await expect(say).toContainText("Leave the top alone.");
  await tap("card");
  await expect(say).toContainText("Nothing has been cut");
  await tap("cut comb card");
  await expect(say).toContainText("comb down");
  await tap("check");
  await expect(tomas).toHaveCount(1);
  await tap("alone");
  await expect(tomas).toHaveCount(0);
  await tap("adjust");
  await expect(tomas).toHaveCount(1);
  await expect(say).toContainText("above your ears. The top is unchanged.");
  await tap("next");
  await expect(say).toContainText("What would you like today?");
});

test("leave the haircut before scissors by keyboard",async({page})=>{
  const d=page.locator("dialog.haircut[open]"), keys=d.locator(".hobby-keys");
  await d.locator(".trip-rounds summary").press("Enter");
  await d.getByRole("button",{name:/Plan in the mirror/}).press("Enter");
  if(!await keys.evaluate(k=>k.open)) await keys.locator("summary").press("Enter");
  for(const id of ["ears","keep","card","loose","leave"])
    await keys.locator('[data-action="'+id+'"]').press("Enter");
  await expect(d.locator(".hobby-say")).toContainText("without a cut");
  await page.keyboard.press("Escape");
  await expect(d).toHaveCount(0);
});
