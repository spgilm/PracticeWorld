"use strict";
const {test,expect}=require("@playwright/test");const b=(p,name)=>p.getByRole("button",{name,exact:true});
test("companion resting place is shared across the pet lounge and pet play, keyboard accessible and free",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:"reduce"});await page.goto("http://127.0.0.1:8000/");
 await b(page,"Start playing").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"Pet lounge").click();
 await b(page,"Choose rabbit").click();await b(page,"Soft blanket").focus();await b(page,"Soft blanket").press("Enter");
 await expect(b(page,"Soft blanket")).toBeFocused();await expect(b(page,"Soft blanket")).toHaveAttribute("aria-pressed","true");await expect(page.getByText("Resting place: Soft blanket",{exact:true})).toBeVisible();
 await b(page,"Return to town").click();await b(page,"Play with a pet").click();await expect(b(page,"Soft blanket")).toHaveAttribute("aria-pressed","true");
 await b(page,"Garden mat").click();await expect(page.getByText("Resting place: Garden mat",{exact:true})).toBeVisible();
 await b(page,"Leave activity").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"Pet lounge").click();await expect(b(page,"Garden mat")).toHaveAttribute("aria-pressed","true");
 await b(page,"Open space").click();await expect(page.getByText("Resting place: Open space",{exact:true})).toBeVisible();await expect(page.getByText("Town wallet: $20",{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
