/** Conversation repair in a browser: drafts kept, AAC repair words and a voluntary stop. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
test("repair command preserves unsent draft and offers AAC repair words",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Life practice · workplace"}).click();
 await page.getByRole("button",{name:"Write a reply"}).click();
 await page.getByLabel("Your reply").fill("private unsent example");
 await page.getByRole("button",{name:"Correct a misunderstanding"}).click();
 await expect(page.getByLabel("Your reply")).toHaveValue("private unsent example");
 await expect(page.locator(".life-dialog .reply")).toContainText("Thank you for correcting me");
 await page.getByRole("button",{name:"Build a sentence with AAC"}).click();
 await page.getByRole("button",{name:"Communication repair",exact:true}).click();
 await expect(page.getByRole("button",{name:"show me",exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Conversation repair phrases",exact:true}).click();
 await page.getByRole("button",{name:"another way",exact:true}).click();
 await page.getByRole("button",{name:"Communicate AAC sentence"}).click();
 await expect(page.locator(".life-dialog")).toHaveAttribute("data-speech-tone","clear");
});
test("activity partner repair and voluntary stop keep activity objects",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Do laundry",exact:true}).click();
 await page.getByRole("button",{name:"Choose Shirt",exact:true}).click();
 await page.getByRole("button",{name:"Talk with Jordan"}).click();
 await page.getByRole("button",{name:"Ask for another explanation"}).click();
 await expect(page.locator(".skill-helper-reply")).toContainText("washer");
 await page.getByRole("button",{name:"Stop this conversation"}).click();
 await expect(page.getByRole("button",{name:"Resume activity conversation"})).toBeVisible();
 await expect(page.locator(".daily-destination")).toContainText("Shirt");
});

test("original portrait is decorative and slower replay preserves draft",async({page})=>{
 await page.addInitScript(()=>{
  window.characterSpeech=[];
  const synth=new EventTarget();
  Object.assign(synth,{getVoices:()=>[{localService:true,lang:"en-US",voiceURI:"local",name:"Local"}],cancel(){},speak(u){window.characterSpeech.push({text:u.text,rate:u.rate});u.onend?.();}});
  Object.defineProperty(window,"speechSynthesis",{value:synth});
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await page.goto(url);
 await page.getByRole("button",{name:"Life practice · workplace"}).click();
 await expect(page.locator(".avatar-stage-art .character-illustration")).toHaveAttribute("aria-hidden","true");
 await page.getByRole("button",{name:"Write a reply"}).click();
 await page.getByLabel("Your reply").fill("unsent private message");
 await page.getByRole("button",{name:"Hear that again slowly"}).click();
 const speech=await page.evaluate(()=>window.characterSpeech.at(-1));
 expect(speech.rate).toBeCloseTo(.9);
 expect(speech.text).not.toContain("unsent private message");
 await expect(page.getByLabel("Your reply")).toHaveValue("unsent private message");
});
