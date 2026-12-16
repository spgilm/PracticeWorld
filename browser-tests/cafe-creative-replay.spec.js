const {test,expect}=require("@playwright/test");
async function open(page){
 await page.goto("http://127.0.0.1:8000/");
 await page.getByRole("button",{name:"Start playing",exact:true}).click();
 await page.getByRole("button",{name:"Make a café snack",exact:true}).click();
}
test("optional snack inspiration supports keyboard, editing and voluntary replay",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await open(page);
 const idea=page.getByRole("button",{name:"Garden sandwich",exact:true});
 await idea.focus();await page.keyboard.press("Enter");
 await expect(page.locator(".cafe-summary")).toContainText("bread, lettuce, tomato, bread");
 await expect(page.getByRole("button",{name:"Add Bread",exact:true})).toBeFocused();
 await expect(idea).toBeDisabled();
 await page.getByRole("button",{name:"Remove last ingredient",exact:true}).click();
 await expect(page.locator(".cafe-summary")).toHaveText("On your plate: bread, lettuce, tomato");
 await page.getByRole("button",{name:"Serve my snack",exact:true}).click();
 const replay=page.getByRole("button",{name:"Make snack 1 again",exact:true});
 await expect(replay).toBeEnabled();
 await replay.focus();await page.keyboard.press("Enter");
 await expect(page.locator(".cafe-summary")).toHaveText("On your plate: bread, lettuce, tomato");
 await expect(page.locator(".cafe-serving")).toHaveCount(1);
 await expect(replay).toBeDisabled();
 await page.getByRole("button",{name:"Take a break",exact:true}).click();
 await page.getByRole("button",{name:"Keep playing",exact:true}).click();
 await expect(page.locator(".cafe-summary")).toHaveText("On your plate: bread, lettuce, tomato");
});
test("phone-width café protects drink-only drafts and keeps free play available",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await open(page);
 await page.getByRole("button",{name:"Tea",exact:true}).click();
 await expect(page.getByRole("button",{name:"Garden sandwich",exact:true})).toBeDisabled();
 await page.getByRole("button",{name:"No drink",exact:true}).click();
 await expect(page.getByRole("button",{name:"Garden sandwich",exact:true})).toBeEnabled();
 await page.getByRole("button",{name:"Add Cheese",exact:true}).click();
 await expect(page.locator(".cafe-summary")).toContainText("cheese");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Leave café",exact:true}).click();
 await expect(page.getByRole("button",{name:"Make a café snack",exact:true})).toBeVisible();
});
