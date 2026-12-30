/** Recreation: the bus to the garden, the photo walk and the gallery. */
const {test,expect}=require("@playwright/test");
const {openSettings}=require("./frame-kit.js");
/** Opens the app and goes into town, or to the staff residence. */
const town=async page=>{await page.goto("http://127.0.0.1:8000/");await page.getByRole("button",{name:"Explore the town",exact:true}).click();await expect(page.locator(".explore-where")).toBeVisible();await page.getByRole("button",{name:"Go to Town square",exact:true}).click();};
test("bus journey permits deliberate arrival and connects to gardening",async({page})=>{await town(page);await page.getByRole("button",{name:/^Go to Bus stop$/}).click();await page.getByRole("button",{name:"Town bus",exact:true}).click();await page.getByRole("button",{name:"Choose Garden",exact:true}).click();await page.getByRole("button",{name:"Board bus",exact:true}).click();await page.getByRole("button",{name:"Next stop",exact:true}).click();await expect(page.locator("#screen").getByText("Current stop: Garden",{exact:true})).toBeVisible();await page.getByRole("button",{name:"Visit Garden",exact:true}).click();await expect(page.getByRole("heading",{name:"Potted plants",exact:true})).toBeVisible();});
test("the photo walk keeps photos with simplified scenery and can reopen the album",async({page})=>{
 await town(page);await openSettings(page);await page.getByLabel("Allow motion",{exact:true}).uncheck();await page.getByRole("button",{name:"Simplify scenery",exact:true}).click();await page.getByRole("button",{name:"Close settings",exact:true}).click();
 await page.getByRole("button",{name:"Photography walk",exact:true}).click(); const d=page.getByRole("dialog",{name:"Photography walk"});
 await expect(page.locator("body")).toHaveClass(/no-play-motion/);await expect(d.locator(".hobby-stage>svg")).toBeHidden();
 await d.getByRole("button",{name:"Left view",exact:true}).click();await d.getByRole("button",{name:"Keep photo",exact:true}).click();
 await d.getByRole("button",{name:"Open my photo album",exact:true}).click();
 await expect(page.getByRole("dialog",{name:"Photo album"}).locator("figcaption").filter({hasText:"Garden — left view"})).toBeVisible();
});
test("a mosaic hangs in the gallery until someone takes it down",async({page})=>{
 await town(page);await page.getByRole("button",{name:"Make a mosaic",exact:true}).click();const d=page.getByRole("dialog",{name:"Make a mosaic"});
 await d.getByRole("button",{name:"Blue",exact:true}).click();await d.locator('[data-part="0"]').first().click();await d.getByRole("button",{name:"Hang it in the gallery",exact:true}).click();await d.getByRole("button",{name:"Start over",exact:true}).click();
 await page.keyboard.press("Escape");await page.getByRole("button",{name:"Artwork gallery",exact:true}).click();
 await expect(page.locator(".gallery-frame").getByRole("img",{name:"Your mosaic 1. Squares, with blue and cream."})).toBeVisible();
 await page.getByRole("button",{name:"Take down mosaic 1",exact:true}).click();await expect(page.locator(".gallery-frame")).toHaveCount(0);
 await page.getByRole("button",{name:"Undo",exact:true}).click();await expect(page.locator(".gallery-frame")).toHaveCount(1);
});
test("the pet lounge shows the pet someone picks",async({page})=>{
 await town(page);await page.getByRole("button",{name:"My pet",exact:true}).click();const scene=page.getByRole("dialog",{name:"My pet"}).locator(".hobby-stage>svg");
 await expect(scene.locator(".scene-pet")).toHaveCount(3);await page.getByRole("button",{name:"Choose rabbit",exact:true}).click();await expect(scene.locator(".scene-pet")).toHaveCount(1);await expect(scene.locator(".scene-pet")).toHaveAttribute("data-pet","rabbit");
});
test("music can compose silently and shared communication remains accessible",async({page})=>{await town(page);await page.getByRole("button",{name:"Write a melody",exact:true}).click();await page.getByRole("button",{name:"Add note C",exact:true}).click();await page.getByRole("button",{name:"Add note G",exact:true}).click();await expect(page.locator("#screen").getByText("Your melody: C · G",{exact:true})).toBeVisible();await page.getByRole("button",{name:"Open talk board",exact:true}).click();await expect(page.locator("#shared-aac")).toBeVisible();await page.getByRole("button",{name:"Close talk board",exact:true}).click();await page.getByRole("button",{name:"Clear melody",exact:true}).click();await expect(page.locator("#screen").getByText("Your melody: no notes yet",{exact:true})).toBeVisible();});
