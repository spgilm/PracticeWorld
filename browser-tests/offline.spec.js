const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
// Without this, "offline" cuts off the page but not the service worker, and nothing here would prove anything.
const REAL="PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS";
test.beforeAll(()=>{ process.env[REAL]="1"; }); test.afterAll(()=>{ delete process.env[REAL]; });
test.beforeEach(async({page})=>{ await page.addInitScript(()=>localStorage.setItem("pw-offline-test","on")); });
const ready=async page=>{
  await page.goto(url);
  await expect.poll(()=>page.evaluate(()=>practiceOffline.state()),{timeout:60000}).toBe("ready");
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
};

test("after one visit, Home, a story and the Staff academy with state rules open without internet",async({page,context})=>{
  test.setTimeout(120000);
  await ready(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".offline-note")).toHaveText("No internet right now. PracticeWorld still works.");
  await page.evaluate(()=>openSkillsPractice());
  await expect(page.locator("dialog[open]")).toBeVisible();
  await page.evaluate(()=>{ document.querySelectorAll("dialog[open]").forEach(d=>d.close()); return openStaffAcademy(); });
  const academy=page.locator("dialog.staff-academy[open], dialog[open]").last();
  await expect(academy.getByRole("heading").first()).toBeVisible();
  expect(await page.evaluate(()=>practiceLoader.loadScript("src/states/WY.js").then(()=>true,()=>false))).toBe(true);
  await context.setOffline(false);
  await expect(page.locator(".offline-note")).toHaveCount(0);
});

test("without internet every part still loads, and a story goes on to what happens next",async({page,context})=>{
  test.setTimeout(150000);
  await ready(page);
  await context.setOffline(true);
  await page.reload();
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
  await context.setOffline(false);
});

test("voices download on request, show as saved, load offline and can be removed",async({page,context})=>{
  test.setTimeout(120000);
  await ready(page);
  await page.evaluate(()=>openOffline());
  const dialog=page.getByRole("dialog",{name:"Use without internet"});
  await expect(dialog).toContainText("Voices are not saved yet.");
  await dialog.getByRole("button",{name:"Download voices for offline"}).click();
  await expect(dialog).toContainText("Voices are saved on this device.",{timeout:60000});
  await context.setOffline(true);
  await page.reload();
  expect(await page.evaluate(()=>practiceLoader.loadScript(practiceLoader.lazy.dialogue[3]).then(()=>true,()=>false))).toBe(true);
  await context.setOffline(false);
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
  await context.setOffline(true); await page.reload();
  await expect(page.locator(".offline-note")).toHaveText("No internet right now. What is saved on this device still opens.");
  await page.evaluate(()=>openOffline()); const d=page.getByRole("dialog",{name:"Use without internet"});
  await expect(d).toContainText("Some activities aren't saved yet"); await expect(d.getByRole("button",{name:"Save every activity now"})).toBeHidden();
  await page.evaluate(()=>document.querySelector("dialog[open]").close()); await page.evaluate(()=>{ openMyGarden(); });
  const note=page.getByRole("complementary",{name:"That could not load"}); await expect(note).toContainText("this isn’t saved on this device yet"); await note.getByRole("button",{name:"Not now"}).click();
  // Back online, the rest is saved by itself.
  await context.setOffline(false); await page.evaluate(()=>openOffline()); await expect(d).toContainText("Every activity opens without internet.",{timeout:60000});
});
