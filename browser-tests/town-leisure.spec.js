/** Town leisure: adventure choices, and a café order that keeps what was bought. */
const {test,expect}=require("@playwright/test");
test("adventure choices can change, pause and skip",async({page})=>{
 await page.goto("http://127.0.0.1:8000/");await page.getByRole("button",{name:"Plan a park picnic",exact:true}).click();
 await page.getByRole("button",{name:"Invite a friend",exact:true}).click();
 await expect(page.locator("#screen").getByText("Your choice: Invite a friend")).toBeVisible();
 await page.getByRole("button",{name:"Change my choice",exact:true}).click();
 await page.getByRole("button",{name:"Go on my own",exact:true}).click();
 await page.getByRole("button",{name:"Take a break",exact:true}).click();
 await page.getByRole("button",{name:"Resume adventure",exact:true}).click();
 await expect(page.locator("#screen").getByText("Your choice: Go on my own")).toBeVisible();
 await page.getByRole("button",{name:"Continue adventure",exact:true}).click();
 await page.getByRole("button",{name:"Skip this situation",exact:true}).click();
 await page.getByRole("button",{name:"Skip this situation",exact:true}).click();
 await expect(page.locator("#screen").getByText(/Your adventure is finished/)).toBeVisible();
});
test("town café order preserves inventory on return and supports refusal",async({page})=>{
 await page.goto("http://127.0.0.1:8000/");await page.getByRole("button",{name:"Explore the town",exact:true}).click();await expect(page.locator(".explore-where")).toBeVisible();
 await page.getByRole("button",{name:"Go to Town square",exact:true}).click();
 await page.getByRole("button",{name:"Go to Café meeting area",exact:true}).click();
 await page.getByRole("button",{name:"Order at the café",exact:true}).click();
 await page.getByRole("button",{name:/Pick up Tea/}).click();
 await page.getByRole("button",{name:"Place in Order tray",exact:true}).click();
 await expect(page.locator("#screen").getByText(/Selected total: \$2/)).toBeVisible();
 await page.getByRole("button",{name:"Return to town",exact:true}).click();
 await page.getByRole("button",{name:"Order at the café",exact:true}).click();
 await expect(page.locator("#screen").getByText(/Selected total: \$2/)).toBeVisible();
 await page.getByRole("button",{name:"No, thank you.",exact:true}).click();
 await page.getByRole("button",{name:"Resume activity",exact:true}).click();
 await expect(page.locator("#screen").getByText(/Selected total: \$2/)).toBeVisible();
 await page.getByRole("button",{name:"Review choices",exact:true}).click();
 await page.getByRole("button",{name:"Confirm practice choices",exact:true}).click();
 await expect(page.locator("#screen").getByText(/Practice purchase complete/)).toBeVisible();
});
