/** The trip planner: time to change buses, two buses side by side, a missed connection, no bus left and the way back (526–530). */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openTravelTraining==="function");
});
test("compare two buses, recover a missed connection and plan the way back",async({page})=>{
  expect(await routes.open(page,"fn:openTravelTraining")).toBe(true);
  const d=page.getByRole("dialog",{name:"Travel training"}), steps=d.locator(".travel-steps li");
  await d.getByRole("button",{name:"Plan my trip"}).tap();
  await expect(d.locator(".travel-option")).toHaveCount(2);
  await expect(steps).toHaveCount(5);
  await expect(d.getByRole("button",{name:"Use this bus"})).toHaveAttribute("aria-pressed","true");
  await d.getByRole("button",{name:"Use the later bus"}).tap();
  await expect(d.getByRole("button",{name:"Use the later bus"})).toHaveAttribute("aria-pressed","true");
  await expect(steps.nth(1)).toHaveText("Take Route 1 toward Riverside Park at 8:00 AM.");
  await expect(d.locator(".travel-arrive")).toHaveText("You arrive at 8:22 AM.");
  // The way back keeps the trip there on the screen.
  await d.getByRole("button",{name:"Plan my way back"}).tap();
  await expect(d.locator(".travel-back li").first()).toHaveText("Walk to the Job Center bus stop.");
  await expect(steps).toHaveCount(5);
  // Missing the 7 starts only the second leg again. The first is said once, as done.
  await d.getByRole("button",{name:"Plan the rest"}).tap();
  await expect(steps.first()).toHaveText("Done: you rode Route 1 to Town Square.");
  await expect(steps).toHaveCount(3);
  await expect(d.getByRole("heading",{name:"The rest of your trip"})).toBeVisible();
});
test("more time to change buses, and the last bus has gone",async({page})=>{
  expect(await routes.open(page,"fn:openTravelTraining")).toBe(true);
  const d=page.getByRole("dialog",{name:"Travel training"}), steps=d.locator(".travel-steps li");
  /** A menu by the words beside it. */
  const field=name=>d.locator("label.vs-field",{hasText:new RegExp("^"+name)}).locator("select");
  await field("To").selectOption("bank");
  await field("Leave at").selectOption("420");
  await d.getByRole("button",{name:"Plan my trip"}).tap();
  await expect(steps.nth(3)).toContainText("7:18 AM");
  await field("Time to change buses").selectOption("10");
  await d.getByRole("button",{name:"Plan my trip"}).tap();
  await expect(steps.nth(3)).toContainText("7:38 AM");
  await field("To").selectOption("jobs");
  await field("Leave at").selectOption("1080");
  await field("Time to change buses").selectOption("5");
  await d.getByRole("button",{name:"Plan my trip"}).tap();
  await expect(d.getByRole("heading",{name:"The part you can do today"})).toBeVisible();
  await expect(steps.last()).toHaveText("No Route 7 bus is left today from Town Square to Job Center after 6:15 PM.");
  await expect(d.locator(".travel-arrive")).toHaveCount(0);
  await d.getByRole("button",{name:"Plan for tomorrow morning"}).tap();
  await expect(steps.nth(1)).toContainText("at 7:00 AM.");
});
