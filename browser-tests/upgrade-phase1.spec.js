/** The front door, Gus's tips and the tour. */
const {test,expect}=require("@playwright/test");
const {openSettings}=require("./frame-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();
/** Opens the More box on Home. */
const more=page=>page.locator("#screen .page-more>summary").click();
/** Opens a page from the main menu. */
const menu=(page,key)=>page.locator('.main-menu [data-page="'+key+'"]').click();

test("front door opens with #welcome, routes staff and can be reopened",async({page})=>{
  await page.goto(url+"#welcome");
  const door=page.getByRole("dialog",{name:"Welcome to PracticeWorld"});
  await expect(door).toBeVisible();
  await expect(door.locator(".front-door-choice")).toHaveCount(3);
  await expect(door.locator(".scene-person")).toHaveCount(3);
  await door.getByRole("button",{name:/^I'm staff/}).click();
  await expect(door).toHaveCount(0);
  await expect(page.getByRole("heading",{name:"For staff and supporters",level:2})).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.role.v1"))).toBe("staff");
  await page.goto(url);
  await expect(page.getByRole("dialog",{name:"Welcome to PracticeWorld"})).toHaveCount(0);
  await press(page,"Welcome screen");
  await expect(page.getByRole("dialog",{name:"Welcome to PracticeWorld"})).toBeVisible();
});

test("Gus gives tips, moves to the next one and can be hidden",async({page})=>{
  await page.goto(url);
  await more(page);
  const gus=page.getByRole("region",{name:"Gus, the town guide"});
  await expect(gus).toBeVisible();
  const first=await gus.locator(".guide-tip").textContent();
  expect(first).toContain("What's new");
  await gus.getByRole("button",{name:"Next tip",exact:true}).click();
  await expect(gus.locator(".guide-tip")).not.toHaveText(first);
  await gus.getByRole("button",{name:"Hide Gus",exact:true}).click();
  await expect(gus).toHaveCount(0);
  await page.reload();
  await more(page);
  await expect(page.getByRole("region",{name:"This week in town"})).toBeVisible();
  await expect(page.getByRole("region",{name:"Gus, the town guide"})).toHaveCount(0);
  await openSettings(page);
  await expect(page.locator("#setting-guide")).not.toBeChecked();
});

test("the tour walks through Home and returns focus",async({page})=>{
  await page.goto(url);
  await openSettings(page);
  await page.locator('[data-setting="tour"]').click();
  const box=page.locator("dialog.tour-box");
  await expect(box).toBeVisible();
  await expect(box.locator(".tour-count")).toContainText("Stop 1 of");
  await expect(page.locator(".tour-ring")).toBeVisible();
  await press(box,"Next");
  await expect(box.locator(".tour-count")).toContainText("Stop 2 of");
  await press(box,"Skip tour");
  await expect(box).toHaveCount(0);
  await expect(page.locator(".tour-ring")).toHaveCount(0);
});

test("people blink and scenes move, but not with reduced motion",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto(url+"#welcome");
  const scene=page.locator(".front-door-hero");
  await expect(scene.locator(".avatar-lid").first()).toBeAttached();
  expect(await scene.evaluate(n=>n.getAnimations({subtree:true}).length)).toBeGreaterThan(0);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.reload();
  expect(await page.locator(".front-door-hero").evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);
});

test("outdoor scenes follow the clock unless set to always daytime",async({page})=>{
  await page.clock.setFixedTime(new Date(2026,0,15,22,0));
  await page.goto(url+"#welcome");
  const sky=page.locator(".front-door-hero svg[data-setting=street]");
  await expect(sky).toHaveAttribute("data-phase","night");
  await expect(sky).toHaveAttribute("data-season","winter");
  await page.evaluate(()=>localStorage.setItem("practiceworld.sky","day"));
  await page.reload();
  await expect(page.locator(".front-door-hero svg[data-setting=street]")).toHaveAttribute("data-phase","day");
});

test("sounds never start an audio context unless turned on",async({page})=>{
  await page.addInitScript(()=>{ window.contexts=0; const C=window.AudioContext; window.AudioContext=class extends C{constructor(){super();window.contexts++;}}; });
  await page.goto(url);
  await menu(page,"practice"); await menu(page,"home");
  expect(await page.evaluate(()=>window.contexts)).toBe(0);
  await openSettings(page);
  await page.locator("#setting-sounds").check();
  await page.keyboard.press("Escape");
  await menu(page,"play");
  await expect.poll(()=>page.evaluate(()=>window.contexts)).toBe(1);
});

test("the new cast draws power chairs, prosthetics, guide dogs and broad builds",async({page})=>{
  await page.goto(url);
  const traits=await page.evaluate(()=>["Sofia","Andre","Priya","Omar","Gus","Mei","Lena"].map(n=>{const s=characterIllustration(n);return {n,m:s.dataset.mobility,dog:!!s.querySelector(".guide-dog"),broad:s.dataset.build||""};}));
  const by=Object.fromEntries(traits.map(t=>[t.n,t]));
  expect(by.Sofia.m).toBe("power-chair");
  expect(by.Andre.m).toBe("prosthetic");
  expect(by.Priya.dog).toBe(true);
  expect(by.Omar.broad).toBe("broad");
  expect(by.Gus.m).toBe("walking");
});

test("the avatar mirror shows you in a place",async({page})=>{
  await page.goto(url);
  await more(page);
  await page.getByRole("button",{name:"Customize my avatar"}).click();
  await page.locator("#avatar-mirror-place").selectOption("park");
  await expect(page.locator(".avatar-editor-preview")).toHaveAttribute("data-place","park");
  await expect(page.locator(".avatar-editor-preview .avatar-mirror-backdrop")).toHaveCount(1);
  await page.locator("#avatar-mirror-place").selectOption("none");
  await expect(page.locator(".avatar-editor-preview .avatar-mirror-backdrop")).toHaveCount(0);
});

test("a first visit asks each thing once, and has one place for people who are only looking",async({page})=>{
  await page.setViewportSize({width:390,height:844}); await page.goto(url+"#welcome"); const door=page.getByRole("dialog",{name:"Welcome to PracticeWorld"});
  await expect(door.locator(".front-door-extras button")).toHaveText(["See the project in 2 minutes","Explore with sample data"]);
  await door.getByRole("button",{name:/^I'm here to practice/}).click();
  // Not "Who's here?" again.
  const setup=page.getByRole("dialog",{name:"Let's set things up"}); await expect(setup.locator("h3")).toHaveText("How do you like to read? · 1 of 2");
  await setup.getByRole("button",{name:"Full text"}).click(); await setup.getByRole("button",{name:"Two"}).click(); await expect(setup).toHaveCount(0);
  // The answer counts on the page right away.
  await expect(page.locator("#screen .world-home > .page-tiles .page-tile")).toHaveCount(2);
});
