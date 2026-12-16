"use strict";
const {test,expect}=require("@playwright/test"),AxeBuilder=require("@axe-core/playwright").default;
const b=(p,n)=>p.getByRole("button",{name:n,exact:true});
test("illustrated bus signs and spoken route remain optional on a narrow screen",async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.emulateMedia({reducedMotion:"reduce"});await page.goto("http://127.0.0.1:8000/");
 await b(page,"Start playing").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"Town bus").click();
 await b(page,"Choose Lakeside").focus();await b(page,"Choose Lakeside").press("Enter");await expect(b(page,"Choose Lakeside")).toBeFocused();await expect(b(page,"Hear my bus route")).toBeVisible();
 await b(page,"Board bus").click();await expect(page.getByText("Next stop: Garden",{exact:true})).toBeVisible();
 await page.getByText("Look at route signs",{exact:true}).click();await expect(page.locator("[aria-current=location]").filter({hasText:"Town square"})).toBeVisible();
 await b(page,"Next stop").focus();await b(page,"Next stop").press("Enter");await expect(b(page,"Next stop")).toBeFocused();await expect(page.locator(".transit-signs")).toHaveAttribute("open","");await expect(page.getByText("Current stop: Garden",{exact:true})).toBeVisible();await expect(page.getByText("Next stop: Lakeside",{exact:true})).toBeVisible();
 await b(page,"Take a break").click();await b(page,"Resume recreation").click();await expect(page.getByText("Next stop: Lakeside",{exact:true})).toBeVisible();
 await b(page,"Next stop").click();await expect(page.getByText("You are at your chosen stop.",{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
 await b(page,"Visit Lakeside").click();await expect(page.getByRole("heading",{name:"Lakeside fishing",exact:true})).toBeVisible();
});
