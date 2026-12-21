/** screens.js — Compares 30 key screens with their saved pictures, plus a few in the dark and high-contrast themes. */
const {test,expect}=require("@playwright/test");
const routes=require("../routes.js");
const url="http://127.0.0.1:8000/";
const PHONE=["page:home","page:places","page:play","page:skills","page:staff","fn:openMyDay","talk","prefs","academy","fn:openFrontDoor","fn:openMainStreet","fn:openSkillsPractice",
  "fn:openMemoryGame","fn:openFindGame","fn:openSortGame","fn:openLemonadeStand","fn:openCafePlay","fn:openMarketPlay","fn:openStickerBook","fn:openAvatarEditor","fn:openRecipes",
  "fn:openMedRoutine","fn:openMoney2","fn:openConversation","fn:openPhoneCalls","fn:openTexting","fn:openInterviewStudio","fn:openCareers","fn:openWorkday","fn:openChapters"];
const THEMES=["page:home","page:play","fn:openMyDay","talk","prefs","academy","fn:openMemoryGame","fn:openCafePlay","fn:openSkillsPractice","fn:openMainStreet"];

/** The same day, the same "random" numbers and no moving parts, so two runs draw the same picture. */
async function start(page,theme){
  await page.clock.setFixedTime(new Date("2026-10-14T10:00:00-04:00"));
  await page.addInitScript(name=>{
    let n=7; Math.random=()=>{ n=(n*16807)%2147483647; return n/2147483647; };
    localStorage.setItem("practiceworld.display.v1",JSON.stringify({theme:name,on:["reduce-motion"]}));
  },theme);
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
}
const shot=route=>route.replace(/^.*:/,"").replace(/^open/,"").replace(/[A-Z]/g,(c,i)=>(i?"-":"")+c.toLowerCase());

for(const [theme,list] of [["standard",PHONE],["contrast",THEMES],["dark",THEMES.slice(0,6)]]) for(const route of list){
  test(theme+" "+route,async({page})=>{
    await start(page,theme);
    expect(await routes.open(page,route)).toBe(true);
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot((theme==="standard"?"":theme+"-")+shot(route)+".png");
  });
}
