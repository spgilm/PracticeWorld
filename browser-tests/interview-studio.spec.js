/** Recording practice answers, with a made-up camera (roadmap item 164). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/", press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("record, watch, keep, find it again and delete it",async({page})=>{
  await page.addInitScript(()=>{ const c=document.createElement("canvas"); c.width=160; c.height=120; const x=c.getContext("2d"); setInterval(()=>{ x.fillStyle="hsl("+Date.now()/20%360+" 60% 50%)"; x.fillRect(0,0,160,120); },50); globalThis.stopped=0; Object.defineProperty(navigator,"mediaDevices",{value:{getUserMedia:async()=>{ const s=c.captureStream(15); for(const t of s.getTracks()){ const stop=t.stop.bind(t); t.stop=()=>{ globalThis.stopped++; stop(); }; } return s; }}}); });
  await page.goto(url); await page.evaluate(()=>openInterviewStudio()); const d=page.locator("dialog.interview-studio"); await press(d,"See myself"); await press(d,"Turn on the camera and record");
  await expect(d.getByRole("button",{name:"Stop recording"})).toBeFocused(); await page.waitForTimeout(1500); await press(d,"Stop recording");
  await expect(d.getByRole("heading",{name:"How did it go?"})).toBeFocused(); expect(await page.evaluate(()=>globalThis.stopped)).toBeGreaterThan(0); await press(d,"I took my time"); await press(d,"Give one example"); await press(d,"Keep it for a week");
  await expect(d.locator(".interview-clip")).toContainText("I liked: I took my time"); await expect(d.locator(".interview-clip")).toContainText("Deleted in 7 days.");
  await page.reload(); await page.evaluate(()=>openInterviewStudio()); await press(d,"See myself"); await press(d,"Delete this recording"); await press(d,"Yes, delete it"); await expect(d.locator(".interview-clip")).toHaveCount(0);
});
test("saying no to the camera still gives the full practice",async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,"mediaDevices",{value:{getUserMedia:()=>Promise.reject(new DOMException("no","NotAllowedError"))}}));
  await page.goto(url); await page.evaluate(()=>openInterviewStudio()); const d=page.locator("dialog.interview-studio"); await press(d,"See myself"); await press(d,"Turn on the camera and record");
  await expect(d.getByRole("status").first()).toContainText("You can still practice out loud"); await press(d,"Ask me the question"); await expect(d.getByRole("status").first()).toContainText("Nobody is recording");
});

test("one parked question returns without judging or printing an unfinished answer (653)",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openInterviewStudio());
  const d=page.locator("dialog.interview-studio"), answer=d.getByLabel("My answer");
  await press(d,"Mock interview"); await answer.fill("Still thinking"); await press(d,"Come back to this");
  await answer.fill("I like helping in the store."); await press(d,"Next question");
  for(let i=0;i<3;i++)await press(d,"Come back to this");
  await expect(d).toContainText("5 asked. 1 answered."); await expect(d.locator(".interview-summary li").first()).not.toContainText("Still thinking");
  await press(d,"Return to question 1"); await expect(answer).toHaveValue("Still thinking"); await press(d,"Leave unanswered");
  await press(d,"Return to question 3"); await answer.fill("I can put books in order."); await press(d,"Back to my answers");
  await expect(d).toContainText("5 asked. 2 answered."); await expect(d.locator(".interview-summary > li")).toHaveCount(5);
  await page.evaluate(()=>{window.print=()=>{};}); await press(d,"Print my answers");
  const sheet=page.locator("#print-sheet"); await expect(sheet).toContainText("put books in order"); await expect(sheet).not.toContainText("Still thinking");
});
test("a late camera permission cannot start a recording and notes work silently too (654)",async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,"mediaDevices",{value:{getUserMedia:()=>new Promise(resolve=>{
      window.allowNow=()=>resolve({getTracks:()=>[{stop:()=>{window.stopped=true;}}]});
    })}});
  });
  await page.goto(url); await page.evaluate(()=>openInterviewStudio());
  const d=page.locator("dialog.interview-studio"); await press(d,"See myself");
  await d.getByText("Three picture notes",{exact:true}).click();
  await press(d,"Move up: What I did"); await expect(d.locator(".job-prompts li").first()).toContainText("What I did");
  await press(d,"Turn on the camera and record"); await press(d,"No recording");
  await page.evaluate(()=>window.allowNow()); expect(await page.evaluate(()=>window.stopped)).toBe(true);
  await expect(d.locator("video")).toHaveCount(0); await press(d,"Ask me the question"); await expect(d).toContainText("Nobody is recording.");
});
test("keep either take, delete one or keep neither, and never store the cues (654–655)",async({page})=>{
  await page.addInitScript(()=>{
    let next=0;
    Object.defineProperty(navigator,"mediaDevices",{value:{getUserMedia:async()=>({getTracks:()=>[{stop(){}}]})}});
    window.MediaRecorder=class{
      static isTypeSupported(){return true;}
      start(){this.state="recording";}
      stop(){this.state="inactive"; this.ondataavailable({data:new Blob(["x".repeat(++next)])});this.onstop();}
    };
  });
  await page.goto(url); await page.evaluate(()=>openInterviewStudio()); const d=page.locator("dialog.interview-studio");
  const take=async()=>{await press(d,"Start recording sound");await press(d,"Stop recording");};
  const compare=async()=>{await press(d,"Sound only");
    await expect(d.getByRole("button",{name:"Sound only",exact:true})).toHaveAttribute("aria-pressed","true");
    await take();await press(d,"I took my time");await press(d,"Record again");await take();await expect(d.locator("audio")).toHaveCount(2);};
  const sizes=()=>page.evaluate(async()=>(await interviewClips.list()).map(c=>c.size));
  await press(d,"See myself");await compare();await press(d,"Keep neither");await expect(d.getByRole("button",{name:"Sound only",exact:true})).toHaveAttribute("aria-pressed","true");
  expect(await sizes()).toEqual([]);
  await compare();await press(d,"Delete take 2");await press(d,"Go back to take 2");
  await expect(d.locator("audio")).toHaveCount(2);await expect(d.getByRole("button",{name:"Delete take 2",exact:true})).toBeFocused();
  await press(d,"Delete take 2");await press(d,"Yes, delete take 2");await expect(d.locator("audio")).toHaveCount(1);await press(d,"Keep it for a week");
  await expect(d.locator(".interview-clip")).toHaveCount(1);expect(await sizes()).toEqual([3]);
  await expect(d.locator(".interview-clip")).toContainText("I took my time");
  await compare();await press(d,"Keep take 2 for a week");await expect(d.locator(".interview-clips .interview-clip")).toHaveCount(2);expect(await sizes()).toEqual([6,3]);
  await compare();await press(d,"Keep take 1 for a week");await expect(d.locator(".interview-clip")).toHaveCount(3);expect(await sizes()).toEqual([7,6,3]);
  expect(await page.evaluate(async()=>(await interviewClips.list()).every(c=>!("prompts" in c||"order" in c)))).toBe(true);
  const second=d.locator(".interview-clip").nth(1);
  await press(second,"Delete this recording"); await press(second,"Yes, delete it");
  await expect(d.locator(".interview-clip")).toHaveCount(2); expect(await sizes()).toEqual([7,3]);
  await page.evaluate(()=>{const p=playerProfiles.add(localStorage,"Second","🌙");playerProfiles.switchTo(localStorage,p.id);});
  await page.reload();await page.evaluate(()=>openInterviewStudio());await press(d,"See myself");await press(d,"Sound only");
  await take();await press(d,"Keep it for a week");await expect(d.locator(".interview-clip")).toHaveCount(1);
  expect((await sizes()).length).toBe(3);
});
