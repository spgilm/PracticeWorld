/** Opening a practice story downloads its own group, not all of them (src/story-packs.js). */
const {test,expect}=require("@playwright/test");
const J=require("../src/job-community.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},serviceWorkers:"block"});
const url="http://127.0.0.1:8000/", story=id=>J.stories.find(s=>s.id==="skill-"+id);
/** Which groups of stories the page asked for, each once. */
const asked=page=>{ const seen=new Set(); page.on("request",r=>{ const m=/bundles\/stories\/([\w-]+)\.js/.exec(r.url()); if(m) seen.add(m[1]); }); return seen; };
/** The title of a story on the screen. */
const heading=(d,id)=>d.getByRole("heading",{level:3,name:new RegExp("^"+story(id).title.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"))});

test("a story brings only its own group",async({page})=>{
  const seen=asked(page); await page.goto(url); await page.evaluate(()=>openSkillsPractice("customer"));
  await expect(heading(page.locator("dialog.skills-practice"),"customer")).toBeVisible();
  expect([...seen]).toEqual([story("customer").group]);
});
test("a list shows names, lengths and endings before any story is here, and gets ready for a tap",async({page})=>{
  const seen=asked(page); await page.goto(url); await page.evaluate(()=>openSkillsPractice("health"));
  const d=page.locator("dialog.skills-practice"), mine=J.stories.filter(s=>s.group==="health");
  await expect(d.locator(".lesson-entry")).toHaveCount(mine.length); await expect(d.locator(".lesson-entry .story-size").first()).toHaveText(/choices$/); await expect(d.locator(".lesson-entry").first()).toContainText("ways it can end");
  expect([...seen]).toEqual(["health"]);
  await d.locator(".lesson-entry").first().click(); await expect(d.locator(".lesson-prompt")).toBeVisible(); expect([...seen]).toEqual(["health"]);
});
test("a lost connection offers to try again, with the list to go on from",async({page})=>{
  await page.route("**/bundles/stories/**",r=>r.abort()); await page.goto(url); await page.evaluate(()=>openSkillsPractice("customer"));
  const d=page.locator("dialog.skills-practice"), note=d.getByRole("complementary",{name:"That could not load"});
  await expect(note).toBeVisible(); await expect(d.locator(".lesson-entry").first()).toBeVisible();
  await page.unroute("**/bundles/stories/**"); await note.getByRole("button",{name:"Try again"}).click();
  await expect(heading(d,"customer")).toBeVisible(); await expect(note).toHaveCount(0);
});
test("a saved place and the journal bring the stories they need, and only those",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openSkillsPractice("customer"));
  const d=page.locator("dialog.skills-practice"); await d.locator(".lesson-choices button").first().click();
  await d.getByRole("button",{name:/Save my place/}).click();
  const seen=asked(page); await page.reload(); await page.evaluate(()=>openSkillsPractice("health")); await d.getByRole("button",{name:"My stories",exact:true}).click();
  await expect(d.getByRole("heading",{name:"Go on where you stopped"})).toBeVisible(); expect([...seen].sort()).toEqual([story("customer").group,"health"].sort());
  await d.locator('.my-story [data-story="skill-customer"]').click(); await expect(d.locator(".lesson-prompt")).not.toHaveText(story("customer").nodes.start.text);
});
