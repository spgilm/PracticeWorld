const {test,expect}=require("@playwright/test");
// This file intentionally overrides the suite-wide storageState fixture (see playwright.config.js)
// with a clean, empty one, so these tests see the real fresh-visit default: every catalog group
// folded closed. Other spec files load with the groups pre-opened so their gameplay steps keep
// working without being rewritten.
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
test("catalog groups start folded closed on a fresh visit and reopen on request",async({page})=>{
	await page.goto(url);
	await expect(page.getByRole("button",{name:/Everyday adventures/})).toBeHidden();
	await expect(page.getByRole("button",{name:"Plan a park picnic",exact:true})).toBeHidden();
	await page.getByRole("button",{name:"All activities",exact:true}).click();
	await page.getByText("Everyday adventures",{exact:true}).click();
	await expect(page.getByRole("button",{name:"Plan a park picnic",exact:true})).toBeVisible();
	// Folding the group closed again hides its activities without deleting them.
	await page.getByText("Everyday adventures",{exact:true}).click();
	await expect(page.getByRole("button",{name:"Plan a park picnic",exact:true})).toBeHidden();
	await page.getByRole("button",{name:"Open all groups",exact:true}).click();
	await expect(page.getByRole("button",{name:"Explore the grocery store",exact:true})).toBeVisible();
	await page.getByRole("button",{name:"Fold all groups closed",exact:true}).click();
	await expect(page.getByRole("button",{name:"Explore the grocery store",exact:true})).toBeHidden();
	// A reload remembers the explicit choice (now folded again), rather than reverting to the default.
	await page.reload();
	await expect(page.getByRole("button",{name:"Plan a park picnic",exact:true})).toBeHidden();
});
