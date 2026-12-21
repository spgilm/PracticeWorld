const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("state rules load on demand, grouped by region, with a search box",async({page})=>{
  await page.goto(url);
  const loaded=()=>page.evaluate(()=>Object.keys(stateRules.loaded).sort());
  expect(await loaded()).toEqual([]);
  await page.evaluate(()=>openStaffAcademy());
  const dialog=page.locator("dialog.staff-academy");
  await expect(dialog.locator(".academy-state-count")).toHaveText("Rules for 9 of 51 states. Always follow your agency's policies.");
  await expect(dialog.locator('.academy-state optgroup[label="Northeast"] option')).toHaveCount(9);
  await expect.poll(loaded).toEqual(["MA"]);
  await dialog.locator("#academy-state-find").fill("jersey");
  await expect(dialog.locator(".academy-state select")).toHaveValue("NJ");
  await dialog.locator('[data-course="reporting"]').click();
  await expect(dialog.locator(".academy-state-rules h4")).toHaveText("In New Jersey");
  await expect(dialog.locator(".academy-state-rules")).toContainText("1-800-832-9173");
  expect(await loaded()).toEqual(["MA","NJ"]);
  await page.reload();
  await page.evaluate(()=>openStaffAcademy());
  await expect(page.locator("dialog.staff-academy .academy-state select")).toHaveValue("NJ");
});

test("Pennsylvania rules read in Haitian Creole with numbers unchanged",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ localStorage.setItem("practiceworld.academy-state","PA"); practiceLanguage.set("ht"); openStaffAcademy(); });
  const dialog=page.locator("dialog.staff-academy");
  await dialog.locator('[data-course="reporting"]').click();
  await expect(dialog.locator(".academy-state-rules")).toContainText("1-800-490-8505");
  await expect(dialog.locator(".academy-state-rules")).toContainText("èdtan");
});
