/** Catalog groups start folded and reopen on request. */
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
	await page.locator('.main-menu [data-page="practice"]').click();
	await page.getByText("See more",{exact:true}).click();
	await page.getByRole("button",{name:"See everything",exact:true}).click();
	await page.getByText("Everyday adventures",{exact:true}).click();
	await expect(page.getByRole("button",{name:"Plan a park picnic",exact:true})).toBeVisible();
	// Folding the group closed again hides its activities without deleting them.
	await page.getByText("Everyday adventures",{exact:true}).click();
	await expect(page.getByRole("button",{name:"Plan a park picnic",exact:true})).toBeHidden();
	await page.getByRole("button",{name:"Open all groups",exact:true}).click();
	await expect(page.getByRole("button",{name:/Pack a grocery order/})).toBeVisible();
	await page.getByRole("button",{name:"Fold all groups closed",exact:true}).click();
	await expect(page.getByRole("button",{name:/Pack a grocery order/})).toBeHidden();
	// A reload remembers the explicit choice (now folded again), rather than reverting to the default.
	await page.reload();
	await page.evaluate(()=>mainPages.show("all"));
	await expect(page.getByText("Everyday adventures",{exact:true})).toBeVisible();
	await expect(page.getByRole("button",{name:"Plan a park picnic",exact:true})).toBeHidden();
});
