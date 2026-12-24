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
    leisure: ["openLeisure"],
    stickerBook: ["openStickerBook"],
    comfort: ["openLookPreview", "openSoundCheck", "openMyTiles"],
    depth: ["openScenarioFollowup"],
    storyMaker: ["openStoryMaker", "openSharedStory"],
    phone: ["openPracticePhone"],
    jobTasks: ["openJobTasks"],
    snacks: ["openCafePlay", "openMarketPlay"],
    health: ["openBodyMap", "openHealthCards", "openFoodLabels", "openCalmPlan", "openWindDown"],
    movement: ["openMovement"],
    apartment: ["openApartment"],
    placeSounds: ["openPlaceSounds"],
    paintStudio: ["openPaint"],
    fishing: ["openFishing"],
    miniGolf: ["openMiniGolf"],
    bowling: ["openBowling"],
    photography: ["openPhotographyWalk"],
    myPet: ["openMyPet"],
    mosaicTable: ["openMosaic"],
    pottedPlants: ["openPottedPlants"],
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
    living: ["openRecipes", "openChores", "openGroceryTrip", "openMedRoutine", "openTimeSkills", "openMoney2"],
    supporter: ["openGoals", "openSupporterView"],
    supporterCorner: ["openSupporterCorner"],
    work: ["openCareers", "openResume", "openJobApplication", "openWorkday", "openBenefits", "openJobCoach"],
    workMore: ["openWorkWeek", "openPayBasics", "openJobSite", "openJobShadow"],
    business: ["openSmallBusiness"],
    interview: ["openInterviewStudio"],
    travel: ["openTravelTraining"],
    practice: ["openMoneyPractice", "openMyMeeting", "openFeelingsPractice"],
    setup: ["openBackup", "openSavedThings", "openShareSetup", "openSharedSetup", "openSetupWizard"],
    tour: ["openTour"],
    visit: ["openVisit"],
    account: ["openAccount"],
    search: ["openSearch"],
    switchKeyboard: ["openSwitchKeyboard"]
  });
  /** Loads a group with a small "Opening…" note, and says so if it can't. Resolves to true when it is ready. */
  function load(group) {
    return practiceLoader.busy(practiceLoader.loadGroup(group), "Opening…").then(
      () => true,
      error => {
        console.warn(error);
        announce("That could not load. Check your internet and try again.");
        return false;
      }
    );
  }
  /** A slow or lost connection: the page stays as it is, with a note and a way to try again (item 274). */
  function offerRetry(again) {
    document.querySelector(".load-retry")?.remove();
    const note = el("aside", undefined, "load-retry"),
      shut = run => () => {
        note.remove();
        run?.();
      };
    note.setAttribute("aria-label", "That could not load");
    note.append(
      el("p", "That could not load. Your place here is safe."),
      button("Try again", shut(again), "vs-primary"),
      button("Not now", shut())
    );
    ([...document.querySelectorAll("dialog[open]")].pop() || document.body).append(note);
    note.querySelector("button").focus();
  }
  /** A stand-in for one function. A second tap while it is loading does nothing. */
  function door(name, group) {
    let opening = null;
    const stand = (...args) =>
      (opening ||= load(group).then(ok => {
        opening = null;
        if (!ok) api.offerRetry(() => stand(...args));
        const real = globalThis[name];
        return ok && real !== stand ? real(...args) : undefined;
      }));
    return stand;
  }
  function install() {
    for (const [group, names] of Object.entries(groups)) for (const name of names) globalThis[name] = door(name, group);
  }
  const api = { groups, load, door, install, offerRetry };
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
    ["street-walk", "Walk down Main Street", "town", "sky", () => openStreet()],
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
    ["work-supports", "What helps me at work", "adjust", "mint", () => openWorkSupports()],
    ["benefits", "Work and benefits basics", "bank", "rose", () => openBenefits()]
  ];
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
