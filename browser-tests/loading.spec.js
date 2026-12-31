/** What happens between a tap and the moment something is on the screen, when the internet is slow or gone (src/doors.js). */
const {test,expect}=require("@playwright/test");
const {lazy}=require("../src/loader.js"), url="http://127.0.0.1:8000/";
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},serviceWorkers:"block"});
/** The joined file of a group and its separate ones. */
const filesOf=group=>address=>["src/bundles/"+group+".js",...lazy[group]].some(f=>address.pathname.endsWith("/"+f));
/** Holds the files of a group back until `send` is called. */
async function hold(page,group){ let send; const wait=new Promise(done=>{ send=done; }); await page.route(filesOf(group),async r=>{ await wait; await r.continue().catch(()=>{}); }); return send; }

test("the last picture someone picks is the one that opens",async({page})=>{
  const send=await hold(page,"townWalk"); await page.goto(url); await page.evaluate(()=>mainPages.show("at-home")); await page.locator(".page-more summary").click();
  await page.locator('[data-tile="daily-laundry"]').click(); await page.locator('[data-tile="daily-tidy"]').click();
  await expect(page.locator(".loading-note")).toHaveCount(1); send();
  await expect(page.locator("#screen-title")).toHaveText("Tidy the room"); await expect(page.locator(".loading-note")).toHaveCount(0);
});
test("going Home while something loads means staying Home",async({page})=>{
  const send=await hold(page,"games"); await page.goto(url); await page.evaluate(()=>mainPages.show("games")); await page.evaluate(()=>{ openMemoryGame(); });
  await page.locator('.main-menu [data-page="home"]').click(); send(); await expect.poll(()=>page.evaluate(()=>practiceLoader.ready("games"))).toBe(true);
  await page.waitForTimeout(200); await expect(page.locator("dialog[open]")).toHaveCount(0); await expect(page.locator("#screen-title")).toHaveText("Home");
});
test("Stop ends the wait, and the keyboard is back where it was",async({page})=>{
  const send=await hold(page,"fishing"); await page.goto(url); await page.evaluate(()=>mainPages.show("play"));
  const tile=page.locator("#screen .page-tile").first(); await tile.focus(); await page.evaluate(()=>{ openFishing(); });
  const note=page.locator(".loading-note"); await expect(note).toContainText("Opening…"); await note.getByRole("button",{name:"Stop"}).click();
  await expect(note).toHaveCount(0); await expect(tile).toBeFocused(); send(); await expect.poll(()=>page.evaluate(()=>practiceLoader.ready("fishing"))).toBe(true); await page.waitForTimeout(200); await expect(page.locator("dialog[open]")).toHaveCount(0);
});
test("a game that didn't open isn't in the history or the sticker book",async({page})=>{
  const block=filesOf("snacks"); await page.route(block,r=>r.abort()); await page.goto(url);
  await page.evaluate(()=>{ globalThis.told=[]; practiceEvents.on("*",(d,type)=>told.push(type+" "+d.id)); return launchPractice("snack"); });
  const note=page.getByRole("complementary",{name:"That could not load"}); await expect(note).toBeVisible(); expect(await page.evaluate(()=>told)).toEqual([]); expect(await page.evaluate(()=>mode)).toBe("home");
  await page.unroute(block); await note.getByRole("button",{name:"Try again"}).click(); await expect(page.locator(".cafe-play")).toBeVisible();
  expect(await page.evaluate(()=>told.filter(x=>x==="game-tried snack").length)).toBe(1);
});
test("the journal shows what it can, and says what is waiting",async({page})=>{
  await page.route("**/bundles/stories/health.js",r=>r.abort()); await page.goto(url);
  await page.evaluate(()=>practiceLoader.loadGroup("stories"));
  const health=await page.evaluate(()=>{ const day="2026-12-20", line=g=>{ const s=jobCommunity.stories.find(x=>x.group===g); return {day,id:s.id,end:storyPacks.brief(s).ends[0]}; }; const days=[line("health"),line("work")]; storyJournal.keep({on:true,days}); days.forEach(d=>storyEndings.add(d.id,d.end)); return storyJournal.load().days.length; }); expect(health).toBe(2);
  await page.evaluate(()=>openSkillsPractice("work")); const d=page.locator("dialog.skills-practice"); await d.getByRole("button",{name:"My stories",exact:true}).click();
  await expect(d.locator(".journal-hidden")).toHaveText("1 line is saved, but can’t show right now. The story didn’t load."); await expect(d.getByRole("button",{name:/^Delete this line/})).toHaveCount(1);
});

test("a page that was left open gets the newest version when someone comes back to Home, never in the middle of something",async({page})=>{
  const old="a".repeat(40), newer="b".repeat(40);
  await page.clock.install();
  await page.goto(url);
  await page.locator("#screen .page-tile").first().waitFor();
  // Search is here before the pretend version is set, because a version says where the rest of the app comes from.
  await page.evaluate(()=>openSearch()); await expect(page.locator("dialog[open]")).toBeVisible();
  await page.evaluate(()=>document.querySelector("dialog[open]").close());
  /** Leaves the page for some minutes, or comes back to it. */
  const away=async minutes=>{
    await page.evaluate(()=>{ Object.defineProperty(document,"hidden",{configurable:true,get:()=>globalThis.isAway}); globalThis.isAway=true; document.dispatchEvent(new Event("visibilitychange")); });
    await page.clock.fastForward(minutes*60000);
    await page.evaluate(()=>{ globalThis.isAway=false; document.dispatchEvent(new Event("visibilitychange")); });
  };
  await page.route("**/src/build-info.js",route=>route.fulfill({contentType:"text/javascript",body:'globalThis.practiceBuild={commit:"'+newer+'"};'}));
  // `stillHere` is gone once the page has opened again.
  await page.evaluate(commit=>{ globalThis.practiceBuild={...globalThis.practiceBuild,commit}; globalThis.stillHere=true; },old);
  await away(5);
  await page.waitForTimeout(300);
  expect(await page.evaluate(()=>globalThis.stillHere),"a short break changes nothing").toBe(true);
  await page.evaluate(()=>openSearch());
  await expect(page.locator("dialog[open]")).toBeVisible();
  const asked=page.waitForResponse("**/src/build-info.js");
  await away(30); await asked;
  await page.waitForTimeout(300);
  expect(await page.evaluate(()=>globalThis.stillHere),"an open window stays").toBe(true);
  await page.evaluate(()=>document.querySelector("dialog[open]").close());
  await away(30);
  await expect.poll(()=>page.evaluate(()=>globalThis.stillHere===undefined).catch(()=>false)).toBe(true);
  await expect(page.locator("#screen .page-tile").first()).toBeVisible();
});
