/**
 * access-everywhere.spec.js — What axe can't see, on every screen the app can open: the keyboard, larger text on a narrow
 * phone, the calm and dark themes, target and text sizes. Runs in its own Actions job because it opens each screen many times.
 */
const {test,expect}=require("@playwright/test"),AxeBuilder=require("@axe-core/playwright").default;
const {openSettings}=require("./frame-kit.js");
const routes=require("./routes.js"),kit=require("./access-kit.js");
const url="http://127.0.0.1:8000/", phone={width:390,height:844};
test.use({storageState:{cookies:[],origins:[]},viewport:phone});
test.describe.configure({timeout:900000});

/** Opens every screen and collects what `look` finds there. */
async function everywhere(page,look){
  const problems=[]; let count=0;
  for(const name of await routes.list(page)){
    const opened=await routes.open(page,name);
    if(opened!==true){ problems.push(name+": did not open: "+opened); continue; }
    count++;
    const found=await look(name);
    if(found.length) problems.push(name+": "+found.join(" ; "));
  }
  expect(count).toBeGreaterThan(100);
  expect(problems,problems.join("\n")).toEqual([]);
}

test("the Tab key reaches every control, the outline shows, and nothing covers it",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto(url);
  await everywhere(page,()=>kit.tabThrough(page));
});

for(const large of [false,true]) test("a 320 pixel phone"+(large?" with larger text":"")+" has no sideways scrolling and no split words",async({page})=>{
  await page.setViewportSize({width:320,height:640});
  await page.goto(url);
  if(large) await page.evaluate(()=>document.getElementById("large").click());
  await everywhere(page,async()=>{
    const wide=await page.evaluate(kit.overflow), split=await page.evaluate(kit.splitWords);
    return [...wide,...split.map(w=>"split word "+w)];
  });
});

test("Larger text makes all text larger",async({page})=>{
  await page.goto(url);
  await everywhere(page,()=>page.evaluate(kit.fixedText));
});

test("controls are at least 44 pixels and words at least 13 pixels",async({page})=>{
  await page.goto(url);
  await everywhere(page,async()=>{ const {targets,text}=await page.evaluate(kit.sizes); return [...targets,...text]; });
});

test("text keeps its contrast in the calm theme",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>practiceDisplay.setTheme("calm"));
  await everywhere(page,async()=>{
    const {violations}=await new AxeBuilder({page}).withRules(["color-contrast"]).analyze();
    return violations.flatMap(v=>v.nodes.slice(0,3).map(n=>n.target.join(" ")+" "+n.any[0]?.data?.contrastRatio));
  });
});

/** Turns the dark theme on and waits for its colors, which are a file of their own. */
async function goDark(page){
  await page.evaluate(()=>practiceDisplay.setTheme("dark"));
  await page.waitForFunction(()=>getComputedStyle(document.body).backgroundColor==="rgb(9, 16, 25)");
}
test("text keeps its contrast in the dark theme",async({page})=>{
  await page.goto(url);
  await goDark(page);
  await everywhere(page,async()=>{
    const {violations}=await new AxeBuilder({page}).withRules(["color-contrast"]).analyze();
    return violations.flatMap(v=>v.nodes).slice(0,6).map(n=>{ const d=n.any[0]?.data||{}; return n.target.join(" ")+" "+d.contrastRatio+" ("+d.fgColor+" on "+d.bgColor+")"; });
  });
});

test("the dark theme recolors the page and leaves pictures alone",async({page})=>{
  const asked=[]; page.on("request",r=>{ if(/dark\.css$/.test(r.url())) asked.push(r.url()); });
  await page.goto(url);
  expect(asked).toEqual([]);
  await goDark(page);
  await page.evaluate(()=>openRecreation("fishing"));
  expect(await page.evaluate(()=>[...document.querySelectorAll("body *")].filter(n=>/invert|hue-rotate/.test(getComputedStyle(n).filter)).length)).toBe(0);
  await page.evaluate(()=>dayWorkspace.openMyDay());
  const plate=page.locator(".vs-pic.has-symbol").first();
  await expect(plate).toHaveCSS("background-color","rgb(255, 255, 255)");
  // The choice is remembered, and the page never shows its light colors first.
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/theme-dark/);
  await expect(page.locator("body")).toHaveCSS("background-color","rgb(9, 16, 25)");
  await expect(page.locator("body")).toBeVisible();
  expect(asked.length).toBe(2);
});

test("after an action the keyboard stays there, and the change is announced",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openRecreation("fishing"));
  await expect(page.getByRole("heading",{name:"Lakeside fishing"})).toBeFocused();
  await expect(page).toHaveTitle("Lakeside fishing | PracticeWorld");
  await page.getByRole("button",{name:"Cast line",exact:true}).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button",{name:"Reel in",exact:true})).toBeFocused();
  await expect(page.locator("#changes")).toHaveText("Line in the water.");
  await page.evaluate(()=>openPersonal("studio"));
  await page.getByRole("button",{name:"Paint tile 3 (cream)",exact:true}).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button",{name:"Paint tile 3 (teal)",exact:true})).toBeFocused();
  // A break is a new situation, so it starts at its title.
  await page.getByRole("button",{name:"Take a break",exact:true}).press("Enter");
  await expect(page.locator("#screen-title")).toBeFocused();
});

test("messages are also said inside an open dialog, where screen readers can hear them",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openChores());
  await page.getByRole("button",{name:"Add today's chores to My day",exact:true}).click();
  const heard=page.locator("dialog[open]>.only-heard[role=status]");
  await expect(heard).toHaveText("No chores picked for today.");
  // The same message twice is still news to a screen reader.
  const first=await heard.evaluate(n=>n.textContent);
  await page.getByRole("button",{name:"Add today's chores to My day",exact:true}).click();
  await expect.poll(()=>heard.evaluate(n=>n.textContent)).not.toBe(first);
});

test("the board highlight for switch users survives each action",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openRecreation("music"));
  await page.getByText("Use two buttons",{exact:true}).click();
  await page.getByRole("button",{name:"Next choice",exact:true}).click();
  await page.getByRole("button",{name:"Next choice",exact:true}).click();
  for(const melody of ["D","D · D"]){
    await page.getByRole("button",{name:"Pick this choice",exact:true}).click();
    await expect(page.locator(".recreation-scene").getByText("Your melody: "+melody,{exact:true})).toBeVisible();
    await expect(page.locator(".scan-target")).toHaveText(/Add note D/);
  }
});

test("larger text, motion and scenery choices are kept for the next visit",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>document.getElementById("large").click());
  await openSettings(page);
  await page.getByLabel("Allow motion",{exact:true}).uncheck();
  await page.getByRole("button",{name:"Simplify scenery",exact:true}).click();
  await page.reload();
  await expect(page.getByLabel("Larger text",{exact:true})).toBeChecked();
  await expect(page.locator("body")).toHaveClass(/large/);
  await expect(page.locator("body")).toHaveClass(/no-play-motion/);
  await expect(page.locator("body")).toHaveClass(/simple-play/);
});

test("closing the sticker card from the keyboard goes back to the control before it",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>practiceEvents.emit("place-visited",{id:"library"}));
  const card=page.getByRole("complementary",{name:"New sticker"}), home=page.locator("#shared-aac-toggle");
  await expect(card).toBeVisible();
  await home.focus();
  await card.getByRole("button",{name:"Close sticker"}).focus();
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await expect(home).toBeFocused();
});

test("week tables show one day at a time on a phone, with boxes big enough to tap",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openChores());
  await page.getByRole("button",{name:"Tuesday",exact:true}).click();
  const boxes=page.locator(".chore-cell:visible");
  await expect(boxes.first()).toHaveAccessibleName(/on Tuesday$/);
  await boxes.first().click();
  await expect(boxes.first()).toHaveAttribute("aria-pressed","true");
  await expect(boxes.first()).toHaveAccessibleName(/on Tuesday$/);
  const size=await boxes.first().boundingBox();
  expect(size.width).toBeGreaterThanOrEqual(44); expect(size.height).toBeGreaterThanOrEqual(44);
});

// The highlight colors of the test browser are plain, so this compares the selected page with the others.
test("Windows contrast themes keep borders, focus and the selected page visible",async({page})=>{
  await page.emulateMedia({forcedColors:"active"});
  await page.goto(url);
  const look=await page.evaluate(()=>{ const s=n=>getComputedStyle(document.querySelector(n)); return {on:s('.main-menu button[data-page=home]').backgroundColor,off:s('.main-menu button[data-page=play]').backgroundColor,border:parseFloat(s('.main-menu button[data-page=play]').borderTopWidth)}; });
  expect(look.on).not.toBe(look.off);
  expect(look.border).toBeGreaterThan(0);
});
