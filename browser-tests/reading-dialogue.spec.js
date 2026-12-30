/** Short lines and two choices apply to ordinary conversations and adventures, including later replies. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");

test.use({storageState:{cookies:[],origins:[]}});

/** Change the actual Settings controls so the same preferences reach both screens. */
async function setReading(page){
  expect(await routes.open(page,"prefs:all")).toBe(true);
  for(const title of ["Short lines","Two at a time"]){
    const settings=page.locator("#play-preferences");
    const option=settings.locator("option").filter({hasText:title}).first();
    if(await option.count()){
      await option.locator("xpath=ancestor::select").selectOption({label:await option.innerText()});
    }else{
      const label=settings.locator("label").filter({hasText:title}).first();
      await label.locator("input").check();
    }
  }
  await page.keyboard.press("Escape");
}

/** Check the unsplit words as well as each separate sentence and where it appears. */
async function checkText(node,text){
  await expect(node).toHaveText(text);
  const lines=await node.evaluate((_,t)=>readingLevel.lines(t,readingLevel.current()),text);
  if(lines.length>1){
    const parts=node.locator(".one-line");
    await expect(parts).toHaveText(lines);
    const rows=await parts.evaluateAll(parts=>parts.map(p=>p.getBoundingClientRect().top));
    for(let i=1;i<rows.length;i++) expect(rows[i]).toBeGreaterThan(rows[i-1]);
  }
}

/** Match by the script's labels so navigation and read-aloud buttons never count as answers. */
async function reveal(box,labels){
  expect(labels.length).toBeGreaterThan(2);
  /** An answer that can be seen, by its words. */
  const answer=label=>box.locator("button:visible").filter({hasText:label}).first();
  for(const [i,label] of labels.entries()) expect(await answer(label).count()).toBe(i<2?1:0);
  const more=box.locator("button:visible").filter({hasText:"More choices"}).first();
  await expect(more).toBeVisible();
  for(let i=2;i<labels.length;i++){
    if(!await answer(labels[i]).count()) await more.click();
    await expect(answer(labels[i])).toBeVisible();
  }
  await answer(labels.at(-1)).click();
}

test("the lunch conversation and a town adventure keep every sentence and every choice",async({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openConversation==="function");
  await setReading(page);
  expect(await routes.open(page,"in:openConversation:cv-lunch")).toBe(true);
  const talk=page.locator("dialog.conversations[open]");
  const first=await page.evaluate(()=>{
    const script=conversations.find("cv-lunch"), node=script.nodes[practiceEngine.begin(script).node];
    return {text:node.text,labels:node.choices.map(c=>c.label)};
  });
  await checkText(talk.locator(".chat-bubble > span").last(),first.text);
  // Lunch starts with exactly two replies. Neither should be hidden behind a pager.
  expect(first.labels).toHaveLength(2);
  const answers=talk.locator(".chat-actions");
  for(const label of first.labels) await expect(answers.locator("button").filter({hasText:label}).first()).toBeVisible();
  await expect(answers.getByText("More choices",{exact:true})).toHaveCount(0);
  await answers.locator("button").filter({hasText:first.labels[1]}).first().click();
  await checkText(talk.locator(".chat-bubble.is-mine > span").last(),first.labels[1]);

  // Exercise the same renderer with a longer turn, without changing anyone's conversation.
  const extra=await page.evaluate(()=>{
    const script=conversations.find("cv-lunch");
    const start=practiceEngine.begin(script).node, node=script.nodes[start];
    const box=document.createElement("div");
    box.id="long-turn";
    document.querySelector("dialog.conversations[open]").append(box);
    const text="Lunch is ready. Where would you like to sit?";
    const labels=["At this table","Outside","At the window","I want a quiet spot"];
    const choices=labels.map((label,i)=>({...node.choices[i%node.choices.length],label}));
    chatPlayer(box,{...script,id:"lunch-test",nodes:{...script.nodes,[start]:{...node,text,choices}}});
    return {text,labels};
  });
  const longer=talk.locator("#long-turn");
  await checkText(longer.locator(".chat-bubble > span").last(),extra.text);
  await expect(longer.locator(".chat-bubble .one-line")).toHaveCount(2);
  await reveal(longer.locator(".chat-actions"),extra.labels);
  await checkText(longer.locator(".chat-bubble.is-mine > span").last(),extra.labels.at(-1));
  /** Starts four adventures in the page and collects their first choices. */
  const scene=await page.evaluate(async()=>{
    document.querySelector("dialog.conversations[open]").close();
    await practiceDoors.load("adventures");
    home();
    const options=[];
    for(const id of ["picnic","market","library","concert"]){
      let a=adventureKit.start(id);
      for(let n=0;n<adventureKit.get(id).steps.length && !a.done;n++){
        if(adventureKit.situation(a).choices.length>2) options.push(a);
        const picked=adventureKit.transition(a,{type:"choose",index:0});
        if(picked.done) break;
        a=adventureKit.transition(picked,{type:"next"});
      }
    }
    /** How many lines a story has at this reading level. */
    const length=a=>readingLevel.lines(adventureKit.situation(a).prompt,readingLevel.current()).length;
    adventure=options.sort((a,b)=>length(b)-length(a))[0];
    mode="adventure"; render(); focusTitle();
    const step=adventureKit.situation(adventure);
    return {text:step.prompt,labels:step.choices.map(([label])=>label)};
  });
  const screen=page.locator("#screen");
  await checkText(screen.locator(".story-stage h3"),scene.text);
  await reveal(screen.locator(".adventure-choices"),scene.labels);
  expect(await page.evaluate(()=>adventure.history.at(-1).choice)).toBe(scene.labels.length-1);
  await checkText(screen.locator(".reply"),await page.evaluate(()=>adventure.feedback));
});
