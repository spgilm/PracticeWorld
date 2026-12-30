/** The practice phone, on a small screen and by keyboard (roadmap items 131–140). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();
/** Opens the practice phone at one app. */
async function phone(page,app){ await page.goto(url); await page.evaluate(id=>openPracticePhone(id),app); return page.getByRole("dialog",{name:"Practice phone"}); }

test("Back and Home always work, and it always says it is a practice phone",async({page})=>{
  const d=await phone(page), apps=await page.evaluate(()=>practicePhone.apps.map(a=>a[0]));
  await expect(d.getByRole("button",{name:"Back",exact:true})).toBeDisabled();
  for(const id of apps){
    await d.locator('[data-app="'+id+'"]').click();
    await expect(d.locator(".phone-screen h3")).toBeFocused();
    await expect(d.locator(".phone-top strong")).toHaveText("Practice phone");
    await press(d,"Back");
    await expect(d.locator(".phone-screen h3")).toHaveText("Home screen");
  }
  await d.locator('[data-app="mail"]').click(); await d.locator(".phone-row").first().click(); await press(d,"Home");
  await expect(d.locator(".phone-app")).toHaveCount(apps.length);
});

test("a message arrives, and its clues show after any answer",async({page})=>{
  const d=await phone(page);
  await press(d,"See if something arrives");
  await expect(d.locator(".phone-notice")).toBeFocused();
  await page.keyboard.press("Enter");
  await press(d,"Not sure. Ask someone");
  await expect(d.locator(".phone-say")).toContainText("Good choice");
  await page.evaluate(()=>openPracticePhone("mail"));
  const e=page.getByRole("dialog",{name:"Practice phone"}).last();
  await press(e,/You WON a new TV/);
  await press(e,"Looks OK");
  await expect(e.locator(".phone-say")).toContainText("Many smart people get fooled");
  await expect(e.locator(".clue-list li")).toHaveCount(4);
});

test("a password is made from pictures and nothing is typed or kept",async({page})=>{
  const d=await phone(page,"passwords");
  await press(d,/^Make a strong password/);
  for(const word of ["owl","drum","lemon"]) await d.locator(".picture-key",{hasText:word}).click();
  await expect(d.locator(".made-password")).toHaveText("owl-drum-lemon");
  await press(d,"Sign in with it");
  await expect(d.locator("input")).toHaveCount(0);
  await press(d,"Let the password manager fill it in");
  await press(d,"Sign in");
  const code=(await d.locator(".phone-notice").textContent()).match(/(\d{3}) (\d{3})/);
  for(const n of code[1]+code[2]) await press(d,n);
  await expect(d.locator(".phone-screen h3")).toHaveText("You’re in!");
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toMatch(/owl-drum|lemon/);
});

test("the shop lets you leave at every step and send a wrong order back",async({page})=>{
  const d=await phone(page,"shop");
  await expect(d.getByRole("button",{name:"Not today"})).toBeVisible();
  await press(d,/^Reading lamp/);
  await expect(d.getByRole("button",{name:"Not today"})).toBeVisible();
  await press(d,"Put it in my cart");
  await expect(d.locator(".phone-lines .is-total")).toContainText("$23.49");
  await expect(d.getByRole("button",{name:"Not today"})).toBeVisible();
  await press(d,"Buy with pretend money");
  await press(d,"It came broken");
  await expect(d.locator(".phone-say")).toContainText("$23.49");
});

test("the bank app reports a strange charge and checks a name before sending money",async({page})=>{
  const d=await phone(page,"bank");
  await expect(d.locator(".phone-total")).toHaveText("You have $291.64");
  await press(d,"I don’t know this charge");
  await press(d,"I didn’t buy this. Report it");
  await expect(d.locator(".phone-total")).toHaveText("You have $321.63");
  await press(d,/^Send money to a friend/);
  await press(d,"Sam Riviera"); await press(d,"Yes, send it");
  await expect(d.locator(".phone-say")).toContainText("Is this your friend Sam?");
  await press(d,"No, pick someone else"); await press(d,"Sam Rivera"); await press(d,"Yes, send it");
  await expect(d.locator(".phone-total")).toHaveText("You have $309.63");
});

test("sharing circles accept more than one right place and explain a wrong one",async({page})=>{
  const d=await phone(page,"sharing");
  await d.locator(".sort-item",{hasText:"My password"}).click(); await d.locator(".sort-bin-button",{hasText:"Everyone"}).click();
  await expect(d.locator(".sort-bins + p")).toContainText("A password is only for you");
  await d.locator(".sort-bin-button",{hasText:"Just me"}).click();
  await expect(d.locator(".sort-inside").first()).toContainText("My password");
});
