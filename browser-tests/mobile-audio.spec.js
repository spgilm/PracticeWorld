/** Read-aloud on a phone: curated text without a local voice, and read-aloud controls on every screen. */
const {test,expect}=require("@playwright/test");
const routes=require("./routes.js");
const {everyTab}=require("./access-kit.js");
const url="http://127.0.0.1:8000/";
test.use({viewport:{width:393,height:873},isMobile:true,hasTouch:true,deviceScaleFactor:2.75});
/** A pretend phone voice that writes down what it is asked to say. The phone lists no voices. */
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
  test.setTimeout(600000);
  // The shared fixture makes Everything the Home page. Visit it as page:all instead,
  // keeping its catalog groups open and leaving the usual Home and See more available.
  await page.addInitScript(()=>localStorage.removeItem("practiceworld.homeLayout"));
  await setup(page);
  const failures=[],unopened=[],seen=new Set();
  let opened=0,checked=0;
  /** Presses each read-aloud button on the open screen and notes any that did not speak. */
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
  const names=await routes.list(page);
  expect(names).toEqual(expect.arrayContaining(["page:home","more:home","page:all"]));
  for(const name of names){
    const ok=await routes.open(page,name);
    if(ok!==true){unopened.push(name+": "+ok);continue;}
    if(name==="more:home") await expect(page.locator('#screen [data-page="home"] .page-more[open] .page-more-body .page-link').first()).toBeVisible();
    if(name==="page:all") await expect(page.locator('#screen [data-page="all"]')).toBeVisible();
    opened++;
    await check(name);
    await everyTab(page,seen,check);
  }
  console.log(JSON.stringify({opened,tabs:seen.size,checked,unopened}));
  expect(unopened,unopened.join("\n")).toEqual([]);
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

/** A mobile inventory can appear late, and a listed default voice can fail to start. */
async function namedVoices(page,{late=false,stall=false}={}){
  await page.addInitScript(({late,stall})=>{
    window.voiceRequests=[];
    window.phoneVoices=Array.from({length:5},(_,i)=>({localService:true,lang:"en-US",voiceURI:"phone-"+i,name:"Phone voice "+(i+1),default:i===0}));
    window.phoneVoices.push({localService:false,lang:"en-US",voiceURI:"remote",name:"Remote voice"});
    window.availablePhoneVoices=late?[]:window.phoneVoices;
    const synth=new EventTarget();
    Object.assign(synth,{
      getVoices:()=>window.availablePhoneVoices,cancel(){},resume(){},
      speak(u){
        window.voiceRequests.push({text:u.text,voice:u.voice?.voiceURI||null,local:u.voice?.localService===true});
        if(stall&&u.voice?.voiceURI==="phone-0") return;
        u.onstart?.();u.onend?.();
      }
    });
    Object.defineProperty(window,"speechSynthesis",{value:synth});
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  },{late,stall});
  await page.goto(url);
}
/** The phone finds its voices late, as real phones do. */
async function revealPhoneVoices(page){
  await page.evaluate(()=>{
    window.availablePhoneVoices=window.phoneVoices;
    speechSynthesis.dispatchEvent(new Event("voiceschanged"));
  });
}
test("Android selects a named local default when voices arrive and remembers a manually chosen local voice",async({page})=>{
  await namedVoices(page,{late:true});
  await expect(page.locator("#audio-voice")).toHaveValue("");
  await revealPhoneVoices(page);
  await expect(page.locator("#audio-voice")).toHaveValue("phone-0");
  await expect(page.locator("#audio-voice option")).toHaveCount(6);
  await page.getByRole("button",{name:/Audio settings/}).tap();
  await page.getByLabel("Local speech voice").selectOption("phone-3");
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.speech-voice.v1"))).toBe("phone-3");
  await page.reload();
  await expect(page.locator("#audio-voice")).toHaveValue("");
  await revealPhoneVoices(page);
  await expect(page.locator("#audio-voice")).toHaveValue("phone-3");
  await page.getByRole("button",{name:"Open talk board",exact:true}).tap();
  const talk=page.locator("#shared-aac");
  await talk.getByRole("button",{name:"I",exact:true}).tap();
  await talk.getByRole("button",{name:"Say it",exact:true}).tap();
  expect(await page.evaluate(()=>window.voiceRequests.filter(x=>x.text==="I.").at(-1))).toEqual({text:"I.",voice:"phone-3",local:true});
});
test("Android retries a stalled named local voice, selects the recovered one and keeps private AAC local",async({page})=>{
  await namedVoices(page,{stall:true});
  await expect(page.locator("#audio-voice")).toHaveValue("phone-0");
  await page.locator("#audio-start").tap();
  await expect(page.locator("#audio-voice")).toHaveValue("phone-1",{timeout:8000});
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.speech-voice.v1"))).toBe("phone-1");
  expect(await page.evaluate(()=>window.voiceRequests.map(x=>x.voice).slice(0,2))).toEqual(["phone-0","phone-1"]);
  await page.getByRole("button",{name:"Open talk board",exact:true}).tap();
  const talk=page.locator("#shared-aac");
  await talk.getByRole("button",{name:"I",exact:true}).tap();
  await talk.getByRole("button",{name:"Say it",exact:true}).tap();
  const requests=await page.evaluate(()=>window.voiceRequests.filter(x=>x.text==="I."));
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.every(x=>x.voice==="phone-1"&&x.local)).toBe(true);
});
