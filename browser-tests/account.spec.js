const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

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
  await expect(d.locator(".account-what")).toContainText("Photos and videos");
  expect(requests.filter(u=>/@supabase\/supabase-js/.test(u))).toEqual([]);
  expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith("pw-account")))).toEqual([]);
});

test("offline: a friendly message and the app keeps working",async({page,context})=>{
  await page.goto(url);
  await context.setOffline(true);
  await page.evaluate(()=>openAccount());
  const d=page.locator("dialog.account-screen");
  await d.getByRole("button",{name:"Try as a guest"}).click();
  await expect(d.locator(".account-status")).toHaveText("You're offline. PracticeWorld still works on this device. Try again when you're back online.");
  await page.keyboard.press("Escape");
  await expect(d).toBeHidden();
  await context.setOffline(false);
});

test("Account is in Play preferences and the Staff academy",async({page})=>{
  await page.goto(url);
  expect(await page.evaluate(()=>practiceSettings.list().some(s=>s.id==="account"))).toBe(true);
  await page.evaluate(()=>openStaffAcademy());
  await page.locator("dialog.staff-academy .academy-account").click();
  await expect(page.locator("dialog.account-screen")).toBeVisible();
});
