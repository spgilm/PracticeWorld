const {test,expect}=require("@playwright/test");
const routes=require("./routes.js");
const {everyTab}=require("./access-kit.js");
const url="http://127.0.0.1:8000/";
test.use({viewport:{width:393,height:873},isMobile:true,hasTouch:true,deviceScaleFactor:2.75});
async function setup(page){
  await page.addInitScript(()=>{
    localStorage.setItem("practiceworld.story-voice.v1","device");
    window.mobileSpoken=[];
    Object.defineProperty(window,"speechSynthesis",{value:{
      getVoices:()=>[],cancel(){},resume(){},addEventListener(){},removeEventListener(){},
      speak(u){window.mobileSpoken.push({text:u.text,lang:u.lang});u.onstart?.();u.onend?.();}
    }});
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  });
  await page.goto(url);
}
test("phone touch reads a curated recipe and story with no enumerated local voice, but not private speech",async({page})=>{
  await setup(page);
  for(const name of ["in:openRecipes:sandwich","in:openSkillsPractice:skill-first-day"]){
    expect(await routes.open(page,name),name).toBe(true);
    await page.evaluate(()=>window.mobileSpoken.length=0);
    await page.locator("dialog[open]").last().getByRole("button",{name:"Read aloud",exact:true}).first().tap();
    await expect.poll(()=>page.evaluate(()=>window.mobileSpoken.map(u=>u.text).join(" ")),{message:name}).not.toBe("");
  }
  await page.evaluate(()=>{window.mobileSpoken.length=0;practiceAudio.readText("Private mobile test message");});
  expect(await page.evaluate(()=>window.mobileSpoken)).toEqual([]);
  await expect(page.locator("#audio-quick-status")).toContainText("No local English");
});
test("every discoverable route and inner tab checks explicitly authored read-aloud controls on a phone",async({page})=>{
  test.setTimeout(300000);
  await setup(page);
  const failures=[],unopened=[],seen=new Set();
  let opened=0,checked=0;
  async function check(name){
    const result=await page.evaluate(async()=>{
      const root=[...document.querySelectorAll("dialog[open]")].pop()||document.querySelector("#screen");
      const controls=[...root.querySelectorAll("button[data-authored-audio=true]")].filter(b=>b.getClientRects().length&&!b.disabled);
      const misses=[];
      let checked=0;
      for(const b of controls){
        if(!b.isConnected) continue;
        practiceAudio.stop();
        window.mobileSpoken.length=0;
        b.click();
        await Promise.resolve();
        await Promise.resolve();
        checked++;
        if(!window.mobileSpoken.length) misses.push(b.textContent.trim());
      }
      return {checked,misses};
    });
    checked+=result.checked;
    for(const miss of result.misses) failures.push(name+": "+miss);
  }
  for(const name of await routes.list(page)){
    const ok=await routes.open(page,name);
    if(ok!==true){unopened.push(name+": "+ok);continue;}
    opened++;
    await check(name);
    await everyTab(page,seen,check);
  }
  console.log(JSON.stringify({opened,tabs:seen.size,checked,unopened}));
  expect(opened).toBeGreaterThan(100);
  expect(seen.size).toBeGreaterThan(100);
  expect(checked).toBeGreaterThan(20);
  expect(failures,failures.join("\n")).toEqual([]);
});
test("authored staff training uses the system voice when local voices are not listed",async({page})=>{
  await setup(page);
  await page.evaluate(()=>practiceLanguage.read("Staff academy"));
  expect(await page.evaluate(()=>window.mobileSpoken)).toEqual([{text:"Staff academy",lang:"en-US"}]);
});
