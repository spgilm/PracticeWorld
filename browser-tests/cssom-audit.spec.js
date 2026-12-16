"use strict";
const {test,expect}=require("@playwright/test");

// Inspect the browser's parsed CSSOM without mutating stylesheet rules.
test("report same-scope CSS redundancy candidates without altering cascade",async({page})=>{
 await page.goto("http://127.0.0.1:8000/");
 const report=await page.evaluate(()=>{
  const candidates=[],adjacent=[],repeatedSelectors=[];
  let styleRules=0,groupRules=0;
  function visit(rules,scope){
   const seen=new Map(),selectors=new Map();
   let previous=null;
   for(let i=0;i<rules.length;i++){
    const rule=rules[i];
    if(rule.type===CSSRule.STYLE_RULE){
     styleRules++;
     const signature=rule.cssText;
     if(seen.has(signature))candidates.push({scope,first:seen.get(signature),second:i,selector:rule.selectorText});
     else seen.set(signature,i);
     if(previous===signature)adjacent.push({scope,first:i-1,second:i,selector:rule.selectorText});
     if(selectors.has(rule.selectorText))repeatedSelectors.push({scope,selector:rule.selectorText,first:selectors.get(rule.selectorText),second:i});
     else selectors.set(rule.selectorText,i);
     previous=signature;
    }else previous=null;
    // Modern CSSStyleRule also exposes cssRules, including empty lists.
    if(rule.cssRules){
     if(rule.type!==CSSRule.STYLE_RULE)groupRules++;
     if(rule.cssRules.length)visit(rule.cssRules,[...scope,i]);
    }
   }
  }
  for(const [i,sheet] of [...document.styleSheets].entries())visit(sheet.cssRules,[i]);
  return {styleRules,groupRules,candidates,adjacent,repeatedSelectors};
 });
 expect(report.styleRules).toBeGreaterThan(0);
 console.log("PW_CSSOM_AUDIT "+JSON.stringify(report));
 await expect(page.getByRole("button",{name:"Start playing",exact:true})).toBeVisible();
});
