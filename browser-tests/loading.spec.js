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
  // The window is closed, so now there is a quiet offer. Later leaves everything as it is (976).
  const offer=page.getByRole("complementary",{name:"A newer version"}); await expect(offer).toContainText("A newer PracticeWorld is ready.");
  await offer.getByRole("button",{name:"Later"}).click(); await expect(offer).toHaveCount(0); expect(await page.evaluate(()=>globalThis.stillHere)).toBe(true);
  await away(30);
  await expect.poll(()=>page.evaluate(()=>globalThis.stillHere===undefined).catch(()=>false)).toBe(true);
  await expect(page.locator("#screen .page-tile").first()).toBeVisible();
});

/* ---- Names, retries and other ways on (roadmap items 966 to 978) ---- */
const note=page=>page.getByRole("complementary",{name:"That could not load"});
/** Opens an activity the way its picture does, from anywhere in the menu. */
const tile=(page,id)=>page.evaluate(id=>{ playCorner.tiles.find(t=>t.id===id).open(); },id);
test("a wait says what is opening, and a second pick changes the name (966)",async({page})=>{
  const sends=[await hold(page,"flyKite"),await hold(page,"lostKeys")]; await page.goto(url);
  await tile(page,"fly-kite"); await expect(page.locator(".loading-note")).toHaveText(/^Opening Fly a kite…/);
  await tile(page,"lost-keys"); await expect(page.locator(".loading-note")).toHaveText(/^Opening I lost my keys…/); await expect(page.locator(".loading-note")).toHaveCount(1);
  sends.forEach(send=>send()); await expect(page.getByRole("dialog",{name:"I lost my keys"})).toBeVisible(); await expect(page.locator("dialog[open]")).toHaveCount(1);
});
test("trying again opens the same round once, over the window someone came from, and counts as one use (967, 970)",async({page})=>{
  const block=filesOf("camping"); await page.route(block,r=>r.abort()); await page.goto(url);
  await page.evaluate(()=>{ dayWorkspace.open("Where I was"); }); await page.evaluate(()=>{ openCamping(2); });
  await expect(note(page)).toContainText("could not load"); await page.unroute(block); await note(page).getByRole("button",{name:"Try again"}).click();
  const camp=page.getByRole("dialog",{name:"A night of camping"}); await expect(camp.getByRole("heading",{level:3}).first()).toContainText("3 of"); await expect(page.locator("dialog[open]")).toHaveCount(2);
  await page.keyboard.press("Escape"); await expect(page.getByRole("dialog",{name:"Where I was"})).toBeVisible(); await page.keyboard.press("Escape");
  // A picture that failed twice and then opened was used once.
  const kite=filesOf("flyKite"); await page.route(kite,r=>r.abort()); const used=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("practiceworld.used.v1")||"{}")["fly-kite"]?.[0]||0);
  await tile(page,"fly-kite"); await expect(note(page)).toContainText("Fly a kite could not load."); await tile(page,"fly-kite"); await expect(note(page)).toHaveCount(1); expect(await used()).toBe(0);
  await page.unroute(kite); await note(page).getByRole("button",{name:"Try again"}).click(); await expect(page.getByRole("dialog",{name:"Fly a kite"})).toBeVisible(); await expect.poll(used).toBe(1);
});
test("after Stop, a failure that comes late says nothing (969)",async({page})=>{
  let fail; const wait=new Promise(done=>{ fail=done; }); await page.route(filesOf("flyKite"),async r=>{ await wait; await r.abort().catch(()=>{}); }); await page.goto(url);
  await tile(page,"fly-kite"); await page.locator(".loading-note").getByRole("button",{name:"Stop"}).click(); await page.evaluate(()=>{ openShortcuts(); });
  const other=page.locator("dialog[open]"); await expect(other).toHaveCount(1); fail(); await page.waitForTimeout(500);
  await expect(note(page)).toHaveCount(0); await expect(other).toHaveCount(1);
});
test("what happens next can fail, and the story keeps its last words until it comes (972)",async({page})=>{
  const block=filesOf("depth"); await page.route(block,r=>r.abort()); await page.goto(url);
  await page.evaluate(()=>{ const d=dayWorkspace.open("My story"), b=button("Explore what happens next",()=>openScenarioFollowup("skill-find",b,"You told Pat the box was too heavy.")); d.append(el("p","You told Pat the box was too heavy."),b); });
  const story=page.getByRole("dialog",{name:"My story"}); await page.evaluate(()=>{ [...document.querySelectorAll("dialog button")].find(b=>b.textContent==="Explore what happens next").click(); });
  await expect(note(page)).toBeVisible(); await expect(story).toContainText("the box was too heavy"); await expect(story.locator(".load-retry")).toHaveCount(1);
  await page.unroute(block); await note(page).getByRole("button",{name:"Try again"}).click();
  await expect(page.getByRole("dialog",{name:"Another situation"})).toContainText("the box was too heavy"); await expect(story).toHaveCount(1);
});
test("a translation that didn’t come is offered again, and the saved language stays (973)",async({page})=>{
  const block=address=>/staffLanguage|staff-lang-/.test(address.pathname); await page.route(block,r=>r.abort()); await page.goto(url);
  await page.evaluate(()=>localStorage.setItem("practiceworld.staff-language","es")); await page.reload(); await page.evaluate(()=>openStaffAcademy("seizure"));
  const again=page.getByRole("complementary",{name:"The translation could not load"}); await expect(again).toContainText("La traducción no se pudo cargar"); await expect(again.locator("p[lang=es]")).toHaveCount(1);
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.staff-language"))).toBe("es");
  /** The name of the course in the language that is on. */
  const title=()=>page.evaluate(()=>practiceLanguage.t(staffAcademy.courses.find(c=>c.id==="seizure").title)); const english=await title(); await expect(page.locator("dialog.staff-academy")).toContainText(english);
  await page.unroute(block); await again.getByRole("button",{name:"Intentar de nuevo en español"}).click();
  const academy=page.locator("dialog.staff-academy[open]"); await expect(academy).toHaveAttribute("lang","es"); await expect(academy).toHaveCount(1); await expect(again).toHaveCount(0);
  // The same course, in Spanish.
  const spanish=await title(); expect(spanish).not.toBe(english); await expect(academy).toContainText(spanish);
});
test("a photo that isn’t there is a drawing with the same words (975)",async({page})=>{
  await page.route("**/media/photos/**",r=>r.abort()); await page.goto(url);
  await page.evaluate(()=>{ practiceSettings.list().find(s=>s.id==="real-photos").set(true); const d=dayWorkspace.open("Library"), b=button("Stay here",()=>{}); d.append(photoPack.figure("library"),b); b.focus(); });
  await expect(page.getByRole("img",{name:"Bookshelves in a bright, open library"})).toHaveAttribute("data-setting","library"); await expect(page.locator(".real-photo figcaption")).toHaveText("The photo isn’t here right now. This is a drawing.");
  await expect(page.getByRole("button",{name:"Stay here"})).toBeFocused();
});
test("an older page that asks for a missing file offers the newest version of the same activity (978)",async({page})=>{
  await page.goto(url); await page.locator("#screen .page-tile").first().waitFor();
  await page.route("**/src/build-info.js",r=>r.fulfill({contentType:"text/javascript",body:'globalThis.practiceBuild={commit:"'+"b".repeat(40)+'"};'}));
  const block=filesOf("flyKite"); await page.route(block,r=>r.fulfill({status:404,body:""})); await page.evaluate(()=>{ globalThis.practiceBuild={...globalThis.practiceBuild,commit:"a".repeat(40)}; });
  await tile(page,"fly-kite"); await expect(note(page)).toContainText("PracticeWorld has a newer version"); await page.unroute(block); await page.unroute("**/src/build-info.js");
  await Promise.all([page.waitForEvent("load"),note(page).getByRole("button",{name:"Open Fly a kite in the newest version"}).click()]); await expect(page.getByRole("dialog",{name:"Fly a kite"})).toBeVisible(); expect(page.url()).not.toContain("#go=");
});
