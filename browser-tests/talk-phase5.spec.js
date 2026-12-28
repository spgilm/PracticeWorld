/** Talk in a browser: a conversation by keyboard, calls, voicemail and video calls. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("a whole conversation can be finished with the keyboard and the map lists the path",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openConversation("cv-bus"));
  const d=page.locator("dialog.conversations");
  const picks=[];
  for(let i=0;i<8;i++){
    const btn=d.locator(".lesson-choices .lesson-answer").first();
    if(!(await btn.count())) break;
    picks.push(await btn.textContent());
    await btn.focus(); await page.keyboard.press("Enter");
  }
  await expect(d.locator(".convo-map li")).toHaveText(picks);
});

test("answer a call and finish it; declining goes to voicemail",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openPhoneCalls("call-scam"));
  const d=page.locator("dialog.phone-calls");
  await d.getByRole("button",{name:"Answer"}).click();
  await d.getByRole("button",{name:"Hang up",exact:true}).click();
  await expect(d.locator(".chat-bubble").last()).toContainText("tell someone you trust");
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openPhoneCalls("call-reminder"));
  const d2=page.locator("dialog.phone-calls");
  await d2.getByRole("button",{name:"Decline"}).click();
  await expect(d2.locator(".phone-voicemail")).toContainText("Dr. Lee's office");
});

test("video call: mute shows the muted icon and raising a hand joins the speaking order",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openVideoCall("video-team"));
  const d=page.locator("dialog.video-calls");
  const me=d.locator(".video-tile.is-me figcaption");
  await expect(me).toContainText("🔇");
  await d.getByRole("button",{name:"Unmute"}).click();
  await expect(me).toContainText("🎙️");
  await d.getByRole("button",{name:"Mute",exact:true}).click();
  await expect(me).toContainText("🔇");
  await d.getByRole("button",{name:"Raise hand"}).click();
  await expect(d.getByRole("list",{name:"Speaking order"})).toContainText("You");
});

test("reply in a text thread, and delete and report a scam",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openTexting("text-friend"));
  const d=page.locator("dialog.texting");
  await d.getByRole("button",{name:"Yes! What time? 😊"}).click();
  await expect(d.locator(".chat-bubble.is-mine")).toContainText("Yes! What time?");
  await d.getByRole("button",{name:"Back to messages"}).click();
  await d.locator(".text-thread").filter({hasText:"won a $500"}).click();
  await d.getByRole("button",{name:"Don't tap the link. Delete and report it."}).click();
  await d.getByRole("button",{name:"Delete and report this text"}).click();
  await expect(d.locator(".text-thread").filter({hasText:"won a $500"})).toHaveCount(0);
});

test("blocking and reporting a mean comment reaches the stayed-safe ending",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openSocialSim("social-mean"));
  const d=page.locator("dialog.social-sim");
  await d.getByRole("button",{name:"Block and report"}).click();
  await d.getByRole("button",{name:"Tell someone I trust"}).click();
  await expect(d.locator(".chat-bubble").last()).toContainText("You stayed safe");
});

test("tone of voice: right and wrong picks",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openToneGame());
  const d=page.locator("dialog.tone-game");
  await d.getByRole("button",{name:"Sad",exact:true}).click();
  await expect(d.locator(".tone-result")).toContainText("Listen again");
  await d.getByRole("button",{name:"Kind",exact:true}).click();
  await expect(d.locator(".tone-result")).toContainText("It could be kind"); await expect(d.locator(".tone-result")).toContainText("How did you mean that?");
});

test("speak-up cards: show big, read aloud and print",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ window.printed=null; window.printSheet=t=>{ window.printed=t; }; openAdvocacyCards(); });
  const d=page.locator("dialog.advocacy-cards");
  await d.getByRole("button",{name:"Show big: I need a break."}).click();
  await expect(d.locator(".advocacy-big-text")).toHaveText("I need a break.");
  await d.getByRole("button",{name:"Read aloud"}).click();
  await d.getByRole("button",{name:"Back to all cards"}).click();
  await d.getByRole("button",{name:"Print my favorite cards"}).click();
  expect(await page.evaluate(()=>window.printed)).toBe("Speak-up cards");
});

test("talk board: arrows move through the grid, a sentence builds, and a custom board survives a reload",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openTalkBoard());
  const d=page.locator("dialog.talk-board");
  await d.locator(".talk-cell").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(d.locator(".talk-cell").nth(1)).toBeFocused();
  await d.locator(".talk-cell").filter({hasText:/^🙋I$/}).click();
  await d.locator(".talk-cell").filter({hasText:/^🤲want$/}).click();
  await d.locator(".talk-cell").filter({hasText:/^💧water$/}).click();
  await expect(d.locator(".talk-message")).toHaveText("I want water.");
  await d.getByRole("button",{name:"My words",exact:true}).click();
  await d.getByText("Make my own board").click();
  await d.getByLabel("Board name").fill("Bowling");
  await d.getByLabel(/One word or phrase per line/).fill("🎳 My turn\nNice shot!");
  await d.getByRole("button",{name:"Save board"}).click();
  await page.reload();
  await page.evaluate(()=>openTalkBoard());
  await page.locator("dialog.talk-board").getByRole("button",{name:"My words",exact:true}).click();
  await expect(page.locator("dialog.talk-board")).toContainText("Nice shot!");
  await page.locator("dialog.talk-board").getByRole("button",{name:"Delete Bowling"}).click();
  await expect(page.locator("dialog.talk-board")).not.toContainText("Nice shot!");
});

test("without WebGPU the practice partner falls back to conversations",async({page})=>{
  await page.addInitScript(()=>{ try { Object.defineProperty(navigator,"gpu",{value:undefined,configurable:true}); } catch {} });
  await page.goto(url);
  await page.evaluate(()=>openAIPartner());
  const d=page.locator("dialog.ai-partner");
  await expect(d).toContainText("computer practice partner");
  await d.getByRole("button",{name:"Open practice conversations"}).click();
  await expect(page.locator("dialog.conversations")).toBeVisible();
});
