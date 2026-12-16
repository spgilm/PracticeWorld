"use strict";
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
const b=(p,name)=>p.getByRole("button",{name,exact:true});
const click=(p,name)=>b(p,name).click();
async function town(p){await p.goto(url);await click(p,"Explore the student town");await click(p,"Go to Town square");}
test("music note tiles edit silently with keyboard, undo and reversal",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:"reduce"});await town(page);await click(page,"Music studio");
 await click(page,"Add note C");await click(page,"Add note G");await b(page,"Change note 1: C").focus();await b(page,"Change note 1: C").press("Enter");
 await expect(page.getByText("Your melody: D · G",{exact:true})).toBeVisible();
 await click(page,"Reverse melody");await expect(page.getByText("Your melody: G · D",{exact:true})).toBeVisible();await click(page,"Undo last note");
 await expect(page.getByText("Your melody: G",{exact:true})).toBeVisible();await click(page,"Take a break");await click(page,"Resume recreation");await expect(page.getByText("Your melody: G",{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("companion toys can be canceled and quiet viewing remains voluntary",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:"reduce"});await page.goto(url);await click(page,"Play with a pet");await click(page,"Choose rabbit");
 await page.getByRole("button",{name:/Ribbon$/}).click();await click(page,"Put toy away");await expect(b(page,"Use ribbon with companion")).toHaveCount(0);
 await page.getByRole("button",{name:/Ribbon$/}).click();await click(page,"Use ribbon with companion");await expect(page.getByText("Your companion played with the ribbon.",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:/Watch the view$/}).click();await click(page,"Use window with companion");await expect(page.getByText("You and your companion are watching the view.",{exact:true})).toBeVisible();
 await click(page,"Take a break");await click(page,"Keep playing");await click(page,"No companion");await expect(page.locator(".pet-play-scene")).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("garden can be replanted without harvesting",async({page})=>{
 await town(page);await click(page,"Community garden");await click(page,"Plant basil");await click(page,"Water basil");
 await page.getByText("Change my garden",{exact:true}).click();await click(page,"Remove basil");await expect(b(page,"Plant basil")).toBeVisible();
 await click(page,"Plant basil");await expect(b(page,"Water basil")).toBeVisible();
});
test("snack layer edits are available without requiring a clear plate",async({page})=>{
 await page.goto(url);await click(page,"Make a café snack");await click(page,"Add Bread");await click(page,"Add Cheese");await click(page,"Add Tomato");
 await page.getByText("Change my snack",{exact:true}).click();await click(page,"Remove Cheese at layer 2");
 await expect(page.getByText("On your plate: bread, tomato",{exact:true})).toBeVisible();
 await page.getByText("Change my snack",{exact:true}).click();await click(page,"Reverse snack layers");await expect(page.getByText("On your plate: tomato, bread",{exact:true})).toBeVisible();
});
