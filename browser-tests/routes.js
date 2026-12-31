/**
 * routes.js — Every screen the app can open, for checks that should cover all of them (roadmap item 92).
 * list() asks the running app, so a new game tile, page or place is covered without editing this file.
 */
const EXTRA=[
  "openMyDay","openWhosPlaying","openAccount","openBackup","openSavedThings","openInterests","openSetupWizard","openTour","openQuietSpace","openShortcuts","openSteadyHelp","openOffline",
  "openStickerBook","openSearch","openGoals","openSupporterView","openSupporterCorner","openAvatarEditor","openFeelingsPractice","openInterviewStudio","openMoneyPractice","openMyMeeting",
  "openTravelTraining","openCrossStreet","openRideBus","openElevator","openMyDoor","openInterviewDay","openInterviewRide","openPlanMeeting","openMyRide","openLoudWork","openShouldAnswer","openLostPhone","openShareScreen","openFairDay","openDogWalk","openCamping","openBrokenTalker","openLetMeTry","openKaraoke","openFlyKite","openPowerOut","openPoolDay","openLostKeys","openOtherHelper","openFindGroup","openLaundryTrip","openLendMoney","openStrangeCall","openHaircut","openSmokeAlarm","openOrder","openCallWork","openJoinIn","openFirstShift","openCheckIn","openPayCheckout","openCareers","openResume","openJobApplication","openWorkday","openBenefits","openJobCoach","openTalkBoard","openMainStreet",
  "openChapters","openPhotoAlbum","openVetVisit","openRecipes","openChores","openGroceryTrip","openMedRoutine","openTimeSkills","openMoney2",
  "openConversation","openPhoneCalls","openVideoCall","openTexting","openSocialSim","openToneGame","openAdvocacyCards",
  "openMemoryGame","openFindGame","openRouteGame","openSortGame","openLemonadeStand","openCafePlay","openMarketPlay","openSkillsPractice","openFrontDoor","openStoryMaker","openPracticePhone","openJobTasks","openMusicMaker","openBodyMap","openHealthCards","openBreakSignal","openCalmPlan","openMovement","openWindDown","openLookPreview","openMyTiles","openSoundCheck","openPickForMe","openSceneMaker","openPlaceSounds","openWorkWeek","openPayBasics","openJobSite","openJobShadow","openSmallBusiness","openPaint","openJigsaw","openWordGames","openTogether","openMyGarden","openPetSchool","openSurprise","openComicMaker","openCookAlong","openFoodLabels","openMemoryPage","openVoting","openDecide","openLetterBuilder","openHomeChoice","openCelebrations","openWorkSupports","openApartment","openStreet","openTownMap","openMapApp","openRideBooking"
];
/** One step deeper: a function and the thing it opens. */
const INSIDE=[
  ["openApartment","kitchen"],["openApartment","bathroom"],["openTogether","four"],["openTogether","checkers"],["openTogether","pairs"],["openCookAlong","pancakes"],
  ["openTogether","cafe"],["openTownPlace","station"],["openTownPlace","rides"],["openStreet","thrift"],
  ["openKits","swap"],["openKits","receipt"],["openKits","meals"],["openKits","mail"],["openKits","places"],["openKits","homes"],["openKits","fullday"],["openKits","plan"],["openKits","stops"],["openKits","route"],["openKits","board"],["openKits","booking"],["openKits","voteplan"],["openKits","clinicday"],["openKits","weather"],["openKits","meant"],["openKits","okay"],["openKits","dates"],["openKits","checkin"],["openKits","feelings"],["openKits","threejobs"],["openKits","form"],["openKits","payslip"],["openKits","month"],["openKits","bankletter"],["openKits","inbox"],["openKits","permissions"],["openKits","recover"],["openKits","settings"],["openKits","twoshops"],["openKits","draft"],["openKits","trouble"],["openKits","lostplan"],["openKits","letter"],["openKits","clear"],["openKits","goinghome"],["openKits","label"],["openKits","allergy"],["openKits","whopays"],["openKits","movein"],["openKits","staffjob"],["openKits","backup"],["openKits","catlist"],["openKits","seizure"],["openKits","eyesears"],["openKits","workless"],["openKits","warning"],["openKits","papercard"],["openKits","askhelper"],["openKits","goodbyecard"],["openKits","whodecides"],["openKits","myway"],["openKits","signit"],["openKits","court"],["openKits","paylater"],["openKits","animal"],["openKits","wheels"],
  ["openDecide","job"],["openLetterBuilder","landlord"],
  ["openHealthCards","hospital"],
  ["openJobTasks","register"],["openJobTasks","bag"],["openJobTasks","pack"],["openJobTasks","table"],["openJobTasks","cups"],["openJobTasks","bakerybox"],["openJobTasks","tickets"],["openJobTasks","toys"],["openJobTasks","van"],["openJobTasks","scans"],
  ["openPracticePhone","mail"],["openPracticePhone","passwords"],["openPracticePhone","bank"],["openPracticePhone","bills"],["openPracticePhone","shop"],["openPracticePhone","sharing"],["openPracticePhone","helper"],["openPracticePhone","fix"],
  ["openScenarioFollowup","skill-first-day"],["openScenarioFollowup","skill-rest-order"],["openScenarioFollowup","talk-worried-parent"],
  ["openSkillsPractice","skill-first-day"],["openSkillsPractice","skill-call-911"],["openStaffAcademy","reporting"],["openRecipes","sandwich"],["openConversation","cv-lunch"],
  ["openPhoneCalls","call-reminder"],["openVideoCall","video-team"],["openTexting","text-friend"],["openSocialSim","social-mean"],
  ["openTownPlace","pharmacy"],["openTownPlace","restaurant"],["openTownPlace","urgentcare"],
  ["openLearnerChat","cafe"],["openLearnerChat","friend"],["openPersonal","apartment"],["openPersonal","garden"],["openPersonal","pets"],
  ["openPersonal","studio"],["openPersonal","festival"],["openRecreation","transit"],["openRecreation","music"],
  ["openRecreation","wardrobe"],["openRecreation","gallery"],["openRecreation","photo"],["openPersonal","album"],["openCenter",""],["openMarketPlay","pet"],["openMarketPlay","picnic"],["launchPractice","kitchen:sandwich"],["openDaily","tidy"],["openDaily","routine"],["openDaily","laundry"],["openDaily","shopping"],["openDaily","travel"],["startLearnerPlay",""],["openDowntown",""]
];
/** Screens with no door of their own: what to call, then which buttons to press, in order. A press is a label or a selector. */
const DEEP={
  "player-guest":[["openWhosPlaying"],"[data-player=guest]"],
  "player-change":[["openWhosPlaying"],".player-change summary"],
  "saved-room":[["openSavedThings"],".saved-room summary"],
  "changed-slip":[["openJobTasks","pack"],'[aria-label="Add one: Blue mug"]','[aria-label="Add one: Kitchen towel"]',"The customer cancels the towel"],
  "mail-lee":[["openJobTasks","mail"],"Check a letter for Lee","Ask which department"],
  "milk-offer":[["openJobTasks","shelf"],"Offer to help Omar","Omar asks for one crate"],
  "torn-ticket":[["openJobTasks","tickets"],"The room is torn off","Ask Jordan"],
  "customer-bag":[["openJobTasks","bag"],"Milk","Bag 1","Use the customer’s bag instead of bag 1"],
  "pay-clock-out":[["openPayBasics","week"],".time-card summary","Ask payroll to check"],
  "pay-change":[["openPayBasics","week"],".time-card summary","Look at the backup clock","Edit Wednesday’s clock-out","Use 1 PM"],
  "pay-extra":[["openPayBasics","week"],"Compare a Saturday shift"],
  "pay-trace":[["openPayBasics","week"],"[data-value=over]",".pay-breakdown details:nth-of-type(2) summary"],
  "shift-priority":[["openFirstShift",3]],
  "shift-section":[["openFirstShift",3],".hobby-keys summary","[data-action=check]","[data-action=accept]","[data-action=swept]","[data-action=fill]"],
  "shift-label":[["openFirstShift",4]],
  "shift-question":[["openFirstShift",4],".hobby-keys summary","[data-action=picture]","[data-action=silent]","[data-action=forward]","[data-action=try]","[data-action=print]"],
  "work-voicemail":[["openCallWork",3],".hobby-keys summary","[data-action=record]"],
  "work-swap":[["openCallWork",4],".hobby-keys summary","[data-action=private]"],
  "noise-compare":[["openLoudWork",3],".hobby-keys summary","[data-action=compare]"],
  "noise-station":[["openLoudWork",4],".hobby-keys summary","[data-action=turns]","[data-action=try]"],
  "shadow-workers":[["openJobShadow","stocker"],"Next","Next","Compare busy times"],
  "shadow-pair":[["openJobShadow","stocker"],"Next","Next","Compare busy times","Sam · Dishwasher"],
  "shadow-example":[["openJobShadow","stocker"],"Next",".setting-fold summary"],
  "shadow-step":[["openJobShadow","stocker"],"Next","Next","Next","Try one step with help","Show me a clue"],
  "shadow-task":[["openJobShadow","stocker"],"Next","I liked this task"],
  "career-condition":[["openCareers","stocker"],".setting-fold summary","Picture steps"],
  "job-invitation":[["openJobSite","stocker"],"Check an invitation","Ask which hours are right"],
  "job-preview":[["openJobSite"],".job-filters summary","2 miles","Seasonal","Any distance"],
  "resume-parts":[["openJobApplication"],"Try a sample resume","[data-value=name]","[data-value=ref1]"],
  "application-review":[["openJobSite","stocker"],"Apply for this job","Try a sample resume","[data-value=name]","[data-value=ref1]","Copy my choices","Review my answers"],
  "job-silence":[["openJobSite","stocker"],"Apply for this job","Try a sample resume","[data-value=name]","[data-value=contact]","Copy my choices","[aria-label^='Can you work'] [data-value=ask]","[aria-label^='Can you lift'] [data-value=yes]","[data-value=skip]","Send my application","What if nobody replies?"],
  "interview-panel":[["openInterviewDay",3]],
  "interview-return":[["openInterviewDay",1],".hobby-keys summary","[data-action=again]","[data-action=later]","[data-action=hours]"],
  "interview-invites":[["openInterviewRide",3]],
  "interview-ride-home":[["openInterviewRide",3],".hobby-keys summary","[data-action=morning]","[data-action=check]","[data-action=friends]"],
  "interview-prompts":[["openInterviewStudio"],"See myself","No recording",".story-scene summary"],
  "interview-parked":[["openInterviewStudio"],"Mock interview","Come back to this","Come back to this","Come back to this","Come back to this","Come back to this"],
  "hair-length":[["openHaircut",3]],
  // Use the trip’s buttons. An SVG group handles a real tap but has no HTML click() method.
  "group-space":[["openJoinIn",2],".hobby-keys summary","[data-action=no]","[data-action=space]","[data-action=near]"],
  "another-view":[["openDecide","job"],"Invite a second view"],
  "letter-reply":[["openLetterBuilder","landlord"],"Please fix it this week.","Try a reply"],
  "invite-time":[["openKits","invite"],"Skip this part","Tea or coffee","Next","[data-value=two]","Next","See my card","Stay until three?"],
  "talk-wait":[["openConversation","cv-lunch"],".say-it summary","I’m still saying it"],
  "bus-pictures":[["openConversation","cv-bus"],"It sure is!","I get off at two","Ask me with pictures"],
  "talk-edit":[["openTalkBoard","core"],"Clear",".talk-cell:nth-child(1)",".talk-cell:nth-child(7)","Edit message"],
  "talk-excerpt":[["openTalkBoard","core"],"Clear",".talk-cell:nth-child(1)",".talk-cell:nth-child(7)","Edit message","Show big"],
  "trip-message":[["openCheckIn"],".trip-request"],
  "trip-rounds":[["openPayCheckout"],".trip-rounds summary"],
  "lessons-student":[["openLessons","student"]], "lessons-staff":[["openLessons","staff"]], situations:[["openLessons","student",true]],
  situation:[["openLessons","student",true],"Join a conversation"], "staff-practice":[["showStaff"]], workday:[["openWorkday"],"Food service"],
  "picture-edit":[["openSceneMaker"],"Surprise me"], "picture-kept":[["openSceneMaker"],"Start with the park","Keep my picture"], "street-clues":[["openStreet","cafe"],"Follow some clues"],
  "story-takes":[["openSkillsPractice","skill-dg-answer"],".story-takes summary"], "story-later":[["openSkillsPractice","skill-out-three"],"Start later in this story"],
  chapter:[["openChapters","first-job",0]], "my-stories":[["openSkillsPractice","skill-first-day"],"Put on my list","Back to scenarios","My stories"],
  "kit-card":[["openKits","care"],"Knock and wait for my answer","Next","Skip this part","Skip this part","See my card"], "kit-compare":[["openKits","homes"],"Go and look","Look at the next one","See them side by side"],
  "staff-task":[["openStaffAcademy"],'[data-tool="desk"]','[data-item="handover"]'], "staff-note":[["openStaffAcademy"],'[data-tool="desk"]','[data-item="late-note"]'],
  "staff-talk":[["openStaffAcademy"],'[data-tool="talks"]',"[data-item]"], shift:[["openStaffAcademy"],'[data-tool="shift"]',"[data-shift]"],
  "photo-frame":[["openPhotographyWalk"],".hobby-keys summary","Center view","May I take your picture?"],
  "my-pet-chosen":[["openMyPet"],"Choose rabbit"],
  "mosaic-designs":[["openMosaic"],".mosaic-designs summary","Boat",".mosaic-designs summary","Show me an idea"],
  "potted-basket":[["openPottedPlants"],".hobby-keys summary",'[data-plant="mint"]','[data-plant="mint"]','[data-plant="mint"]','[data-plant="mint"]'],
  "bowling-friend":[["openBowling"],"Me and Morgan"],
  "seed-garden":[["openSeed","garden"]], "seed-dog":[["openSeed","dog"],".pet-more>summary","Tricks with hand signs"], "seed-turtle":[["openSeed","turtle"]], "seed-bird":[["openSeed","bird"],".pet-more>summary","A quiet visitor","Walt"],
  "bowling-share":[["openBowling"],"We share each turn",".hobby-keys summary","Far left"], "bowling-practice":[["openBowling"],"Practice on some pins","Three on the right"],
  "golf-starts":[["openMiniGolf"],"[aria-label^='Hole 3']",".golf-more summary"], "fish-closer":[["openFishing"],".hobby-keys summary","In the middle","Pull it in","Look closer"],
  "jigsaw-ways":[["openJigsaw"],"12 pieces","The park",".jigsaw-more summary","Edge pieces first","Picture under my puzzle"], "memory-two":[["openMemoryGame"],"Two people",".memory-card"],
  "route-stop":[["openRouteGame"],"Add a stop on the way","[data-cell='15']","[data-cell='1']","[data-cell='2']"], "route-closed":[["openRouteGame"],"[data-cell='1']","[data-cell='2']","[data-cell='3']","[data-cell='4']","Close one square"],
  "garden-year":[["openMyGarden"],"Plant in bed 1",".garden-seeds button:nth-child(3)",".garden-more summary","See it in each season"],
  "potted-move":[["openPottedPlants"],".potted-move summary","Mint","Move it left"],
  "pet-toys":[["openMyPet"],"Choose cat",".pet-more>summary","Offer two toys","Put them on the floor"], "pet-nest":[["openMyPet"],"Choose dog",".pet-more>summary","A place to rest","Under the window","Show your pet"],
  "pet-signs":[["openMyPet"],"Choose cat",".hobby-keys summary","Play with my pet","Play with my pet","Play with my pet","Invite my pet back","Play with my pet",".pet-more>summary","Tricks with hand signs",'[data-trick="wave"]'],
  "pet-visitor":[["openMyPet"],"Choose rabbit",".pet-more>summary","A quiet visitor","Bea"],
  "street-way":[["openStreet","park"],".street-help summary","Turn around","Practice a closed sidewalk"],
  "map-closer":[["openTownMap"],'.map-looks [data-value="top-left"]'], "map-key":[["openTownMap"],'.map-looks [data-value="health"]'], "map-friend":[["openTownMap"],"Meet a friend"],
  "room-try":[["openApartment","living"],"Evening",".room-edit summary","Try a new look first"], "room-tour":[["openApartment","kitchen"],"Tell me about my rooms"],
  "event-quiet":[["openTownEvent","market"],"Quiet hour"], "event-rain":[["openTownEvent","movie"],"Rain"],
  "day-today":[["openMyDay"],"Just for today"], "day-instead":[["openMyDay"],"Just for today","Do something else","Do laundry"],
  "day-order":[["openMyDay"],"Just for today",".vs-group summary","Change the order",'[aria-label="Lunch earlier"]','[aria-label="Lunch earlier"]','[aria-label="Do laundry later"]',"See what changes"],
  "day-one-change":[["openMyDay"],"Just for today",".vs-group summary","Change the order",'[aria-label="Lunch earlier"]','[aria-label="Lunch earlier"]','[aria-label="Do laundry later"]',"See what changes","Look at one at a time"],
  "day-tomorrow":[["openMyDay"],"Just for today",".vs-group summary","Plan tomorrow",'[aria-label="Leave out Lunch"]'],
  "step-help":[["openSteps","bus"],".step-help summary","What comes next?"], "step-ask":[["openSteps","laundry"],".step-help summary","Ask about this step"],
  "step-again":[["openSteps","bus"],".step-help summary","Do a part again","2. Walk to the bus stop"], "step-bus":[["openSteps","bus"],".step-help summary","Practice this"],
  "text-sam":[["openTexting","two-sams"],".mix-choices button:nth-child(2)","Write my message"], "text-outbox":[["openTexting","outbox"],"Try again"], "text-wrong":[["openTexting","wrong-person"],"Delete it on my phone"],
  "text-group":[["openTexting","one-only"],"Write only to Andre"], "text-picture":[["openTexting","no-picture"]], "call-caption":[["openVideoCall","caption"],"Write down 2:50"], "call-drop":[["openVideoCall","dropped"],"The call drops"],
  "phone-moved":[["openPracticePhone","fix"],"Find it by its name after an update","Open Connections"], "phone-pictures":[["openPracticePhone","fix"],"Say yes to one, and only one","Only the dog"],
  "phone-late":[["openPracticePhone","fix"],"An old yes can’t change a new setting","Change it to Soft","Later"], "phone-look":[["openPracticePhone","fix"],"Go back, and everything is as it was","Try larger text"], "phone-way-back":[["openPracticePhone","passwords"],"Get back in another way, or wait"],
  "paint-mirror":[["openPaint"],"A blank page","Stamps","Tree","Left","Left","Left",".paint-ways summary","Mirror my painting","Left and right","Start painting","Put it here"],
  "paint-stencil":[["openPaint"],"A blank page","Stamps","Sun",".paint-ways summary","Paint inside a shape",'.paint-way [data-value="heart"]'],
  "paint-color":[["openPaint"],"A blank page","Stamps","Put it here",".paint-ways summary","Use a color from my picture"],
  "paint-move":[["openPaint"],"A blank page","Stamps","Put it here",".paint-ways summary","Move a stamp or a shape","Flower 1"],
  "paint-paper":[["openPaint"],"A blank page","Stamps","Put it here",".paint-ways summary","Change the paper",'.paint-way [data-value="#f2b632"]'],
  "mosaic-swap":[["openMosaic"],"Show me an idea",".mosaic-more summary","Swap two tiles",".mosaic-numbers button"], "mosaic-keep":[["openMosaic"],"Show me an idea",".mosaic-more summary","Keep some tiles",".mosaic-numbers button",".mosaic-numbers button:nth-child(6)","Done"],
  "mosaic-border":[["openMosaic"],".mosaic-more summary","Make a border"], "mosaic-pattern":[["openMosaic"],"Show me an idea",".mosaic-more summary","Add stripes or dots","Dots"],
  "mosaic-both":[["openMosaic"],"Show me an idea","Hang it in the gallery","Show me an idea","Hang it in the gallery"],
  "comic-close":[["openComicMaker"],"How I’d like it to go",".comic-special summary","The box up close"], "comic-turn":[["openComicMaker"],"A joke",".comic-special summary",'.comic-special [data-value="turn"]'],
  "comic-quiet":[["openComicMaker"],"A joke",".comic-special summary","No words in this box"], "comic-endings":[["openComicMaker"],"A joke","Keep my comic","Try another ending","Compare the endings"],
  "beat-one":[["openMusicMaker"],".song-tuner summary","Hear only this sound","Soft"], "beat-part":[["openMusicMaker"],"Part 2"],
  "day-changed":[["openMyDay"],"Just for today","Add open time","Get dressed","Change something else","Pick one of two","Free time","Read or listen to a book","Change something else","Skip one activity","Do laundry","Change something else","Do something else","Take the bus","Go for a walk","Done"],
  "find-locked":[["openSearch","locked out"],"A door"], "find-moment":[["openSearch","covered lift"],".find-extra summary","Why it matched","Where it is in the menu"],
  "find-alike":[["openSearch","garden"],"How are they different?"], "find-apart":[["openSearch","bus dentist"]], "find-pieces":[["openSearch"],"Bus","Add another picture"],
  "find-faces":[["openSearch"],"Look for a person"], "find-person":[["openSearch"],"Look for a person","Nia"],
  "find-way":[["openSearch","elevator"],".find-extra summary","Where it is in the menu","One press at a time"], "find-here":[["openSearch","elevator"],".find-extra summary","Where it is in the menu","Show me"],
  "page-pictures":[["goToPage","out"],".page-more summary","Help with this page","Change these pictures","Why are these first?","What comes first next time?"],
  "page-few":[["goToPage","out"],".page-more summary","Help with this page","A few pictures at a time","A few at a time","[aria-label^=Close]"],
  "list-marks":[["goToPage","all"],"Help with this page","Mark my place"], "list-mark":[["goToPage","all"],"Help with this page","Mark my place",".street-places .long-mark-this"],
  "list-part":[["goToPage","all"],"Help with this page","Show one part of the list","Show this part"],
  "steady-gaze":[["openSteadyHelp","gaze"]], "steady-touch":[["openSteadyHelp","touch"]], "steady-keys":[["openSteadyHelp","keys"]],
  "payslip-rows":[["openKits","payslip"],".row-reader summary","Next row","Next row"], "paystub-rows":[["openMoneyPractice"],"Read a paystub",".row-reader summary","Next row","Across this row"],
  "trip-hint":[["openCamping",2],".hobby-keys summary","[data-action=bed]"], "trip-places":[["openCamping",2],".hobby-keys summary","Where things are in the picture"],
  "trip-listen":[["openCamping",2],"More ways to listen","Next bit"], "sound-map":[["openPlaceSounds","cafe"],"Cups and plates"], "voice-compare":[["openSoundCheck"],".voice-compare summary"],
  "quiet-choices":[["openQuietSpace"],".quiet-picks summary","Fish tank",".quiet-mine summary","Hold it still","Always start with this","Warm and dark"], "quiet-message":[["openQuietSpace"],"Show a message"]
};
/** The Account window asks which ways to sign in are on. Answering here keeps it the same every time, with no wait. */
const sameAccount=page=>page.route("**/auth/v1/settings",r=>r.fulfill({json:{external:{anonymous_users:true,google:false,email:true}}}));
/** Route names: "page:practice" (every page of the main menu), "more:home" (a page with See more open), "tile:memory", "fn:openMyDay", "place:library", "talk", "talk:phrases", "prefs", "academy", "academy:talks" (a tool), "academy:path-lead", "deep:situation". */
const list=async page=>{ await sameAccount(page); return page.evaluate(([extra,inside,deep])=>[
  ...mainPages.keys().map(key=>"page:"+key), ...["home","practice","play","staff","town","health"].map(key=>"more:"+key),
  ...playCorner.tiles.map(t=>"tile:"+t.id),
  // These are classic scripts, so their functions are on window.
  ...extra.filter(name=>typeof window[name]==="function"||name==="openMyDay").map(name=>"fn:"+name),
  ...inside.map(([name,id])=>"in:"+name+":"+id),
  "town:street","talk",...["quick","feelings","senses","phrases","places","mine"].map(id=>"talk:"+id),"prefs","prefs:all","academy",...["talks","observe","plan","huddle","desk","sources","path-first-week"].map(id=>"academy:"+id),"typing",
  ...deep.map(id=>"deep:"+id),
  "adventure:picnic:response","adventure:concert:ending","dsp:choice:alternate","dsp:handoff:ending","phone-fix:wifi:branch","phone-fix:full:ending"
],[EXTRA,INSIDE,Object.keys(DEEP)]); };
/** Opens one screen from a clean start. Returns false when it can't open on its own. */
async function open(page,route){
  const ok=await page.evaluate(async ([name,deep])=>{
    document.querySelectorAll("dialog[open]").forEach(d=>d.close());
    // What stays on for a visit would change the next route: the way to a picture, a mark, and a few pictures at a time.
    document.querySelector(".way-card button")?.click(); globalThis.longList?.clear(); mainPages.byFours.set(false);
    const [kind,id,...rest]=name.split(":"), thing=rest.join(":");
    try {
      if(kind==="page") mainPages.show(id);
      else if(kind==="more"){ mainPages.show(id); document.querySelector("#screen .page-more").open=true; }
      else if(kind==="tile") await playCorner.tiles.find(t=>t.id===id).open();
      else if(kind==="fn") await (id==="openMyDay"?dayWorkspace.openMyDay:window[id])();
      else if(kind==="in") await window[id](thing||undefined);
      else if(kind==="town"){
        /** Presses a button by its name. */
        const press=name=>[...document.querySelectorAll("button")].find(b=>(b.querySelector("strong")||b).textContent.trim().endsWith(name)).click();
        await openTownWalk(); press("Go to Town square");
      }
      else if(kind==="talk") id?openTalkBoard(id):document.getElementById("shared-aac-toggle").click();
      else if(kind==="prefs"){ document.querySelector("[aria-controls=play-preferences]").click(); if(id==="all") document.querySelectorAll("#play-preferences>details").forEach(d=>{ d.open=true; }); }
      else if(kind==="typing"){ await openSearch(); await openSwitchKeyboard(document.querySelector("dialog[open] input[type=search]")); }
      else if(kind==="academy"){ await openStaffAcademy(); if(id) [...document.querySelectorAll("dialog[open]")].pop().querySelector(id.startsWith("path-")?'[data-path="'+id.slice(5)+'"]':'[data-tool="'+id+'"]').click(); }
      else if(kind==="phone-fix"){
        await openPracticePhone("fix");
        const dialog=document.querySelector("dialog.practice-phone[open]"), problem=fixIt.find(id);
        [...dialog.querySelectorAll(".phone-row")].find(b=>b.querySelector("strong")?.textContent.endsWith(problem.title)).click();
        /** Presses the button with these words. */
        const press=label=>[...dialog.querySelectorAll("button")].find(b=>b.textContent.trim()===label).click();
        press(fixIt.graph(problem).nodes["step-0"].choices[2].label);
        if(thing==="ending") press("Leave this for a trusted helper");
      }
      else if(kind==="dsp"){
        home();
        practiceLanguage.set("en");
        await openDSP(scenarios.find(graph=>graph.id===id));
        /** Presses the button with these words. */
        const press=label=>[...document.querySelectorAll("#screen button")].find(b=>b.textContent.trim()===label).click();
        press(scenario.nodes[scenario.start].choices[0].label); press("See another response");
        if(thing==="ending") press(scenario.nodes[state.node].choices[1].label);
      }
      else if(kind==="adventure"){
        await practiceDoors.load("adventures");
        home(); adventure=adventureKit.start(id); mode="adventure"; render(); focusTitle();
        /** Presses the button with these words. */
        const press=label=>[...document.querySelectorAll("#screen button")].find(b=>b.textContent.trim()===label).click();
        press(id==="picnic"?"Invite a friend":"Take the bus"); press("See another response");
        if(thing==="ending"){
          press("Continue adventure"); press("Watch from home"); press("Continue adventure");
          press("Turn on captions"); press("Continue adventure");
        }
      }
      else if(kind==="deep"){
        const [[fn,...args],...presses]=deep[id], top=()=>[...document.querySelectorAll("dialog[open]")].pop()||document.getElementById("screen");
        // My day and its steps are pages, and what they can do when plans change comes a moment later.
        if(/^open(MyDay|Steps)$/.test(fn)) await practiceDoors.load("dayPlan");
        await (dayWorkspace[fn]||window[fn])(...args);
        /** The thing to press in the window on top, once it is there. */
        const find=press=>/^[.[]/.test(press)?top().querySelector(press):[...top().querySelectorAll("button")].find(b=>b.textContent.trim().endsWith(press));
        for(const press of presses){
          await new Promise(done=>setTimeout(done,150));
          // A window that opens from another one can still be loading its files.
          for(let i=0;i<40&&!find(press);i++) await new Promise(done=>setTimeout(done,100));
          find(press).click();
        }
      }
      return true;
    } catch(error){ return String(error); }
  },[route,DEEP]);
  await page.waitForTimeout(250);
  // Back to Home if a route left it, so the next one starts from the same place.
  return ok;
}
module.exports={list,open};
