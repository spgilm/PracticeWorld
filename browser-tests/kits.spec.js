/** Hands-on activities on a phone (roadmap items 321–410). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();
const start=async(page,id)=>{ await page.goto(url); await page.evaluate(id=>openKits(id),id); return page.locator("dialog.kits"); };

test("sort the mail with the keyboard, then decide about the letter with a date",async({page})=>{
  const d=await start(page,"mail");
  for(const [thing,place] of [["Electric bill","Do something"],["Pizza ad","Recycle it"],["You won a car","Recycle it"],["A letter about your benefits","Ask someone I trust"],["Birthday card","Keep it"],["Clinic","Do something"],["A letter for someone","Do something"]]){
    await d.locator(".sort-item",{hasText:thing}).focus(); await page.keyboard.press("Enter"); await d.locator(".sort-bin-button",{hasText:place}).focus(); await page.keyboard.press("Enter");
  }
  await expect(d.locator(".kit-said")).toHaveText("All sorted. The ones with dates come first.");
  await press(d,"Go on"); await press(d,"Put it where I’ll see it tomorrow"); await expect(d.locator(".kit-done")).toContainText("fridge");
  await press(d,"Try another answer"); await press(d,"Read it with someone I trust today"); await press(d,"Go on"); await expect(d.getByRole("button",{name:"Do it again"})).toBeVisible();
});
test("find lines on a receipt, with a hint and “Show me”",async({page})=>{
  const d=await start(page,"receipt");
  await d.locator(".kit-line",{hasText:"Milk"}).click(); await expect(d.locator(".kit-said")).toHaveText("Look for the word “Total.”");
  await press(d,"Show me"); await expect(d.locator(".kit-line",{hasText:"Total"})).toBeFocused(); await page.keyboard.press("Enter");
  await d.locator(".kit-line",{hasText:"Apples"}).last().click(); await d.locator(".kit-line",{hasText:"Questions?"}).click();
  await press(d,"Go on"); await press(d,"Let it go this time"); await expect(d.locator(".kit-done")).toContainText("That’s your choice.");
});
test("make a card, change it, keep it, and find it again after a reload",async({page})=>{
  let d=await start(page,"meals");
  await press(d,"Skip this part"); await d.locator(".pick-chip",{hasText:"Toast"}).click(); await press(d,"Next"); await press(d,"Skip this part");
  await d.locator(".pick-chip",{hasText:"Tacos"}).click(); await press(d,"Next"); await press(d,"See my card");
  await expect(d.locator(".kit-card li")).toHaveCount(2);
  await press(d,"Then something changes"); await expect(d.locator(".kit-ask")).toContainText("no taco shells"); await press(d,"Have pasta instead"); await press(d,"Go on");
  await expect(d.locator(".kit-card")).toContainText("Pasta"); await expect(d.locator(".kit-card")).not.toContainText("Tacos");
  await press(d,"Take off: Toast"); await expect(d.locator(".kit-card li")).toHaveCount(1); await press(d,"Keep it on this device"); await expect(d.getByRole("button",{name:"Forget this card"})).toBeVisible();
  await page.reload(); await page.evaluate(()=>openKits()); d=page.locator("dialog.kits"); await expect(d.locator('[data-kit="meals"]')).toContainText("Kept on this device");
  await d.locator('[data-kit="meals"]').click(); await expect(d.locator(".kit-card")).toContainText("Pasta"); await press(d,"Forget this card"); expect(await page.evaluate(()=>localStorage.getItem("practiceworld.kits.v1"))).toBe("{}");
});
test("compare two homes on what matters, and think again when something changes",async({page})=>{
  const d=await start(page,"homes");
  await d.locator(".pick-chip",{hasText:"It’s quiet"}).click(); await press(d,"Go and look"); await expect(d.locator(".shop-facts dt")).toHaveCount(1); await press(d,"Look at the next one"); await press(d,"See them side by side");
  await expect(d.locator(".kit-option")).toHaveCount(2); await press(d,"I pick 12 Elm Street"); await expect(d.locator(".kit-ask")).toContainText("until midnight"); await expect(d.locator(".kit-option").first()).toContainText("louder than you thought");
  await press(d,"None of these"); await expect(d.locator(".kit-done")).toContainText("You don’t have to pick");
});
test("shop with pretend money, go over, and give one thing back",async({page})=>{
  const d=await start(page,"swap");
  await press(d,/bigger one/); await press(d,/Buy it anyway/); await press(d,/Ask Kwame/); await press(d,/Get apples/); await press(d,/Get them for/);
  await expect(d.locator(".place-note")).toContainText("$17.60"); await press(d,"Give back: Cookies"); await expect(d.locator(".vs-note")).toContainText("$14.10"); await press(d,"I’m done"); await expect(d.locator(".kit-done")).toContainText("It fits your money.");
});
test("sort out a full day and add a rest; leaving is always possible",async({page})=>{
  const d=await start(page,"fullday");
  await expect(d.locator(".is-clash")).toHaveCount(5);
  await d.locator('[data-item="wash"]').click(); await press(d,"Not today"); await d.locator('[data-item="lunch"]').click(); await press(d,"Move it to 12:30 PM"); await d.locator('[data-item="favor"]').click(); await press(d,"Move it to 5:00 PM");
  await expect(d.locator(".is-clash")).toHaveCount(0); await expect(d.locator('[data-item="favor"]')).toBeFocused();
  await press(d,"Add a rest"); await expect(d.locator('[data-item="rest"]')).toBeVisible(); await press(d,"This is my day"); await expect(d.locator(".kit-done")).toContainText("This day fits.");
  await press(d,"Stop and pick something else"); await expect(d.locator('[data-kit="fullday"]')).toBeFocused();
});
test("the stories and the activities lead to each other, and things can be moved later",async({page})=>{
  let d=await start(page,"home"); await press(d,"Stories about this"); const s=page.locator("dialog.skills-practice"); await expect(s.locator('[data-story="skill-hl-out"]')).toBeVisible();
  await press(s,"Try it yourself: shop, plan and sort"); d=page.locator("dialog.kits").last(); await d.locator('[data-kit="places"]').click();
  for(let i=0;i<7;i++){ await d.locator(".sort-item").first().click(); await d.locator(".sort-bin-button").nth(i%6).click(); }
  await press(d,"Go on"); await expect(d.locator(".kit-rows li")).toHaveCount(7); await press(d,"Move: Keys"); await d.locator(".pick-chip",{hasText:"In my bag"}).click(); await expect(d.locator(".kit-rows li").first()).toContainText("In my bag"); await expect(d.locator('[data-move="keys"]')).toBeFocused();
});
test("a weather plan goes on from what was picked, and the town remembers a story until that is turned off",async({page})=>{
  const d=await start(page,"weather"); await press(d,"Pick another day"); await expect(d.locator(".kit-ask")).toContainText("very hot"); await press(d,"Eat at my place"); await press(d,"Check my phone first"); await expect(d.locator(".kit-rows li")).toHaveCount(3); await press(d,"I’m done");
  await page.evaluate(async()=>{ localStorage.setItem("practiceworld.story-endings.v1",JSON.stringify({"skill-out-try":["drum"]})); document.querySelectorAll("dialog[open]").forEach(x=>x.close()); await openTownPlace("communitycenter"); });
  await expect(page.locator("dialog.town-place[open] .place-memory")).toContainText("Gus remembers you: “The drums start at two.");
  await page.evaluate(async()=>{ practiceSettings.flag("practiceworld.town-memory.v1",true).set(false); document.querySelectorAll("dialog[open]").forEach(x=>x.close()); await openTownPlace("communitycenter"); });
  await expect(page.locator("dialog.town-place[open]")).toBeVisible(); await expect(page.locator("dialog.town-place[open] .place-memory")).toHaveCount(0);
});
test("a feeling can stay without a word, and someone else’s guess can be wrong",async({page})=>{
  const d=await start(page,"feelings"); await d.locator(".pick-chip",{hasText:"I’d rather not say"}).click(); await press(d,"Next"); await press(d,"Skip this part"); await press(d,"See my card");
  await expect(d.locator(".kit-card li")).toHaveCount(1); await press(d,"Then something changes"); await expect(d.locator(".kit-ask")).toContainText("rather not say"); await press(d,"“Maybe later”"); await press(d,"Go on"); await expect(d.locator(".kit-card")).toContainText("I’d rather not say");
});
test("skills from finished stories can be left out and put back",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openSkillsTried()); const d=page.locator("dialog.skills-tried"); await expect(d).toContainText("Nothing here yet");
  await page.evaluate(()=>{ localStorage.setItem("practiceworld.story-endings.v1",JSON.stringify({"skill-mistake":["done"],"skill-interview":["done"]})); document.querySelectorAll("dialog[open]").forEach(x=>x.close()); return openSkillsTried(); });
  await expect(d.locator(".kit-option")).toHaveCount(2); await press(d,"Leave it out: Fixing a mistake"); await expect(d.getByRole("button",{name:"Put it back: Fixing a mistake"})).toBeFocused(); await expect(d).toContainText("Not on your page."); await expect(d).toContainText("It isn’t a certificate");
});
test("the pretend phone shows each setting at once and goes back",async({page})=>{
  const d=await start(page,"settings"), phone=d.locator(".kit-phone"); await expect(d.getByRole("button",{name:"Put it all back"})).toBeDisabled();
  await d.locator(".pick-chip",{hasText:"Very big"}).click(); await d.locator(".pick-chip",{hasText:"Black and yellow"}).click(); await d.getByRole("group",{name:"Captions for sounds"}).getByRole("button",{name:"On"}).last().click();
  await expect(phone).toHaveAttribute("data-size","xl"); await expect(phone).toHaveCSS("background-color","rgb(0, 0, 0)"); await expect(phone).toContainText("Rosa laughs");
  await press(d,"Put it all back"); await expect(phone).toHaveAttribute("data-size","m"); await expect(phone).not.toContainText("Rosa laughs"); await press(d,"I’m done"); await expect(d.locator(".kit-done")).toContainText("Accessibility");
});
test("a quiet evening and a proposal stay beside the house agreement, which only changes when both agree (541, 545)",async({page})=>{
  const d=await start(page,"agree");
  await press(d,"Skip this part"); await press(d,"Skip this part");
  await d.locator(".pick-chip",{hasText:"After 9 at night"}).click(); await press(d,"Next");
  await press(d,"Skip this part"); await press(d,"See my card");
  await expect(d.locator(".kit-card")).toContainText("After 9 at night");
  await press(d,"Ask for one quiet evening"); await press(d,"Yes, from 9 tonight"); await press(d,"Go on");
  await expect(d.locator(".kit-notes")).toContainText("Tonight only: quiet from 9.");
  await expect(d.locator(".kit-card")).toContainText("After 9 at night");
  await press(d,"Look at quiet time again after a week"); await press(d,"Not yet"); await press(d,"Go on");
  await expect(d.locator(".kit-notes li")).toHaveCount(2);
  await expect(d.locator(".kit-card")).toContainText("After 9 at night");
  await press(d,"Look at quiet time again after a week"); await press(d,"We both agree to 10"); await press(d,"Go on");
  await expect(d.locator(".kit-card")).toContainText("After 10 at night");
  await expect(d.locator(".kit-card")).not.toContainText("After 9 at night");
});

test("an invitation keeps my leaving time until I agree to change it",async({page})=>{
  const d=await start(page,"invite");
  await press(d,"Skip this part");
  await d.locator('[data-value="tea"]').click(); await press(d,"Next");
  await d.locator('[data-value="two"]').click(); await press(d,"Next"); await press(d,"See my card");
  for(const answer of ["Point to two","Three works for me"]){
    await press(d,"Stay until three?");
    await d.getByRole("button",{name:answer}).press("Enter");
    await press(d,"Go on");
    await expect(d.locator(".kit-card")).toContainText(answer==="Point to two"?"I leave at 2":"I leave at 3");
  }
  await press(d,"Two places at once");
  await press(d,"Pass on both");
  await expect(d.locator(".kit-done")).toContainText("turn down both");
  await press(d,"Go on");
  await expect(d.locator(".kit-card")).toContainText("I leave at 3");
  await expect(d.locator(".kit-card")).toContainText("Tea or coffee");
});
