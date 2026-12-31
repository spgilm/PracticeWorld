/**
 * doors.js — The first load holds only a door for each big feature. Opening one loads its files
 * (groups in src/loader.js), then calls the real function, which has the same name and takes the
 * door's place. Tiles and settings that lead to a feature are registered here for the same reason.
 */
const practiceDoors = (() => {
  /** Group -> the functions that open something in it. tests/doors.test.js checks each one exists there. */
  const groups = Object.freeze({
    stories: ["openSkillsPractice"],
    townWalk: [
      "openTownWalk",
      "startLearnerPlay",
      "openLearnerChat",
      "openDowntown",
      "openCenter",
      "openLifePractice",
      "openDaily",
      "openKitchen",
      "openHandsOn",
      "openLab",
      "openDSP"
    ],
    personalRooms: ["openPersonal"],
    hobbyRooms: ["openRecreation"],
    leisure: ["openLeisure"],
    stickerBook: ["openStickerBook"],
    avatarStudio: ["openAvatarEditor"],
    comfort: ["openLookPreview", "openSoundCheck", "openMyTiles"],
    steadyHelp: ["openSteadyHelp", "openShortcuts"],
    depth: ["openScenarioFollowup"],
    storyMaker: ["openStoryMaker", "openSharedStory"],
    phone: ["openPracticePhone"],
    jobTasks: ["openJobTasks"],
    snacks: ["openCafePlay", "openMarketPlay"],
    health: ["openBodyMap", "openHealthCards", "openBreakSignal", "openFoodLabels", "openCalmPlan", "openWindDown"],
    movement: ["openMovement"],
    apartment: ["openApartment"],
    placeSounds: ["openPlaceSounds"],
    paintStudio: ["openPaint"],
    fishing: ["openFishing"],
    miniGolf: ["openMiniGolf"],
    bowling: ["openBowling"],
    photography: ["openPhotographyWalk"],
    myPet: ["openMyPet"],
    petTogether: ["openPetToys", "openPetNest", "openPetTricks", "openPetVisitor"],
    mosaicTable: ["openMosaic"],
    pottedPlants: ["openPottedPlants"],
    crossStreet: ["openCrossStreet"],
    rideBus: ["openRideBus"],
    myDoor: ["openMyDoor"],
    interviewDay: ["openInterviewDay"],
    interviewRide: ["openInterviewRide"],
    planMeeting: ["openPlanMeeting"],
    myRide: ["openMyRide"],
    loudWork: ["openLoudWork"],
    shouldAnswer: ["openShouldAnswer"],
    lostPhone: ["openLostPhone"],
    shareScreen: ["openShareScreen"],
    fairDay: ["openFairDay"],
    dogWalk: ["openDogWalk"],
    camping: ["openCamping"],
    karaoke: ["openKaraoke"],
    flyKite: ["openFlyKite"],
    brokenTalker: ["openBrokenTalker"],
    letMeTry: ["openLetMeTry"],
    otherHelper: ["openOtherHelper"],
    findGroup: ["openFindGroup"],
    powerOut: ["openPowerOut"],
    poolDay: ["openPoolDay"],
    lostKeys: ["openLostKeys"],
    elevator: ["openElevator"],
    laundryTrip: ["openLaundryTrip"],
    lendMoney: ["openLendMoney"],
    strangeCall: ["openStrangeCall"],
    haircut: ["openHaircut"],
    smokeAlarm: ["openSmokeAlarm"],
    orderCounter: ["openOrder"],
    callWork: ["openCallWork"],
    joinIn: ["openJoinIn"],
    firstShift: ["openFirstShift"],
    checkIn: ["openCheckIn"],
    payCheckout: ["openPayCheckout"],
    jigsaw: ["openJigsaw"],
    words: ["openWordGames"],
    together: ["openTogether"],
    cookAlong: ["openCookAlong"],
    garden: ["openMyGarden"],
    comic: ["openComicMaker", "openSharedComic"],
    sceneMaker: ["openSceneMaker"],
    surprise: ["openSurprise"],
    petSchool: ["openPetSchool"],
    street: ["openStreet", "openTownMap", "openMapApp", "openRideBooking"],
    rights: ["openVoting", "openDecide", "openHomeChoice", "openLetterBuilder", "openWorkSupports"],
    kits: ["openKits"],
    skillsTried: ["openSkillsTried"],
    celebrations: ["openCelebrations"],
    memoryPage: ["openMemoryPage"],
    musicMaker: ["openMusicMaker"],
    lessons: ["openLessons"],
    games: ["openMemoryGame", "openFindGame", "openRouteGame", "openSortGame", "openLemonadeStand"],
    chapters: ["openChapters", "openTownEvent", "openVetVisit", "openPhotoAlbum"],
    mainStreet: ["openMainStreet", "openTownPlace"],
    talk: [
      "openConversation",
      "openPhoneCalls",
      "openVideoCall",
      "openTexting",
      "openSocialSim",
      "openToneGame",
      "openAdvocacyCards",
      "openAIPartner"
    ],
    tools: ["openMyTools"],
    dayPlan: ["openDayChanges"],
    staffNotes: ["openStaffNotes"],
    living: ["openRecipes", "openChores", "openGroceryTrip", "openMedRoutine", "openTimeSkills", "openMoney2"],
    supporter: ["openGoals", "openSupporterView"],
    supporterCorner: ["openSupporterCorner"],
    work: ["openCareers", "openResume", "openJobApplication", "openWorkday", "openBenefits", "openJobCoach"],
    workMore: ["openWorkWeek", "openPayBasics", "openJobSite", "openJobShadow"],
    business: ["openSmallBusiness"],
    interview: ["openInterviewStudio"],
    travel: ["openTravelTraining"],
    practice: ["openMoneyPractice", "openMyMeeting", "openFeelingsPractice"],
    players: ["openWhosPlaying", "openEndVisit", "openPlayerChanged"],
    saves: ["openBackup", "openSavedThings"],
    setup: ["openShareSetup", "openSharedSetup", "openSetupWizard"],
    tour: ["openTour"],
    visit: ["openVisit"],
    account: ["openAccount"],
    search: ["openSearch"],
    pageHelp: ["openPageHelp"],
    switchKeyboard: ["openSwitchKeyboard"],
    offline: ["openOffline"]
  });
  /* ---- Only the last thing someone picked may open ---- */
  let latest = 0,
    /** The picture that is being opened right now, {id, label, again}, so a wait or a lost file can say its name (966) and try again. */
    named = null;
  /** Opens something and remembers its name while it does. */
  function opening(what, open) {
    named = what;
    try {
      return open();
    } finally {
      named = null;
    }
  }
  /** Where someone is: the page or activity, and the window on top of it. */
  const place = () => ({
    screen: typeof mainPages === "undefined" ? "" : mode + " " + mainPages.now(),
    window: typeof document === "undefined" ? null : [...document.querySelectorAll("dialog[open]")].pop()
  });
  /**
   * Someone picked something that may take a moment. The answer is a question to ask when it is ready: do they still want it?
   * Not when they picked something else, pressed Stop, went to another page, or closed or opened a window in the meantime.
   */
  function pick() {
    leave();
    const mine = latest;
    let was = null;
    // The same tap may still close a window or go to a page, so look when it is done.
    queueMicrotask(() => {
      was = place();
    });
    /** Whether the person still wants what they picked: nothing newer was picked, and they are on the same screen and window. */
    return () => {
      const now = place();
      return mine === latest && (!was || (was.screen === now.screen && was.window === now.window));
    };
  }
  /** Someone went elsewhere or pressed Stop. What was still loading doesn't open any more, and its note goes away. */
  function leave() {
    latest++;
    if (typeof document !== "undefined") document.querySelector(".load-retry")?.remove();
  }
  /** Loads a group with a small "Opening…" note. Resolves to true when it is ready, and to false when it can't load. */
  function load(group, text = "Opening…", what = "") {
    return practiceLoader.busy(practiceLoader.loadGroup(group), what ? "Opening " + what + "…" : text, leave, what).then(
      () => true,
      /** Loading failed: note it for whoever is fixing things, and answer false. */
      error => {
        console.warn(error);
        return false;
      }
    );
  }
  /**
   * Loads a group and then runs `open`, if someone still wants it. Until then the screen stays as it is, with everything on it.
   * When it can't load, a note offers to try again, with the same thing to open. Gives false when it didn't open.
   * @param {string} group A group of src/loader.js.
   * @param {() => any} open What to do once it is here.
   * @param {{text?: string, again?: () => any}} [options] What the note says meanwhile, and what Try again does.
   */
  function bring(group, open, options = {}) {
    const wanted = pick(),
      what = named;
    if (practiceLoader.ready?.(group)) return open();
    /** Open it only if it is still wanted; if it couldn't load, offer to try again. */
    return load(group, options.text, what?.label).then(ok => {
      if (!wanted()) return false;
      if (ok) return open();
      api.offerRetry(what?.again || options.again || (() => bring(group, open, options)), what);
      return false;
    });
  }
  /**
   * A slow or lost connection: the page stays as it is, with a note and a way to try again (item 274). `what` is the picture that was
   * pressed. More help comes from offline-help.js: something else that is saved, or a newer version of the app (968 and 978).
   */
  function offerRetry(again, what) {
    document.querySelector(".load-retry")?.remove();
    const note = el("aside", undefined, "load-retry"),
      /** A button of the note: closes the note, then does what it says. */
      shut = run => () => {
        note.remove();
        run?.();
      },
      away = navigator.onLine === false,
      words = el(
        "p",
        (away
          ? "There is no internet, and " + (what?.label || "this") + " isn’t saved on this device yet."
          : (what?.label || "That") + " could not load.") + " Your place here is safe."
      );
    note.setAttribute("aria-label", "That could not load");
    note.append(words, button("Try again", shut(again), "vs-primary"), button("Not now", shut()));
    ([...document.querySelectorAll("dialog[open]")].pop() || document.body).append(note);
    note.querySelector("button").focus();
    announce(words.textContent);
    practiceLoader
      .loadGroup("offline")
      .then(() => note.isConnected && offlineHelp.more(note, words, what))
      .catch(() => {});
  }
  /** A stand-in for one function. The last tap counts, also when it is on the same button with something else to open. */
  function door(name, group) {
    /** Stands in for the real function until its group has loaded, then calls it with the same arguments. */
    const stand = (...args) =>
      bring(
        group,
        () => {
          const real = globalThis[name];
          return real === stand ? undefined : real(...args);
        },
        { again: () => stand(...args) }
      );
    return stand;
  }
  /** Puts a door for every big feature where its function will be, so calling one loads its group first. */
  function install() {
    // Each group, and each function in it.
    for (const [group, names] of Object.entries(groups)) for (const name of names) globalThis[name] = door(name, group);
  }
  const api = { groups, load, bring, pick, leave, opening, door, install, offerRetry };
  return api;
})();
if (typeof module === "object" && module.exports) module.exports = practiceDoors;

if (typeof window !== "undefined") {
  practiceDoors.install();
  // The practice partner is off until a supporter turns it on; the switch hides while setup is locked.
  const partner = practiceSettings.flag("practiceworld.ai-partner.v1", false);
  const tiles = [
    ["memory", "Memory match", "adjust", "lilac", () => openMemoryGame()],
    ["find", "Find it", "help", "sky", () => openFindGame()],
    ["route", "Bus route puzzle", "bus", "mint", () => openRouteGame()],
    ["sort", "Sort it", "box", "sun", () => openSortGame()],
    ["lemonade", "Lemonade stand", "water", "rose", () => openLemonadeStand()],
    ["chapters", "Story chapters", "book", "sky", () => openChapters()],
    ["event", "This week's town event", "town", "rose", () => openTownEvent()],
    ["album", "Photo album", "heart", "mint", () => openPhotoAlbum()],
    ["make-story", "Make a story", "pen", "lilac", () => openStoryMaker()],
    ["music-maker", "Beat maker", "sound", "rose", () => openMusicMaker()],
    ["my-apartment", "My apartment", "home", "sun", () => openApartment()],
    ["smoke-alarm", "The smoke alarm", "home", "sun", () => openSmokeAlarm()],
    ["street-walk", "Walk down Main Street", "town", "sky", () => openStreet()],
    ["cross-street", "Cross the street", "town", "sky", () => openCrossStreet()],
    ["ride-bus", "Ride the bus", "bus", "mint", () => openRideBus()],
    ["my-door", "Someone’s at my door", "home", "sun", () => openMyDoor()],
    ["interview-day", "The day of my interview", "note", "sky", () => openInterviewDay()],
    ["interview-ride", "My interview time changed", "bus", "mint", () => openInterviewRide()],
    ["should-answer", "Should I answer?", "phone", "sky", () => openShouldAnswer()],
    ["lost-phone", "Where is my phone?", "phone", "sky", () => openLostPhone()],
    ["share-screen", "Can they see my screen?", "phone", "sky", () => openShareScreen()],
    ["fair-day", "A day at the fair", "star", "gold", () => openFairDay()],
    ["dog-walk", "Walk the dog", "pet", "mint", () => openDogWalk()],
    ["camping", "A night of camping", "star", "lilac", () => openCamping()],
    ["karaoke", "Karaoke night", "music", "rose", () => openKaraoke()],
    ["fly-kite", "Fly a kite", "star", "sky", () => openFlyKite()],
    ["pool-day", "A day at the pool", "star", "mint", () => openPoolDay()],
    ["broken-talker", "My talker is broken", "help", "sky", () => openBrokenTalker()],
    ["let-me-try", "Let me try first", "yes", "sun", () => openLetMeTry()],
    ["other-helper", "I need a different helper", "heart", "lilac", () => openOtherHelper()],
    ["find-group", "I can’t find my group", "help", "mint", () => openFindGroup()],
    ["power-out", "The power went out", "help", "sky", () => openPowerOut()],
    ["lost-keys", "I lost my keys", "home", "rose", () => openLostKeys()],
    ["loud-work", "Too loud at work", "bag", "mint", () => openLoudWork()],
    ["my-ride", "Is this my ride?", "bus", "sky", () => openMyRide()],
    ["plan-meeting", "At my plan meeting", "note", "mint", () => openPlanMeeting()],
    ["elevator", "Take the elevator", "town", "lilac", () => openElevator()],
    ["laundromat", "At the laundromat", "water", "sky", () => openLaundryTrip()],
    ["check-in", "Check in for a visit", "heart", "rose", () => openCheckIn()],
    ["haircut", "A haircut my way", "heart", "rose", () => openHaircut()],
    ["pay-checkout", "At the checkout", "shop", "mint", () => openPayCheckout()],
    ["order-counter", "Order at the counter", "cafe", "sun", () => openOrder()],
    ["lend-money", "Can I borrow some money?", "bank", "mint", () => openLendMoney()],
    ["strange-call", "A strange call", "bank", "sky", () => openStrangeCall()],
    ["town-map", "Town map", "bus", "mint", () => openTownMap()],
    ["main-street", "Main Street", "town", "sun", () => openMainStreet()],
    ["paint", "Paint studio", "pen", "rose", () => openPaint()],
    ["fishing", "Lakeside fishing", "water", "sky", () => openFishing()],
    ["photo", "Photography walk", "note", "sky", () => openPhotographyWalk()],
    ["pet-room", "My pet", "pet", "mint", () => openMyPet()],
    ["art-studio", "Make a mosaic", "pen", "lilac", () => openMosaic()],
    ["garden-beds", "Potted plants", "calm", "mint", () => launchPractice("garden")],
    ["golf", "Miniature golf", "play", "mint", () => openMiniGolf()],
    ["bowling", "Go bowling", "bowling", "lilac", () => launchPractice("bowling")],
    ["comic", "Comic maker", "talk", "sun", () => openComicMaker()],
    ["scene-maker", "Picture maker", "town", "mint", () => openSceneMaker()],
    ["jigsaw", "Jigsaw puzzles", "adjust", "sky", () => openJigsaw()],
    ["words", "Word and picture games", "book", "mint", () => openWordGames()],
    ["together", "Play together", "heart", "lilac", () => openTogether()],
    ["my-garden", "My garden", "quiet", "mint", () => openMyGarden()],
    ["pet-school", "Pet school", "pet", "sun", () => openPetSchool()],
    ["pick-for-me", "Pick something for me", "yes", "lilac", () => openPickForMe()],
    ["surprise", "Today’s surprise", "play", "rose", () => openSurprise()],
    ["cook-along", "Cook it on screen", "cafe", "rose", () => openCookAlong()],
    ["phone-safety", "Phone and online, hands on", "play", "sky", () => openKits("phone")],
    ["my-people", "Living together and getting help", "heart", "mint", () => openKits("support")],
    ["my-choice", "My life, my choice", "yes", "rose", () => openKits("mylife")],
    ["practice-phone", "Practice phone", "play", "mint", () => openPracticePhone()],
    ["conversations", "Conversations", "talk", "sky", () => openConversation()],
    ["join-in", "Join a group", "talk", "sky", () => openJoinIn()],
    ["phone", "Phone calls", "help", "mint", () => openPhoneCalls()],
    ["video", "Video calls", "sound", "lilac", () => openVideoCall()],
    ["texting", "Texting", "note", "sun", () => openTexting()],
    ["social", "TownSquare (pretend social app)", "town", "rose", () => openSocialSim()],
    ["tone", "Tone of voice", "sound", "sky", () => openToneGame()],
    ["advocacy", "Speak-up cards", "yes", "mint", () => openAdvocacyCards()],
    ["talk-board", "Talk board", "talk", "sun", () => openTalkBoard()],
    [
      "ai-partner",
      "Practice partner",
      "talk",
      "lilac",
      /** The practice partner: opens it when a supporter has turned it on, otherwise practice conversations, and says why. */
      async () => {
        if (partner.get()) return openAIPartner();
        await openConversation();
        announce("The practice partner is off. A supporter can turn it on in Settings. Here are practice conversations instead.");
      }
    ],
    ["my-home", "Running my home", "home", "rose", () => openKits("home")],
    ["out-in-town", "Out in town", "bus", "sky", () => openKits("town")],
    ["people-feelings", "People and feelings", "heart", "lilac", () => openKits("people")],
    ["health-visits", "Health visits, my way", "heart", "mint", () => openKits("health")],
    ["recipes", "Recipes", "cafe", "sun", () => openRecipes()],
    ["chores", "Chore chart", "calendar", "mint", () => openChores()],
    ["grocery-trip", "Grocery trip", "shop", "sky", () => openGroceryTrip()],
    ["meds", "Pill organizer practice", "heart", "rose", () => openMedRoutine()],
    ["time", "Time skills", "time", "lilac", () => openTimeSkills()],
    ["money2", "Everyday money", "bag", "sun", () => openMoney2()],
    ["washer", "Washer settings", "box", "mint", () => openSortGame("washer")],
    ["body-map", "Show where it hurts", "heart", "rose", () => openBodyMap()],
    ["health-cards", "My health cards", "note", "sky", () => openHealthCards()],
    ["calm-plan", "My calm plan", "calm", "mint", () => openCalmPlan()],
    ["movement", "Move my way", "play", "sun", () => openMovement()],
    ["wind-down", "Winding down", "quiet", "lilac", () => openWindDown()],
    ["food-labels", "Read a food label", "shop", "mint", () => openFoodLabels()],
    ["place-sounds", "The sound of each place", "sound", "sky", () => openPlaceSounds()],
    ["decide", "Help me decide", "help", "sky", () => openDecide()],
    ["voting", "Voting practice", "yes", "mint", () => openVoting()],
    ["letters", "Write a letter", "pen", "sun", () => openLetterBuilder()],
    ["home-choice", "Choosing where I live", "home", "rose", () => openHomeChoice()],
    ["celebrate", "What I celebrate", "town", "lilac", () => openCelebrations()],
    ["job-tasks", "Hands-on job tasks", "box", "sun", () => openJobTasks()],
    ["work-hands-on", "Work and money, hands on", "bag", "sun", () => openKits("work")],
    ["skills-tried", "Skills I’ve tried", "yes", "sky", () => openSkillsTried()],
    ["careers", "Career explorer", "bag", "sky", () => openCareers()],
    ["resume", "My resume", "note", "mint", () => openResume()],
    ["application", "Job application", "pen", "sun", () => openJobApplication()],
    ["workday", "A full workday", "calendar", "lilac", () => openWorkday()],
    ["work-week", "A whole work week", "calendar", "sky", () => openWorkWeek()],
    ["pay-basics", "My pay, step by step", "bank", "mint", () => openPayBasics()],
    ["job-site", "Apply for a job online", "help", "rose", () => openJobSite()],
    ["job-shadow", "Follow a day at work", "town", "sun", () => openJobShadow()],
    ["small-business", "My market stall", "shop", "mint", () => openSmallBusiness()],
    ["first-shift", "Start my shift", "bag", "mint", () => openFirstShift()],
    ["call-work", "I can’t come in today", "talk", "sky", () => openCallWork()],
    ["work-supports", "What helps me at work", "adjust", "mint", () => openWorkSupports()],
    ["benefits", "Work and benefits basics", "bank", "rose", () => openBenefits()]
  ];
  // Which function each picture opens tells which files it needs (offline-kit.js).
  practiceDoors.tiles = tiles;
  // Add every tile to the play corner.
  for (const [id, label, icon, tone, open] of tiles) playCorner.register({ id, label, icon, tone, open });
  const help = practiceSettings.choice("practiceworld.story-help.v1", "own", ["help", "own", "real"]);
  practiceSettings.register({
    id: "story-help",
    label: "Help in stories",
    type: "select",
    options: [
      ["help", "With help"],
      ["own", "On my own"],
      ["real", "Like real life"]
    ],
    get: help.get,
    set: help.set
  });
  practiceSettings.register({
    id: "ai-partner",
    label: "Computer practice partner (supporter setting)",
    type: "toggle",
    lockable: true,
    get: partner.get,
    set: partner.set
  });
  // Someone in a town place can mention a finished story (town-memory.js).
  const remember = practiceSettings.flag("practiceworld.town-memory.v1", true);
  practiceSettings.register({
    id: "town-memory",
    label: "People in town remember my stories",
    type: "toggle",
    get: remember.get,
    set: remember.set
  });
  practiceSettings.register({ id: "look-preview", label: "Try a look before keeping it", type: "action", run: () => openLookPreview() });
  practiceSettings.register({ id: "my-tiles", label: "My favorites, first on Home", type: "action", run: () => openMyTiles() });
  practiceSettings.register({ id: "sound-check", label: "Check the voice", type: "action", run: () => openSoundCheck() });
  // For one hand: Close and the two helpers are at the end of each window, too (item 262).
  const reach = practiceSettings.flag("practiceworld.one-hand.v1", false);
  practiceSettings.register({
    id: "one-hand",
    label: "Close, talk board and quiet space at the bottom of each window, too",
    type: "toggle",
    group: practiceSettings.READING,
    get: reach.get,
    set: reach.set
  });
  const idea = practiceSettings.flag("practiceworld.daily-idea.v1", true);
  practiceSettings.register({
    id: "daily-idea",
    label: "An idea for today on Home, under See more",
    type: "toggle",
    get: idea.get,
    set: idea.set
  });
  const actions = [
    ["tour", "Show me around", () => openTour()],
    ["setup", "Run the setup questions again", () => openSetupWizard()],
    ["job-coach", "Job coach mode", () => openJobCoach()],
    ["goals", "My goals", () => openGoals()],
    ["supporter-corner", "For supporters: tips and plans", () => openSupporterCorner()],
    ["supporter", "Supporter view", () => openSupporterView()],
    ["account", "Account (optional)", () => openAccount()]
  ];
  // Add every action to Settings.
  for (const [id, label, run] of actions) practiceSettings.register({ id, label, type: "action", run });
  practiceSettings.register({
    id: "share-setup",
    label: "Set up another device",
    type: "action",
    lockable: true,
    run: () => openShareSetup()
  });
  // Someone who is signed in, or coming back from a sign-in link, needs the account files now.
  if (globalThis.practiceAccount && (accountKit.authReturn() || practiceAccount.hasSaved())) practiceDoors.load("account");
}
