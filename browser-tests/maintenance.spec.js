/** Maintenance checks: the visibility snapshot and narration refresh. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";

test("visibility snapshot matches legacy traversal and reduces style lookups on actual scene DOM",async({page})=>{
  await page.goto(url);
  await page.getByRole("button",{name:"Explore the town"}).click();await expect(page.locator(".explore-where")).toBeVisible();
  await page.getByRole("button",{name:"Explore on foot"}).click();
  /** Compares the old visibility walk with the cached snapshot on the same screen, counting style lookups. */
  const result=await page.evaluate(()=>{
    const nodes=[...document.querySelectorAll("#screen *")];
    const blocked="[hidden],[aria-hidden=true],script,style,template";
    let oldChecks=0,newChecks=0;
    /** The old way: checks each parent's style for every node. */
    const legacy=n=>{
      if(n.closest(blocked))return false;
      for(let p=n;p instanceof Element;p=p.parentElement){
        oldChecks++;const s=getComputedStyle(p);
        if(s.display==="none"||s.visibility==="hidden"||s.visibility==="collapse")return false;
      }
      return true;
    };
    const start=performance.now(), expected=nodes.map(legacy),mid=performance.now();
    const visible=practiceUI.visibilitySnapshot(n=>n.parentElement,n=>{
      if(n.matches(blocked))return false;
      newChecks++;const s=getComputedStyle(n);
      return s.display!=="none"&&s.visibility!=="hidden"&&s.visibility!=="collapse";
    });
    const actual=nodes.map(visible),end=performance.now();
    return {nodes:nodes.length,equal:actual.every((v,i)=>v===expected[i]),oldChecks,newChecks,oldMs:mid-start,newMs:end-mid};
  });
  console.log("PW_VISIBILITY_BENCHMARK "+JSON.stringify(result));
  expect(result.equal).toBe(true);
  expect(result.newChecks).toBeLessThan(result.oldChecks);
});

test("screen narration refreshes hidden state between reads",async({page})=>{
  await page.goto(url);
  const result=await page.evaluate(()=>{
    const p=document.createElement("p");p.textContent="Unique visibility probe";p.hidden=true;
    document.querySelector("#screen").append(p);
    const hidden=practiceAudio.screenLines().includes(p.textContent);
    p.hidden=false;
    const shown=practiceAudio.screenLines().includes(p.textContent);
    p.remove();return {hidden,shown};
  });
  expect(result).toEqual({hidden:false,shown:true});
});
