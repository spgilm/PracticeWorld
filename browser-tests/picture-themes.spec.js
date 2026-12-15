"use strict";
const {test,expect}=require("@playwright/test");const b=(p,n)=>p.getByRole("button",{name:n,exact:true});
test("everyday picture matching offers voluntary visual and spoken explanations at 320px",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:"reduce"});await page.goto("http://127.0.0.1:8000/");
 await b(page,"Start playing").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"Picture matching").click();
 await b(page,"Show all pictures").click();await page.getByText("Choose pictures",{exact:true}).click();await b(page,"Kitchen").focus();await b(page,"Kitchen").press("Enter");
 await expect(page.getByRole("heading",{name:"Kitchen pictures"})).toBeVisible();await expect(page.locator(".match-tile[data-revealed=true]")).toHaveCount(6);
 await b(page,"Tile 1: Cup").click();await page.getByText("About Cup",{exact:true}).click();await expect(page.getByText("A cup holds a drink.",{exact:true})).toBeVisible();await expect(b(page,"Hear about Cup")).toBeVisible();
 await b(page,"Tile 6: Cup").click();await expect(page.locator(".match-tile[data-matched=true]")).toHaveCount(2);
 await b(page,"Return last pair to the board").click();await expect(page.locator(".match-tile[data-matched=true]")).toHaveCount(0);
 await page.getByText("Choose pictures",{exact:true}).click();await b(page,"Going out").click();await expect(b(page,"Tile 1: Bag")).toBeVisible();await expect(page.locator(".match-tile[data-revealed=true]")).toHaveCount(6);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
