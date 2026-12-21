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

test("staff can find a translated course and return to their results on a phone",async({page})=>{
  await page.setViewportSize({width:360,height:760});
  await page.goto(url);
  await page.evaluate(()=>openStaffAcademy());
  const dialog=page.locator("dialog.staff-academy");
  await dialog.locator("#staff-language").selectOption("es");
  const search=dialog.getByRole("searchbox",{name:"Buscar un curso"});
  await search.fill("verificacion");
  const course=dialog.locator('[data-course="evv"]');
  await expect(course).toContainText("Verificación electrónica");
  await expect(dialog.locator("[data-course]")).toHaveCount(1);
  await course.click();
  await dialog.getByRole("button",{name:"Volver a los cursos",exact:true}).click();
  await expect(course).toBeFocused();
  await expect(search).toHaveValue("verificacion");
  await search.fill("");
  await expect(dialog.locator("[data-course]")).toHaveCount(29);
});

test("a mistaken diagnosis can be corrected during aging practice",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openStaffAcademy("aging"));
  const dialog=page.locator("dialog.staff-academy");
  for(const name of ["Practice","Write that Rosa has dementia","Follow the correction process and describe the help Rosa needed"]){
    await dialog.getByRole("button",{name,exact:true}).click();
  }
  await expect(dialog.locator(".lesson-outcome")).toContainText("specific observations");
  await dialog.getByRole("button",{name:"Go back one step",exact:true}).click();
  await expect(dialog.locator(".lesson-prompt")).toContainText("correct the record");
});
