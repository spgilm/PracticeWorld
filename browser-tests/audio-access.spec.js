/** Audio setup in a browser: onboarding, no voice or a late voice, and no remote voices. */
const {test,expect}=require("@playwright/test"),AxeBuilder=require("@axe-core/playwright").default;const url="http://127.0.0.1:8000/";
/** A pretend voice that writes down what it is asked to say. This computer has none. */
async function setup(page,empty=false){await page.addInitScript(empty=>{window.spoken=[];window.voices=empty?[]:[{localService:true,lang:"en-US",voiceURI:"local-a",name:"Local A"},{localService:true,lang:"en-GB",voiceURI:"local-b",name:"Local B"},{localService:false,lang:"en-US",voiceURI:"remote",name:"Remote"}];const s=new EventTarget();Object.assign(s,{getVoices:()=>window.voices,cancel(){},speak:u=>{window.spoken.push({text:u.text,pitch:u.pitch,voice:u.voice?.voiceURI??null});u.onend?.();}});Object.defineProperty(window,"speechSynthesis",{value:s});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};},empty);await page.goto(url);}
/** Everything the pretend voice was asked to say. */
async function spoken(page){return page.evaluate(()=>window.spoken.map(x=>x.text).join(" "));}
/** Opens the audio settings. */
async function openSettings(page){await page.getByRole("button",{name:/Audio settings/}).click();}
/** Closes them again. */
async function closeSettings(page){await page.getByRole("button",{name:"Close",exact:true}).click();}
test("one action audio onboarding",async({page})=>{await setup(page);await page.locator("#audio-start").click();await expect(page.getByLabel("Read dialogue and instructions automatically")).toBeChecked();await expect(page.getByLabel("Read focused controls")).toBeChecked();expect(await spoken(page)).toContain("Listening is on");});
test("no voice and delayed voice detection",async({page})=>{await setup(page,true);await page.locator("#audio-start").click();expect(await spoken(page)).toContain("Listening is on");await openSettings(page);await page.getByRole("button",{name:/Test local voice/}).click();await expect(page.locator("#audio-status")).toContainText("No local English");await page.evaluate(()=>{window.voices=[{localService:true,lang:"en-US",voiceURI:"new",name:"New"}];speechSynthesis.dispatchEvent(new Event("voiceschanged"));});await expect(page.locator("#audio-availability")).toContainText("1 local English");await page.getByRole("button",{name:/Test local voice/}).click();expect(await spoken(page)).toContain("Audio is available");});
test("voice selection excludes remote voices",async({page})=>{await setup(page);await openSettings(page);await expect(page.locator("#audio-voice option")).toHaveCount(3);await page.getByLabel("Local speech voice").selectOption("local-b");expect(await page.evaluate(()=>window.spoken.at(-1).voice)).toBe("local-b");});
test("dialogue includes speaker and character pitch",async({page})=>{await setup(page);await page.getByRole("button",{name:"Life practice · workplace"}).click();const name=(await page.locator(".life-dialog h3").textContent()).split(" · ")[0];const reply=await page.locator(".reply").textContent();await openSettings(page);await page.getByRole("button",{name:/Read current dialogue/}).click();expect(await spoken(page)).toContain(name);expect(await spoken(page)).toContain(reply);expect(await page.evaluate(()=>window.spoken.at(-1).pitch)).toBe({Alex:.88,Morgan:1.12,Casey:1.02}[name]);});
test("replay and screen transition clear draft custody",async({page})=>{await setup(page);await page.getByRole("button",{name:"Life practice · workplace"}).click();await page.getByRole("button",{name:"Write a reply"}).click();await page.getByLabel("Your reply").fill("private fictional draft");await openSettings(page);await page.getByRole("button",{name:/Read my draft/}).click();await page.getByRole("button",{name:/Replay audio/}).click();await closeSettings(page);expect(await page.evaluate(()=>window.spoken.filter(x=>x.text==="private fictional draft").length)).toBe(2);await page.locator("#home").click();await page.evaluate(()=>window.spoken=[]);await openSettings(page);await page.getByRole("button",{name:/Replay audio/}).click();expect(await spoken(page)).not.toContain("private fictional draft");});
test("room coverage includes tile labels and status",async({page})=>{await setup(page);await page.getByRole("button",{name:"Explore the town"}).click();await expect(page.locator(".explore-where")).toBeVisible();await page.getByRole("button",{name:"Explore on foot"}).click();const lines=await page.evaluate(()=>practiceAudio.screenLines());expect(lines.join(" ")).toContain("Move to column 7, row 1");expect(lines.join(" ")).toContain("Approach Kitchen counter");expect(lines.join(" ")).toContain("Carrying: nothing");});
test("manual spoken scan activation",async({page})=>{await setup(page);await page.getByRole("button",{name:"Next spoken control"}).click();await expect(page.locator(".audio-scan-target")).toHaveCount(1);await expect(page.locator(".audio-scan-target")).toHaveAttribute("aria-label","Get dressed: Show steps");await page.getByRole("button",{name:"Next spoken control"}).click();await expect(page.locator(".audio-scan-target")).toHaveText("Start playing");await page.getByRole("button",{name:"Next spoken control"}).click();await expect(page.locator(".audio-scan-target")).toHaveText("Explore the town");await page.getByRole("button",{name:"Activate spoken control"}).click();await expect(page.getByRole("heading",{name:"Town · Explore"})).toBeVisible();});
test("spoken scan status includes AAC selection",async({page})=>{await setup(page);await openSettings(page);await page.getByLabel("Speak scan and status messages").check();await closeSettings(page);await page.getByRole("button",{name:"Life practice · workplace"}).click();await page.getByRole("button",{name:"Build a sentence with AAC"}).click();await page.getByText("Use two buttons",{exact:true}).click();await page.getByRole("button",{name:"Next choice"}).click();expect(await spoken(page)).toContain("Selected:");});
test("screen narration excludes typed field value",async({page})=>{await setup(page);await page.getByRole("button",{name:"Life practice · workplace"}).click();await page.getByRole("button",{name:"Write a reply"}).click();await page.getByLabel("Your reply").fill("secret fictional typed draft");await openSettings(page);await page.getByRole("button",{name:/Read screen/}).click();expect(await spoken(page)).not.toContain("secret fictional typed draft");});
test("audio toolbar responsive axe",async({page})=>{await page.setViewportSize({width:320,height:900});await setup(page);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);});

test("system narration needs no checkbox or stored permission, private text stays local, activity sounds default on",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.addInitScript(()=>localStorage.setItem("practiceworld.authoredSystemVoice.v1","off"));await setup(page,true);
 await expect(page.locator("#audio-system")).toHaveCount(0);await expect(page.locator("#scene-sound")).toBeChecked();expect(await spoken(page)).toBe("");
 await openSettings(page);await page.getByRole("button",{name:"Test system voice",exact:true}).click();expect(await spoken(page)).toContain("PracticeWorld system voice test.");
 await page.evaluate(()=>practiceAudio.readText("Private fictional AAC"));expect(await spoken(page)).not.toContain("Private fictional AAC");
 await page.reload();await expect(page.locator("#scene-sound")).toBeChecked();expect(await spoken(page)).toBe("");
 await openSettings(page);await page.getByRole("button",{name:"Test system voice",exact:true}).click();expect(await spoken(page)).toContain("PracticeWorld system voice test.");
});
test("Listen reads each page with its choices, and the same button stops it",async({page})=>{
 await page.addInitScript(()=>localStorage.setItem("practiceworld.homeLayout","pages"));await setup(page);
 const listen=page.locator("#audio-start");await expect(listen).toHaveText("Listen");await listen.click();
 await expect(listen).toHaveText("Stop");await expect(listen).toHaveAccessibleName("Stop listening");
 expect(await spoken(page)).toContain("You can choose: Practice. Play. Go to town.");
 await page.evaluate(()=>window.spoken=[]);await page.locator('.main-menu [data-page="practice"]').click();
 await expect.poll(()=>spoken(page)).toContain("Pick a part of life.");expect(await spoken(page)).toContain("At home. People. Health and safety. At work. See more");
 await listen.click();await expect(listen).toHaveText("Listen");await page.evaluate(()=>window.spoken=[]);
 await page.locator('.main-menu [data-page="play"]').click();expect(await spoken(page)).toBe("");
});

test.describe("phone speech",()=>{
test.use({hasTouch:true,viewport:{width:390,height:844}});
test("touch narration names a choice without reading its previous unselected state", async ({page})=>{
  await setup(page);
  await page.locator("#audio-start").click();
  await page.evaluate(()=>{
    const b=document.createElement("button");
    b.id="choice-for-speech";
    b.textContent="Quiet corner";
    b.setAttribute("aria-pressed","false");
    b.onclick=()=>b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));
    document.getElementById("screen").prepend(b);
    window.spoken=[];
  });
  const choice=page.locator("#choice-for-speech");
  await choice.focus();
  expect(await spoken(page)).toBe("Quiet corner");
  await choice.tap();
  await expect(choice).toHaveAttribute("aria-pressed","true");
  expect(await page.evaluate(()=>practiceAudio.screenLines())).toContain("Quiet corner. Selected");
  await choice.tap();
  await expect(choice).toHaveAttribute("aria-pressed","false");
  expect(await page.evaluate(()=>practiceAudio.screenLines())).toContain("Quiet corner");
  expect(await spoken(page)).not.toMatch(/not selected/i);
});
});

test.describe("spoken instructions in picture trips",()=>{
  const routes=require("./routes.js");
  test.use({hasTouch:true,viewport:{width:390,height:844},contextOptions:{reducedMotion:"reduce"},storageState:{cookies:[],origins:[]}});
  /** Opens one picture trip. */
  async function trip(page,id){
    await page.waitForFunction(()=>typeof openElevator==="function");
    expect(await routes.open(page,"tile:"+id)).toBe(true);
    return page.locator("dialog.hobby-play[open]");
  }
  test("all six trips start quietly and offer a one-time reading without moving the player",async({page})=>{
    await setup(page,true);
    for(const id of ["cross-street","ride-bus","elevator","pay-checkout","check-in","laundromat"]){
      await page.evaluate(()=>window.spoken=[]);
      const box=await trip(page,id);
      const step=await box.locator(".hobby-say").textContent();
      expect(step.length).toBeGreaterThan(5);
      expect(await spoken(page)).toBe("");
      const hear=box.getByRole("button",{name:"Hear step",exact:true});
      await hear.tap();
      expect(await spoken(page)).toBe(step);
      await expect(box.locator(".hobby-say")).toHaveText(step);
      await expect(page.locator("#audio-auto")).not.toBeChecked();
      // Nothing is being read now, so there is nothing to stop.
      await expect(hear).toBeVisible();
      await expect(box.getByRole("button",{name:"Stop voice"})).toHaveCount(0);
    }
  });
  test("Listen follows a correction and a privacy hint, and Stop voice leaves the next choice quiet",async({page})=>{
    await setup(page);
    await page.locator("#audio-start").tap();
    const box=await trip(page,"check-in");
    expect(await spoken(page)).toContain("Where do you check in?");
    /** Taps an answer in the picture. */
    const tap=async id=>box.locator('[data-tap="'+id+'"]').tap();
    await page.evaluate(()=>window.spoken=[]);
    await tap("chair");
    expect(await spoken(page)).toContain("First tell the desk");
    await tap("desk");
    expect(await spoken(page)).toContain("How do I share my name? Use a pretend name.");
    // With Listen on, both are there: hear it again, or no more reading.
    await expect(box.getByRole("button",{name:"Hear step"})).toBeVisible();
    await box.getByRole("button",{name:"Stop voice"}).tap();
    await expect(page.locator("#audio-start")).toHaveText("Listen");
    await expect(box.getByRole("button",{name:"Stop voice"})).toHaveCount(0);
    await page.evaluate(()=>window.spoken=[]);
    await tap("card");
    expect(await spoken(page)).toBe("");
    await box.getByRole("button",{name:"Hear step"}).tap();
    expect(await spoken(page)).toBe("Dana asks for my birthday. Other people can hear. No real date is needed.");
  });
  test("a manual reading stops on the next action or Escape, and a closing trip cannot silence a new story",async({page})=>{
    await setup(page);
    await page.evaluate(()=>{
      window.reading="";
      speechSynthesis.speak=u=>{window.reading=u.text;u.onstart?.();};
      speechSynthesis.cancel=()=>{window.reading="";};
    });
    const box=await trip(page,"elevator"), hear=box.getByRole("button",{name:"Hear step"});
    /** What is being read now. */
    const current=()=>page.evaluate(()=>window.reading);
    const stop=box.getByRole("button",{name:"Stop voice"});
    await expect(stop).toHaveCount(0);
    await hear.focus();
    await page.keyboard.press("Enter");
    expect(await current()).toContain("Up or down?");
    // The same button stops it, so focus stays where it was.
    await expect(stop).toBeFocused();
    await expect(hear).toHaveCount(0);
    await page.keyboard.press("Enter");
    expect(await current()).toBe("");
    await expect(hear).toBeFocused();
    await hear.tap();
    expect(await current()).toContain("Up or down?");
    await box.locator('[data-tap="up"]').tap();
    expect(await current()).toBe("");
    await hear.tap();
    expect(await current()).toContain("People are coming out");
    await page.keyboard.press("Escape");
    await expect.poll(current).toBe("");
    const store=await trip(page,"pay-checkout");
    await store.getByRole("button",{name:"Hear step"}).tap();
    await store.evaluate(d=>new Promise(resolve=>{
      d.addEventListener("close",()=>resolve(true),{once:true});
      d.close();
      practiceAudio.readAuthored("The next story begins.");
    }));
    expect(await current()).toBe("The next story begins.");
  });
});

test("a phone voice without word boundaries lowers place noise and releases it on completion or error",async({page})=>{
  await page.addInitScript(()=>{
    window.levels=[];
    /** A pretend part of the sound system that writes down how loud it is set. */
    const node=()=>({connect:n=>n,start(){},stop(){},frequency:{},Q:{},gain:{setTargetAtTime:v=>window.levels.push(v)}});
    window.AudioContext=class{
      constructor(){this.sampleRate=100;this.currentTime=0;this.state="running";this.destination={};}
      createBuffer(){return {getChannelData:()=>new Float32Array(20)};}
      createBufferSource(){return node();}
      createGain(){return node();}
      createBiquadFilter(){return node();}
    };
  });
  await setup(page);
  /** Plays café ambience while speech starts and records how loud the ambience is each time. */
  const levels=await page.evaluate(()=>{
    soundFx.ambient("cafe",{asked:true});
    const readings=[];
    speechSynthesis.speak=u=>{
      u.onstart();
      readings.push(window.levels.at(-1));
      if(u.text==="First")u.onend();
      else u.onerror();
      readings.push(window.levels.at(-1));
    };
    practiceAudio.readAuthored("First");
    practiceAudio.readAuthored("Second");
    soundFx.stopAmbient();
    return readings;
  });
  expect(levels).toHaveLength(4);
  expect(levels[0]).toBeGreaterThan(0);
  expect(levels[0]).toBeLessThan(levels[1]*.35);
  expect(levels[2]).toBeCloseTo(levels[0],6);
  expect(levels[3]).toBeCloseTo(levels[1],6);
});

test.describe("Words I can use",()=>{
  const routes=require("./routes.js");
  test.use({hasTouch:true,viewport:{width:390,height:844},storageState:{cookies:[],origins:[]},contextOptions:{reducedMotion:"reduce"}});
  test("the card is silent until requested, and leaves the choice and keyboard focus with the player",async({page})=>{
    await setup(page);
    await page.waitForFunction(()=>typeof openCheckIn==="function");
    expect(await routes.open(page,"tile:check-in")).toBe(true);
    const desk=page.locator("dialog.check-in[open]"), step=desk.locator(".hobby-say");
    const words=desk.getByRole("button",{name:"Words I can use"});
    const card=page.getByRole("dialog",{name:"Practice message"});
    await words.focus();
    await page.keyboard.press("Enter");
    await expect(card.locator(".trip-phrase")).toHaveText("I’m here for my appointment.");
    await expect(card.getByRole("button",{name:"Talk board"})).toBeVisible();
    await expect(card.getByRole("button",{name:"Quiet space"})).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(words).toBeFocused();
    await expect(step).toContainText("Where do you check in?");
    await desk.locator('[data-tap="desk"]').tap();
    await desk.locator('[data-tap="card"]').tap();
    await words.tap();
    await expect(card.locator(".trip-phrase")).toHaveText("Can I write that down?");
    await expect(card.locator("input,textarea")).toHaveCount(0);
    expect(await spoken(page)).toBe("");
    await card.getByRole("button",{name:"Read aloud",exact:true}).tap();
    expect(await spoken(page)).toBe("Can I write that down?");
    await card.getByRole("button",{name:"Go back",exact:true}).tap();
    await expect(step).toContainText("asks for my birthday");
    await desk.locator('[data-tap="write"]').tap();
    await expect(words).toBeHidden();
    await expect(step).toContainText("want to wait?");
  });
  test("Listen offers all three ways home, but only the player can read the note to Rosa",async({page})=>{
    await setup(page);
    await page.locator("#audio-start").tap();
    expect(await routes.open(page,"tile:lost-phone")).toBe(true);
    const library=page.locator("dialog.lost-phone[open]");
    /** Taps an answer in the picture. */
    const tap=id=>library.locator('[data-tap="'+id+'"]').tap();
    await library.locator(".trip-rounds summary").tap();
    await library.getByRole("button",{name:/I’m out without it$/}).tap();
    await tap("desk");
    await page.evaluate(()=>window.spoken=[]);
    await tap("none");
    expect(await spoken(page)).toMatch(/look up your work.*show me a note.*wait here for Nia/);
    await library.getByRole("button",{name:"Words I can use"}).tap();
    const card=page.locator("dialog.trip-card[open]");
    const note="Nia is coming at four. Can I wait here for her?";
    await expect(card.locator(".trip-phrase")).toHaveText(note);
    expect(await spoken(page)).not.toContain(note);
    await card.getByRole("button",{name:"Read aloud",exact:true}).tap();
    expect(await spoken(page)).toContain(note);
    await card.getByRole("button",{name:"Go back",exact:true}).tap();
    for(const id of ["work","note","stay"]) await expect(library.locator('[data-tap="'+id+'"]')).toBeVisible();
    await tap("stay");
    await expect(library.locator(".hobby-say")).toContainText("At four, Nia walks in");
    await expect(library.locator(".hobby-say")).not.toContainText("show Rosa a note");
  });
  test("a correction still offers the current request, and a message does not choose an answer",async({page})=>{
    await setup(page);
    await page.locator("#audio-start").tap();
    expect(await routes.open(page,"tile:pay-checkout")).toBe(true);
    const shop=page.locator("dialog.pay-checkout[open]");
    await shop.locator('[data-tap="front"]').tap();
    await page.evaluate(()=>window.spoken=[]);
    await shop.getByRole("button",{name:"Words I can use"}).tap();
    await expect(page.locator(".trip-card .trip-phrase")).toHaveText("Is this the end of the line?");
    expect(await spoken(page)).not.toContain("Is this the end of the line?");
    await page.keyboard.press("Escape");
    await expect(shop.locator(".hobby-say")).toContainText("Go to the end of the line");
    await expect(shop.locator('[data-tap="end"]')).toBeVisible();
  });
});
