/** Talk editing, showing part of a message, a quick reply and switching profiles. No real voices or storage outside this browser. */
"use strict";
const { test, expect } = require("@playwright/test");
test.use({storageState:{cookies:[], origins:[]},viewport:{width:320,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
const url = "http://127.0.0.1:8000/";

/** Turn tap speech off through the real setting and catch any private speech request. */
async function start(page) {
  await page.goto(url);
  await page.evaluate(() => {
    window.said = [];
    practiceAudio.readText = text => window.said.push(text);
    openTalkBoard();
  });
  const board = page.locator("#shared-aac"), bar = board.locator(".talk-message"),
    key = name => board.getByRole("button", {name,exact:true}),
    press = async (...names) => { for (const name of names) await key(name).tap(); };
  await board.locator(".aac-settings summary").tap();
  await board.getByLabel("Say each word when I tap it").uncheck();
  await board.locator(".aac-settings summary").tap();
  return {board,bar,key,press};
}

test("only the second want changes, silently, and one Undo restores the whole sentence", async ({page})=>{
  const {board,bar,press,key}=await start(page);
  await press("I","want","water","and","I","want","music","Edit message");
  await key("want, 6 of 7").press("Enter");
  await expect(key("want, 6 of 7")).toHaveAttribute("aria-pressed","true");
  await press("Replace","like");
  await expect(bar).toHaveText("I want water and I like music.");
  await expect(key("Edit message")).toBeFocused();
  await press("Undo");
  await expect(bar).toHaveText("I want water and I want music.");
  await press("Edit message","want, 6 of 7","Insert before","Cancel edit","Insert before","not");
  await expect(bar).toHaveText("I want water and I not want music.");
  await press("Undo","Edit message","I, 5 of 7","Include next word","Include next word","Show big");
  const card=page.locator("dialog.talk-excerpt[open]");
  await expect(card.locator(".trip-phrase")).toHaveText("I want music.");
  await expect(card).not.toContainText("water");
  await expect(bar).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(key("Show big")).toBeFocused();
  await expect(board.locator(".talk-selection [aria-pressed=true]")).toHaveCount(3);
  await expect(bar).toHaveText("I want water and I want music.");
  expect(await board.evaluate(b=>b.scrollWidth<=b.clientWidth+1)).toBe(true);
  expect(await page.evaluate(()=>window.said)).toEqual([]);
});

test("move a phrase with the keyboard and speak only the new order on request",async({page})=>{
  const {bar,key,press}=await start(page);
  await press("Quick words","a break","Core words","I","need","Edit message","I, 2 of 3","Include next word");
  await key("Move earlier").press("Enter");
  await expect(bar).toHaveText("I need a break.");
  await press("Say it","Move later");
  await expect(bar).toHaveText("A break I need.");
  await press("Undo");
  await expect(bar).toHaveText("I need a break.");
  expect(await page.evaluate(()=>window.said)).toEqual(["I need a break."]);
});

test("a reply cannot overwrite the parked message, cross profiles or reach storage",async({page})=>{
  const {board,bar,press,key}=await start(page);
  await press("My words");
  await board.getByLabel("Add a word or phrase").fill("PRIVATEWORD");
  await press("Add for now","PRIVATEWORD","Core words","please","Edit message","Set aside");
  await expect(board.locator(".talk-message")).not.toContainText("PRIVATEWORD");
  await press("yes","Undo");
  await expect(bar).toHaveText("Tap words to build a message.");
  await press("no","Restore message");
  await expect(bar).toHaveText("PRIVATEWORD please.");
  await press("Undo","Edit message","Set aside","wait","Close talk board");
  await page.evaluate(()=>openTalkBoard());
  await expect(bar).toHaveText("PRIVATEWORD.");
  await expect(key("Undo")).toHaveAttribute("aria-disabled","true");
  await page.evaluate(()=>{switchPracticeBoard("Sun","Moon");openTalkBoard("mine");});
  await expect(board).not.toContainText("PRIVATEWORD");
  await expect(bar).toHaveText("Tap words to build a message.");
  await page.evaluate(()=>{switchPracticeBoard("Moon","Sun");openTalkBoard();});
  await expect(bar).toHaveText("PRIVATEWORD.");
  await press("Edit message","Set aside","yes","Discard set-aside message","Close talk board");
  await page.evaluate(()=>openTalkBoard());
  await expect(bar).toHaveText("Yes.");
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).not.toContain("PRIVATEWORD");
  await page.reload();
  await page.evaluate(()=>openTalkBoard("mine"));
  await expect(board).not.toContainText("PRIVATEWORD");
  await expect(bar).toHaveText("Tap words to build a message.");
});

test("one switch can choose an occurrence, replace it, then undo",async({page})=>{
  await page.clock.install();
  const {bar,key,press}=await start(page);
  await press("I","want","want");
  await page.evaluate(()=>{practiceScanner.mode.set("auto");practiceScanner.apply();});
  /** Only Enter chooses, using the highlighted row and then the highlighted button. */
  async function pick(name) {
    const target=key(name);
    for(let i=0;i<100;i++){
      const marked=await target.evaluate(n=>n.classList.contains("scan-now")?"pick":n.classList.contains("scan-row")?"row":"");
      if(marked) {
        await page.keyboard.press("Enter");
        if(marked==="pick") return;
      } else await page.clock.runFor(1500);
    }
    throw new Error("Scanner missed "+name);
  }
  for(const name of ["Edit message","want, 3 of 3","Replace","like"]) await pick(name);
  await expect(bar).toHaveText("I want like.");
  await pick("Undo");
  await expect(bar).toHaveText("I want want.");
  expect(await page.evaluate(()=>window.said)).toEqual([]);
});

/** Fictional saved boards for the full-board and paper tests. */
async function savedBoards(page,n) {
  await page.evaluate(count=>aacBoards.save(Array.from({length:count},(_,i)=>({
    name:"Board "+i,cells:[{text:"Lunch "+i,pic:"🥪"},{text:"Water "+i,pic:"💧"}]
  }))),n);
}
/** The boards kept on this device. */
const saved = page => page.evaluate(()=>aacBoards.load());

test("all six slots full: cancel, edit a label and symbol, pin it, delete its neighbor and reopen",async({page})=>{
  const {board,key,press,bar}=await start(page);
  await savedBoards(page,6);
  const original=await saved(page);
  await press("I","My words");
  await expect(key("Copy Board 5")).toBeDisabled();
  await press("Edit Board 5","Water 5");
  const label=board.getByLabel("Word or phrase",{exact:true});
  await label.fill("Juice");
  await board.getByLabel("Symbol",{exact:true}).fill("🧃");
  await press("Juice","Cancel");
  expect(await saved(page)).toEqual(original);
  await press("Edit Board 5","Water 5");
  await label.fill("Juice");
  await board.getByLabel("Symbol",{exact:true}).fill("🧃");
  await board.getByLabel("Keep this word in place").selectOption("4");
  await press("Save changes","Edit Board 5","Lunch 5","Remove word","Save changes");
  const after=await saved(page);
  expect(after.slice(0,5)).toEqual(original.slice(0,5));
  expect(after[5].cells).toEqual([{text:"Juice",pic:"🧃",slot:4}]);
  await expect(bar).toHaveText("I.");
  await page.reload();
  await page.evaluate(()=>openTalkBoard("mine"));
  const grid=board.getByRole("toolbar",{name:"Board 5"});
  await expect(grid.locator(":scope > :nth-child(4)")).toHaveAccessibleName("Juice");
  await expect(grid.getByRole("button")).toHaveCount(1);
  await expect(grid.getByRole("button")).toHaveAttribute("tabindex","0");
});

test("a word kept in place stays in the same spot when a long phrase is removed",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const {board,press}=await start(page);
  await page.evaluate(()=>aacBoards.save([{name:"Lunch break",cells:[{text:"Sandwich please",pic:"🥪"},{text:"Cold water",pic:"💧",slot:4}]}]));
  await press("My words");
  /** Where Cold water is on the screen, and how many columns the board has. */
  const spot=()=>board.getByRole("toolbar",{name:/Lunch break|Board preview/}).evaluate(g=>({left:Math.round([...g.querySelectorAll("button")].at(-1).getBoundingClientRect().left),columns:getComputedStyle(g).gridTemplateColumns.split(" ").length}));
  const before=await spot();
  // An empty place is nothing to press. While editing, it has an outline.
  await expect(board.locator(".talk-gap").first()).toBeHidden();
  await press("Edit Lunch break"); await expect(board.locator(".talk-gap").first()).toBeVisible(); expect(await spot()).toEqual(before);
  await press("Sandwich please","Remove word"); expect(await spot()).toEqual(before);
  await press("Save changes"); expect(await spot()).toEqual(before);
});

test("try a board before saving, copy one, cross a gap by keyboard and print just the copy",async({page})=>{
  const {board,bar,press}=await start(page);
  await savedBoards(page,2);
  const original=await saved(page);
  await press("I","need","My words");
  await board.locator(".talk-make summary").tap();
  await board.getByLabel("Board name").fill("Trial");
  await board.getByLabel(/One word or phrase per line/).fill("🌻 Outside");
  await press("Try board","Outside");
  await expect(board.locator(".talk-make [role=status]")).toHaveText("Outside");
  await expect(bar).toHaveText("I need.");
  expect(await saved(page)).toEqual(original);
  await press("Cancel","Copy Board 0","Water 0");
  await board.getByLabel("Word or phrase",{exact:true}).fill("Apple");
  await board.getByLabel("Keep this word in place").selectOption("5");
  await press("Save copy");
  const after=await saved(page);
  expect(after.slice(0,2)).toEqual(original);
  expect(after[2].name).toBe("Board 0 copy");
  const copy=board.getByRole("toolbar",{name:"Board 0 copy",exact:true});
  await copy.getByRole("button",{name:"Lunch 0"}).press("ArrowRight");
  await expect(copy.getByRole("button",{name:"Apple"})).toBeFocused();
  await board.locator(".aac-settings summary").tap();
  await board.getByLabel("Show a page for the person I’m talking with").check();
  await page.evaluate(()=>{window.print=()=>window.dispatchEvent(new Event("afterprint"));});
  await press("Print only Board 0 copy");
  const sheet=page.locator("#print-sheet");
  await expect(sheet.locator("h1")).toHaveText("Board 0 copy");
  await expect(sheet.locator("li").nth(4)).toContainText("Apple");
  await expect(sheet).not.toContainText(/I need|Water|Board 1|Outside|Do you want help/);
  await expect(bar).toHaveText("I need.");
  expect(await page.evaluate(()=>window.said)).toEqual([]);
});

test("storage failure keeps the edit open for retry and never changes the live board",async({page})=>{
  const {board,press}=await start(page);
  await savedBoards(page,1);
  await press("My words","Edit Board 0");
  const label=board.getByLabel("Word or phrase",{exact:true});
  await label.fill("Coffee");
  await page.evaluate(()=>{
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(k===aacBoards.KEY){ Storage.prototype.setItem=write; throw Error("full"); }
      return write.call(this,k,v);
    };
  });
  await press("Save changes");
  await expect(board.locator(".talk-page [role=alert]")).toContainText("couldn’t save");
  await expect(label).toHaveValue("Coffee");
  expect((await saved(page))[0].cells[0].text).toBe("Lunch 0");
  await press("Save changes");
  expect((await saved(page))[0].cells[0].text).toBe("Coffee");
});

test("Undo restores a deleted board in place and never replaces a newer edit",async({page})=>{
  const {board,press,key}=await start(page);
  await savedBoards(page,2);
  const before=await saved(page);
  await press("My words","Delete Board 0");
  const undo=board.locator(".undo-note .undo-go");
  // The focus goes to the board that took its place, and Undo waits at the bottom.
  await expect(undo).toBeVisible(); await expect(key("Edit Board 1")).toBeFocused();
  await undo.focus(); await page.keyboard.press("Enter");
  expect(await saved(page)).toEqual(before);
  await expect(key("Edit Board 0")).toBeFocused();
  // The last one hands over to the one before it, also when the note is closed. With none left, the box for a new word is next.
  await press("Delete Board 1"); await expect(key("Edit Board 0")).toBeFocused(); await press("Close this note"); await expect(key("Edit Board 0")).toBeFocused();
  await press("Delete Board 0"); await expect(board.locator("#talk-word")).toBeFocused(); await undo.focus(); await page.keyboard.press("Enter"); await expect(key("Edit Board 0")).toBeFocused();
  await press("Delete Board 0");
  await page.evaluate(()=>aacBoards.save([{name:"New",cells:[{text:"Home",pic:"🏠"}]}]));
  const newer=await saved(page);
  await undo.tap();
  await expect(board.locator(".talk-page [role=alert]")).toContainText("couldn’t bring");
  expect(await saved(page)).toEqual(newer);
  await expect(undo).toBeVisible();
});
