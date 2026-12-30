/** The full-size avatar speaks and stops, and town characters are drawn whole. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
/** A pretend voice, so the test can say when a word begins and ends. */
async function mockSpeech(page){
 await page.addInitScript(()=>{
  window.avatarUtterances=[];
  const synth=new EventTarget();
  Object.assign(synth,{getVoices:()=>[{localService:true,lang:"en-US",voiceURI:"local",name:"Local"}],cancel(){},speak(u){window.avatarUtterances.push(u);}});
  Object.defineProperty(window,"speechSynthesis",{value:synth});
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
}
test("full-size avatar can speak and stops moving on completion",async({page})=>{
 await mockSpeech(page);await page.goto(url);
 await page.getByRole("button",{name:"Life practice · workplace"}).click();
 const avatar=page.locator(".avatar-stage-art .character-illustration");
 await expect(avatar).toBeVisible();
 expect((await avatar.boundingBox()).height).toBeGreaterThan(180);
 await page.getByRole("button",{name:/^Hear .+ speak$/}).click();
 await expect(avatar).toHaveAttribute("data-speaking","false");
 await page.evaluate(()=>window.avatarUtterances.at(-1).onstart());
 await expect(avatar).toHaveAttribute("data-speaking","true");
 await page.evaluate(()=>window.avatarUtterances.at(-1).onend());
 await expect(avatar).toHaveAttribute("data-speaking","false");
});
test("avatar cancellation and private draft are isolated",async({page})=>{
 await mockSpeech(page);await page.goto(url);
 await page.getByRole("button",{name:"Life practice · community"}).click();
 await page.getByRole("button",{name:"Write a reply"}).click();
 await page.getByLabel("Your reply").fill("private draft");
 await page.getByRole("button",{name:/^Hear .+ speak$/}).click();
 await page.evaluate(()=>window.avatarUtterances.at(-1).onstart());
 await page.getByRole("button",{name:"Stop audio"}).click();
 await page.evaluate(()=>window.avatarUtterances.at(-1).onstart());
 await expect(page.locator(".avatar-stage-art .character-illustration")).toHaveAttribute("data-speaking","false");
 await expect(page.getByLabel("Your reply")).toHaveValue("private draft");
 expect(await page.evaluate(()=>window.avatarUtterances.some(u=>u.text.includes("private draft")))).toBe(false);
});
test("student town shows original full-body characters in overview and movement map",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(url);
 await page.getByRole("button",{name:"Explore the town"}).click();await expect(page.locator(".explore-where")).toBeVisible();
 await expect(page.locator(".avatar-location-preview .character-illustration")).toHaveCount(2);
 await page.getByRole("button",{name:"Play in game view"}).click();
 await expect(page.locator(".spatial-tile.avatar .character-illustration")).toBeVisible();
 await expect(page.locator(".spatial-tile.npc .character-illustration")).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("activity helper has visible avatar before conversation and reduced motion during speech",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await mockSpeech(page);await page.goto(url);
 await page.getByRole("button",{name:"Do laundry",exact:true}).click();
 const launch=page.getByRole("button",{name:"Talk with Jordan"});
 await expect(launch.locator("svg.character-illustration")).toBeVisible();
 await launch.click();
 await page.getByRole("button",{name:"Hear Jordan speak"}).click();
 await page.evaluate(()=>window.avatarUtterances.at(-1).onstart());
 const mouth=page.locator(".avatar-stage-art .avatar-mouth-open");
 await expect(mouth).toHaveCSS("animation-name","none");
 await expect(page.locator(".avatar-stage-art .character-illustration")).toHaveAttribute("data-speaking","true");
});
