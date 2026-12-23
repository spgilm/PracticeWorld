/** Paint, puzzles, word games, playing together, cooking, the garden, comics, surprises and pet school (roadmap items 172–180). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();
const key=async(page,button)=>{ await button.focus(); await page.keyboard.press("Enter"); };

test("make a picture with only the keyboard, keep it, and find it after a reload and on the apartment wall",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openPaint());
  const d=page.getByRole("dialog",{name:"Paint studio"}); await key(page,d.getByRole("button",{name:"A blank page"}));
  await key(page,d.getByRole("button",{name:"Stamps"})); await key(page,d.getByRole("button",{name:"Tree",exact:true})); await page.keyboard.press("ArrowLeft"); await key(page,d.getByRole("button",{name:"Put it here"}));
  await key(page,d.getByRole("button",{name:"Draw",exact:true})); await key(page,d.getByRole("button",{name:"Put it here"})); await key(page,d.getByRole("button",{name:"Right",exact:true})); await key(page,d.getByRole("button",{name:"Put it here"}));
  await expect(d.locator(".paint-page")).toHaveAccessibleName("1 tree, 1 line."); await key(page,d.getByRole("button",{name:"Undo"})); await key(page,d.getByRole("button",{name:"Redo"})); await key(page,d.getByRole("button",{name:"Keep my picture"}));
  await page.reload(); await page.evaluate(()=>openPaint()); await expect(d.locator(".paint-kept")).toHaveAccessibleName("1 tree, 1 line.");
  await page.keyboard.press("Escape"); await page.evaluate(()=>openApartment()); const a=page.getByRole("dialog",{name:"My apartment"}); await a.locator(".room-edit summary").click(); await press(a,"My own painting"); await expect(a.locator(".room-picture svg svg")).toHaveCount(1);
});
test("a finger or a mouse paints on the page, and the buttons for keyboards and switches stay folded",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openPaint()); const d=page.getByRole("dialog",{name:"Paint studio"});
  await press(d,"A blank page"); await press(d,"Stamps");
  await expect(d.getByRole("button",{name:"Put it here"})).toBeHidden(); await expect(d.locator(".paint-mark path")).toHaveCount(0);
  await d.locator(".paint-page").click({position:{x:90,y:70}}); await expect(d.locator(".paint-page")).toHaveAccessibleName("1 flower.");
  await d.getByText("Paint with buttons",{exact:true}).click(); await expect(d.locator(".paint-mark path")).toHaveCount(2);
  await press(d,"Put it here"); await expect(d.locator(".paint-page")).toHaveAccessibleName("2 flowers.");
  await d.getByText("Paint with buttons",{exact:true}).click(); await expect(d.locator(".paint-mark path")).toHaveCount(0);
});
test("a picture kept in Paint studio hangs in the gallery",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openRecreation("gallery")); await expect(page.getByText("Nothing of yours yet.",{exact:false})).toBeVisible();
  await press(page,"Paint something"); const d=page.getByRole("dialog",{name:"Paint studio"}); await press(d,"A blank page"); await press(d,"Stamps"); await press(d,"Sun"); await d.locator(".paint-page").click({position:{x:80,y:60}}); await press(d,"Keep my picture");
  await page.keyboard.press("Escape"); await page.evaluate(()=>openRecreation("gallery")); await expect(page.getByRole("img",{name:"Your picture 1. 1 sun."})).toBeVisible();
});
test("color a part of a drawing from the list",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openPaint()); const d=page.getByRole("dialog",{name:"Paint studio"});
  await press(d,"Color: Sailboat"); await press(d,"Blue"); await d.locator(".paint-parts summary").click(); await press(d,"Water"); await expect(d.locator('.paint-page [data-part="7"]')).toHaveAttribute("fill","#3a7bd0"); await d.locator('.paint-page [data-part="3"]').click({position:{x:60,y:90}}); await expect(d.locator('.paint-page [data-part="3"]')).toHaveAttribute("fill","#3a7bd0");
});
test("finish six puzzle pieces by keyboard, with a tip after a wrong space",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openJigsaw()); const d=page.getByRole("dialog",{name:"Jigsaw puzzles"}); await press(d,"The park");
  const first=d.locator(".jigsaw-piece").first(), n=Number(await first.getAttribute("data-piece")); await key(page,first); await key(page,d.locator('[data-space="'+(n+1)%6+'"]')); await expect(d.locator(".jigsaw-say")).toContainText("It goes");
  for(let i=5;i>=0;i--){ const p=d.locator(".jigsaw-piece").first(), at=await p.getAttribute("data-piece"); if(await p.getAttribute("aria-pressed")==="false") await key(page,p); await key(page,d.locator('[data-space="'+at+'"]')); }
  await expect(d.locator(".jigsaw-say")).toHaveText("You finished the puzzle!"); await expect(d.getByRole("button",{name:"Do it again"})).toBeFocused();
});
test("fill a crossword with hints, and each box says where it is",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openWordGames()); const d=page.getByRole("dialog",{name:"Word and picture games"}); await press(d,"Crossword");
  await expect(d.locator(".cross-grid input").first()).toHaveAccessibleName(/^\d+ (across|down), letter \d of \d/); const clues=await d.locator(".cross-clue").count();
  for(let i=0;i<clues;i++){ await d.locator(".cross-clue").nth(i).click(); for(let k=0;k<9;k++){ if(await d.locator(".cross-clue").nth(i).evaluate(n=>n.classList.contains("is-right"))) break; await press(d,"Give me one letter"); } }
  await expect(d.locator(".lesson-feedback")).toHaveText("You filled in every word!");
});
test("two people take turns, and whose turn it is gets said",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openTogether()); const d=page.getByRole("dialog",{name:"Play together"}); await d.getByRole("textbox",{name:"First name (optional)"}).fill("Ava"); await d.getByRole("textbox",{name:"Second name (optional)"}).fill("Leo");
  await d.getByRole("button",{name:/Four in a row/}).click(); const turn=d.locator(".together-turn"); await expect(turn).toHaveText("Ava, it’s your turn."); await press(d,"Drop in column 1"); await expect(turn).toHaveText("Leo, it’s your turn.");
  for(const c of [2,1,2,1,2,1]) await press(d,"Drop in column "+c); await expect(turn).toContainText("Ava won. Good game");
});
test("after a character's turn the keyboard is back on the column the person used",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openTogether()); const d=page.getByRole("dialog",{name:"Play together"}); await press(d,"Me and Bea");
  await d.getByRole("button",{name:/Four in a row/}).click(); await press(d,"Drop in column 4");
  await expect(d.locator(".together-said")).toContainText("Bea played column"); await expect(d.getByRole("button",{name:"Drop in column 4",exact:true})).toBeFocused();
});
test("a character answers in checkers and says what it is thinking",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openTogether()); const d=page.getByRole("dialog",{name:"Play together"}); await press(d,"Me and Bea"); await d.getByRole("button",{name:/Checkers/}).click();
  await d.locator(".checkers-board button:not([disabled])").first().click(); await d.locator(".checkers-board .is-to").first().click(); await expect(d.locator(".together-said")).toContainText("Bea: “"); await expect(d.locator(".together-turn")).toHaveText("Your turn.");
});
test("cook pancakes: safety steps have no skip, and the stove is off at the end",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"}); await page.goto(url); await page.evaluate(()=>openCookAlong("pancakes")); const d=page.getByRole("dialog",{name:"Cook it on screen"}), act=d.locator(".cook-act");
  for(let i=0;i<70&&await act.isVisible();i++){ if(await d.locator(".cook-card.is-safety").count()) await expect(d.getByRole("button",{name:"Skip this step"})).toBeHidden(); await act.click(); await expect(act).toBeEnabled({timeout:6000}).catch(()=>{}); }
  await expect(d).toContainText("The stove is off. Good cooking!");
});
test("the garden grows while you are away",async({page})=>{
  await page.clock.setFixedTime(new Date(2027,6,1,10)); await page.goto(url); await page.evaluate(()=>openMyGarden()); const d=page.getByRole("dialog",{name:"My garden"}); await press(d,"Plant in bed 1"); await d.getByRole("button",{name:/Tomatoes/}).click(); await expect(d.locator('[data-bed="0"]')).toContainText("Just planted");
  await page.clock.setFixedTime(new Date(2027,6,20,10)); await page.reload(); await page.evaluate(()=>openMyGarden()); await expect(d.getByRole("status")).toContainText("watered your garden while you were away"); await press(d,"Pick the tomatoes"); await d.getByRole("button",{name:/^Sell the tomatoes/}).click(); await expect(d).toContainText("Money jar: $3.75");
});
test("make a comic, and every box has words for screen readers",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openComicMaker()); const d=page.getByRole("dialog",{name:"Comic maker"}); await press(d,"A joke"); await d.getByRole("textbox",{name:"Name of the comic"}).fill("Our joke"); await press(d,"Box 3"); await d.getByRole("textbox",{name:"Words under the box"}).fill("The end"); await press(d,"Keep my comic");
  await expect(d.getByRole("img")).toHaveCount(3); await expect(d.getByRole("img").last()).toHaveAccessibleName(/^Box 3\. Home\. Sam, happy, pointing\. Me, happy\..*The end$/); await press(d,"Share"); const link=await d.getByRole("textbox",{name:"The link"}).inputValue();
  await page.goto("about:blank"); await page.goto(link); await expect(page.getByRole("dialog",{name:"A shared comic"})).toContainText("The end");
});
test("teach a turtle to sit, in words as well as pictures; and open today’s surprise from Home",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openPetSchool()); const d=page.getByRole("dialog",{name:"Pet school"}); await press(d,"Turtle"); await press(d,"Sit"); await press(d,"Say it louder"); await expect(d.locator(".lesson-feedback")).toContainText("Loud words don’t help"); for(const t of ["Take a short break","Show it with a treat","Say the word once, then wait","Say “Good!” right away and give a treat"]) await press(d,t); await expect(d.locator(".lesson-feedback")).toContainText("learned “Sit”");
  await page.keyboard.press("Escape"); await page.evaluate(()=>openSurprise()); const s=page.getByRole("dialog",{name:"Today’s surprise"}); await s.locator("summary").click(); await expect(s.locator("details .lesson-entry")).toHaveCount(6);
});
