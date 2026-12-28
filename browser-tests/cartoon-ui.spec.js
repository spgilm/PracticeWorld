/** Illustrated cards keep their names and actions, and the talk board keeps its message. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
test("illustrated home and learner cards retain native names and actions",async({page})=>{
 await page.goto(url);
 await expect(page.locator(".world-home-tiles .world-sticker")).toHaveCount(2);
 await page.getByRole("button",{name:"Start playing",exact:true}).click();await expect(page.locator("#screen-title")).toHaveText("Where would you like to go?");
 await expect(page.locator(".learner-places .world-sticker")).toHaveCount(3);
 await page.getByRole("button",{name:"Visit the café",exact:true}).click();
 await expect(page.locator(".world-portrait svg")).toHaveCount(1);
 await expect(page.locator(".learner-speech .reply")).toHaveText("Hi! What would you like to order?");
 await page.getByRole("button",{name:"I'd like a sandwich, please.",exact:true}).click();
 await expect(page.locator(".learner-speech .reply")).toHaveText("A sandwich. Would you like a drink with that?");
});
test("the talk board starts with core words, keeps its message between pages and never sends it",async({page})=>{
 await page.goto(url);
 await page.getByRole("button",{name:"Open talk board",exact:true}).click();
 const board=page.getByRole("dialog",{name:"Talk board"}), bar=board.locator(".talk-message"), press=name=>board.getByRole("button",{name,exact:true}).click();
 await expect(bar).toHaveText("Tap words to build a message.");
 await expect(board.locator(".talk-cell")).toHaveCount(62);
 await press("I"); await press("want");
 await press("Quick words");
 await expect(board.locator(".talk-cell")).toHaveCount(12);
 await press("a break");
 await expect(bar).toHaveText("I want a break.");
 await press("Delete last word");
 await expect(bar).toHaveText("I want.");
 await press("Places"); await press("Bus");
 await expect(board.getByRole("toolbar",{name:"Bus"}).getByRole("button")).toHaveCount(6);
 await press("Clear");
 await expect(bar).toHaveText("Tap words to build a message.");
});
test("in a story, the talk board has the words for that place first",async({page})=>{
 await page.setViewportSize({width:360,height:780}); await page.goto(url);
 const board=page.getByRole("dialog",{name:"Talk board"});
 for(const [story,list,words] of [["skill-salon-dislike","Hair salon","Can I see a mirror?"],["skill-gym-desk","Gym","I'm taking a break."],["skill-roommate","Home","Can we talk later?"]]){
  await page.evaluate(id=>{ document.querySelectorAll("dialog[open]").forEach(d=>d.close()); return openSkillsPractice(id); },story);
  await page.locator("dialog.skills-practice").getByRole("button",{name:"Talk board"}).click(); await board.getByRole("button",{name:"Places",exact:true}).click();
  await expect(board.getByRole("toolbar",{name:list}).getByRole("button",{name:words})).toBeVisible();
  await expect(board.getByRole("button",{name:"Café",exact:true})).toBeHidden(); await board.getByText("Another place",{exact:true}).click(); await board.getByRole("button",{name:"Café",exact:true}).click(); await expect(board.getByRole("toolbar",{name:"Café"})).toBeVisible();
  await board.getByRole("button",{name:"Close talk board"}).click();
 }
});
test("the talk board opens on the right place list and remembers its choices",async({page})=>{
 await page.goto(url);
 await page.evaluate(()=>{ const s=storyList.all.find(x=>x.group==="health"); document.querySelectorAll("dialog[open]").forEach(d=>d.close()); return openSkillsPractice(s.id); });
 await page.locator("dialog.skills-practice").getByRole("button",{name:"Talk board"}).click();
 const board=page.getByRole("dialog",{name:"Talk board"});
 await board.getByText(/^Board settings/).click();
 await board.getByLabel("Open on").selectOption("feelings");
 await board.getByLabel("Larger tiles").check();
 await board.getByRole("button",{name:"Close talk board"}).click();
 await expect(page.getByRole("dialog",{name:"Work and community practice"})).toBeVisible();
 await page.reload();
 await page.getByRole("button",{name:"Open talk board",exact:true}).click();
 await expect(board.getByRole("toolbar",{name:"Feelings"})).toBeVisible();
 await expect(board.locator(".talk-page")).toHaveClass(/large-tiles/);
});
test("illustrated learner and AAC layouts remain within a narrow viewport",async({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto(url);await page.getByRole("button",{name:"Start playing",exact:true}).click();await expect(page.locator("#screen-title")).toHaveText("Where would you like to go?");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Visit the café",exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Open talk board",exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(await page.locator(".talk-cell").first().evaluate(n=>n.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
});

test("dashboard is the immediate illustrated game entry, not an audio settings page",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(url);
 const welcome=page.locator(".town-hero"),first=page.getByRole("button",{name:"Start playing",exact:true});
 // The player and two neighbors stand on the street.
 await expect(welcome.locator("[data-character=Player],[data-character=Morgan],[data-character=Priya]")).toHaveCount(3);
 await expect(page.locator(".world-home-tiles button")).toHaveCount(2);
 await expect(page.locator(".world-quick-grid button")).toHaveCount(3);
 // My day (AccessFlow merge) now leads the dashboard: Now must be in the first screen; play follows it.
 expect(await page.locator(".vs-now-main").evaluate(n=>n.getBoundingClientRect().top)).toBeLessThan(844);
 await expect(first).toBeVisible();
 expect(await page.evaluate(()=>document.querySelector("#screen").compareDocumentPosition(document.querySelector("#audio-quick"))&Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
 await page.getByRole("button",{name:"Visit the café",exact:true}).click();
 await expect(page.locator(".world-portrait .world-morgan")).toBeVisible();
 await expect(page.locator(".learner-speech .reply")).toHaveText("Hi! What would you like to order?");
});
