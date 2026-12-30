/** The avatar editor: the preview follows the player, cancel changes nothing, and saving is opt-in. */
const {test,expect}=require("@playwright/test"),url="http://127.0.0.1:8000/";
test("avatar preview updates and follows player into town and apartment",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();
 const preview=page.locator(".avatar-editor-preview svg[data-character=Player]");
 await page.getByRole("button",{name:"Deep brown",exact:true}).click();await expect(preview).toHaveAttribute("data-appearance-skin","deep");
 await page.getByRole("button",{name:"Hair style",exact:true}).click();await page.getByRole("button",{name:"Braids",exact:true}).click();await expect(preview).toHaveAttribute("data-appearance-style","braids");
 await page.getByRole("button",{name:"Glasses",exact:true}).click();await page.getByRole("button",{name:"Round glasses",exact:true}).click();await expect(preview).toHaveAttribute("data-appearance-glasses","round");
 await page.getByRole("button",{name:"Use this avatar",exact:true}).click();
 await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-skin","deep");
 await page.getByRole("button",{name:"Explore the town",exact:true}).click();await expect(page.locator(".explore-where")).toBeVisible();
 await expect(page.locator(".avatar-location-preview svg[data-character=Player]")).toHaveAttribute("data-appearance-style","braids");
 await page.getByRole("button",{name:"My apartment",exact:true}).click();await expect(page.locator(".personal-scene svg[data-character=Player]")).toHaveAttribute("data-appearance-glasses","round");
});
test("cancel leaves avatar untouched and device saving is opt-in and removable",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();
 await page.getByRole("button",{name:"Light",exact:true}).click();await page.getByRole("button",{name:"Cancel changes",exact:true}).click();
 await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-skin","tan");
 expect(await page.evaluate(()=>localStorage.getItem("practiceworld.avatar.v1"))).toBeNull();
 await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();await page.getByRole("button",{name:"Light",exact:true}).click();await page.getByText("Save or reset appearance",{exact:true}).click();await page.getByRole("button",{name:"Remember on this device",exact:true}).click();
 await page.reload();await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-skin","light");
 await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();await page.getByText("Save or reset appearance",{exact:true}).click();await page.getByRole("button",{name:"Forget saved appearance",exact:true}).click();
 await page.reload();await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-skin","tan");
});
test("avatar editor respects narrow screen and pause does not apply draft",async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.goto(url);await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Eye color",exact:true}).click();await page.getByRole("button",{name:"Green",exact:true}).click();
 await page.getByRole("button",{name:"Take a break",exact:true}).click();await page.getByRole("button",{name:"Keep customizing",exact:true}).click();
 await expect(page.locator(".avatar-editor-preview svg[data-character=Player]")).toHaveAttribute("data-appearance-eyes","green");
 await page.getByRole("button",{name:"Cancel changes",exact:true}).click();await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-eyes","brown");
});

test("skin tone swatches stay text-free and expose selection to assistive technology",async({page})=>{
 await page.goto(url);
 await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();
 const choices=page.locator(".avatar-editor-choices");
 const grid=choices.locator(".avatar-option-grid");
 await expect(grid.locator(".avatar-color-swatch")).toHaveCount(6);
 await expect(grid).toHaveText("");
 await expect(choices).not.toContainText("Selected:");
 const swatch=grid.getByRole("button",{name:"Deep brown",exact:true});
 await swatch.press("Space");
 await expect(swatch).toHaveAttribute("aria-pressed","true");
 await expect(grid.locator("[aria-pressed=true]")).toHaveCount(1);
 await expect(choices).not.toContainText("Deep brown");
 await page.getByRole("button",{name:"Hair style",exact:true}).click();
 await expect(choices).toContainText("Braids");
});

test("a layered outfit follows the player through a revised concert plan",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.goto(url);
 /** Presses a button by its name. */
 const press=name=>page.getByRole("button",{name,exact:true}).click();
 await press("Customize my avatar");await press("Top style");await press("Hoodie");
 await press("Bomber jacket");await press("Undo");
 await press("Pants or skirt");await press("Shorts");
 await press("Pants or skirt color");await press("Khaki");await press("Close-up");await press("Full body");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await press("Use this avatar");await press("Catch a live show");
 const player=page.locator(".story-stage .preview-player");
 await expect(player).toHaveAttribute("data-appearance-top","hoodie");
 await expect(player).toHaveAttribute("data-appearance-legs","shorts");
 await expect(player).toHaveAttribute("data-appearance-pants","sand");
 await press("Take the bus");await press("Change my choice");await press("Watch from home");
 await press("Continue adventure");await press("Turn on captions");await press("Continue adventure");
 await press("Close the chat");await press("Continue adventure");
 await expect(page.locator(".story-recap li")).toHaveText(["Watch from home","Turn on captions","Close the chat"]);
 await press("Play again");await press("Take the bus");await press("Continue adventure");
 await press("Wait for the next bus");await press("Continue adventure");await press("Walk to the stop now");
 await expect(page.getByText(/five minutes to spare/)).toBeVisible();
});

test("studio portrait, shoes and redo respect the draft boundary",async({page})=>{
 await page.goto(url);
 /** Presses a button by its name. */
 const press=name=>page.getByRole("button",{name,exact:true}).click();
 await press("Customize my avatar");
 const mirror=page.locator(".avatar-editor-preview");
 const figure=mirror.locator("svg");
 await expect(mirror).toHaveAttribute("data-view","portrait");
 await press("Face shape");await press("Angular");
 await expect(figure).toHaveAttribute("data-appearance-face","angled");
 await press("Shoes");await press("Clay");
 await expect(mirror).toHaveAttribute("data-view","full");
 await press("Undo");await expect(figure).toHaveAttribute("data-appearance-shoes","graphite");
 await press("Redo");await expect(figure).toHaveAttribute("data-appearance-shoes","clay");
 await press("Undo");await press("Sage");
 await expect(page.getByRole("button",{name:"Redo",exact:true})).toBeDisabled();
 await press("Cancel changes");
 await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-face","oval");
});
