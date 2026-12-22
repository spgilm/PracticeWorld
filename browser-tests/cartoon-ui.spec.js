const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
test("illustrated home and learner cards retain native names and actions",async({page})=>{
 await page.goto(url);
 await expect(page.locator(".world-home-tiles .world-sticker")).toHaveCount(2);
 await page.getByRole("button",{name:"Start playing",exact:true}).click();
 await expect(page.locator(".learner-places .world-sticker")).toHaveCount(3);
 await page.getByRole("button",{name:"Visit the café",exact:true}).click();
 await expect(page.locator(".world-portrait svg")).toHaveCount(1);
 await expect(page.locator(".learner-speech .reply")).toHaveText("Hi! What would you like to order?");
 await page.getByRole("button",{name:"I'd like a sandwich, please.",exact:true}).click();
 await expect(page.locator(".learner-speech .reply")).toHaveText("A sandwich. Would you like a drink with that?");
});
test("picture communication starts with eight words and retains all categories and draft",async({page})=>{
 await page.goto(url);
 await page.getByRole("button",{name:"Open communication tools",exact:true}).click();
 const aac=page.locator("#shared-aac"),board=aac.locator(".world-aac-board");
 await expect(board.getByRole("button")).toHaveCount(8);
 await expect(board.locator("svg")).toHaveCount(8);
 await board.getByRole("button",{name:"water",exact:true}).click();
 await aac.getByRole("button",{name:"All",exact:true}).click();
 await expect(board.getByRole("button")).toHaveCount(24);
 await board.getByRole("button",{name:"please",exact:true}).click();
 await expect(aac.locator(".world-message")).toHaveText("water please");
 await aac.getByRole("button",{name:"Clarify",exact:true}).click();
 await expect(board.getByRole("button",{name:"again",exact:true})).toBeVisible();
 await aac.getByRole("button",{name:"Undo shared word",exact:true}).click();
 await expect(aac.locator(".world-message")).toHaveText("water");
 await aac.getByRole("button",{name:"Clear shared message",exact:true}).click();
 await expect(aac.locator(".world-message")).toHaveText("Your message is empty.");
});
test("illustrated learner and AAC layouts remain within a narrow viewport",async({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto(url);await page.getByRole("button",{name:"Start playing",exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Visit the café",exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Open communication tools",exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(await page.locator(".world-aac-tile").first().evaluate(n=>n.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
});

test("dashboard is the immediate illustrated game entry, not an audio settings page",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(url);
 const welcome=page.locator(".town-hero"),first=page.getByRole("button",{name:"Start playing",exact:true});
 // The player and two neighbors stand on the street.
 await expect(welcome.locator("[data-character=Player],[data-character=Morgan],[data-character=Priya]")).toHaveCount(3);
 await expect(page.locator(".world-home-tiles button")).toHaveCount(2);
 await expect(page.locator(".world-quick-grid button")).toHaveCount(4);
 // My day (AccessFlow merge) now leads the dashboard: Now must be in the first screen; play follows it.
 expect(await page.locator(".vs-now-main").evaluate(n=>n.getBoundingClientRect().top)).toBeLessThan(844);
 await expect(first).toBeVisible();
 expect(await page.evaluate(()=>document.querySelector("#screen").compareDocumentPosition(document.querySelector("#audio-quick"))&Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
 await page.getByRole("button",{name:"Visit the café",exact:true}).click();
 await expect(page.locator(".world-portrait .world-morgan")).toBeVisible();
 await expect(page.locator(".learner-speech .reply")).toHaveText("Hi! What would you like to order?");
});
