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
