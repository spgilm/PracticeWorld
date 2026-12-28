/** Check the reviewers' tools with a deliberately narrow label, a disappearing focus and the real controls on a trip. */
"use strict";
const {test,expect}=require("@playwright/test");
const Look=require("../scripts/look.js");
const {splitWords}=require("./access-kit.js");

test("a word broken inside a choice reports the full label, and a break between words is fine",async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.setContent('<button data-action="go" style="width:55px;font:20px monospace;word-break:break-all">Find transportation</button><button style="width:100px">Ask for<br>help</button>');
  const bad=await page.evaluate(splitWords,{choices:true});
  expect(bad.some(line=>line.includes('“transportation” in “Find transportation”'))).toBeTruthy();
  expect(bad.some(line=>line.includes("help"))).toBeFalsy();
  await page.locator("[data-action]").evaluate(b=>b.style.width="280px");
  expect(await page.evaluate(splitWords,{choices:true})).toEqual([]);
});

test("the body is a lost keyboard destination only while an answer remains",async({page})=>{
  await page.setContent('<button data-action="one" onclick="this.remove()">One</button><button data-action="two" onclick="this.remove()">Two</button>');
  await page.keyboard.press("Tab");
  expect((await page.evaluate(Look.position)).focus).toBe("one");
  await page.keyboard.press("Enter");
  expect(await page.evaluate(Look.position)).toMatchObject({focus:"document body",lost:true});
  await page.locator("button").focus();
  await page.keyboard.press("Enter");
  expect((await page.evaluate(Look.position)).lost).toBe(false);
});

test("Look can replay a quiet trip both ways, including a real Tab key",async({browser},info)=>{
  test.setTimeout(60000);
  const [ask]=Look.clean([{picture:"hall",open:"tile:karaoke",pair:"power-chair",width:320,larger:true,press:["[data-tap=hall]","key:Tab"]}]).asks;
  const views=[];
  for(const one of Look.expand(ask)){
    const result=await Look.look(browser,one,info.outputDir);
    expect(result.incomplete,JSON.stringify(result.said)).toBe(false);
    expect(result.seen.trace[1].action).toBe("hall");
    expect(result.seen.trace[1].actions.map(([id])=>id)).toContain("next");
    expect(result.seen.trace[2].key).toBe(true);
    expect(result.seen.words).toContain("quiet spot");
    expect(Look.answer(result)).toContain("Step 2 · key:Tab");
    views.push(result);
  }
  expect(Look.compare(...views.map(v=>v.seen.trace))).toEqual([]);
  expect(Look.paired(views)).toContain("hall-power-chair.jpg");
});
