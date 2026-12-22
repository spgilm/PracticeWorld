/** Find something, "Do it again" and the calmer Home (roadmap items 102 and 104). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("slash opens search, and Enter opens the best match",async({page})=>{
  await page.goto(url);
  await page.locator("#screen-title").focus();
  await page.keyboard.press("/");
  const dialog=page.getByRole("dialog",{name:"Find something"}), box=dialog.getByRole("searchbox");
  await expect(box).toBeFocused();
  await page.keyboard.type("hot pan");
  await expect(dialog.getByRole("status").first()).toHaveText(/match/);
  await expect(dialog.locator(".find-result").first()).toHaveText("A hot pan");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog",{name:"Work and community practice"})).toContainText("A hot pan");
});

test("results are grouped, show five at a time and open the right screen",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await page.getByRole("button",{name:"Find something",exact:true}).click();
  const dialog=page.getByRole("dialog",{name:"Find something"});
  await dialog.getByRole("button",{name:"Work",exact:true}).click();
  const stories=dialog.locator("section",{has:page.getByRole("heading",{name:"Practice stories"})});
  await expect(stories.locator(".find-result")).toHaveCount(5);
  await stories.getByRole("button",{name:/^Show \d+ more: Practice stories$/}).click();
  expect(await stories.locator(".find-result").count()).toBeGreaterThan(5);
  await dialog.getByRole("searchbox").fill("pharmacy");
  await dialog.locator('[data-find="place:pharmacy"]').click();
  await expect(page.getByRole("dialog",{name:"Pharmacy"})).toBeVisible();
});

test("a setting opens Play preferences at that setting, and nonsense says so",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openSearch("zzzz"));
  const dialog=page.getByRole("dialog",{name:"Find something"});
  await expect(dialog.getByRole("status").first()).toContainText("Nothing matched");
  await dialog.getByRole("searchbox").fill("fewer pictures");
  await dialog.locator('[data-find="setting:Fewer pictures"]').click();
  await expect(page.locator("#play-preferences").getByRole("checkbox",{name:"Fewer pictures"})).toBeFocused();
});

test("every kind of result opens something",async({page})=>{
  test.setTimeout(90000);
  await page.goto(url);
  const wrong=await page.evaluate(async()=>{
    await practiceLoader.loadGroup("search");
    const bad=[], first=new Map();
    for(const e of searchEntries()) if(!first.has(e.type)) first.set(e.type,e);
    for(const e of first.values()){
      document.querySelectorAll("dialog[open]").forEach(d=>d.close()); document.getElementById("home").click();
      const before=document.getElementById("screen-title").textContent;
      try { await searchKinds[e.type][1](e.id); await new Promise(r=>setTimeout(r,120)); } catch(error){ bad.push(e.type+": "+error.message); continue; }
      if(!document.querySelector("dialog[open]")&&document.activeElement.id!=="large"&&document.getElementById("screen-title").textContent===before) bad.push(e.type+":"+e.id+" opened nothing");
    }
    return bad;
  });
  expect(wrong).toEqual([]);
});

test("what was practiced last is on Home, ready to do again",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await expect(page.locator(".recent-row")).toHaveCount(0);
  await page.evaluate(()=>{ practiceEvents.emit("story-ended",{id:"skill-first-day",group:"work"}); practiceEvents.emit("game-tried",{id:"memory"}); practiceEvents.emit("place-visited",{id:"pharmacy"}); home(); });
  const row=page.getByRole("region",{name:"Do it again"});
  await expect(row.getByRole("button")).toHaveText(["Pharmacy","Memory match","My first day at work"]);
  // The picture, the Now card and this row fit in two phone screens.
  expect(await row.evaluate(n=>n.getBoundingClientRect().bottom+scrollY)).toBeLessThan(844*2);
  await row.getByRole("button",{name:"Memory match"}).click();
  await expect(page.getByRole("dialog",{name:"Memory match"})).toBeVisible();
});

test("on a phone the header is one row, and Home leaves out buttons that do nothing there",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  expect((await page.locator("body>header").boundingBox()).height).toBeLessThan(100);
  await expect(page.getByRole("link",{name:"PracticeWorld"}).first()).toBeVisible();
  await expect(page.locator("#pause")).toBeHidden();
  await page.getByRole("button",{name:"My day",exact:true}).click();
  await expect(page.locator("#home")).toBeVisible();
  await page.locator("#home").click();
  await expect(page.locator("#home")).toBeHidden();
});
