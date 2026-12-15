"use strict";
const {test,expect}=require("@playwright/test");
const b=(p,name)=>p.getByRole("button",{name,exact:true});
test("picture matching can return only the last pair to play with reveal intact",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:"reduce"});await page.goto("http://127.0.0.1:8000/");
 await b(page,"Start playing").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"Picture matching").click();
 const undo=b(page,"Return last pair to the board");await expect(undo).toBeDisabled();await b(page,"Show all pictures").click();
 await b(page,"Tile 1: Sun").click();await b(page,"Tile 6: Sun").click();await expect(page.locator(".match-tile[data-matched=true]")).toHaveCount(2);
 await b(page,"Tile 2: Leaf").click();await b(page,"Tile 5: Leaf").click();await expect(page.locator(".match-tile[data-matched=true]")).toHaveCount(4);
 await undo.focus();await undo.press("Enter");await expect(page.locator(".match-tile[data-matched=true]")).toHaveCount(2);await expect(page.locator(".match-tile[data-revealed=true]")).toHaveCount(6);await expect(b(page,"Tile 2: Leaf")).toBeEnabled();
 await undo.click();await expect(page.locator(".match-tile[data-matched=true]")).toHaveCount(0);await expect(undo).toBeDisabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
