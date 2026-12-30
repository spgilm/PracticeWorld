/** Visit counts: once per session, and off with the switch or Global Privacy Control. */
const {test,expect}=require("@playwright/test");
const AxeBuilder=require("@axe-core/playwright").default;
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

/** Catches the visit counts, so none is really sent. */
const capture=async page=>{ const sent=[]; await page.route("**/rest/v1/rpc/pw_bump",r=>{ sent.push(JSON.parse(r.request().postData()||"{}")); r.fulfill({status:204,body:""}); }); return sent; };
/** Makes the page think that it was put away. */
const hide=page=>page.evaluate(()=>{ Object.defineProperty(document,"visibilityState",{value:"hidden",configurable:true}); document.dispatchEvent(new Event("visibilitychange",{bubbles:true})); });

test("one count per session, with only the parts opened",async({page})=>{
  await page.addInitScript(()=>{ window.__pwCountTest=true; });
  const sent=await capture(page);
  await page.goto(url);
  await page.getByRole("button",{name:"For staff and supporters",exact:true}).click();
  await page.evaluate(()=>practiceEvents.emit("course-done",{id:"seizure"}));
  await hide(page);
  await expect.poll(()=>sent.length).toBe(1);
  // Finishing a first course also earns a sticker, which counts too.
  expect(sent[0].features.sort()).toEqual(["course","page-staff","sticker","visit"]);
  await hide(page);
  await page.waitForTimeout(300);
  expect(sent.length).toBe(1);
});

test("Don't count my visits stops it",async({page})=>{
  await page.addInitScript(()=>{ window.__pwCountTest=true; localStorage.setItem("practiceworld.no-count.v1","true"); });
  const sent=await capture(page);
  await page.goto(url);
  expect(await page.evaluate(()=>practiceSettings.list().some(s=>s.id==="no-count"&&s.label==="Don't count my visits"))).toBe(true);
  await hide(page);
  await page.waitForTimeout(300);
  expect(sent).toEqual([]);
});

test("Global Privacy Control stops it",async({page})=>{
  await page.addInitScript(()=>{ window.__pwCountTest=true; Object.defineProperty(navigator,"globalPrivacyControl",{value:true}); });
  const sent=await capture(page);
  await page.goto(url);
  await hide(page);
  await page.waitForTimeout(300);
  expect(sent).toEqual([]);
});

test("automated visits are never counted",async({page})=>{
  const sent=await capture(page);
  await page.goto(url);
  await hide(page);
  await page.waitForTimeout(300);
  expect(sent).toEqual([]);
});

test("the stats page shows totals with a table for every chart, and passes axe",async({page})=>{
  await page.route("**/rest/v1/rpc/pw_totals",r=>r.fulfill({json:[
    {day:"2026-12-20",feature:"visit",n:4},{day:"2026-12-21",feature:"visit",n:7},{day:"2026-12-21",feature:"course",n:3}]}));
  await page.goto(url+"stats.html");
  await expect(page.locator("#stats-status")).toHaveText("Counts for the last 30 days.");
  await expect(page.locator("#stats-chart rect")).toHaveCount(2);
  // Two days of data stay two narrow bars, not two giant blocks.
  const bar=await page.locator("#stats-chart rect").last().boundingBox();
  expect(bar.width).toBeLessThan(40);
  await expect(page.locator("#days-table tbody tr").first()).toHaveText("2026-12-217");
  await expect(page.locator("#features-table")).toContainText("A finished staff course");
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
});

test("the stats page says so when it can't load",async({page})=>{
  await page.route("**/rest/v1/rpc/pw_totals",r=>r.abort());
  await page.goto(url+"stats.html");
  await expect(page.locator("#stats-status")).toHaveText("The counts couldn't load right now. Check your connection and try again.");
});
