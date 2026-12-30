/** The town to walk in, cooking and the older staff screens come when someone opens one of them (group "townWalk" in src/loader.js). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},serviceWorkers:"block"});
const {lazy}=require("../src/loader.js"), url="http://127.0.0.1:8000/";
/** The joined file and the separate ones, from here or from the CDN. */
const files=address=>["src/bundles/townWalk.js",...lazy.townWalk].some(f=>address.pathname.endsWith("/"+f));
/** Writes down each time the town walk is downloaded. */
const asks=page=>{ const list=[]; page.on("request",r=>{ if(/townWalk\.js/.test(r.url())) list.push(r.url()); }); return list; };

test("Home doesn't bring the town, See more on the Town page gets it ready, and a tap opens it",async({page})=>{
  const errors=[], asked=asks(page); page.on("pageerror",e=>errors.push(e.message));
  await page.goto(url); await expect(page.locator("#screen .page-tile").first()).toBeVisible(); expect(asked).toEqual([]);
  await page.evaluate(()=>mainPages.show("town")); await page.waitForTimeout(300); expect(asked).toEqual([]);
  // The town to walk in is under See more, so that is when it gets ready.
  await page.locator(".page-more>summary").click(); await expect.poll(()=>asked.length).toBeGreaterThan(0);
  expect(await page.evaluate(()=>practiceLoader.ready("townWalk"))).toBe(false);
  await page.evaluate(()=>openTownWalk()); await expect(page.locator(".explore-where")).toHaveText(/^You are at/);
  // Pause and Back work on a screen that came later, as on any other.
  await page.locator("#pause").click(); await page.getByRole("button",{name:"Resume exploration"}).click(); await expect(page.locator(".explore-where")).toBeVisible();
  await page.locator("#back-page").click(); await expect(page.locator("#screen .page-tile").first()).toBeVisible();
  expect(errors).toEqual([]);
});
test("someone who leaves the café before the town is here still gets back to it",async({page})=>{
  await page.goto(url); await page.evaluate(()=>launchPractice("snack")); expect(await page.evaluate(()=>practiceLoader.ready("townWalk"))).toBe(false);
  await page.evaluate(()=>{ mode="learner-hub"; render(); focusTitle(); });
  await expect(page.locator("#screen-title")).toHaveText("Where would you like to go?"); await expect(page.locator("#screen-title")).toBeFocused();
});
test("without a connection, a melody stays where it is, and trying again goes to the town",async({page})=>{
  await page.route(files,r=>r.abort()); await page.goto(url); await page.evaluate(()=>openRecreation("music"));
  /** How many notes have been played. */
  const melody=()=>page.evaluate(()=>rec.music.length); await page.locator(".recreation-scene, .play-board").first().waitFor();
  await page.locator(".play-board button").first().click(); await expect.poll(melody).toBeGreaterThan(0); const before=await melody();
  await page.getByRole("button",{name:/^Return to town/}).first().click();
  const note=page.getByRole("complementary",{name:"That could not load"}); await expect(note).toBeVisible();
  // The hobby is still there and still works. It used to be gone, with the melody.
  expect(await melody()).toBe(before); expect(await page.evaluate(()=>mode)).toBe("recreation"); await expect(page.locator(".play-board button").first()).toBeVisible();
  await page.locator("#pause").click(); await expect(page.getByRole("button",{name:"Resume recreation"})).toBeVisible(); await page.getByRole("button",{name:"Resume recreation"}).click(); expect(await melody()).toBe(before);
  await page.unroute(files); await note.getByRole("button",{name:"Try again"}).click();
  await expect(page.locator(".explore-where")).toBeVisible(); await expect(note).toHaveCount(0);
});
test("going somewhere else while the town loads isn't undone when it arrives",async({page})=>{
  let send; const wait=new Promise(done=>{ send=done; });
  await page.route(files,async r=>{ await wait; await r.continue(); }); await page.goto(url); await page.evaluate(()=>openRecreation("transit"));
  await page.getByRole("button",{name:/^Return to town/}).first().click(); await page.evaluate(()=>mainPages.show("play")); send();
  await expect.poll(()=>page.evaluate(()=>practiceLoader.ready("townWalk"))).toBe(true);
  await expect(page.locator('.main-menu [data-page="play"]')).toHaveAttribute("aria-current","page"); await expect(page.locator(".explore-where")).toHaveCount(0);
});
