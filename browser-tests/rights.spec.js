/** Voting, deciding, letters, homes, celebrations and leading a meeting, on a phone (roadmap items 151–160). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();

test("vote by keyboard, change an answer, skip one and cast it",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openVoting());
  const d=page.getByRole("dialog",{name:"Voting practice"});
  for(let i=0;i<4;i++) await press(d,"Next");
  await press(d,"Go to my ballot");
  for(const pick of ["A blue whale","Stars and planets"]){ await d.locator(".ballot-row",{hasText:pick}).focus(); await page.keyboard.press("Enter"); }
  await expect(d.locator('.ballot-row[aria-pressed="true"]')).toHaveCount(1);
  await press(d,"Bigger words"); await expect(d.locator(".ballot.is-big")).toBeVisible();
  await press(d,"Next"); await press(d,"Skip this one"); await press(d,"Skip this one"); await press(d,"Skip this one");
  await expect(d).toContainText("Stars and planets");
  await press(d,"Cast my pretend ballot"); await expect(d.locator(".vote-sticker")).toBeVisible();
});
test("a decision is made on the board and can be changed later",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openDecide("haircut"));
  const d=page.getByRole("dialog",{name:"Help me decide"});
  const bins=["Good for me","Hard for me","Doesn’t matter to me"];
  for(let i=0;i<6;i++){ await d.locator(".sort-item").first().click(); await d.locator(".sort-bin-button",{hasText:bins[i%3]}).click(); }
  await press(d,"Who can I ask?"); await press(d,"I’m ready to decide");
  await press(d,/Try it for a week/);
  await expect(d.locator(".decision")).toContainText("Try it for a week");
  await press(d,/^I changed my mind/); await press(d,/^✅ Yes/);
  await expect(d.locator(".decision")).toHaveCount(1); await expect(d.locator(".decision strong")).toContainText("Yes");
});
test("a letter is made with pictures only and printed",async({page})=>{
  await page.addInitScript(()=>{ window.print=()=>{ window.printed=(window.printed||0)+1; }; });
  await page.goto(url); await page.evaluate(()=>openLetterBuilder());
  const d=page.getByRole("dialog",{name:"Write a letter"});
  await press(d,/My landlord/);
  await press(d,"Print it"); expect(await page.evaluate(()=>window.printed)).toBeUndefined();
  for(const t of ["The heat does not work.","Please fix it this week.","Thank you for your help."]) await d.locator(".pick-chip",{hasText:t}).click();
  await expect(d.locator(".letter-paper")).toHaveText("Hello,The heat does not work.Please fix it this week.Thank you for your help.");
  await press(d,"Print it"); await expect.poll(()=>page.evaluate(()=>window.printed)).toBe(1);
});
test("homes compare only what matters, and open on the decision board",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openHomeChoice());
  const d=page.getByRole("dialog",{name:"Choosing where I live"});
  await d.locator('.pick-chip[data-value="pets"]').click(); await d.locator('.pick-chip[data-value="bus"]').click();
  await press(d,"Visit three homes"); await press(d,"Compare all three");
  await expect(d.locator(".home-table tr")).toHaveCount(3);
  await press(d,"Back to the homes"); await press(d,"A shared home with staff"); await press(d,"Think it over on the board");
  await expect(page.getByRole("dialog",{name:"Help me decide"}).locator(".sort-item")).toHaveCount(2);
});
test("ask at a viewing, compare bills, place a bed and visit again in the evening (556–560)",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openHomeChoice());
  const d=page.getByRole("dialog",{name:"Choosing where I live"});
  await d.locator('.pick-chip[data-value="pets"]').click();
  await press(d,"Visit three homes"); await press(d,"Compare all three");
  await expect(d.locator('.home-table td[data-fit="unknown"]')).toHaveCount(1);
  await press(d,"Back to the homes"); await press(d,"My own apartment"); await press(d,"Ask at the viewing");
  await expect(d.locator(".shop-facts")).toContainText("Cats are okay");
  await press(d,"Visit again in the evening");
  await expect(d.locator(".home-visits section")).toHaveCount(2);
  await expect(d.getByText("You don’t have to choose this home, or any of them.")).toBeVisible();
  await press(d,"Back to the homes"); await press(d,"Compare all three");
  await expect(d.locator('.home-table td[data-fit="unknown"]')).toHaveCount(0);
  await press(d,"Back to the homes"); await press(d,"Trip to work");
  await expect(d.locator(".home-trips")).toContainText("Change buses at Town Square.");
  await press(d,"Back to the homes"); await press(d,"Rent and bills");
  await expect(d.locator(".home-total").first()).toHaveText("Each month: $850, plus internet, not known yet.");
  await d.getByLabel("Count the bills that aren’t in the rent").check();
  await expect(d.locator(".home-total").first()).toHaveText("Each month: $895, plus internet, not known yet.");
  await expect(d.getByLabel("Count the bills that aren’t in the rent")).toBeFocused();
  await press(d,"Back to the homes"); await press(d,"Where my things go");
  await expect(d.locator(".home-room-status")).toHaveText("The doorway is clear.");
  await d.locator("label",{hasText:/^The work table/}).locator("select").selectOption("door");
  await expect(d.locator(".home-room-status")).toHaveText("The table is next to the door. The doorway is blocked.");
});
test("the town is plain until someone picks what they celebrate",async({page})=>{
  await page.clock.setFixedTime(new Date(2027,1,4,12));
  await page.goto(url);
  await expect(page.locator(".town-hero-scene")).toBeVisible(); await expect(page.locator(".celebration-art")).toHaveCount(0);
  await page.evaluate(()=>openCelebrations());
  const d=page.getByRole("dialog",{name:"What I celebrate"});
  await d.getByLabel("Lunar New Year").check();
  await expect(d.locator('.role-scene .celebration-art[data-celebration="lunar"]')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.town-hero-scene .celebration-art[data-celebration="lunar"]')).toHaveCount(1);
});
test("lead a meeting page by page, stop, and keep the promises",async({page})=>{
  await page.addInitScript(()=>localStorage.setItem("practiceworld.meeting.v1",JSON.stringify({about:"I like music",goals:["Make friends"]})));
  await page.goto(url); await page.evaluate(()=>openMyMeeting());
  const d=page.getByRole("dialog",{name:"My meeting"});
  await press(d,"See my summary"); await press(d,"Present my meeting");
  await press(d,"Next page"); await expect(d.locator(".meeting-slide")).toContainText("I like music");
  await press(d,"Next page"); await press(d,"Next page"); await press(d,"Write down who will do what");
  await d.getByLabel("Who?").fill("Dana"); await d.getByLabel("What will they do?").fill("Find a music class"); await page.keyboard.press("Enter");
  await expect(d.locator(".promise-list li")).toContainText("Dana: Find a music class");
});

test("a private reason stays out of speech, paper, the clipboard and a second draft",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{
    window.print=()=>window.dispatchEvent(new Event("afterprint"));
    Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async t=>{ window.copied=t; }}});
    openLetterBuilder("landlord");
  });
  const d=page.getByRole("dialog",{name:"Write a letter"}), paper=d.locator(".letter-paper");
  for(const t of ["The heat does not work.","Please fix it this week.","Please tell me what day you will come."]) await d.locator(".pick-chip",{hasText:t}).click();
  await d.getByLabel("In my own words").first().fill("private detail");
  await press(d,"Print it");
  await expect(page.locator("#print-sheet")).toContainText("Private detail");
  await d.getByRole("button",{name:"Leave my reason out"}).press("Enter");
  await expect(page.locator("#print-sheet")).toHaveCount(0);
  await expect(d.getByRole("button",{name:"Put my reason back"})).toBeFocused();
  await expect(d).not.toContainText(/heat|private detail/i);
  await page.evaluate(()=>{practiceAudio.readText=t=>{window.letterRead=t;};});
  await press(d,"Read aloud");
  expect(await page.evaluate(()=>window.letterRead)).toBe("Hello, Please fix it this week. Please tell me what day you will come.");
  await press(d,"Copy it");
  await expect.poll(()=>page.evaluate(()=>window.copied)).toBe("Hello,\n\nPlease fix it this week. Please tell me what day you will come.");
  await press(d,"Print it");
  await expect(page.locator("#print-sheet")).toContainText("Please fix it");
  await expect(page.locator("#print-sheet")).not.toContainText(/heat|private detail/i);
  await press(d,"Try a reply");
  await press(d,"Please tell me what day you will come.");
  await expect(paper).toContainText("Please tell me what day");
  await expect(paper).not.toContainText(/heat|private detail|fix it/i);
  await press(d,"Back to the reply"); await press(d,"Leave it open");
  await expect(paper).toContainText("Please fix it");
  await expect(paper).not.toContainText(/heat|private detail/i);
  await press(d,"Put my reason back");
  await expect(paper).toContainText("Private detail");
});

test("a supporter gets a blank board, and only I can move my cards or choose my priority",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openDecide("job"));
  const d=page.getByRole("dialog",{name:"Help me decide"});
  /** Operate both the card and the destination from the keyboard. */
  const drop=async (item,bin)=>{
    await d.locator(".sort-item",{hasText:item}).press("Enter");
    await d.locator(".sort-bin-button",{hasText:bin}).press("Enter");
  };
  await drop("More money","Good for me");
  await drop("Two buses","I need more information");
  await d.getByLabel("Add my own card").fill("My own example"); await press(d,"Add the card");
  await d.locator("details summary",{hasText:"My deal breaker"}).press("Enter");
  const priority=d.getByRole("group",{name:"My deal breaker"});
  await priority.locator('[data-value="job0"]').click();
  await priority.locator('[data-value="job2"]').click();
  await expect(priority.locator('[aria-pressed="true"]')).toHaveCount(1);
  await press(d,"Invite a second view");
  await expect(d.locator(".sort-inside li")).toHaveCount(0);
  await expect(d).not.toContainText("My own example");
  await drop("More money","Hard for me");
  await press(d,"Close this view");
  await expect(d.getByRole("button",{name:"Invite a second view"})).toBeFocused();
  await expect(d.getByRole("list",{name:"In Good for me"})).toContainText("More money");
  await expect(d.getByRole("list",{name:"In I need more information"})).toContainText("Two buses");
  await d.getByRole("button",{name:"Move Two buses to get there"}).press("Enter");
  await d.locator(".sort-bin-button",{hasText:"Hard for me"}).press("Enter");
  await expect(d.getByRole("list",{name:"In Hard for me"})).toContainText("Two buses");
  await expect(d.locator(".sort-inside li")).toHaveCount(2);
  for(let i=0;i<7;i++){
    await d.locator(".sort-item").first().click();
    await d.locator(".sort-bin-button",{hasText:"Doesn’t matter"}).click();
  }
  await press(d,"Who can I ask?"); await press(d,"Back to my board");
  await expect(d.locator(".sort-inside li")).toHaveCount(9);
  await press(d,"Who can I ask?"); await press(d,"I’m ready to decide");
  await expect(d.getByRole("heading",{name:"My deal breaker"})).toBeVisible();
  await expect(d.locator("p",{hasText:"Two buses to get there"})).toBeVisible();
  await press(d,"Not today");
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.decisions.v1"))).toBeNull();
});
