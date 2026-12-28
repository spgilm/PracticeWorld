/** Reviewing a hands-on skill reads what is where, and the partner's AAC can be scanned. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
test("explicit scene review narrates current fictional inventory without changing gameplay",async({page})=>{
 await page.addInitScript(()=>{
   window.reviewSpoken=[];
   const synth=new EventTarget();
   Object.assign(synth,{getVoices:()=>[{localService:true,lang:"en-US",voiceURI:"local",name:"Local"}],cancel(){},speak(u){window.reviewSpoken.push(u.text);u.onend?.();}});
   Object.defineProperty(window,"speechSynthesis",{value:synth});
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await page.goto(url);
 await page.getByRole("button",{name:"Do laundry",exact:true}).click();
 await page.getByRole("button",{name:"Use hands-on mode"}).click();
 await page.getByRole("button",{name:"Scene: Pick up Shirt",exact:true}).click();
 await page.getByRole("button",{name:"Hear scene contents"}).click();
 expect(await page.evaluate(()=>window.reviewSpoken.join(" "))).toContain("Washer: empty. Carrying: Shirt.");
 await expect(page.locator(".hands-inventory")).toContainText("Shirt");
 await page.getByRole("button",{name:"Place in Washer"}).click();
 await page.getByRole("button",{name:"Hear scene contents"}).click();
 expect(await page.evaluate(()=>window.reviewSpoken.join(" "))).toContain("Washer: Shirt. Hands empty.");
});
test("activity partner AAC can be manually scanned without sending a message",async({page})=>{
 await page.goto(url);
 await page.getByRole("button",{name:"Do laundry",exact:true}).click();
 await page.getByRole("button",{name:"Talk with Jordan"}).click();
 await page.getByRole("button",{name:"Build an activity AAC sentence"}).click();
 await page.getByText("Use two buttons",{exact:true}).click();
 await page.getByRole("button",{name:"Next choice"}).click();
 const target=page.locator(".skill-helper .scan-target");
 await expect(target).toHaveCount(1);
 const word=await target.textContent();
 await page.getByRole("button",{name:"Pick this choice"}).click();
 await expect(page.locator(".skill-helper .message")).not.toHaveText("Your message is empty.");
 expect(word.trim().length).toBeGreaterThan(0);
});
