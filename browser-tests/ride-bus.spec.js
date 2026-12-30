/** The ride opens from both travel screens and supports touch and keyboard on a phone. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openRideBus==="function");
});

test("let the wrong bus go and recover after a missed stop",async ({page})=>{
  expect(await routes.open(page,"tile:ride-bus")).toBe(true);
  const screen=page.locator("dialog.ride-bus[open]");
  /** Taps one picture area (the top one when several share an id) after checking that it is fully on screen. */
  const tap=async id=>{
    const area=screen.locator('[data-tap="'+id+'"]').last();
    await area.scrollIntoViewIfNeeded();
    await expect(area).toBeInViewport({ratio:1});
    const box=await area.boundingBox();
    expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
    await area.tap();
  };
  // The player's own character waits at the stop.
  await expect(screen.locator(".hobby-stage>svg .avatar-mouth-closed").first()).toBeVisible();
  await tap("watch"); await tap("board");
  await expect(screen.locator(".hobby-say")).toContainText("Let this one go");
  for(const id of ["wait","board","pay","pole","ride"]) await tap(id);
  await expect(screen.locator(".hobby-say")).toContainText("Ring now");
  for(const id of ["ring","ride","off"]) await tap(id);
  await expect(screen.locator(".hobby-say")).toContainText("Job Center");
  const story=screen.getByRole("button",{name:"I missed my bus stop"});
  await story.scrollIntoViewIfNeeded();
  await expect(story).toBeInViewport({ratio:1});
  await story.tap();
  await expect(screen).toHaveCount(0);
});

test("start above the three stories and ride both routes by keyboard",async ({page})=>{
  expect(await routes.open(page,"fn:openTravelTraining")).toBe(true);
  const training=page.locator("dialog[open]").last();
  await training.locator("button").filter({hasText:"On the bus"}).first().press("Enter");
  const entries=training.locator(".interview-questions button");
  await expect(entries).toHaveCount(4);
  await expect(entries.first()).toContainText("Ride the bus");
  await entries.first().press("Enter");
  const screen=page.locator("dialog.ride-bus[open]"), keys=screen.locator(".hobby-keys");
  await keys.locator("summary").focus();
  if(!await keys.evaluate(k=>k.open)) await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  let secondRide=false;
  for(const id of ["watch","wait","board","pay","usual","ring","ride","off","next","watch","wait","watch","board","pay","usual","seat","ride","ride","ring","ride","off"]){
    const target=keys.locator('[data-action="'+id+'"]');
    if(!await target.evaluate(b=>b===document.activeElement)) await page.keyboard.press("Tab");
    await expect(target).toBeFocused();
    await page.keyboard.press("Enter");
    if(id==="next") secondRide=true;
    if(id==="wait" && secondRide){
      await expect(screen.locator(".hobby-say")).toContainText("You let bus 1 go.");
      await expect(keys.getByRole("button",{name:"Look for my bus"})).toBeFocused();
      await expect(screen.locator(".hobby-side p")).toHaveText("At Maple Street");
    }
    if(id==="usual" && (await screen.locator(".hobby-side h3").textContent()).includes("Route 1")) await expect(screen.locator(".hobby-say")).toContainText("Someone is sitting here");
  }
  await expect(screen.locator(".hobby-say")).toContainText("You got off at Clinic.");
});

test("the ride has a place for a wheelchair",async ({page})=>{
  await page.evaluate(()=>{ practiceAvatarProfile={...avatarKit.sanitize(globalThis.practiceAvatarProfile),mobility:"wheelchair"}; });
  expect(await routes.open(page,"tile:ride-bus")).toBe(true);
  const screen=page.locator("dialog.ride-bus[open]");
  for(const id of ["watch","wait","board","pay"]){
    await screen.locator('[data-tap="'+id+'"]').tap();
    await expect(screen.locator('.hobby-stage [data-player="true"]')).toBeVisible();
  }
  await expect(screen.locator(".hobby-stage [data-tap] text")).toHaveText(["Usual","Window","By pole"]);
  await expect(screen.locator(".hobby-say")).toHaveText("Pick a place for your chair.");
  const keys=screen.locator(".hobby-keys");
  if(!await keys.evaluate(k=>k.open)) await keys.locator("summary").click();
  await expect(screen.getByRole("button",{name:"The space by the window"})).toBeVisible();
  await expect(screen.getByRole("button",{name:/seat/i})).toHaveCount(0);
});

test("go straight to the clinic trip and keep a power chair",async({page})=>{
  await page.evaluate(()=>{practiceAvatarProfile={...avatarKit.sanitize(globalThis.practiceAvatarProfile),mobility:"power-chair"};});
  expect(await routes.open(page,"tile:ride-bus")).toBe(true);
  const d=page.locator("dialog.ride-bus[open]");
  await d.locator(".trip-rounds summary").tap();
  await d.getByRole("button",{name:/Bus 1 to Clinic/}).tap();
  await expect(d.locator(".hobby-say")).toContainText("Maple Street");
  for(const id of ["watch","board","pay"]) await d.locator('[data-tap="'+id+'"]').tap();
  await expect(d.locator(".hobby-say")).toContainText("another place for your chair");
  await expect(d.locator(".hobby-stage [data-tap] text")).toHaveText(["Taken","Window","By pole"]);
});

test("wait for another bus without losing my stop or my wheelchair",async({page})=>{
  await page.evaluate(()=>{practiceAvatarProfile={...avatarKit.sanitize(globalThis.practiceAvatarProfile),mobility:"wheelchair"};});
  expect(await routes.open(page,"tile:ride-bus")).toBe(true);
  const d=page.locator("dialog.ride-bus[open]"), words=d.locator(".hobby-say");
  /** Taps an answer in the picture. */
  const tap=id=>d.locator('[data-tap="'+id+'"]').tap();
  await tap("watch");
  await tap("wait");
  for(let i=0;i<2;i++){
    await expect(words).toHaveText("Bus 7 is here. This is your bus.");
    await tap("wait");
    await expect(words).toContainText("You let bus 7 go.");
    await expect(d.locator(".hobby-side p")).toHaveText("At Town Square");
    await expect(d.locator('[data-tap="board"],[data-tap="pay"]')).toHaveCount(0);
    await expect(d.locator('[data-player="true"]')).toBeVisible();
    await tap("watch");
  }
  await tap("board");
  await tap("pay");
  await expect(words).toHaveText("Pick a place for your chair.");
});
test("a moved stop, a 7 the other way and a dark sign still get me to Grocery Store (521–525)",async({page})=>{
  expect(await routes.open(page,"tile:ride-bus")).toBe(true);
  const d=page.locator("dialog.ride-bus[open]"), words=d.locator(".hobby-say");
  // The bell in the picture and its answer area both answer "ring". The answer area is drawn on top, so tap that one.
  const tap=id=>d.locator('[data-tap="'+id+'"]').last().tap();
  await d.locator(".trip-rounds summary").tap();
  await d.getByRole("button",{name:"Bus 7 when plans change"}).tap();
  await expect(words).toContainText("Route 7 stops at the corner today");
  await expect(d.getByRole("button",{name:"Read the sign"})).toBeVisible();
  await tap("follow");
  await tap("watch");
  await expect(words).toContainText("Its sign says Bank");
  await expect(d.locator(".hobby-stage svg").first()).toContainText("My bus: 7 · Job Center");
  await tap("board");
  await expect(words).toContainText("goes the other way");
  await tap("wait");
  await expect(words).toHaveText("Bus 7 to Job Center is here. This is your bus.");
  for(const id of ["board","pay","seat"]) await tap(id);
  await expect(words).toContainText("The sign inside is dark");
  await expect(d.locator(".hobby-stage svg").first()).toContainText("requested");
  await tap("ring");
  await expect(words).toContainText("already lit");
  await tap("ready");
  await tap("off");
  await expect(words).toHaveText("You got off at Grocery Store.");
});