const {openAudioTools}=require("./audio-tools-helper");
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
test("all opening dialogue clips decode without browser speech synthesis",async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
 await page.goto(url);
 const decoded=await page.evaluate(async()=>{
  const entries=[...lifeSim.events,...contextPlay.events];
  return Promise.all(entries.map(e=>new Promise((resolve,reject)=>{
   const audio=new Audio(dialogueBank.lookup(e.prompt,{authored:true,character:e.name}));
   audio.onloadedmetadata=()=>resolve(audio.duration);audio.onerror=()=>reject(Error("Cannot decode "+e.id));audio.load();
  })));
 });
 expect(decoded).toHaveLength(18);expect(decoded.every(n=>Number.isFinite(n)&&n>.5)).toBe(true);
});
test("character speaks through bundled media with no device voice and private draft stays private",async({page})=>{
 await page.addInitScript(()=>{
  window.playedDialogue=[];
  Object.defineProperty(window,"speechSynthesis",{value:undefined});
  window.Audio=class{constructor(src){this.src=src;}play(){window.playedDialogue.push(this);this.onplaying?.();return Promise.resolve();}pause(){}};
 });
 await page.goto(url);await page.getByRole("button",{name:"Student life · workplace"}).click();
 await page.getByRole("button",{name:"Write a reply"}).click();await page.getByLabel("Your reply").fill("private draft");
 await page.getByRole("button",{name:/^Hear .+ speak$/}).click();
 await expect(page.locator(".avatar-stage-art .character-illustration")).toHaveAttribute("data-speaking","true");
 expect(await page.evaluate(()=>window.playedDialogue.length)).toBe(1);
 await openAudioTools(page);await page.getByRole("button",{name:/Read my draft/}).click();
 expect(await page.evaluate(()=>window.playedDialogue.length)).toBe(1);
 await expect(page.locator(".avatar-stage-art .character-illustration")).toHaveAttribute("data-speaking","false");
 await expect(page.getByLabel("Your reply")).toHaveValue("private draft");
});
