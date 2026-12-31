/** When a message, a call or a setting goes wrong (681–695), and the new rounds of three trips (686–688, 696–700). By touch and by keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
const url="http://127.0.0.1:8000/";
/** Presses these buttons, one after the other. */
const press=async(root,...names)=>{ for(const name of names) await root.getByRole("button",{name,exact:typeof name==="string"}).click(); };
/** Opens a window with something in it and gives it back. */
const start=async(page,open,id,title)=>{ await page.goto(url); await page.evaluate(([name,arg])=>globalThis[name](arg),[open,id]); return page.getByRole("dialog",{name:title}); };
const say=d=>d.locator(".mix-say");

test("texting: the mix-ups open from the list, and the other Sam has an empty box (681)",async({page})=>{
  const d=await start(page,"openTexting","","Texting"); await d.locator("summary",{hasText:"When a message goes wrong"}).click(); await press(d,/^Two people called Sam/); await expect(d.getByRole("heading",{name:"Two people called Sam"})).toBeFocused();
  await press(d,/Can you start at 9/); await press(d,"Write my message"); await expect(d.locator(".mix-draft")).toContainText("What time do we bowl?"); await press(d,"Go to the other Sam"); await expect(d.locator(".mix-draft")).toHaveText("The box is empty"); await expect(d.locator(".mix-to")).toContainText("From bowling");
  await press(d,"Write my message","Send it"); await expect(d.locator(".chat-bubble.is-mine")).toHaveCount(1); await expect(d.locator(".chat-bubble").last()).toContainText("At 6"); await press(d,"Back to messages"); await expect(d.locator(".text-thread").first()).toBeVisible();
});
test("texting: a message goes out once, and deleting it here doesn't delete it there (682, 683)",async({page})=>{
  let d=await start(page,"openTexting","outbox","Texting"); await press(d,"Try again"); await expect(d.locator(".mix-mark")).toHaveText("Not sent yet"); await expect(d.getByRole("button",{name:"Try again"})).toBeFocused(); await press(d,"Try again","Go where there’s a signal"); await expect(d.locator(".chat-bubble.is-mine")).toHaveCount(1); await expect(d.locator(".mix-mark")).toHaveText("Delivered"); await press(d,"Start again"); await expect(d.locator(".mix-mark")).toHaveText("Not sent yet");
  d=await start(page,"openTexting","wrong-person","Texting"); await press(d,"Delete it on my phone"); await expect(say(d)).toContainText("Pat’s phone still has it"); await press(d,"Write “No, sorry. Please ignore that.”","Write to Dana now"); await expect(d.locator(".mix-to")).toContainText("Dana");
});
test("texting: who can see it changes with the chat, and a picture can be words (684, 685)",async({page})=>{
  let d=await start(page,"openTexting","one-only","Texting"); await expect(d.locator(".mix-seen")).toHaveText("4 people see what you write here."); await press(d,"Write only to Andre"); await expect(d.locator(".mix-seen")).toHaveText("Only Andre sees what you write here."); await press(d,"Go back to the group"); await expect(d.locator(".mix-seen")).toHaveText("4 people see what you write here."); await expect(d.locator(".mix-draft")).toHaveCount(0); await press(d,"Write only to Andre","Send it to Andre"); await expect(d.locator(".mix-mark")).toHaveText("Delivered to Andre");
  d=await start(page,"openTexting","no-picture","Texting"); await expect(d.locator(".mix-picture")).toHaveClass(/is-missing/); await press(d,"Tell her what’s in it","Send the picture again"); await expect(d.locator(".mix-picture")).not.toHaveClass(/is-missing/);
});
test("video calls: a caption is checked in the chat, and sharing stays off until a new yes (689, 690)",async({page})=>{
  let d=await start(page,"openVideoCall","","Video calls"); await d.locator("summary",{hasText:"When a call goes wrong"}).click(); await press(d,/^The caption says something else/); await press(d,"Write down 2:50"); await expect(say(d)).toContainText("Only one of them can be right"); await press(d,"Type “2:15 or 2:50?”"); await expect(d.locator(".chat-bubble").last()).toContainText("2:15!");
  d=await start(page,"openVideoCall","dropped","Video calls"); const on=()=>d.locator(".mix-on li strong").allTextContents(); expect(await on()).toEqual(["On","On","On"]); await press(d,"The call drops"); expect(await on()).toEqual(["Off","Off","Off"]); await press(d,"Turn my camera on first","Go back in"); expect(await on()).toEqual(["Off","On","Off"]); await press(d,"Show my pictures again"); expect(await on()).toEqual(["Off","On","Off"]); await press(d,"Yes, share my pictures"); expect(await on()).toEqual(["Off","On","On"]);
});
test("practice phone: a moved setting, one picture, an old question and a look to try (691, 692, 694, 695)",async({page})=>{
  const d=await start(page,"openPracticePhone","fix","Practice phone"), open=name=>press(d,new RegExp("^"+name)), back=()=>press(d,"Back to the list");
  await open("A setting has moved"); await press(d,"Open Connections"); await expect(say(d)).toContainText("changed nothing"); await press(d,"Search for “Text size”"); await expect(d.locator(".change-menu .is-here")).toHaveCount(2); await back();
  await open("An app wants my pictures"); await press(d,"Only the dog","Print the lake, too"); await expect(d.locator(".change-album .is-seen")).toHaveCount(1); await press(d,"Yes, the lake too"); await expect(d.locator(".change-album .is-seen")).toHaveCount(2); await back();
  await open("The question is too old"); await press(d,"Change it to Soft","Later","Change it to Only buzz","Press the old Yes"); await expect(d.locator(".change-setting strong")).toHaveText("Only buzz"); await back();
  await open("Try a new look first"); await press(d,"Try larger text","Try stronger colors"); await expect(d.locator(".change-sample")).toHaveClass(/is-large is-strong/); await press(d,"Go back to my look"); await expect(d.locator(".change-sample")).not.toHaveClass(/is-/);
  // The settings of the app itself are as they were.
  expect(await page.evaluate(()=>[document.documentElement.className.includes("contrast"),document.body.className.includes("larger")])).toEqual([false,false]);
});
test("practice phone: a way back in without typing a code (693)",async({page})=>{
  const d=await start(page,"openPracticePhone","passwords","Practice phone"); await press(d,/^My old phone is gone/); await press(d,"Send it to the old phone"); await expect(d.locator(".change-lock")).toContainText("locked"); await press(d,"Use another way","The paper in my drawer"); await expect(d.locator(".change-lock")).toContainText("open"); await expect(d.locator("input")).toHaveCount(0); await press(d,"Back"); await expect(d.locator(".phone-screen h3")).toHaveText("Passwords");
});

/** Goes to round `n` of a trip with the list of rounds. */
const round=async(screen,n)=>{ await screen.locator(".trip-rounds summary").tap(); await screen.locator(".trip-rounds button").nth(n-1).tap(); };
test("screen sharing: what Nia sees, someone new, and her own arrow (686–688)",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"share-screen","openShareScreen"); await round(screen,4); await tap("mail whole film ask together next keep cover alone next tell"); await expect(say).toContainText("You can ask if she wants help"); await tap("offer take"); await expect(say).toContainText("press it herself"); await tap("point press"); await expect(say).toContainText("Nia presses Print herself");
});
test("my own pictures: two friends, one no, and fewer people (696, 697)",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"should-answer","openShouldAnswer"); await round(screen,4); await tap("one both post"); await expect(say).toContainText("Kwame said no"); await tap("cut show next few nine write"); await expect(say).toContainText("Please don’t keep my picture");
});
test("lost phone: no voice, two that look the same, and the calls after finding it (698–700)",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"lost-phone","openLostPhone"); await round(screen,4); await tap("strip blue no star yes board next first photo other next nia rosa company"); await expect(say).toContainText("last one on your list");
});
