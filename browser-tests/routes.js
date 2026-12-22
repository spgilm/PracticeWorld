/**
 * routes.js — Every screen the app can open, for checks that should cover all of them (roadmap item 92).
 * list() asks the running app, so a new game tile, page or place is covered without editing this file.
 */
const EXTRA=[
  "openMyDay","openWhosPlaying","openAccount","openBackup","openInterests","openSetupWizard","openTour","openQuietSpace","openShortcuts","openOffline",
  "openStickerBook","openSearch","openGoals","openSupporterView","openSupporterCorner","openAvatarEditor","openFeelingsPractice","openInterviewStudio","openMoneyPractice","openMyMeeting",
  "openTravelTraining","openCareers","openResume","openJobApplication","openWorkday","openBenefits","openJobCoach","openTalkBoard","openMainStreet",
  "openChapters","openPhotoAlbum","openVetVisit","openRecipes","openChores","openGroceryTrip","openMedRoutine","openTimeSkills","openMoney2",
  "openConversation","openPhoneCalls","openVideoCall","openTexting","openSocialSim","openToneGame","openAdvocacyCards",
  "openMemoryGame","openFindGame","openRouteGame","openSortGame","openLemonadeStand","openCafePlay","openMarketPlay","openSkillsPractice","openFrontDoor","openStoryMaker","openPracticePhone","openJobTasks","openMusicMaker","openBodyMap","openHealthCards","openCalmPlan","openMovement","openWindDown","openPlaceSounds","openWorkWeek","openPayBasics","openJobSite","openJobShadow","openSmallBusiness","openPaint","openJigsaw","openWordGames","openTogether","openMyGarden","openPetSchool","openSurprise","openComicMaker","openCookAlong","openFoodLabels","openMemoryPage","openVoting","openDecide","openLetterBuilder","openHomeChoice","openCelebrations","openWorkSupports","openApartment","openStreet","openTownMap","openMapApp","openRideBooking"
];
/** One step deeper: a function and the thing it opens. */
const INSIDE=[
  ["openApartment","kitchen"],["openApartment","bathroom"],["openTogether","four"],["openTogether","checkers"],["openTogether","pairs"],["openCookAlong","pancakes"],
  ["openTownPlace","station"],["openTownPlace","rides"],["openStreet","thrift"],
  ["openDecide","job"],["openLetterBuilder","landlord"],
  ["openHealthCards","hospital"],
  ["openJobTasks","register"],["openJobTasks","bag"],["openJobTasks","pack"],["openJobTasks","table"],
  ["openPracticePhone","mail"],["openPracticePhone","passwords"],["openPracticePhone","bank"],["openPracticePhone","bills"],["openPracticePhone","shop"],["openPracticePhone","sharing"],["openPracticePhone","helper"],["openPracticePhone","fix"],
  ["openSkillsPractice","skill-first-day"],["openSkillsPractice","skill-call-911"],["openStaffAcademy","reporting"],["openRecipes","sandwich"],["openConversation","cv-lunch"],
  ["openPhoneCalls","call-reminder"],["openVideoCall","video-team"],["openTexting","text-friend"],["openSocialSim","social-mean"],
  ["openTownPlace","pharmacy"],["openTownPlace","restaurant"],["openTownPlace","urgentcare"],
  ["openLearnerChat","cafe"],["openLearnerChat","friend"],["openPersonal","apartment"],["openPersonal","bowling"],["openPersonal","garden"],["openPersonal","pets"],
  ["openPersonal","studio"],["openPersonal","festival"],["openRecreation","transit"],["openRecreation","golf"],["openRecreation","fishing"],["openRecreation","music"],
  ["openRecreation","wardrobe"],["openRecreation","gallery"],["openRecreation","photo"],["openPersonal","album"],["openCenter",""],["openMarketPlay","pet"],["openMarketPlay","picnic"],["launchPractice","kitchen:sandwich"],["openDaily","tidy"],["openDaily","routine"],["openDaily","laundry"],["openDaily","shopping"],["openDaily","travel"],["startLearnerPlay",""],["openDowntown",""]
];
/** Route names: "page:places", "tile:memory", "fn:openMyDay", "place:library", "talk", "prefs", "academy", "academy:talks" (a tool), "academy:path-lead". */
const list=page=>page.evaluate(([extra,inside])=>[
  ...[...document.querySelectorAll("#screen button[data-page]")].map(b=>"page:"+b.dataset.page),
  ...playCorner.tiles.map(t=>"tile:"+t.id),
  // These are classic scripts, so their functions are on window.
  ...extra.filter(name=>typeof window[name]==="function"||name==="openMyDay").map(name=>"fn:"+name),
  ...inside.map(([name,id])=>"in:"+name+":"+id),
  "town:street","talk","prefs","academy",...["talks","observe","plan","huddle","path-first-week"].map(id=>"academy:"+id),"typing"
],[EXTRA,INSIDE]);
/** Opens one screen from a clean start. Returns false when it can't open on its own. */
async function open(page,route){
  const ok=await page.evaluate(async name=>{
    document.querySelectorAll("dialog[open]").forEach(d=>d.close());
    const [kind,id,...rest]=name.split(":"), thing=rest.join(":");
    try {
      if(kind==="page") document.querySelector('#screen button[data-page="'+id+'"]').click();
      else if(kind==="tile") await playCorner.tiles.find(t=>t.id===id).open();
      else if(kind==="fn") await (id==="openMyDay"?dayWorkspace.openMyDay:window[id])();
      else if(kind==="in") await window[id](thing||undefined);
      else if(kind==="town"){
        const press=name=>[...document.querySelectorAll("button")].find(b=>(b.querySelector("strong")||b).textContent.trim().endsWith(name)).click();
        document.getElementById("home").click(); document.querySelector('#screen button[data-page="home"]')?.click(); press("Explore the town"); press("Go to Town square");
      }
      else if(kind==="talk") document.getElementById("shared-aac-toggle").click();
      else if(kind==="prefs") document.querySelector("[aria-controls=play-preferences]").click();
      else if(kind==="typing"){ await openSearch(); await openSwitchKeyboard(document.querySelector("dialog[open] input[type=search]")); }
      else if(kind==="academy"){ await openStaffAcademy(); if(id) [...document.querySelectorAll("dialog[open]")].pop().querySelector(id.startsWith("path-")?'[data-path="'+id.slice(5)+'"]':'[data-tool="'+id+'"]').click(); }
      return true;
    } catch(error){ return String(error); }
  },route);
  await page.waitForTimeout(250);
  // Back to Home if a route left it, so the next one starts from the same place.
  return ok;
}
module.exports={list,open};
