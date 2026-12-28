/** Free play: snacks, the garden and access on a phone. */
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
 await page.getByRole("button",{name:"Open talk board",exact:true}).click();await expect(page.locator("#shared-aac")).toBeVisible();await page.getByRole("button",{name:"Close talk board",exact:true}).click();await expect(page.locator(".cafe-stack svg")).toHaveCount(1);
});
test("garden pots themselves plant, grow and harvest",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Potted plants",exact:true}).click();const garden=page.getByRole("dialog",{name:"Potted plants"}),pot=garden.locator('[data-pot="sunflower"]'),said=garden.locator(".hobby-say");
 await expect(garden.locator("[data-pot]")).toHaveCount(5);
 for(const words of ["You planted sunflower. Now it needs water.","You watered the sunflower. It’s growing.","The sunflower is ready. Tap it to pick it.","You picked a sunflower. It’s in your basket."]){ await pot.click(); await expect(said).toHaveText(words); }
 await expect(garden.getByText("Sunflower: 1",{exact:true})).toBeVisible();
});
