"use strict";
const {test,expect}=require("@playwright/test"),AxeBuilder=require("@axe-core/playwright").default;
const b=(p,n)=>p.getByRole("button",{name:n,exact:true});
test("apartment routine uses visual choices, keyboard input, reversible steps and returns to apartment at 320px",async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.emulateMedia({reducedMotion:"reduce"});await page.goto("http://127.0.0.1:8000/");
 await b(page,"Start playing").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"My apartment").click();
 await b(page,"My morning at home").click();await b(page,"Get ready for my day").click();await b(page,"Wet my hands").focus();await b(page,"Wet my hands").press("Enter");
 await expect(page.getByText("Hands: Wet",{exact:true})).toBeVisible();await expect(b(page,"Hear what is happening")).toBeVisible();
 await b(page,"Rub my hands with soap").click();await expect(page.getByText("Hands: Soapy",{exact:true})).toBeVisible();
 await b(page,"Go back one choice").click();await expect(page.getByText("Hands: Wet",{exact:true})).toBeVisible();
 await b(page,"Rub my hands with soap").click();await b(page,"Rinse and turn off the water").click();await b(page,"Dry my hands").click();
 await b(page,"Choose a sweater").click();await expect(page.getByText("Clothes: Sweater",{exact:true})).toBeVisible();
 await b(page,"Make a simple breakfast").click();await b(page,"Choose fruit").click();await expect(page.getByText("Breakfast: Fruit",{exact:true})).toBeVisible();
 await b(page,"Take a break").click();await b(page,"Resume adventure").click();await expect(page.getByText("Breakfast: Fruit",{exact:true})).toBeVisible();
 await b(page,"Save my breakfast for later").click();await b(page,"Pour a cup of water").click();await expect(page.getByText("Drink: Water",{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
 await b(page,"Save my water for later").click();await b(page,"Choose another activity").click();await expect(b(page,"My morning at home")).toBeVisible();await expect(b(page,"Open my kitchen cupboard")).toBeVisible();
});
test("home routine can be declined directly from the learner hub",async({page})=>{
 await page.goto("http://127.0.0.1:8000/");await b(page,"Start playing").click();await page.getByText("Try another story",{exact:true}).click();await b(page,"My morning at home").click();await b(page,"Rest for now").click();await b(page,"Choose another activity").click();await expect(page.getByRole("heading",{name:"Where would you like to go?"})).toBeVisible();
});
