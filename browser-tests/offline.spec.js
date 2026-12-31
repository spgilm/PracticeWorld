/** Offline: after one visit, Home, stories and the Staff academy open without internet. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/**
 * Takes the internet away, or gives it back. Playwright's own switch cuts off the page and not the service worker, so a file that was
 * never saved would still arrive. Here the service worker can't reach anything either.
 */
async function internet(context,on){
  expect(context.serviceWorkers().length).toBeGreaterThan(0);
  for(const worker of context.serviceWorkers()) await worker.evaluate(on=>{ self.realFetch??=self.fetch; self.fetch=on?self.realFetch:()=>Promise.reject(new TypeError("no internet")); },on);
  await context.setOffline(!on);
}
test.beforeEach(async({page})=>{ await page.addInitScript(()=>localStorage.setItem("pw-offline-test","on")); });
/** Waits until the app is saved for use without internet. */
const ready=async page=>{
  await page.goto(url);
  await expect.poll(()=>page.evaluate(()=>practiceOffline.state()),{timeout:60000}).toBe("ready");
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
};

test("after one visit, Home, a story and the Staff academy with state rules open without internet",async({page,context})=>{
  test.setTimeout(120000);
  await ready(page);
  await internet(context,false);
  await page.reload();
  await expect(page.locator(".offline-note")).toHaveText("No internet right now. PracticeWorld still works.");
  await page.evaluate(()=>openSkillsPractice());
  await expect(page.locator("dialog[open]")).toBeVisible();
  await page.evaluate(()=>{ document.querySelectorAll("dialog[open]").forEach(d=>d.close()); return openStaffAcademy(); });
  const academy=page.locator("dialog.staff-academy[open], dialog[open]").last();
  await expect(academy.getByRole("heading").first()).toBeVisible();
  expect(await page.evaluate(()=>practiceLoader.loadScript("src/states/WY.js").then(()=>true,()=>false))).toBe(true);
  await internet(context,true);
  await expect(page.locator(".offline-note")).toHaveCount(0);
});

test("without internet every part still loads, and a story goes on to what happens next",async({page,context})=>{
  test.setTimeout(150000);
  await ready(page);
  await internet(context,false);
  await page.reload();
  /** Loads every group of files with the connection off and lists the ones that failed. */
  const failed=await page.evaluate(async()=>{
    const out=[];
    for(const [name,files] of Object.entries(practiceLoader.lazy)){
      if(files.some(f=>/dialogue-(clips|extra)-/.test(f))) continue;
      await practiceLoader.loadGroup(name).catch(e=>out.push(name+": "+e.message));
    }
    return out;
  });
  expect(failed).toEqual([]);
  await page.evaluate(()=>openScenarioFollowup(scenarioDepth.pilotIds[0]));
  await expect(page.locator("dialog[open]").last()).toBeVisible();
  await internet(context,true);
});

test("voices download on request, show as saved, load offline and can be removed",async({page,context})=>{
  test.setTimeout(120000);
  await ready(page);
  await page.evaluate(()=>openOffline());
  const dialog=page.getByRole("dialog",{name:"Use without internet"});
  await expect(dialog).toContainText("Voices are not saved yet.");
  await dialog.getByRole("button",{name:"Download voices for offline"}).click();
  await expect(dialog).toContainText("Voices are saved on this device.",{timeout:60000});
  await internet(context,false);
  await page.reload();
  expect(await page.evaluate(()=>practiceLoader.loadScript(practiceLoader.lazy.dialogue[3]).then(()=>true,()=>false))).toBe(true);
  await internet(context,true);
  await page.evaluate(()=>openOffline());
  await dialog.getByRole("button",{name:"Remove saved voices"}).click();
  await expect(dialog).toContainText("Voices are not saved yet.");
});

test("someone who loses the internet before everything is saved isn't told that everything works",async({page,context})=>{
  test.setTimeout(120000);
  await ready(page);
  // As if the visit had ended before the garden was saved.
  await page.evaluate(async()=>{ const c=await caches.open("practiceworld-offline-v2"); await c.delete("src/bundles/garden.js"); await c.put("offline-done.json",new Response('{"whole":false}')); });
  // The browser has a memory of its own, too.
  await (await context.newCDPSession(page)).send("Network.clearBrowserCache");
  await internet(context,false); await page.reload();
  await expect(page.locator(".offline-note")).toHaveText("No internet right now. What is saved on this device still opens.");
  await page.evaluate(()=>openOffline()); const d=page.getByRole("dialog",{name:"Use without internet"});
  await expect(d).toContainText("Some activities aren't saved yet"); await expect(d.getByRole("button",{name:"Save every activity now"})).toBeHidden();
  await page.evaluate(()=>document.querySelector("dialog[open]").close()); await page.evaluate(()=>{ openMyGarden(); });
  const note=page.getByRole("complementary",{name:"That could not load"}); await expect(note).toContainText("this isn’t saved on this device yet"); await note.getByRole("button",{name:"Not now"}).click();
  // Back online, the rest is saved by itself.
  await internet(context,true); await page.evaluate(()=>openOffline()); await expect(d).toContainText("Every activity opens without internet.",{timeout:60000});
});

/** Takes files of a group out of the saved copy, as a browser does when it is short of room. */
const lose=(page,...groups)=>page.evaluate(async groups=>{ const c=await caches.open("practiceworld-offline-v2"); for(const g of groups) await c.delete("src/bundles/"+g+".js"); },groups);
test("check one activity, save it before the rest, and open it without internet (961, 962, 980)",async({page,context})=>{
  test.setTimeout(120000); await ready(page); await lose(page,"smokeAlarm","garden");
  await page.evaluate(()=>openOffline()); const d=page.getByRole("dialog",{name:"Use without internet"});
  await expect(d).toContainText("2 files are gone."); await expect(d.locator(".offline-gone")).toContainText("The smoke alarm");
  await d.getByLabel("Another activity").selectOption("smoke-alarm"); await expect(d).toContainText("The smoke alarm: part of it is saved.");
  await d.getByRole("button",{name:"Save it first"}).click(); await expect(d).toContainText("The smoke alarm: ready to use without internet.");
  await d.getByLabel("Another activity").selectOption("my-garden"); await expect(d.getByRole("button",{name:"Save it first"})).toBeVisible();
  await (await context.newCDPSession(page)).send("Network.clearBrowserCache"); await internet(context,false); await page.reload();
  await page.evaluate(()=>{ openSmokeAlarm(); }); await expect(page.getByRole("dialog",{name:"The smoke alarm"})).toBeVisible(); await page.keyboard.press("Escape");
  // The garden isn't here. Something else from the same page is, and it opens only when someone presses it (968).
  await page.evaluate(()=>{ playCorner.tiles.find(t=>t.id==="my-garden").open(); });
  const note=page.getByRole("complementary",{name:"That could not load"}); await expect(note).toContainText("My garden isn’t saved on this device yet."); await expect(note).toContainText("This one is saved on this device:"); await expect(page.locator("dialog[open]")).toHaveCount(0);
  await note.getByRole("button").last().click(); await expect(page.locator("dialog[open], .cafe-play").first()).toBeVisible(); await expect(note).toHaveCount(0);
  await internet(context,true);
});
test("a download that may not fit asks first and offers something smaller (964)",async({page})=>{
  test.setTimeout(120000); await ready(page); await lose(page,"garden","paint");
  await page.evaluate(()=>{ navigator.storage.estimate=async()=>({quota:1000,usage:900}); }); await page.evaluate(()=>openOffline());
  const d=page.getByRole("dialog",{name:"Use without internet"}); await d.getByRole("button",{name:"Save what is missing"}).click(); await expect(d.locator(".offline-ask").first()).toContainText("This needs about"); await expect(d.getByRole("button",{name:"Save it anyway"})).toHaveCount(0);
  await d.getByRole("button",{name:"Cancel"}).click(); await expect(d).toContainText("2 files are gone.");
  await page.evaluate(()=>{ navigator.storage.estimate=async()=>({}); }); await d.getByRole("button",{name:"Save what is missing"}).click(); await expect(d).toContainText("doesn’t say how much room is left"); await d.getByRole("button",{name:"Save it anyway"}).click();
  await expect(d).toContainText("Every activity opens without internet.",{timeout:60000});
});
test("without internet, each story says whether its words are here (971)",async({page,context})=>{
  test.setTimeout(120000); await ready(page); await page.evaluate(async()=>{ const c=await caches.open("practiceworld-offline-v2"); await c.delete("src/bundles/stories/health.js"); });
  await (await context.newCDPSession(page)).send("Network.clearBrowserCache"); await internet(context,false); await page.reload();
  await page.evaluate(()=>openSkillsPractice("health")); const d=page.locator("dialog.skills-practice"); await expect(d.locator(".lesson-entry small",{hasText:"Needs internet"}).first()).toBeVisible();
  await page.keyboard.press("Escape"); await page.evaluate(()=>openSkillsPractice("work")); await expect(d.locator(".lesson-entry small",{hasText:"Ready without internet"}).first()).toBeVisible(); await expect(d.locator(".lesson-entry small",{hasText:"Needs internet"})).toHaveCount(0);
  await page.keyboard.press("Escape"); await page.evaluate(()=>openChapters()); await expect(page.locator(".chapter-list button small").first()).toHaveText("Ready without internet"); await internet(context,true);
});
