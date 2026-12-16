"use strict";
const {test,expect}=require("@playwright/test"),AxeBuilder=require("@axe-core/playwright").default;
const b=(p,n)=>p.getByRole("button",{name:n,exact:true});
test("illustrated list tracks basket reversibly without requiring purchase at 320px",async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.emulateMedia({reducedMotion:"reduce"});await page.goto("http://127.0.0.1:8000/");
 await b(page,"Go grocery shopping").click();await page.getByText("Use a shopping list (optional)",{exact:true}).click();
 await b(page,"Picnic list").focus();await b(page,"Picnic list").press("Enter");await expect(b(page,"Picnic list")).toBeFocused();
 await expect(page.getByRole("heading",{name:"My shopping list"})).toBeVisible();await expect(b(page,"Hear my shopping list")).toBeVisible();
 const list=page.locator(".market-container").filter({has:page.getByRole("heading",{name:"My shopping list"})});
 const bread=list.locator(".memory-card").filter({has:page.getByText("Bread",{exact:true})});
 await expect(bread.getByText("Not in basket",{exact:true})).toBeVisible();await b(page,"Add Bread · $2").click();await expect(bread.getByText("In basket",{exact:true})).toBeVisible();
 await b(page,"Return Bread (1)").click();await expect(bread.getByText("Not in basket",{exact:true})).toBeVisible();await b(page,"Add Juice · $2").click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
 await b(page,"Review basket").click();await b(page,"Pay $2").click();await expect(page.getByRole("heading",{name:"My kitchen cupboard"})).toBeVisible();
 await b(page,"Back to supermarket").click();await expect(page.locator(".market-wallet")).toHaveText("Town wallet: $18 · Basket: $0");
 await b(page,"No shopping list").click();await expect(page.getByRole("heading",{name:"My shopping list"})).toHaveCount(0);await expect(b(page,"No shopping list")).toBeFocused();
});
