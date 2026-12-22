/** Write in a text box with two switches: Space moves, Enter picks. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Moves the highlight with Space until the control is in it, then picks with Enter: the row first, then the key. */
async function choose(page,selector){
  const at=page.locator(selector).first();
  for(const want of [".scan-row,.scan-now",".scan-now"]){ for(let i=0;i<90;i++){ if(await at.evaluate((n,w)=>n.matches(w),want)) break; await page.keyboard.press("Space"); } expect(await at.evaluate((n,w)=>n.matches(w),want)).toBe(true); if(want===".scan-now"||await at.evaluate(n=>n.matches(".scan-now"))){ await page.keyboard.press("Enter"); return; } await page.keyboard.press("Enter"); }
}
test("write and save supporter notes with two switches",async({page})=>{
  await page.addInitScript(()=>localStorage.setItem("practiceworld.scan-mode.v1","step")); await page.goto(url);
  await page.evaluate(()=>{ const d=dayWorkspace.open("A note"), l=el("label","My note"), a=el("textarea"); a.id="note-box"; l.append(a); d.append(l); a.oninput=()=>{ globalThis.saved=a.value; }; });
  await choose(page,"#note-box"); const board=page.locator("dialog.switch-keyboard"); await expect(board).toBeVisible(); await expect(board.getByRole("heading",{name:"Keyboard: My note"})).toBeVisible();
  await choose(page,'dialog.switch-keyboard [data-key="h"]'); await choose(page,'dialog.switch-keyboard [data-key="i"]'); await expect(board.locator(".switch-text")).toContainText("Hi"); await choose(page,'dialog.switch-keyboard [data-key="."]');
  await choose(page,"dialog.switch-keyboard .switch-guess:first-child"); await expect(board.locator(".switch-text")).toContainText("Hi. I"); await choose(page,"dialog.switch-keyboard .switch-acts .vs-primary"); await expect(board).toHaveCount(0); await expect(page.locator("#note-box")).toHaveValue("Hi. I"); expect(await page.evaluate(()=>globalThis.saved)).toBe("Hi. I");
});
test("a keyboard user still types straight into the box",async({page})=>{
  await page.addInitScript(()=>localStorage.setItem("practiceworld.scan-mode.v1","step")); await page.goto(url); await page.evaluate(()=>openSearch()); const box=page.locator("dialog[open] input[type=search]").first(); await box.click(); await page.keyboard.type("bus stop"); await expect(box).toHaveValue("bus stop");
});
