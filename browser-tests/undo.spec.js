/** Removing something, and putting it back, with no time limit (roadmap item 193). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/", press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();
test("a song and a picture come back after Undo",async({page})=>{
  await page.goto(url);
  await page.evaluate(async()=>{ await practiceLoader.loadGroup("musicMaker"); await practiceLoader.loadGroup("paint"); musicMaker.save(localStorage,[{...musicMaker.idea(5),name:"My tune"}]); paintKit.save(localStorage,[{id:"p1",doc:{drawing:"",items:[{t:"shape",id:Object.keys(paintKit.shapes)[0],c:paintKit.colors[0][0],x:100,y:100,s:1}]}}]); });
  await page.evaluate(()=>openMusicMaker()); let d=page.locator("dialog[open]").last(); await press(d,"Delete My tune"); await expect(d.getByRole("button",{name:"Open My tune"})).toHaveCount(0); await expect(d.locator(".undo-note")).toContainText("My tune was deleted."); await press(d.locator(".undo-note"),"Undo"); await expect(d.getByRole("button",{name:"Open My tune"})).toBeVisible(); await expect(d.locator(".undo-note")).toHaveCount(0);
  await page.keyboard.press("Escape"); await page.evaluate(()=>openPaint()); d=page.locator("dialog[open]").last(); await press(d,"Remove picture 1"); await expect(d.locator(".paint-kept")).toHaveCount(0); await press(d.locator(".undo-note"),"Undo"); await expect(d.locator(".paint-kept")).toHaveCount(1);
});
test("closing the note keeps the change, by keyboard",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openMusicMaker()); const d=page.locator("dialog[open]").last(); await press(d,"Surprise me"); await press(d,"Clear all"); await d.getByRole("button",{name:"Close this note"}).focus(); await page.keyboard.press("Enter"); await expect(d.locator(".undo-note")).toHaveCount(0);
});
