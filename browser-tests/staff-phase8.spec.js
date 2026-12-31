/** State rules on demand, by region, and in Haitian Creole and Spanish with numbers unchanged. */
const {test,expect}=require("@playwright/test");
const {tool,setup}=require("./academy-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("state rules load on demand, grouped by region, with a search box",async({page})=>{
  await page.goto(url);
  /** The states whose rules have been loaded. */
  const loaded=()=>page.evaluate(()=>typeof stateRules==="undefined"?[]:Object.keys(stateRules.loaded).sort());
  expect(await loaded()).toEqual([]);
  await page.evaluate(()=>openStaffAcademy());
  const dialog=page.locator("dialog.staff-academy");
  await expect(dialog.locator(".academy-state-count")).toHaveText("Rules for 51 of 51 states. Always follow your agency's policies.");
  await expect(dialog.locator('.academy-state optgroup[label="Northeast"] option')).toHaveCount(9);
  await expect(dialog.locator('.academy-state optgroup[label="Midwest"] option')).toHaveCount(12);
  await expect(dialog.locator('.academy-state optgroup[label="West"] option')).toHaveCount(13);
  const south=await dialog.locator('.academy-state optgroup[label="South"] option').allTextContents();
  expect(south).toHaveLength(17);
  expect(south).toEqual([...south].sort());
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

test("rules wait for their translation, and show in English when it can’t come",async({page})=>{
  let send; const wait=new Promise(done=>{ send=done; }), late=/\/src\/states\/FL-lang\.js$/;
  await page.route(late,async r=>{ await wait; await r.continue(); });
  await page.goto(url);
  await page.evaluate(()=>{ localStorage.setItem("practiceworld.academy-state","FL"); practiceLanguage.set("es"); openStaffAcademy(); });
  const dialog=page.locator("dialog.staff-academy"), rules=dialog.locator(".academy-state-rules");
  await dialog.locator('[data-course="reporting"]').click();
  // The rules are here and their translation isn't. Nothing half in English shows.
  await expect.poll(()=>page.evaluate(()=>!!stateRules.loaded.FL)).toBe(true); await expect(dialog).not.toContainText("Call the Florida Abuse Hotline");
  send(); await expect(rules).toContainText("línea de abuso de Florida");
  await page.unroute(late); await page.route(/\/src\/states\/PA-lang\.js$/,r=>r.abort());
  expect(await page.evaluate(()=>stateRules.load("PA").then(state=>state.code))).toBe("PA");
});

test("Florida rules read in Spanish, with the number and the source link",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ localStorage.setItem("practiceworld.academy-state","FL"); practiceLanguage.set("es"); openStaffAcademy(); });
  const dialog=page.locator("dialog.staff-academy");
  await dialog.locator('[data-course="reporting"]').click();
  await expect(dialog.locator(".academy-state-rules")).toContainText("1-800-962-2873");
  await expect(dialog.locator(".academy-state-rules")).toContainText("línea de abuso de Florida");
  await expect(dialog.locator('a[href="https://www.myflfamilies.com/services/abuse/abuse-hotline"]').first()).toBeVisible();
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
  await expect(dialog.locator("[data-course]")).toHaveCount(require("../src/staff-academy.js").courses.length);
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

test("a supervisor builds a paginated link and prints only the assigned courses",async({page})=>{
  await page.setViewportSize({width:360,height:780});
  await page.addInitScript(()=>{window.__printed=0;window.print=()=>{window.__printed++;};});
  await page.goto(url+"?source=private");
  await page.evaluate(()=>openStaffAcademy());
  const dialog=page.locator("dialog.staff-academy");
  /** Presses a button by its name. */
  const press=name=>dialog.getByRole("button",{name,exact:true}).click();
  await tool(dialog,"Create a practice link");
  await dialog.getByLabel("Rules for",{exact:true}).selectOption("NY");
  await expect(dialog.getByRole("button",{name:"Review selection"})).toBeDisabled();
  await expect(dialog.getByRole("checkbox")).toHaveCount(6);
  await dialog.getByLabel("Person-centered support").check();
  await press("Next courses");
  await dialog.getByLabel("Reporting abuse and neglect").check();
  await press("Review selection");
  await press("Edit selection");
  await expect(dialog.getByLabel("Reporting abuse and neglect")).toBeChecked();
  await press("Previous courses");
  await expect(dialog.getByLabel("Person-centered support")).toBeChecked();
  await press("Review selection");
  const field=dialog.getByLabel("Practice link",{exact:true});
  await expect(field).toHaveValue(url+"#academy=courses:person-centered,reporting&state=NY");
  await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{value:undefined,configurable:true}));
  await press("Copy practice link");
  await expect(field).toBeFocused();
  await expect(dialog.getByRole("status")).toContainText("Copy the selected link");
  expect(await field.evaluate(input=>input.value.slice(input.selectionStart,input.selectionEnd))).toBe(await field.inputValue());
  await press("Print team checklist");
  await expect.poll(()=>page.evaluate(()=>window.__printed)).toBe(1);
  const sheet=page.locator("#print-sheet");
  await expect(sheet).toContainText("New York");
  await expect(sheet.locator(".assignment-print h3")).toHaveText(["Person-centered support","Reporting abuse and neglect"]);
  await expect(sheet.locator(".assignment-print p")).toHaveCount(6);
  await expect(sheet).not.toContainText("Seizure first aid");
});

test("assigned courses keep their state and language without changing local rules",async({page})=>{
  await page.addInitScript(()=>localStorage.setItem("practiceworld.academy-state","RI"));
  await page.goto(url+"#academy=courses:reporting,retired,privacy,privacy&state=NY");
  const dialog=page.locator("dialog.staff-academy");
  await expect(dialog.getByRole("heading",{name:"Your assigned practice"})).toBeFocused();
  await expect(dialog.locator("[data-course]")).toHaveCount(2);
  await dialog.locator('[data-course="reporting"]').click();
  await expect(dialog.locator(".academy-state-rules h4")).toHaveText("In New York");
  await dialog.getByRole("button",{name:"Back to courses"}).click();
  await expect(dialog.locator('[data-course="reporting"]')).toBeFocused();
  await dialog.locator("#staff-language").selectOption("es");
  await expect(dialog.getByRole("heading",{name:"Su práctica asignada"})).toBeVisible();
  await expect(dialog.locator("[data-course]")).toHaveCount(2);
  await dialog.getByRole("button",{name:"Mostrar todos los cursos"}).click();
  await expect(dialog.locator(".academy-state select")).toHaveValue("RI");
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.academy-state"))).toBe("RI");
});

test("practice certificates and self-paced refreshers use only completed courses",async({page})=>{
  await page.setViewportSize({width:375,height:740});
  await page.addInitScript(()=>{window.__printed=0;window.print=()=>{window.__printed++;};});
  await page.goto(url);
  await page.evaluate(()=>{
    localStorage.setItem("practiceworld.academy.v1",JSON.stringify(["seizure","privacy","mobility","grief"]));
    localStorage.setItem("practiceworld.academy-dates.v1",JSON.stringify({seizure:"2026-01-02"}));
    openStaffAcademy();
  });
  const dialog=page.locator("dialog.staff-academy");
  /** Presses a button by its name. */
  const press=name=>dialog.getByRole("button",{name,exact:true}).click();
  await tool(dialog,"My practice record");
  await expect(dialog.locator("select option")).toHaveCount(4);
  await dialog.getByLabel("Completed course").selectOption("seizure");
  await dialog.getByLabel("Name to print (not saved)").fill("Example Staff");
  await press("Print certificate of practice");
  await expect.poll(()=>page.evaluate(()=>window.__printed)).toBe(1);
  const sheet=page.locator("#print-sheet");
  for(const line of ["Certificate of practice","Seizure first aid","Practice only. Not a certification.","Example Staff","Jan 2, 2026"]){
    await expect(sheet).toContainText(line);
  }
  await press("5-minute refresher");
  await press("Back to my record");
  await expect(dialog).not.toContainText("Last refresher");
  await press("5-minute refresher");
  const prompts=new Set();
  for(let i=1;i<=10;i++){
    await expect(dialog.getByRole("heading",{name:new RegExp("Step "+i+" of 10")})).toBeFocused();
    prompts.add(await dialog.locator(".lesson-prompt").innerText());
    await dialog.locator(".refresher-options button").first().click();
    await expect(dialog.locator(".academy-why")).not.toBeEmpty();
    await press(i===10?"Finish refresher":"Next");
  }
  expect(prompts.size).toBe(10);
  await expect(dialog.getByRole("heading",{name:"Refresher complete"})).toBeFocused();
  await press("Back to my record");
  await expect(dialog).toContainText("Last refresher");
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.academy-refresher.v1"))).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain("Example Staff");
});
