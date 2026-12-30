/** My stories on a phone: a list, a note, the next story, and two ways of one story side by side. */
const {test,expect}=require("@playwright/test");
/** "My stories": the list, a note, two ways side by side, and forgetting it all again. */
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();
const kit=require("./access-kit.js");
/** Nothing may be wider than the window. */
const wide=async d=>expect(await d.page().evaluate(kit.overflow)).toEqual([]);

test("a list, a note and the next story, on a phone and after a reload",async({page})=>{
  await page.setViewportSize({width:360,height:780});
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-roommate"));
  const d=page.locator("dialog[open]").last();
  await expect(d.getByRole("button",{name:"My stories"})).toHaveCount(0);
  await press(d,"Put on my list"); await expect(d.getByRole("button",{name:"Take off my list",exact:true})).toBeVisible();
  await press(d,"Back to scenarios"); await expect(d.locator(".my-stories-bar")).toContainText("1 on your list");
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openSkillsPractice("skill-first-day")); await press(d,"Put on my list"); await press(d,"Back to scenarios");
  await press(d,"My stories"); await expect(d.getByRole("heading",{name:"My stories"})).toBeFocused(); await wide(d);
  await press(d,"Start my list"); await press(d,"Ask Sam to talk about a dish plan"); await press(d,"Take turns by day of the week");
  await expect(d.getByRole("button",{name:/^Next on my list: /})).toBeVisible();
  await d.getByText("A note for myself",{exact:true}).click(); await d.getByRole("textbox",{name:"What do you want to remember?"}).fill("Ask after dinner."); await press(d,"Save my note"); await expect(d.locator(".story-note")).toContainText("Saved on this device");
  await d.getByRole("button",{name:/^Next on my list: /}).click(); await expect(d.getByRole("heading",{name:/Choice 1/})).toBeFocused();
  await page.reload(); await page.evaluate(()=>openSkillsPractice());
  await press(d,"My stories"); await expect(d.locator(".my-note")).toContainText("Ask after dinner."); await expect(d.locator(".my-story")).toHaveCount(2);
  await d.locator(".my-story").nth(1).getByRole("button",{name:/^Move up/}).click(); await expect(d.locator(".my-story [data-story]").first()).toHaveAttribute("data-story","skill-first-day");
  for(let i=0;i<2;i++) await d.locator(".my-story").first().getByRole("button",{name:/^Take off my list/}).click();
  await d.getByRole("button",{name:/^Delete this note/}).click(); await expect(d.locator(".my-note")).toHaveCount(0);
  await press(d,"Forget the endings I found"); await expect(d.getByRole("button",{name:"Keep them"})).toBeFocused(); await press(d,"Yes, forget them");
  await expect(d).toContainText("Nothing is here now.");
  expect(await page.evaluate(()=>[localStorage.getItem("practiceworld.story-endings.v1"),localStorage.getItem("practiceworld.my-stories.v1")])).toEqual(["{}",'{"list":[],"notes":{}}']);
});

for(const [size,width,height] of [["a phone",360,780],["a laptop",1280,800]]) test("two ways of one story side by side on "+size,async({page})=>{
  await page.setViewportSize({width,height});
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-roommate"));
  const d=page.locator("dialog[open]").last();
  await press(d,"Ask Sam to talk about a dish plan"); await press(d,"Take turns by day of the week");
  await expect(d.getByRole("button",{name:"See two ways side by side"})).toHaveCount(0);
  await press(d,"Same choice, another day"); await expect(d.locator(".lesson-feedback")).toContainText("Not now");
  await press(d,"Ask “Is after dinner better?”");
  // The list of choices is there during the story, too.
  await d.getByText("My choices so far",{exact:true}).click(); await expect(d.locator(".story-steps li")).toHaveCount(2);
  await press(d,"Take turns by day of the week");
  await press(d,"See two ways side by side"); await expect(d.getByRole("heading",{name:/Two ways$/})).toBeFocused(); await expect(d.locator(".ways-note")).toContainText("the same thing both times");
  const [one,two]=await d.locator(".two-ways section").evaluateAll(list=>list.map(x=>{ const r=x.getBoundingClientRect(); return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}; }));
  if(width>640) expect(two.left).toBeGreaterThanOrEqual(one.right); else expect(two.top).toBeGreaterThanOrEqual(one.bottom);
  await wide(d);
  await press(d,"Back to the ending"); await expect(d.getByRole("button",{name:"See two ways side by side"})).toBeFocused(); await expect(d.locator(".story-map")).toBeHidden(); await d.getByText("See the map of this story").click(); await expect(d.locator(".story-map")).toBeVisible();
});
