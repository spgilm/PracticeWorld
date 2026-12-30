/** The Account screen: it explains itself, loads nothing until asked, and works offline. */
const {test,expect}=require("@playwright/test");
const {tool}=require("./academy-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
// Answer the public settings read here, so these tests never depend on the live project.
test.beforeEach(({page})=>page.route("**/auth/v1/settings",r=>r.fulfill({json:{external:{anonymous_users:true,google:false,email:true}}})));

test("the Account screen explains itself and loads nothing until asked",async({page})=>{
  const requests=[];
  page.on("request",r=>{ if(/supabase|jsdelivr\.net\/npm\/@supabase/.test(r.url())) requests.push(r.url()); });
  await page.goto(url);
  await page.evaluate(()=>openAccount());
  const d=page.locator("dialog.account-screen");
  await expect(d).toContainText("You don't need an account");
  await expect(d.getByRole("button",{name:"Try as a guest"})).toBeVisible();
  await expect(d.getByText("Staying signed out is always fine.")).toBeVisible();
  await d.locator("summary",{hasText:"What an account saves"}).click();
  await expect(d.locator(".account-what")).toContainText("Photos, unless you also turn on photo saving");
  expect(requests.filter(u=>/@supabase\/supabase-js/.test(u))).toEqual([]);
  expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith("pw-account")))).toEqual([]);
});

test("offline: a friendly message and the app keeps working",async({page,context})=>{
  await page.goto(url);
  await page.evaluate(()=>openAccount());
  const d=page.locator("dialog.account-screen");
  await expect(d.getByRole("button",{name:"Try as a guest"})).toBeVisible();
  await context.setOffline(true);
  await d.getByRole("button",{name:"Try as a guest"}).click();
  await expect(d.locator(".account-status")).toHaveText("You're offline. PracticeWorld still works on this device. Try again when you're back online.");
  await page.keyboard.press("Escape");
  await expect(d).toBeHidden();
  await context.setOffline(false);
});

test("Account is in Settings and the Staff academy",async({page})=>{
  await page.goto(url);
  expect(await page.evaluate(()=>practiceSettings.list().some(s=>s.id==="account"))).toBe(true);
  await page.evaluate(()=>openStaffAcademy());
  await tool(page.locator("dialog.staff-academy"),"Account (optional)");
  await expect(page.locator("dialog.account-screen")).toBeVisible();
});

test("the screen offers only the sign-in ways the server has switched on",async({page})=>{
  /** What the account service says about ways to sign in. */
  const settings=external=>r=>r.fulfill({json:{external}});
  await page.route("**/auth/v1/settings",settings({anonymous_users:false,google:false,email:true}));
  await page.goto(url);
  await page.evaluate(()=>openAccount());
  const d=page.locator("dialog.account-screen");
  await expect(d.getByRole("button",{name:"Try as a guest"})).toBeHidden();
  await expect(d.getByRole("button",{name:"Sign in with Google"})).toBeHidden();
  await expect(d.getByRole("button",{name:"Email me a sign-in link"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(d).toHaveCount(0);
  await page.unroute("**/auth/v1/settings");
  await page.route("**/auth/v1/settings",settings({anonymous_users:true,google:true,email:true}));
  await page.evaluate(()=>openAccount());
  const again=page.locator("dialog.account-screen[open]");
  await expect(again.getByRole("button",{name:"Sign in with Google"})).toBeVisible();
  await expect(again.getByRole("button",{name:"Try as a guest"})).toBeVisible();
});

test("a mistyped email stays in the box with a friendly message",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openAccount());
  const d=page.locator("dialog.account-screen");
  await d.locator("#account-email").fill("avery@example");
  await d.getByRole("button",{name:"Email me a sign-in link"}).click();
  await expect(d.locator(".account-status")).toHaveText("Check the email address and try again.");
  await expect(d.locator("#account-email")).toHaveValue("avery@example");
});
