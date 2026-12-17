const {test,expect}=require("@playwright/test"),url="http://127.0.0.1:8000/";
test("avatar preview updates and follows player into town and apartment",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();
 const preview=page.locator(".avatar-editor-preview svg[data-character=Player]");
 await page.getByRole("button",{name:"Skin tone option 6",exact:true}).click();await expect(preview).toHaveAttribute("data-appearance-skin","deep");
 await page.getByRole("button",{name:"Hair style",exact:true}).click();await page.getByRole("button",{name:"Braids",exact:true}).click();await expect(preview).toHaveAttribute("data-appearance-style","braids");
 await page.getByRole("button",{name:"Glasses",exact:true}).click();await page.getByRole("button",{name:"Round glasses",exact:true}).click();await expect(preview).toHaveAttribute("data-appearance-glasses","round");
 await page.getByRole("button",{name:"Use this avatar",exact:true}).click();
 await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-skin","deep");
 await page.getByRole("button",{name:"Explore the student town",exact:true}).click();
 await expect(page.locator(".avatar-location-preview svg[data-character=Player]")).toHaveAttribute("data-appearance-style","braids");
 await page.getByRole("button",{name:"My apartment",exact:true}).click();await expect(page.locator(".personal-scene svg[data-character=Player]")).toHaveAttribute("data-appearance-glasses","round");
});
test("cancel leaves avatar untouched and device saving is opt-in and removable",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();
 await page.getByRole("button",{name:"Skin tone option 1",exact:true}).click();await page.getByRole("button",{name:"Cancel changes",exact:true}).click();
 await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-skin","tan");
 expect(await page.evaluate(()=>localStorage.getItem("practiceworld.avatar.v1"))).toBeNull();
 await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();await page.getByRole("button",{name:"Skin tone option 1",exact:true}).click();await page.getByText("Save or reset appearance",{exact:true}).click();await page.getByRole("button",{name:"Remember on this device",exact:true}).click();
 await page.reload();await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-skin","light");
 await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();await page.getByText("Save or reset appearance",{exact:true}).click();await page.getByRole("button",{name:"Forget saved appearance",exact:true}).click();
 await page.reload();await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-skin","tan");
});
test("avatar editor respects narrow screen and pause does not apply draft",async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.goto(url);await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Eye color",exact:true}).click();await page.getByRole("button",{name:"Eye color option 3",exact:true}).click();
 await page.getByRole("button",{name:"Take a break",exact:true}).click();await page.getByRole("button",{name:"Keep customizing",exact:true}).click();
 await expect(page.locator(".avatar-editor-preview svg[data-character=Player]")).toHaveAttribute("data-appearance-eyes","green");
 await page.getByRole("button",{name:"Cancel changes",exact:true}).click();await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-eyes","brown");
});

test("color options use unlabeled visual swatches while retaining accessible names and selection",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(url);
 await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();
 for(const [category,name] of [["Skin tone","Skin tone option 6"],["Hair color","Hair color option 7"],["Eye color","Eye color option 3"],["Clothing color","Clothing color option 2"]]){
  await page.getByRole("button",{name:category,exact:true}).click();
  const swatch=page.getByRole("button",{name,exact:true});
  await expect(swatch).toHaveText("");await expect(swatch.locator(".avatar-color-swatch")).toBeVisible();
  await swatch.click();await expect(swatch).toHaveAttribute("aria-pressed","true");
  await expect(page.locator(".avatar-editor-choices [aria-live]")).toHaveText("Selected: "+name);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.getByRole("button",{name:"Use this avatar",exact:true}).click();
 await expect(page.locator(".avatar-home-entry svg")).toHaveAttribute("data-appearance-hair","purple");
});
