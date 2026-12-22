const {test,expect}=require("@playwright/test"),url="http://127.0.0.1:8000/";
test("free-play snack visually stacks selected ingredients and keeps creations between visits",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Make a café snack",exact:true}).click();
 await page.getByRole("button",{name:"Add Bread",exact:true}).click();await page.getByRole("button",{name:"Add Cheese",exact:true}).click();await page.getByRole("button",{name:"Add Tomato",exact:true}).click();
 await expect(page.locator(".cafe-stack svg")).toHaveCount(3);await page.getByRole("button",{name:"Remove last ingredient",exact:true}).click();await expect(page.locator(".cafe-stack svg")).toHaveCount(2);
 await page.getByRole("button",{name:"Juice",exact:true}).click();await page.getByRole("button",{name:"Serve my snack",exact:true}).click();
 await expect(page.locator(".cafe-serving")).toHaveCount(1);await expect(page.locator(".cafe-serving-art svg")).toHaveCount(3);await expect(page.locator(".cafe-stack svg")).toHaveCount(0);
 await page.getByRole("button",{name:"Leave café",exact:true}).click();await page.getByRole("button",{name:"Make a café snack",exact:true}).click();await expect(page.locator(".cafe-serving")).toHaveCount(1);
 await page.getByRole("button",{name:"Remove snack 1",exact:true}).click();await expect(page.locator(".cafe-serving")).toHaveCount(0);
});
test("snack play supports pause, AAC, keyboard and reduced motion on mobile",async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.emulateMedia({reducedMotion:"reduce"});await page.goto(url);await page.getByRole("button",{name:"Make a café snack",exact:true}).click();
 const bread=page.getByRole("button",{name:"Add Bread",exact:true});await bread.focus();await page.keyboard.press("Enter");await expect(bread).toBeFocused();
 expect(await page.locator(".cafe-stack svg").evaluate(n=>n.getAnimations().length)).toBe(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Take a break",exact:true}).click();await expect(bread).toHaveCount(0);await page.getByRole("button",{name:"Keep playing",exact:true}).click();await expect(page.locator(".cafe-stack svg")).toHaveCount(1);
 await page.getByRole("button",{name:"Open communication tools",exact:true}).click();await expect(page.locator("#shared-aac")).toBeVisible();await page.getByRole("button",{name:"Close communication tools",exact:true}).click();await expect(page.locator(".cafe-stack svg")).toHaveCount(1);
});
test("garden pots themselves plant, grow and harvest",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Grow a garden",exact:true}).click();const pots=page.locator(".garden-pot-grid");
 await expect(pots.getByRole("button")).toHaveCount(5);await pots.getByRole("button",{name:"Plant sunflower",exact:true}).click();await expect(pots.getByRole("button",{name:"Water sunflower",exact:true})).toContainText("Seedling");
 await pots.getByRole("button",{name:"Water sunflower",exact:true}).click();await expect(pots.getByRole("button",{name:"Water sunflower",exact:true})).toContainText("Growing");
 await pots.getByRole("button",{name:"Water sunflower",exact:true}).click();await pots.getByRole("button",{name:"Harvest sunflower",exact:true}).click();await expect(pots.getByRole("button",{name:"Plant sunflower",exact:true})).toBeVisible();await expect(page.locator("#screen").getByText("Harvest collection: sunflower: 1",{exact:true})).toBeVisible();
});
test("bowling pin illustrations follow authoritative state",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Go bowling",exact:true}).click();await expect(page.locator(".bowling-pin-slot svg")).toHaveCount(10);await page.getByRole("button",{name:"Roll center",exact:true}).click();await expect(page.locator(".bowling-pin-slot svg")).toHaveCount(5);await page.getByRole("button",{name:"Reset lane",exact:true}).click();await expect(page.locator(".bowling-pin-slot svg")).toHaveCount(10);
});
