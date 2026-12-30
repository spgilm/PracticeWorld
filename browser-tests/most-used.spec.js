/** What someone uses most comes first, from the next time the app is opened. Nothing moves while it is in use. */
const {test,expect}=require("@playwright/test");
const {openSettings,seeMore}=require("./frame-kit.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Opens a page from the menu. */
const menu=(page,key)=>page.locator('.main-menu [data-page="'+key+'"]').click();
/** The tiles on the page, in order. */
const shown=page=>page.locator("#screen .page-tile").evaluateAll(list=>list.map(b=>b.dataset.tile));
/** Presses one tile. */
const press=(page,id)=>page.locator('#screen .page-tile[data-tile="'+id+'"]').click();

test("an activity someone keeps opening comes first the next time, and not before",async({page})=>{
  await page.goto(url);
  await menu(page,"play"); await press(page,"games");
  const usual=await shown(page);
  expect(usual).toHaveLength(4);
  expect(usual).not.toContain("words");
  await seeMore(page);
  for(let i=0;i<3;i++){ await press(page,"words"); await page.locator("dialog[open]").waitFor(); await page.keyboard.press("Escape"); await expect(page.locator("dialog[open]")).toHaveCount(0); }
  // Still where it was.
  await menu(page,"play"); await press(page,"games");
  expect(await shown(page)).toEqual(usual);
  await page.reload();
  await expect(page.locator("#screen .page-tile").first()).toHaveAttribute("data-tile","words");
  expect((await shown(page)).slice(1,3)).toEqual(["practice","play"]);
  await menu(page,"play"); await press(page,"games");
  expect(await shown(page)).toEqual(["words",...usual.slice(0,3)]);
  // What made room is the first thing under See more.
  await seeMore(page);
  expect((await shown(page))[4]).toBe(usual[3]);
});

test("a part of life that gets used moves up, and its stories say what they are about on Home",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ for(const id of ["stories-rights","stories-rights","stories-rights","memory","memory"]) myUse.note(id); });
  await page.reload();
  await expect(page.locator("#screen .page-tile").first()).toHaveText("My rights: Stories");
  await menu(page,"practice");
  expect((await shown(page))[0]).toBe("rights");
});

test("the setting puts the usual order back",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ for(let i=0;i<3;i++) myUse.note("golf"); });
  await page.reload();
  await expect(page.locator("#screen .page-tile").first()).toHaveAttribute("data-tile","golf");
  await openSettings(page);
  await page.getByLabel("Put what I use most first",{exact:true}).uncheck();
  await page.keyboard.press("Escape");
  expect(await shown(page)).toEqual(["practice","play","town","pick-for-me"]);
});
