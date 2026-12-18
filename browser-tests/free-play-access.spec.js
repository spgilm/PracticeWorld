"use strict";
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
const control=(page,name)=>page.locator("#screen").getByRole("button",{name,exact:true});
const next=page=>control(page,"Next board control");
const activate=page=>control(page,"Activate selected control");
async function select(page,name){
 for(let i=0;i<30;i++){
  await next(page).click();
  if(await page.locator("#screen .scan-target").count()&&
     await page.locator("#screen .scan-target").getAttribute("data-free-play-action")===name)return;
 }
 throw new Error("Could not scan to "+name);
}
async function capture(page,name,browserName){
 if(browserName!=="chromium")return;
 const encoded=(await page.screenshot({type:"jpeg",quality:45})).toString("base64");
 for(let i=0;i<encoded.length;i+=10000)console.log("PW_FREE_PLAY_IMAGE "+name+" "+(i/10000)+" "+encoded.slice(i,i+10000));
}

test("snack scanning keeps focus and safely clears unavailable selections",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Make a café snack",exact:true}).click();
 await next(page).click();await expect(page.locator("#screen .scan-target")).toHaveAccessibleName("Add Bread");
 await activate(page).click();await expect(activate(page)).toBeFocused();await expect(page.locator("#screen .scan-target")).toHaveAccessibleName("Add Bread");
 await activate(page).click();await expect(page.locator(".cafe-stack svg")).toHaveCount(2);
 await select(page,"undo");await activate(page).click();await expect(activate(page)).toBeFocused();await expect(page.locator(".cafe-stack svg")).toHaveCount(1);
 await select(page,"serve");await activate(page).click();await expect(activate(page)).toBeFocused();
 await expect(page.locator(".cafe-serving")).toHaveCount(1);await expect(page.locator("#screen .scan-target")).toHaveCount(0);
 await activate(page).click();await expect(page.locator(".cafe-serving")).toHaveCount(1);
 await select(page,"pause");await activate(page).click();await expect(activate(page)).toBeFocused();await expect(control(page,"Keep playing")).toBeVisible();
 await select(page,"resume");await activate(page).click();await expect(activate(page)).toBeFocused();await expect(page.locator(".cafe-serving")).toHaveCount(1);
 await select(page,"leave");await activate(page).click();await expect(page.getByRole("heading",{name:"Where would you like to go?",exact:true})).toBeVisible();
});

test("market review, payment and packing can be completed by manual scanning without duplicate purchases",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Go grocery shopping",exact:true}).click();
 await control(page,"Add Water · $1").click();await control(page,"Add Water · $1").click();
 await select(page,"review");await activate(page).click();await expect(activate(page)).toBeFocused();
 await select(page,"pay");await activate(page).click();await expect(activate(page)).toBeFocused();
 await expect(page.getByRole("heading",{name:"My kitchen cupboard",exact:true})).toBeVisible();
 await expect(control(page,"Pack Water (2)")).toBeVisible();await expect(page.locator("#screen .scan-target")).toHaveCount(0);
 await activate(page).click();await expect(control(page,"Pack Water (2)")).toBeVisible();
 await select(page,"pack:water");await activate(page).click();await expect(page.locator("#screen .scan-target")).toHaveAccessibleName("Pack Water (1)");
 await activate(page).click();await expect(page.locator("#screen .scan-target")).toHaveCount(0);await expect(page.locator(".market-wallet")).toHaveText("Picnic bag: 2 of 8 items.");
 await control(page,"Back to supermarket").click();await expect(page.locator(".market-wallet")).toHaveText("Town wallet: $18 · Basket: $0");
});

for(const width of [390,1440]){
 test("free-play action controls reflow and retain keyboard focus at "+width,async({page,browserName})=>{
  await page.setViewportSize({width,height:width===390?844:936});await page.emulateMedia({reducedMotion:"reduce"});await page.goto(url);
  await page.getByRole("button",{name:"Make a café snack",exact:true}).click();
  await control(page,"Add Bread").focus();await page.keyboard.press("Enter");await expect(control(page,"Add Bread")).toBeFocused();
  await control(page,"Add Cheese").click();await control(page,"Juice").click();
  await expect(page.locator(".cafe-summary")).toContainText("Drink: juice");
  await expect(control(page,"No drink")).toHaveAttribute("aria-pressed","false");
  await control(page,"No drink").focus();await page.keyboard.press("Enter");await expect(control(page,"No drink")).toBeFocused();await expect(control(page,"No drink")).toHaveAttribute("aria-pressed","true");
  const actions=page.locator(".free-play-actions");expect(await actions.evaluate(n=>n.nextElementSibling.textContent)).toBe("Choose ingredients");
  await actions.scrollIntoViewIfNeeded();await capture(page,"snack-"+width,browserName);
  await page.getByLabel("Larger text").check();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const geometry=await page.locator(".free-play-actions button,.free-play-scan button").evaluateAll(nodes=>nodes.map(n=>({width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height,overflow:n.scrollWidth>n.clientWidth+1})));
  expect(geometry.every(b=>b.width>=48&&b.height>=48&&!b.overflow)).toBe(true);
  await page.getByLabel("Larger text").uncheck();await control(page,"Clear plate").click();await expect(page.locator(".cafe-stack svg")).toHaveCount(0);await expect(control(page,"Serve my snack")).toBeDisabled();
  await control(page,"Leave café").click();await page.getByRole("button",{name:"Play with a pet",exact:true}).click();
  await control(page,"Choose dog").click();const ball=page.locator("#screen").getByRole("button",{name:/Ball$/});
  await ball.focus();await page.keyboard.press("Enter");await expect(ball).toBeFocused();
  await control(page,"Use ball with companion").click();await expect(page.getByText("Your companion played with the ball.",{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await capture(page,"companion-"+width,browserName);
 });
}
