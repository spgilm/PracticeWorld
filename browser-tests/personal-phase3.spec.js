/** Players and supporters: switching players, the supporter view and simple mode. */
const {test,expect}=require("@playwright/test");
const {openSettings}=require("./frame-kit.js");
const {group}=require("./skills-kit");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Opens Settings. */
const prefs=async page=>{ await openSettings(page); };

test("switching players swaps My day",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ dayWorkspace.addToDay("bowling"); });
  await prefs(page); await page.locator('[data-setting="players"]').click();
  const d=page.getByRole("dialog",{name:"Who's playing?"});
  await d.getByText("Add a player").click();
  await d.getByLabel("Nickname (optional)").fill("Sam");
  await Promise.all([page.waitForEvent("load"),d.getByRole("button",{name:"Add and switch to this player"}).click()]);
  await expect(page.getByRole("button",{name:/Playing: .* Sam/})).toBeVisible();
  await page.evaluate(()=>dayWorkspace.openMyDay());
  await expect(page.locator("#screen")).not.toContainText(/bowling/i);
  await page.evaluate(()=>home());
  await page.getByRole("button",{name:/Playing: .* Sam/}).click();
  await Promise.all([page.waitForEvent("load"),page.getByRole("dialog",{name:"Who's playing?"}).getByRole("button",{name:/Player 1/}).click()]);
  await page.evaluate(()=>dayWorkspace.openMyDay());
  await expect(page.locator("#screen")).toContainText(/bowling/i);
});

test("the supporter view needs a 3-second hold, shows a finished story and prints",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>practiceEvents.emit("story-ended",{id:"skill-first-day",group:"work"}));
  await page.evaluate(()=>openSupporterView());
  const hold=page.getByRole("button",{name:"Hold to open"});
  await hold.click();
  await expect(page.getByRole("dialog",{name:"Supporter view",exact:true})).toHaveCount(0);
  const box=await hold.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2); await page.mouse.down(); await page.waitForTimeout(3300); await page.mouse.up();
  const view=page.getByRole("dialog",{name:"Supporter view",exact:true});
  await expect(view).toContainText("My first day at work");
  await page.evaluate(()=>{ window.printed=null; window.printSheet=t=>{ window.printed=t; }; });
  await view.getByRole("button",{name:"Print summary"}).click();
  expect(await page.evaluate(()=>window.printed)).toMatch(/^Practice summary/);
});

test("simple mode shows three big buttons first, More reveals the rest, and it stays after reload",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>localStorage.setItem("practiceworld.simple.v1","true"));
  await page.reload();
  const actions=page.locator(".simple-action:visible");
  await expect(actions).toHaveCount(3);
  await expect(page.locator(".now-strip")).toHaveCount(0);
  await expect(page.locator(".main-menu")).toBeHidden();
  const order=await page.evaluate(()=>[...document.querySelectorAll("#screen button:not([data-secondary-scan])")].filter(b=>b.offsetParent).slice(0,3).map(b=>b.textContent.trim()));
  expect(order).toEqual(["My day","Talk","Play"]);
  await page.getByRole("button",{name:"See more",exact:true}).click();
  await expect(page.locator(".now-strip")).toBeVisible();
  await expect(page.locator(".main-menu")).toBeVisible();
  await page.reload();
  await expect(page.locator(".simple-action:visible")).toHaveCount(3);
});

test("setup questions: skipping keeps defaults; pictures first turns on read-aloud",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openSetupWizard());
  await page.getByRole("button",{name:"Skip setup"}).click();
  expect(await page.evaluate(()=>[localStorage.getItem("practiceworld.reading.v1"),localStorage.getItem("practiceworld.setup-wizard.v1")])).toEqual([null,"skipped"]);
  await page.evaluate(()=>openSetupWizard());
  const d=page.getByRole("dialog",{name:"Let's set things up"});
  await d.getByRole("button",{name:"Just me"}).click();
  await d.getByRole("button",{name:"Pictures first"}).click();
  await d.getByRole("button",{name:"Two"}).click();
  await expect(page.locator("body")).toHaveClass(/pictures-first/);
  await expect(page.locator("#audio-auto")).toBeChecked();
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.choices.v1"))).toBe("2");
});

test("short lines keep the whole prompt, and two at a time counts for stories and pages",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ localStorage.setItem("practiceworld.reading.v1","short"); localStorage.setItem("practiceworld.choices.v1","2"); });
  await page.reload();
  await page.evaluate(()=>openSkillsPractice("skill-first-day"));
  const lines=page.locator("dialog.skills-practice .lesson-prompt .one-line"); await expect(lines.last()).toHaveText("Where do you go first?"); expect(await lines.count()).toBeGreaterThan(1);
  const [a,b]=await Promise.all([lines.nth(0).boundingBox(),lines.nth(1).boundingBox()]); expect(b.y).toBeGreaterThan(a.y+a.height-1);
  // This story starts with three choices, so one waits behind a button.
  await page.evaluate(()=>openSkillsPractice("ms-fail"));
  const d=page.locator("dialog.skills-practice").last();
  await expect(d.getByRole("button",{name:"More choices",exact:true})).toBeVisible(); await expect(d.locator(".lesson-choices .lesson-answer")).toHaveCount(2);
  // Pages show two pictures, too, with the rest under See more. Changing it in Settings shows at once.
  await page.evaluate(()=>{ document.querySelectorAll("dialog[open]").forEach(x=>x.close()); mainPages.show("play"); });
  const shown=page.locator("#screen .world-home > .page-tiles .page-tile"); await expect(shown).toHaveCount(2);
  await page.evaluate(()=>practiceSettings.list().find(s=>s.id==="choices").set("all")); await expect(shown).toHaveCount(4);
});

test("picking phones and tech moves the posting story to the top of its group",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>interestTags.save(["tech"]));
  await page.evaluate(()=>openSkillsPractice());
  const d=page.locator("dialog.skills-practice");
  await group(d,"Staying safe with people");
  await expect(d.locator(".lesson-entry").first()).toHaveAttribute("data-story","skill-posting");
});

test("Try this today opens its suggestion",async({page})=>{
  const open=async()=>{ await page.goto(url); await page.locator("#screen .page-more>summary").click(); };
  await open();
  const card=page.getByRole("region",{name:"Try this today"});
  await expect(card).toBeVisible();
  const label=await card.locator(".try-today-go").textContent();
  await card.locator(".try-today-go").click();
  await expect(page.locator("dialog[open], #screen-title").first()).toBeVisible();
  await page.goto("about:blank"); await open();
  const again=page.getByRole("region",{name:"Try this today"});
  const before=await again.locator(".try-today-go").textContent();
  await again.getByRole("button",{name:"Something else"}).click();
  await expect(again.locator(".try-today-go")).not.toHaveText(before);
});

test("a #setup= link asks before replacing anything",async({page})=>{
  await page.goto(url);
  const code=await page.evaluate(async()=>{ await practiceLoader.loadGroup("setup"); return shareSetup.encode({"practiceworld.reading.v1":"short"}); });
  await page.goto("about:blank");
  await page.goto(url+"#setup="+code);
  const ask=page.getByRole("dialog",{name:"Add this setup?"});
  await expect(ask).toContainText("Settings");
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.reading.v1"))).toBeNull();
  await Promise.all([page.waitForEvent("load"),ask.getByRole("button",{name:"Add this setup",exact:true}).click()]);
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.reading.v1"))).toBe("short");
});

test("my own photo shows on a step and can be removed",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>dayWorkspace.openSteps("get-dressed"));
  const png=Buffer.from((await page.evaluate(()=>{ const c=document.createElement("canvas"); c.width=40; c.height=30; const g=c.getContext("2d"); g.fillStyle="#3d6cb3"; g.fillRect(0,0,40,30); return c.toDataURL("image/png"); })).split(",")[1],"base64");
  await page.locator(".photo-picker input[type=file]").setInputFiles({name:"step.png",mimeType:"image/png",buffer:png});
  await expect(page.locator(".vs-step-card img.own-photo")).toBeVisible();
  await page.getByRole("button",{name:"Remove my photo"}).click();
  await expect(page.locator(".vs-step-card img.own-photo")).toHaveCount(0);
});
