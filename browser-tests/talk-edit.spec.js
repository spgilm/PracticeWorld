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
