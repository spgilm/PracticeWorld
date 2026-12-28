/** Activities in a browser: symbols, custom words, pause and drafts that are never saved. */
const {test,expect}=require("@playwright/test");const AxeBuilder=require("@axe-core/playwright").default;const url="http://127.0.0.1:8000/";
for(const [title,item] of [["Pack a grocery order","Apples"],["Prepare a café table","Clean cup"],["Plan a personal outing","Water bottle"]])test(title+" reversible object interaction",async({page})=>{await page.goto(url);await page.getByRole("button",{name:new RegExp(title)}).click();await page.getByRole("button",{name:"Select "+item,exact:true}).click();await page.getByRole("button",{name:"Place selected item"}).click();await expect(page.getByRole("button",{name:"Remove "+item,exact:true})).toBeVisible();await page.getByRole("button",{name:"Remove "+item,exact:true}).click();await expect(page.getByRole("button",{name:"Select "+item,exact:true})).toBeVisible();});
test("symbol category custom word and pause draft",async({page})=>{await page.goto(url);await page.getByRole("button",{name:/Plan a personal outing/}).click();await page.getByRole("button",{name:"Support and choices"}).click();await page.getByRole("button",{name:"help",exact:true}).click();await page.getByRole("button",{name:"Hide symbols"}).click();await expect(page.locator(".board-symbol")).toHaveCount(0);await page.getByLabel("Add a temporary practice word").fill("Bus");await page.getByRole("button",{name:"Add word",exact:true}).click();await expect(page.getByRole("button",{name:"Bus",exact:true})).toBeVisible();await page.getByRole("button",{name:"Take a break"}).click();await page.getByRole("button",{name:"Resume when ready"}).click();await expect(page.locator(".message")).toHaveText("help");await expect(page.getByRole("button",{name:"Bus",exact:true})).toBeVisible();});
for(const width of [320,768,1280])test("activity axe "+width,async({page})=>{await page.setViewportSize({width,height:900});await page.goto(url);await page.getByRole("button",{name:/Plan a personal outing/}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);});
test("a chosen thing survives a break, and typed words are never saved",async({page})=>{
  await page.addInitScript(()=>localStorage.setItem("practiceworld:workplace:v1","{}"));
  await page.goto(url);
  // What the retired grocery store, café and library kept is cleared.
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld:workplace:v1"))).toBeNull();
  await page.getByRole("button",{name:/Pack a grocery order/}).click();
  await page.getByRole("button",{name:"Select Apples",exact:true}).click();
  await page.getByLabel("Type your own message").fill("fictional private draft");
  await page.getByRole("button",{name:"Take a break"}).click();
  await expect(page.getByRole("heading",{name:"Pack a grocery order · Paused"})).toBeVisible();
  await page.getByRole("button",{name:"Resume when ready"}).click();
  await expect(page.getByText("Selected: Apples",{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).not.toContain("fictional private draft");
});
test("two buttons pick a word, and a mix-up can be put right",async({page})=>{
  await page.goto(url);
  await page.getByRole("button",{name:/Pack a grocery order/}).click();
  await page.getByText("Use two buttons",{exact:true}).click();
  await page.getByRole("button",{name:"Next choice"}).click();
  await page.getByRole("button",{name:"Pick this choice"}).click();
  await expect(page.locator(".message")).toHaveText("Hello");
  await page.getByRole("button",{name:"Clear message"}).click();
  await page.getByRole("button",{name:"You misunderstood",exact:true}).click();
  await page.getByRole("button",{name:"Communicate",exact:true}).click();
  await expect(page.locator(".reply")).toContainText("misunderstood");
});
