/** Make a story: from a template, by keyboard, shared as a link and printed (roadmap item 120). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("a story is made from nothing with the keyboard, played, kept and printed",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>{ window.print=()=>{ window.printed=(window.printed||0)+1; }; });
  await page.goto(url);
  await page.evaluate(()=>openStoryMaker());
  const d=page.getByRole("dialog",{name:"Make a story"});
  await d.getByRole("button",{name:/^Start from nothing/}).focus(); await page.keyboard.press("Enter");
  await press(d,"Try it");
  await expect(d.getByRole("status")).toContainText("Give the story a name.");
  await expect(d.getByLabel("Name of the story")).toBeFocused();
  await page.keyboard.type("My dentist visit");
  await d.getByLabel("What happens?",{exact:true}).fill("I sit in the big chair.");
  await d.getByLabel("Something you can do or say (1)").fill("Raise my hand");
  await d.getByLabel("What happens then?").first().fill("The dentist stops.");
  await d.getByLabel("Something you can do or say (2)").fill("Hold my own hands");
  await d.getByLabel("How does it end?").fill("My teeth are clean.");
  await d.getByLabel("Where does it happen?").selectOption("clinic");
  await press(d,"Try it");
  await expect(d.getByRole("heading",{name:"My dentist visit · Choice 1"})).toBeFocused();
  await press(d,"Raise my hand");
  await expect(d.locator(".lesson-feedback")).toHaveText("The dentist stops.");
  await expect(d.locator(".lesson-outcome")).toHaveText("My teeth are clean.");
  await press(d,"Back to changing it");
  await press(d,"Save");
  await page.reload();
  await page.evaluate(()=>openStoryMaker());
  await press(d,"Print My dentist visit");
  await expect.poll(()=>page.evaluate(()=>window.printed)).toBe(1);
  await expect(page.locator("#print-sheet .maker-print")).toHaveCount(1);
  await page.evaluate(()=>dispatchEvent(new Event("afterprint")));
  await press(d,"Delete My dentist visit");
  await press(d,"Undo");
  await expect(d.getByRole("button",{name:"Play My dentist visit"})).toBeVisible();
});

test("a shared link opens a story as plain text and keeps it only when asked",async({page})=>{
  await page.goto(url);
  const code=await page.evaluate(async()=>{ await practiceLoader.loadGroup("storyMaker"); const s=storyMaker.clean(storyMaker.templates[2].story); s.title="Saying no <b>loudly</b>"; return linkCode.pack({v:1,story:s}); });
  await page.goto("about:blank");
  await page.goto(url+"#story="+code);
  const d=page.getByRole("dialog",{name:"A shared story"});
  await expect(d.getByRole("heading",{level:3})).toHaveText("Saying no b loudly /b");
  await expect(d).toContainText("It isn’t from PracticeWorld.");
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.my-stories.v1"))).toBeNull();
  await press(d,"Keep it on this device");
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem("practiceworld.my-stories.v1")).length)).toBe(1);
  await page.goto("about:blank");
  await page.goto(url+"#story=z.broken");
  await expect(page.locator("#announcement")).toContainText("That story link is not complete");
});
