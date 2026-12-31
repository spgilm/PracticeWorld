/** Saved things: see them, keep them, delete one kind. */
const {test,expect}=require("@playwright/test");
const {openSettings}=require("./frame-kit.js");
/** "What is saved here": every saved thing is listed in plain words, and one kind can go without the others. */
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();
test("see what is saved, keep it, then delete one kind",async({page})=>{
  await page.setViewportSize({width:360,height:780});
  await page.goto(url);
  await page.evaluate(()=>{ localStorage.setItem("practiceworld.my-stories.v1",'{"list":["skill-first-day"],"notes":{}}'); localStorage.setItem("practiceworld.songs.v1","[]"); });
  await openSettings(page); await press(page,"What is saved here");
  const d=page.getByRole("dialog",{name:"What is saved here"}), stories=d.getByRole("region",{name:"Stories",exact:true});
  await expect(stories).toContainText("Saved places, your list"); await expect(d.getByRole("region",{name:"Privacy choices"}).getByRole("button")).toHaveCount(0);
  expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await press(stories,"Delete stories"); await expect(stories.getByRole("button",{name:"Keep it"})).toBeFocused(); await press(stories,"Keep it"); await expect(stories.getByRole("button",{name:"Delete stories"})).toBeFocused();
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.my-stories.v1"))).toContain("skill-first-day");
  await press(stories,"Delete stories"); await press(stories,"Yes, delete it"); await expect(stories.getByRole("button",{name:"Undo, Stories"})).toBeFocused();
  // Closing the window makes it final, and the app starts again.
  await Promise.all([page.waitForEvent("load"),page.keyboard.press("Escape")]);
  expect(await page.evaluate(()=>[localStorage.getItem("practiceworld.my-stories.v1"),localStorage.getItem("practiceworld.songs.v1")])).toEqual([null,"[]"]);
});
