/** The About page clips: late loading, one at a time, Pause by keyboard and less motion. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/about.html";
/** How many clips are playing. */
const playing=page=>page.evaluate(()=>[...document.querySelectorAll(".clip video")].filter(v=>!v.paused&&!v.ended).length);

test("clips load late, play one at a time, and Pause works with the keyboard",async({page})=>{
  const asked=[]; page.on("request",r=>{ if(/clip-/.test(r.url())) asked.push(r.url()); });
  await page.goto(url);
  await expect(page.locator(".clip")).toHaveCount(6);
  expect(asked.filter(u=>/mp4|webm/.test(u))).toEqual([]);
  await page.locator(".clips").scrollIntoViewIfNeeded();
  await page.locator(".clip").first().locator("video").evaluate(v=>v.scrollIntoView({block:"center"}));
  await expect.poll(()=>playing(page)).toBe(1);
  const button=page.locator(".clip .clip-button",{hasText:"Pause"}).first();
  await button.focus();
  await page.keyboard.press("Enter");
  await expect.poll(()=>playing(page)).toBe(0);
  // After someone presses Pause, nothing starts by itself again.
  await page.locator(".clip").last().locator("video").evaluate(v=>v.scrollIntoView({block:"center"}));
  await page.waitForTimeout(700);
  expect(await playing(page)).toBe(0);
  await page.locator(".clip").last().locator(".clip-button").focus();
  await page.keyboard.press("Space");
  await expect.poll(()=>playing(page)).toBe(1);
});

test("with less motion, no clip starts by itself, but Play still works",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto(url);
  const first=page.locator(".clip").first();
  await first.locator("video").evaluate(v=>v.scrollIntoView({block:"center"}));
  await page.waitForTimeout(900);
  expect(await playing(page)).toBe(0);
  await first.getByRole("button",{name:"Play: A story with choices"}).click();
  await expect.poll(()=>playing(page)).toBe(1);
  await expect(first.locator(".clip-button")).toHaveText("Pause");
});
