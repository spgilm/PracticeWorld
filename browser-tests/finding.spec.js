/** Finding the right activity (roadmap items 821–840): helpers in Find something, the way through the menu, and Help with this page. */
const {test,expect}=require("@playwright/test"), AxeBuilder=require("@axe-core/playwright").default;
const {seeMore}=require("./frame-kit.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Opens Find something, maybe with words in it. */
const search=async(page,text="")=>{ await page.goto(url); await page.evaluate(t=>openSearch(t),text); const box=page.getByRole("dialog",{name:"Find something"}); await expect(box.getByRole("searchbox")).toBeVisible(); return box; };
/** A button by its whole name. */
const named=(root,name)=>root.getByRole("button",{name,exact:true});
/** The tiles on the page that can be seen, in order. */
const shown=page=>page.locator("#screen .page-tile:visible").evaluateAll(list=>list.map(b=>b.dataset.tile));
/** Opens Help with this page from See more. */
const pageHelp=async page=>{ await seeMore(page); await named(page.locator("#screen"),"Help with this page").click(); const box=page.getByRole("dialog",{name:"Help with this page"}); await expect(box.locator(".goal-tile")).toHaveCount(4); return box; };
/** Nothing is wrong for a screen reader, and nothing spills to the side. */
const fine=async(page,box)=>{ const r=await new AxeBuilder({page}).include(box).analyze(); expect(r.violations.map(v=>v.id+" "+v.nodes[0].target)).toEqual([]); expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true); };

test("one word with three meanings: picking one brings it to the top and keeps the rest",async({page})=>{
  const box=await search(page,"locked out"), results=box.locator(".find-result"), before=await results.count();
  await expect(box.getByText("Locked out of what?")).toBeVisible();
  await named(box,"A door").click();
  await expect(results.first()).toHaveText("I lost my keys");
  expect(await results.count()).toBeGreaterThanOrEqual(before);
  await expect(named(box,"A door")).toHaveAttribute("aria-pressed","true");
  await fine(page,"dialog.find-anything");
  await named(box,"A door").click();
  await expect(named(box,"A door")).toHaveAttribute("aria-pressed","false");
});

test("a moment inside a trip opens at that moment, or the whole outing from its start",async({page})=>{
  let box=await search(page,"covered lift");
  await box.locator('[data-find="moment:pool-day/2"]').click();
  let pool=page.getByRole("dialog",{name:"A day at the pool"});
  await expect(pool.locator(".hobby-side h3")).toContainText("3 of 3");
  await pool.getByRole("button",{name:/^Close/}).first().click();
  // Closing it comes back to what was found, on the result that was opened.
  box=page.getByRole("dialog",{name:"Find something"});
  await expect(box.getByRole("searchbox")).toHaveValue("covered lift");
  await expect(box.locator('[data-find="moment:pool-day/2"]')).toBeFocused();
  await named(box,"Start from the beginning: A day at the pool").click();
  pool=page.getByRole("dialog",{name:"A day at the pool"});
  await expect(pool.locator(".hobby-side h3")).toContainText("1 of 3");
});

test("things to do or stories, and back to everything",async({page})=>{
  const box=await search(page,"bus"), count=box.locator(".find-count"), all=await count.textContent();
  await named(box,"Stories").click();
  await expect(named(box,"Stories")).toHaveAttribute("aria-pressed","true");
  expect(await box.locator(".find-results h3").allTextContents()).toEqual(["Practice stories"]);
  await named(box,"Things to do").click();
  await expect(box.getByRole("heading",{name:"Practice stories"})).toHaveCount(0);
  await named(box,"Everything").click();
  await expect(count).toHaveText(all);
  await expect(box.getByRole("searchbox")).toHaveValue("bus");
});

test("someone's face finds what they are in, and what they are only talked about in is apart",async({page})=>{
  const box=await search(page);
  await named(box,"Look for a person").click();
  await expect(box.locator(".find-pick")).toHaveCount(8);
  await fine(page,"dialog.find-anything");
  await named(box,"Nia").click();
  await expect(box.locator('[data-find="tile:pool-day"],[data-find="skill:pool-day"]').or(named(box,/^Show \d+ more: Games and hobbies$/)).first()).toBeVisible();
  await expect(box.getByRole("heading",{name:"Only talked about"})).toBeVisible();
  await named(box,"Take away Nia").click();
  await expect(named(box,"Look for a person")).toBeVisible();
});

test("closing an activity comes back to the same result in an open group, and Find keeps the way back",async({page})=>{
  const box=await search(page,"work"), stories=box.locator("section",{has:page.getByRole("heading",{name:"Practice stories"})});
  await stories.getByRole("button",{name:/^Show \d+ more/}).click();
  const eighth=stories.locator(".find-result").nth(7), key=await eighth.getAttribute("data-find");
  await eighth.click();
  const story=page.getByRole("dialog",{name:"Work and community practice"});
  await expect(story).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator('dialog.find-anything [data-find="'+key+'"]')).toBeFocused();
  await expect(page.locator('dialog.find-anything [data-find="'+key+'"]')).toBeInViewport();
  expect(await stories.locator(".find-result").count()).toBeGreaterThan(7);
  // Closing the search is the end of it. The next search starts empty, with a way back to these results.
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.getByRole("button",{name:"Find something",exact:true}).click();
  await expect(box.getByRole("searchbox")).toHaveValue("");
  await named(box,"Back to what I found: work").click();
  await expect(box.locator('[data-find="'+key+'"]')).toBeFocused();
});

test("a search made of pictures: add one, take one away, and a way on when they have nothing together",async({page})=>{
  const box=await search(page);
  await named(box,"Bus").click();
  await expect(box.locator(".find-count")).toHaveText(/^\d+ matches$/);
  const bus=await box.locator(".find-count").textContent();
  await named(box,"Add another picture").click();
  await expect(named(box,"Bus")).toHaveCount(0);
  await named(box,"Doctor").click();
  await expect(box.getByRole("searchbox")).toHaveValue("Bus Doctor");
  await named(box,"Take away Doctor").click();
  await expect(box.locator(".find-count")).toHaveText(bus);
  await box.getByRole("searchbox").fill("bus dentist");
  await expect(box.locator(".find-count")).toHaveText("Nothing matched all of it.");
  await expect(box.getByRole("button",{name:/^Only “.+”: \d+ match(es)?$/})).toHaveCount(2);
  await box.getByRole("button",{name:/^Only “dentist”/}).click();
  await expect(box.getByRole("searchbox")).toHaveValue("dentist");
  await expect(box.locator(".find-result").first()).toBeVisible();
});

test("two that sound alike are shown side by side, and each opens its own",async({page})=>{
  const box=await search(page,"garden");
  await named(box,"How are they different?").click();
  await expect(box.locator(".find-twins section")).toHaveCount(2);
  await fine(page,"dialog.find-anything");
  await named(box,"Open Potted plants").click();
  await expect(page.locator("dialog[open]")).toContainText("Potted plants");
});

test("why it matched and where it is, and showing the place opens and counts nothing",async({page})=>{
  const box=await search(page,"elevator");
  await box.locator(".find-extra>summary").click();
  await named(box,"Where it is in the menu").click();
  await expect(box.getByText("Practice, then Out and about, then Take the elevator")).toBeVisible();
  await fine(page,"dialog.find-anything");
  await named(box,"Show me: Take the elevator").click();
  await expect(page.locator("#screen-title")).toHaveText("Out and about");
  const tile=page.locator('#screen .page-tile[data-tile="elevator"]');
  await expect(tile).toHaveClass(/way-here/); await expect(tile).toBeInViewport(); await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.used.v1"))).toBeNull();
  await page.evaluate(()=>openSearch("drugstore"));
  await box.locator(".find-extra>summary").click(); await named(box,"Why it matched").click();
  await expect(box.locator(".find-why").first()).toHaveText("“drugstore” goes with “pharmacy”.");
});

test("the way one press at a time leads to the picture, and Stop goes back to where it began",async({page})=>{
  const box=await search(page,"elevator"), card=page.getByRole("region",{name:"The way to Take the elevator"}), says=card.getByRole("status");
  /** Starts the way from the results. */
  const start=async()=>{ await box.locator(".find-extra>summary").click(); await named(box,"Where it is in the menu").click(); await named(box,"One press at a time: Take the elevator").click(); };
  await start();
  await expect(says).toHaveText("Press Practice in the menu.");
  await page.locator('.main-menu [data-page="practice"]').click();
  await expect(says).toHaveText("Press See more.");
  await named(card,"Stop").click();
  await expect(card).toHaveCount(0); await expect(page.locator("#screen-title")).toHaveText("Home");
  await page.evaluate(()=>openSearch("elevator")); await start();
  const presses=["Press Practice in the menu.","Press See more.","Press Out and about.","Press See more."];
  for(const words of presses){ await expect(says).toHaveText(words); await page.locator(".way-here").click(); }
  await expect(says).toHaveText("Here it is. Press Take the elevator to open it.");
  await page.locator(".way-here").click();
  await expect(card).toHaveCount(0); await expect(page.getByRole("dialog",{name:"Take the elevator"})).toBeVisible();
});

test("keep a picture still, look at the next order, and start a page fresh without touching the others",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ for(let i=0;i<4;i++){ myUse.note("elevator"); myUse.note("golf"); } mainPages.show("out"); });
  const usual=await shown(page);
  let box=await pageHelp(page);
  await named(box,"Change these pictures").click();
  await named(box,"Keep it here: Stories").click();
  await expect(named(box,"Keep it here: Stories")).toHaveAttribute("aria-pressed","true");
  await named(box,"Why are these first?").click();
  await expect(box.locator(".page-spots li").first()).toContainText("You keep it here.");
  await named(box,"What comes first next time?").click();
  await expect(box.locator(".page-next li")).toHaveText(["Stories","Take the elevator","Try it yourself","Cross the street"]);
  await fine(page,"dialog.pw-workspace[open]");
  await page.keyboard.press("Escape");
  expect((await shown(page)).slice(0,4)).toEqual(usual.slice(0,4));
  await page.reload(); await page.evaluate(()=>mainPages.show("out"));
  expect((await shown(page)).slice(0,2)).toEqual(["stories-out","elevator"]);
  // The usual pictures, for this visit only.
  box=await pageHelp(page); await named(box,"Change these pictures").click(); await named(box,"Usual pictures for this visit").click();
  await expect(page.locator("#screen .helper-line")).toContainText("Usual pictures for this visit.");
  expect((await shown(page)).slice(0,4)).toEqual(usual.slice(0,4));
  await named(page.locator("#screen"),"Use my order").click();
  expect((await shown(page)).slice(0,2)).toEqual(["stories-out","elevator"]);
  // Fresh here only.
  box=await pageHelp(page); await named(box,"Change these pictures").click(); await named(box,"Put this page in its usual order").click();
  await page.keyboard.press("Escape");
  // The page is drawn again once the window has closed.
  await expect.poll(async()=>(await shown(page)).slice(0,4)).toEqual(usual.slice(0,4));
  await page.evaluate(()=>mainPages.show("hobbies"));
  expect((await shown(page))[0]).toBe("golf");
});

test("See more a few at a time shows the last ones alone, and Where was I? goes back",async({page})=>{
  await page.goto(url);
  await page.locator('.main-menu [data-page="practice"]').click(); await page.evaluate(()=>mainPages.show("out"));
  let box=await pageHelp(page);
  await named(box,"A few pictures at a time").click(); await named(box,"A few at a time").click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".fours-row p")).toHaveText("1 to 4 of 6");
  const first=await shown(page); await named(page.locator("#screen"),"Next").click();
  await expect(page.locator(".fours-row p")).toHaveText("5 to 6 of 6");
  const second=await shown(page); expect(second).toHaveLength(6); expect(second.slice(4).some(id=>first.includes(id))).toBe(false);
  await expect(named(page.locator("#screen"),"Before")).toBeFocused();
  box=await pageHelp(page); await named(box,"Where was I?").click();
  await named(box,"Practice").click();
  await expect(page.locator("#screen-title")).toHaveText("Practice");
});

test("Everything: one part of it and back to the same spot, and a mark to come back to",async({page})=>{
  await page.goto(url); await page.evaluate(()=>mainPages.show("all"));
  /** Opens the help of the long list. */
  const help=async()=>{ await named(page.locator("#screen"),"Help with this page").click(); return page.getByRole("dialog",{name:"Help with this page"}); };
  let box=await help(); await named(box,"Mark my place").click();
  await named(page.locator("#screen"),"Mark this: On Main Street").click();
  await expect(page.getByText("Your mark: On Main Street")).toBeVisible();
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await page.getByRole("button",{name:/Go there$/}).click();
  await expect(page.getByRole("heading",{name:"On Main Street"})).toBeInViewport();
  box=await help(); await named(box,"Show one part of the list").click();
  await box.getByLabel("Which part?").selectOption("health"); await named(box,"Show this part").click();
  await expect(page.locator(".long-part .page-tile")).toHaveCount(10);
  await expect(page.locator(".street-places")).toBeHidden();
  await fine(page,"#screen");
  await named(page.locator("#screen"),"Show the whole list").click();
  await expect(page.locator(".street-places")).toBeVisible(); await expect(page.locator(".long-part")).toHaveCount(0);
});
