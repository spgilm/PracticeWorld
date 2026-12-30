/** Follow-up rooms in a browser: laundry, unpacking groceries and partner guidance. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
/** Does the laundry up to the folding room. */
async function laundry(page){
 await page.goto(url);
 await page.getByRole("button",{name:"Do laundry",exact:true}).click();
 await page.getByRole("button",{name:"Choose Shirt",exact:true}).click();
 await page.getByRole("button",{name:"Start practice washer"}).click();
 await page.getByRole("button",{name:"Explore Laundry folding room"}).click();
}
test("laundry room folds and stores an item with native controls",async({page})=>{
 await laundry(page);
 const room=page.getByRole("region",{name:"Laundry folding room"});
 await room.getByRole("button",{name:"Pick up Shirt from Clean laundry basket"}).click();
 await expect(room.getByRole("button",{name:"Store carried item at Clothes drawer"})).toBeDisabled();
 await room.getByRole("button",{name:"Fold carried item at Folding table"}).click();
 await room.getByRole("button",{name:"Pick up Shirt from Folding table"}).click();
 await room.getByRole("button",{name:"Store carried item at Clothes drawer"}).click();
 await expect(room.getByRole("region",{name:"Clothes drawer"})).toContainText("Shirt");
 await expect(room.locator(".followup-inventory")).toHaveText("Hands empty");
});
test("grocery unpack room preserves a carried item when leaving and returning",async({page})=>{
 await page.goto(url);
 await page.getByRole("button",{name:"Shop with practice money",exact:true}).click();
 // The existing grocery choice includes its authored price in the accessible name.
 const apples=page.getByRole("button",{name:/^Choose Apples/});
 await expect(apples).toContainText("$3");
 await apples.click();
 await page.getByRole("button",{name:"Review basket"}).click();
 await page.getByRole("button",{name:"Confirm checkout"}).click();
 await page.getByRole("button",{name:"Explore Grocery unpacking room"}).click();
 await page.getByRole("button",{name:"Pick up Apples from Shopping basket"}).click();
 await page.getByRole("button",{name:"Leave follow-up room"}).click();
 await page.getByRole("button",{name:"Resume Grocery unpacking room"}).click();
 await expect(page.locator(".followup-inventory")).toContainText("Apples");
 await page.getByRole("button",{name:"Unpack carried item at Unpacking counter"}).click();
 await page.getByRole("button",{name:"Pick up Apples from Unpacking counter"}).click();
 await page.getByRole("button",{name:"Put away carried item at Food storage"}).click();
 await expect(page.getByRole("region",{name:"Food storage"})).toContainText("Apples");
});
test("follow-up context words and partner guidance on a narrow viewport",async({page})=>{
 await page.setViewportSize({width:320,height:900});
 await laundry(page);
 await page.getByRole("button",{name:"Pick up Shirt from Clean laundry basket"}).click();
 await page.getByRole("button",{name:"Talk with Jordan"}).click();
 await page.getByRole("button",{name:"Show me, please."}).click();
 await expect(page.locator(".skill-helper-reply")).toContainText("Next: Folding table");
 await page.getByRole("button",{name:"Build an activity AAC sentence"}).click();
 await page.getByRole("button",{name:"Activity words",exact:true}).click();
 await expect(page.getByRole("button",{name:"Folding table",exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("explicit narration and opt-in sound cue use authored room state",async({page})=>{
 await page.addInitScript(()=>{
   window.roomSpeech=[];
   const synth=new EventTarget();
   Object.assign(synth,{getVoices:()=>[{localService:true,lang:"en-US",voiceURI:"local",name:"Local"}],cancel(){},speak(u){window.roomSpeech.push(u.text);u.onend?.();}});
   Object.defineProperty(window,"speechSynthesis",{value:synth});
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await laundry(page);
 await page.evaluate(()=>{window.roomCues=[];skillSound.play=(cue)=>{window.roomCues.push(cue);return true;};});
 await page.getByRole("button",{name:"Pick up Shirt from Clean laundry basket"}).click();
 await page.getByRole("button",{name:"Hear follow-up room"}).click();
 expect(await page.evaluate(()=>window.roomSpeech.join(" "))).toContain("Carrying Shirt. Next: Folding table.");
 await page.getByRole("button",{name:"Fold carried item at Folding table"}).click();
 expect(await page.evaluate(()=>window.roomCues)).toEqual(["pick","place"]);
});
