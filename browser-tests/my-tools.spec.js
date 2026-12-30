/** My tools in a browser: large messages, the break timer, the choice wheel, About me and goals. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();
/** Whether the page is no wider than the screen. */
const fits=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);

test("My tools opens from My day and builds large messages",async({page})=>{
  await page.setViewportSize({width:320,height:844});
  await page.goto(url);
  await press(page,"My day");
  await press(page,"My tools");
  await expect(page.getByRole("heading",{name:"My tools",level:2})).toBeFocused();
  await expect(page.locator(".mt-tool")).toHaveCount(10);
  await press(page,"Yes / No");
  await press(page,"No");
  await expect(page.locator(".mt-message")).toHaveText("No.");
  await expect(page.getByRole("button",{name:"No",exact:true})).toHaveAttribute("aria-pressed","true");
  await press(page,"What hurts");
  await press(page,"Stomach");
  await press(page,"Sharp");
  await press(page,"Emergency");
  await expect(page.locator(".mt-message")).toHaveText("My stomach feels sharp. This is an emergency. I need help now.");
  await expect(page.getByRole("alert")).toContainText("call 911");
  await press(page,"How I feel");
  await press(page,"Worried");
  await press(page,"Too much");
  await expect(page.locator(".mt-message")).toHaveText("I feel too worried. I need help to calm down.");
  await expect(page.locator(".mt-panel").getByRole("button",{name:"Calm",exact:true})).toBeVisible();
  await press(page,"Change my plan");
  await expect(page.locator(".mt-now")).toHaveText("Now: Get dressed");
  await press(page,"Move this later");
  await expect(page.locator(".mt-message")).toHaveText("Can I move Get dressed later?");
  expect(await fits(page)).toBe(true);
});

test("break timer counts down, can be extended and ended early",async({page})=>{
  await page.clock.install();
  await page.goto(url);
  await press(page,"My day");
  await press(page,"My tools");
  await press(page,"Break plan");
  await expect(page.getByRole("button",{name:"Start my break",exact:true})).toBeDisabled();
  await press(page,"Music");
  await press(page,"2 minutes");
  await press(page,"Start my break");
  await expect(page.locator(".mt-timer")).toHaveText("2:00");
  await page.clock.runFor(30000);
  await expect(page.locator(".mt-timer")).toHaveText("1:30");
  await press(page,"Add 2 minutes");
  await expect(page.locator(".mt-timer")).toHaveText("3:30");
  await page.clock.runFor(211000);
  await expect(page.locator(".mt-panel").getByText("Break time is up. Are you ready to go back?")).toBeVisible();
  await press(page,"I'm ready");
  await expect(page.getByRole("button",{name:"Start my break",exact:true})).toBeVisible();
});

test("choice wheel, About me and goals keep the person's own words in this browser",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto(url);
  await press(page,"My day");
  await press(page,"My tools");
  await press(page,"Choice wheel");
  await press(page,"Change the choices");
  const form=page.getByRole("form",{name:"Wheel choices"});
  await form.getByLabel("Choice 1",{exact:true}).fill("Tea");
  await press(form,"Remove the last choice");
  await press(form,"Remove the last choice");
  await press(form,"Save choices");
  await expect(page.locator(".mt-wheel li")).toHaveCount(2);
  await press(page,"Spin the wheel");
  await expect(page.locator(".mt-panel .mt-message")).toContainText("Your choice:");
  await press(page,"About me");
  await page.getByLabel("Things I like").fill("Music and long walks");
  await press(page,"Save About me");
  await expect(page.locator(".mt-about [role=status]")).toHaveText("Saved in this browser.");
  await press(page,"My goals");
  await page.getByLabel("New goal").fill("Ride the bus on my own");
  await press(page,"Add goal");
  await page.getByLabel("Ride the bus on my own",{exact:true}).check();
  await page.reload();
  await press(page,"My day");
  await press(page,"My tools");
  await press(page,"My goals");
  await expect(page.getByLabel("Ride the bus on my own",{exact:true})).toBeChecked();
  await press(page,"About me");
  await expect(page.getByLabel("Things I like")).toHaveValue("Music and long walks");
  await press(page,"Choice wheel");
  await expect(page.locator(".mt-wheel li").first()).toHaveText("Tea");
  expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes("mytools")))).toEqual(["practiceworld.mytools.v1"]);
});
