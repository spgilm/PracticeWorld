/** Follow-up room movement with reduced motion and the shared animation. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
/** Does the laundry up to the folding room. */
async function open(page){
 await page.goto(url);
 await page.getByRole("button",{name:"Do laundry",exact:true}).click();
 await page.getByRole("button",{name:"Choose Shirt",exact:true}).click();
 await page.getByRole("button",{name:"Start practice washer"}).click();
 await page.getByRole("button",{name:"Explore Laundry folding room"}).click();
}
test("follow-up reduced motion keeps object transfers usable without animation",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await open(page);
 await page.getByRole("button",{name:"Pick up Shirt from Clean laundry basket"}).click();
 await expect(page.locator(".skill-transfer")).toHaveCount(0);
 await page.getByRole("button",{name:"Fold carried item at Folding table"}).click();
 await expect(page.getByRole("region",{name:"Folding table"})).toContainText("Shirt");
 await expect(page.locator(".skill-transfer")).toHaveCount(0);
});
test("follow-up transfers pass committed slot geometry to the shared animation controller",async({page})=>{
 await page.emulateMedia({reducedMotion:"no-preference"});
 await open(page);
 await page.evaluate(()=>{
   window.followupPlans=[];
   const original=skillRoom.animate;
   skillRoom.animate=(plan,from,to,art,reduced)=>{
     window.followupPlans.push({plan,origin:from.width>0,target:to?.dataset.followupSlot,reduced});
     return original(plan,from,to,art,reduced);
   };
 });
 await page.getByRole("button",{name:"Pick up Shirt from Clean laundry basket"}).click();
 await page.getByRole("button",{name:"Fold carried item at Folding table"}).click();
 const plans=await page.evaluate(()=>window.followupPlans);
 expect(plans.map(p=>[p.plan.from,p.target,p.origin,p.reduced])).toEqual([["station-0","inventory",true,false],["inventory","station-1",true,false]]);
 await page.getByRole("button",{name:"Take a break",exact:true}).click();
 await expect(page.locator(".skill-transfer")).toHaveCount(0);
});
