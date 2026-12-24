const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:1024,height:768}});
const url="http://127.0.0.1:8000/";
// A 4 times slower processor stands in for an older Chromebook or tablet (roadmap item 95).
// The budgets leave room for a busy Actions runner. They catch a big step backwards, not small changes.
// First measured on December 21, 2026: Home 699 ms, activity 48 ms, longest task 145 ms, nothing long while idle.
const HOME_MS=3000, OPEN_MS=600, TASK_MS=500, IDLE_MS=200;

test("Home and an activity open in time on a slow device",async({page})=>{
  test.setTimeout(120000);
  const client=await page.context().newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate",{rate:4});
  await page.addInitScript(()=>{ globalThis.longTasks=[]; new PerformanceObserver(list=>{ for(const e of list.getEntries()) globalThis.longTasks.push([Math.round(e.startTime),Math.round(e.duration)]); }).observe({type:"longtask",buffered:true}); });
  await page.goto(url,{waitUntil:"commit"});
  // The menu is in the page itself. The first picture is drawn by the app.
  await page.locator("#screen .page-tile").first().waitFor();
  const home=await page.evaluate(()=>Math.round(performance.now()));
  await page.waitForTimeout(1500);
  const settled=await page.evaluate(()=>Math.round(performance.now()));
  await page.waitForTimeout(3000);
  const idle=await page.evaluate(from=>Math.max(0,...globalThis.longTasks.filter(([at])=>at>from).map(([,ms])=>ms)),settled);
  const opening=await page.evaluate(async()=>{ const from=performance.now(); openMemoryGame(); await new Promise(done=>requestAnimationFrame(()=>setTimeout(done))); return Math.round(performance.now()-from); });
  const all=await page.evaluate(()=>globalThis.longTasks);
  console.log("performance: Home "+home+" ms, activity "+opening+" ms, longest idle task "+idle+" ms, tasks "+JSON.stringify(all.slice(0,12)));
  expect(home).toBeLessThan(HOME_MS);
  expect(opening).toBeLessThan(OPEN_MS);
  expect(idle).toBeLessThan(IDLE_MS);
  expect(Math.max(0,...all.map(([,ms])=>ms))).toBeLessThan(TASK_MS);
});
