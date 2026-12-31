/** On-demand script loading. Heavy files (recorded voices, staff translations) load only when a screen needs them,
 * from the jsDelivr CDN for this exact commit when known, with the same site as the fallback. Features come from this site. */
const practiceLoader = (() => {
  "use strict";
  const REPO = "spgilm/PracticeWorld";
  // Files kept out of index.html on purpose. tests/maintenance-structure.test.js reads this list.
  const lazy = {
    dialogue: [
      ...Array.from({ length: 8 }, (_, i) => "src/dialogue-clips-" + i + ".js"),
      ...Array.from({ length: 4 }, (_, i) => "src/dialogue-extra-" + i + ".js")
    ],
    staffLanguage: [
      "src/staff-lang-rules.js",
      "src/staff-lang-courses-a.js",
      "src/staff-lang-courses-b.js",
      "src/staff-lang-courses-c.js",
      "src/staff-lang-courses-d.js",
      "src/staff-lang-walk.js",
      "src/staff-lang-talks.js",
      "src/staff-lang-support.js",
      "src/staff-lang-life.js",
      "src/staff-lang-care.js",
      "src/staff-lang-branches.js",
      "src/staff-lang-practice.js",
      "src/staff-lang-tools.js",
      "src/staff-lang-shifts.js",
      "src/staff-lang-glossary.js",
      "src/staff-lang-ethics.js",
      "src/staff-lang-dsp.js"
    ],
    qr: ["src/qrcode-vendor.js"],
    // The town to walk in, cooking, daily skills, practice talks, the older staff scenarios and the Communication Lab.
    townWalk: [
      "src/character.js",
      "src/life.js",
      "src/explore.js",
      "src/spatial.js",
      "src/roomplay.js",
      "src/roomview.js",
      "src/contextplay.js",
      "src/sceneplay.js",
      "src/followup.js",
      "src/skillplay.js",
      "src/skillroom.js",
      "src/learner-dialogue.js",
      "src/dailyart.js",
      "src/ui-workplace.js",
      "src/ui-life.js",
      "src/ui-roomview.js",
      "src/ui-explore.js",
      "src/ui-skills.js",
      "src/ui-followup.js",
      "src/ui-downtown.js",
      "src/ui-learner.js",
      "src/ui-legacy.js"
    ],
    adventures: ["src/adventures.js", "src/ui-adventure.js"],
    leisure: ["src/town-leisure.js", "src/ui-leisure.js"],
    personalRooms: ["src/ui-personal.js"],
    // The town bus, writing a melody, the wardrobe and the gallery.
    hobbyRooms: ["src/ui-hobby-rooms.js"],
    stickerBook: ["src/ui-sticker-book.js"],
    avatarStudio: ["src/ui-avatar-studio.js"],
    comfort: ["src/ui-comfort.js"],
    // The finer choices for a switch, eye gaze, touch and keys, and the list of keyboard shortcuts.
    steadyHelp: ["src/ui-steady-help.js"],
    // Choices that are close together, shown bigger first. Only for someone who turned it on.
    magnify: ["src/magnify.js"],
    // Hear a paper or a table one row at a time.
    rowReader: ["src/row-reader.js"],
    // Big features. The first load holds only their doors (src/doors.js); the rest arrives when a door opens (item 194).
    // Where an activity's picture is in the menu, and the way to it one press at a time.
    way: ["src/way-finder.js", "src/ui-way-finder.js"],
    search: [
      "src/search-index.js",
      "src/search-help.js",
      "src/search-list.js",
      "src/search-moments.js",
      "src/ui-search-help.js",
      "src/ui-search.js"
    ],
    searchPeople: ["src/search-people.js"],
    pageHelp: ["src/page-help.js", "src/ui-page-help.js"],
    linkCode: ["src/link-code.js"],
    switchKeyboard: ["src/switch-keyboard.js", "src/ui-switch-keyboard.js"],
    storyMaker: ["src/story-maker.js", "src/ui-story-maker.js"],
    phone: [
      "src/practice-phone.js",
      "src/scam-check.js",
      "src/sign-in-practice.js",
      "src/fix-it.js",
      "src/online-shop.js",
      "src/pay-list.js",
      "src/bank-app.js",
      "src/ai-smarts.js",
      "src/sharing-circles.js",
      "src/phone-changes.js",
      "src/ui-phone-changes.js",
      "src/ui-phone-apps.js",
      "src/ui-practice-phone.js"
    ],
    jobTasks: ["src/job-tasks.js", "src/ui-job-tasks.js"],
    snacks: ["src/cafe-play.js", "src/market-play.js", "src/ui-cafe-play.js", "src/ui-market-play.js"],
    musicMaker: ["src/music-maker.js", "src/ui-music-maker.js"],
    health: ["src/body-map.js", "src/health-cards.js", "src/food-labels.js", "src/calm-plan.js", "src/ui-health.js"],
    picks: ["src/ui-pick-row.js"],
    paint: ["src/paint.js"],
    hobbyBase: ["src/hobby-rules.js", "src/ui-hobby-play.js"],
    // Words that light up as they are read, for stories and the steps of My day.
    readAlong: ["src/read-highlight.js"],
    // More ways to listen in a trip: bit by bit, with no sound, slower, or only what changed.
    listenWays: ["src/listen-ways.js"],
    // Hear an answer before it is picked. Only for someone who turned it on.
    hearFirst: ["src/hear-first.js"],
    fishing: ["src/fish-look.js", "src/ui-fishing.js"],
    miniGolf: ["src/golf-ways.js", "src/ui-golf.js"],
    bowling: ["src/bowling-ways.js", "src/ui-bowling.js"],
    photography: ["src/photo-walk.js", "src/ui-photo-walk.js"],
    myPet: ["src/ui-my-pet.js"],
    petTogether: ["src/pet-together.js", "src/ui-pet-together.js"],
    mosaic: ["src/mosaic.js"],
    mosaicTable: ["src/ui-mosaic.js"],
    pottedPlants: ["src/potted-plants.js", "src/ui-potted-plants.js"],
    crossStreet: ["src/cross-street.js", "src/ui-cross-street.js"],
    rideBus: ["src/ride-bus.js", "src/ui-ride-bus.js"],
    myDoor: ["src/at-my-door.js", "src/ui-at-my-door.js"],
    tripArt: ["src/trip-art.js"],
    interviewRide: ["src/interview-ride.js", "src/ui-interview-ride.js"],
    interviewDay: ["src/interview-day.js", "src/ui-interview-day.js"],
    planMeeting: ["src/plan-meeting.js", "src/ui-plan-meeting.js"],
    myRide: ["src/my-ride.js", "src/ui-my-ride.js"],
    loudWork: ["src/loud-work.js", "src/ui-loud-work.js"],
    shouldAnswer: ["src/should-answer.js", "src/ui-should-answer.js"],
    lostPhone: ["src/lost-phone.js", "src/ui-lost-phone.js"],
    shareScreen: ["src/share-screen.js", "src/ui-share-screen.js"],
    fairDay: ["src/fair-day.js", "src/ui-fair-day.js"],
    dogWalk: ["src/dog-walk.js", "src/ui-dog-walk.js"],
    karaoke: ["src/karaoke.js", "src/ui-karaoke.js"],
    flyKite: ["src/fly-kite.js", "src/ui-fly-kite.js"],
    powerOut: ["src/power-out.js", "src/ui-power-out.js"],
    poolDay: ["src/pool-day.js", "src/ui-pool-day.js"],
    lostKeys: ["src/lost-keys.js", "src/ui-lost-keys.js"],
    camping: ["src/camping.js", "src/ui-camping.js"],
    letMeTry: ["src/let-me-try.js", "src/ui-let-me-try.js"],
    otherHelper: ["src/other-helper.js", "src/ui-other-helper.js"],
    findGroup: ["src/find-group.js", "src/ui-find-group.js"],
    brokenTalker: ["src/broken-talker.js", "src/ui-broken-talker.js"],
    elevator: ["src/elevator.js", "src/ui-elevator.js"],
    laundryTrip: ["src/laundry-trip.js", "src/ui-laundry-trip.js"],
    lendMoney: ["src/lend-money.js", "src/ui-lend-money.js"],
    strangeCall: ["src/strange-call.js", "src/ui-strange-call.js"],
    haircut: ["src/haircut.js", "src/ui-haircut.js"],
    smokeAlarm: ["src/smoke-alarm.js", "src/ui-smoke-alarm.js"],
    orderCounter: ["src/order-counter.js", "src/ui-order-counter.js"],
    callWork: ["src/call-work.js", "src/ui-call-work.js"],
    joinIn: ["src/join-in.js", "src/ui-join-in.js"],
    firstShift: ["src/first-shift.js", "src/ui-first-shift.js"],
    checkIn: ["src/check-in.js", "src/ui-check-in.js"],
    payCheckout: ["src/pay-checkout.js", "src/ui-pay-checkout.js"],
    paintStudio: ["src/ui-paint.js"],
    jigsaw: ["src/jigsaw.js", "src/ui-jigsaw.js"],
    words: ["src/word-games.js", "src/ui-word-games.js"],
    together: ["src/together.js", "src/ui-together-games.js", "src/ui-together.js"],
    cookAlong: ["src/cook-along.js", "src/ui-cook-along.js"],
    garden: ["src/garden.js", "src/ui-garden.js"],
    comic: ["src/comic.js", "src/ui-comic.js"],
    sceneMaker: ["src/scene-maker.js", "src/ui-scene-maker.js"],
    surprise: ["src/daily-surprise.js", "src/ui-surprise.js"],
    petSchool: ["src/pet-school.js", "src/ui-pet-school.js"],
    placeSounds: ["src/place-sounds.js", "src/ui-place-sounds.js"],
    apartment: ["src/apartment.js", "src/ui-apartment.js"],
    townArt: ["src/town-art.js"],
    street: [
      "src/street.js",
      "src/street-art.js",
      "src/town-people.js",
      "src/weather.js",
      "src/town-map.js",
      "src/ride-booking.js",
      "src/ui-street.js",
      "src/ui-town-map.js"
    ],
    rights: ["src/voting.js", "src/decide.js", "src/home-choice.js", "src/letter-builder.js", "src/work-supports.js", "src/ui-rights.js"],
    kits: [
      "src/kit.js",
      "src/kits-home.js",
      "src/kits-town.js",
      "src/kits-people.js",
      "src/kits-health.js",
      "src/kits-work.js",
      "src/kits-phone.js",
      "src/kits-support.js",
      "src/kits-choice.js",
      "src/kit-areas.js",
      "src/ui-kit-kinds.js",
      "src/ui-kits.js"
    ],
    skillsTried: ["src/skills-tried.js", "src/ui-skills-tried.js"],
    celebrations: ["src/celebrations.js", "src/ui-celebrations.js"],
    movement: ["src/movement.js", "src/ui-movement.js"],
    quiet: ["src/quiet-space.js", "src/ui-quiet-space.js"],
    memoryPage: ["src/ui-memory-page.js"],
    // Stories and talks with choices: the engine that runs them, and how they are written.
    storyPaths: ["src/engine.js", "src/story-paths.js"],
    depth: ["src/scenario-depth.js", "src/ui-scenario-depth.js"],
    player: [
      "src/story-voice.js",
      "src/story-levels.js",
      "src/say-it.js",
      "src/ui-say-it.js",
      "src/story-extras.js",
      "src/acting.js",
      "src/story-map.js",
      "src/story-places.js",
      "src/my-stories.js",
      "src/ui-story-player.js"
    ],
    resume: ["src/resume.js", "src/job-application.js"],
    stories: [
      "src/story-deep.js",
      "src/story-paths-life.js",
      "src/story-paths-places.js",
      "src/story-paths-work.js",
      "src/story-paths-jobs.js",
      "src/story-paths-care.js",
      "src/story-paths-more.js",
      "src/story-looks.js",
      "src/stories-online.js",
      "src/stories-health.js",
      "src/stories-people.js",
      "src/stories-jobs.js",
      "src/stories-town.js",
      "src/stories-understood.js",
      "src/stories-living.js",
      "src/stories-outings.js",
      "src/stories-together.js",
      "src/stories-care.js",
      "src/stories-working.js",
      "src/stories-digital.js",
      "src/stories-years.js",
      "src/stories-support.js",
      "src/stories-messages.js",
      "src/stories-morejobs.js",
      "src/stories-choices.js",
      "src/job-community.js",
      // The published site has an index in place of the files above, and one file for each group (scripts/story-packs.js).
      "src/story-packs.js",
      "src/ui-job-community.js"
    ],
    conversations: ["src/story-paths-phone.js", "src/convo.js"],
    lessons: [
      "src/lessons.js",
      "src/practice-paths.js",
      "src/role-practice.js",
      "src/student-situations.js",
      "src/practice-tools.js",
      "src/ui-practice-scene.js",
      "src/ui-lessons.js"
    ],
    games: [
      "src/game-memory.js",
      "src/game-find.js",
      "src/game-route.js",
      "src/game-sort.js",
      "src/ui-sort-board.js",
      "src/lemonade.js",
      "src/ui-games.js"
    ],
    chapters: [
      "src/town-event-stories.js",
      "src/town-event-ways.js",
      "src/story-paths-chapters.js",
      "src/chapters-more.js",
      "src/chapters-home.js",
      "src/chapters.js",
      "src/ui-chapters.js"
    ],
    mainStreet: ["src/town-memory.js", "src/ui-main-street.js"],
    talk: [
      "src/phone-sims.js",
      "src/ai-partner.js",
      "src/advocacy-cards.js",
      "src/tone.js",
      "src/mixups.js",
      "src/ui-mixups.js",
      "src/ui-talk.js"
    ],
    tools: ["src/my-tools.js", "src/ui-my-tools.js"],
    living: [
      "src/recipes.js",
      "src/money2.js",
      "src/chores.js",
      "src/grocery-trip.js",
      "src/med-routine.js",
      "src/time-skills.js",
      "src/ui-living.js"
    ],
    supporter: ["src/goals.js", "src/ui-supporter.js"],
    supporterCorner: ["src/supporter-tips.js", "src/ui-supporter-corner.js"],
    work: ["src/careers.js", "src/job-shadow.js", "src/benefits.js", "src/workday-sim.js", "src/job-coach.js", "src/ui-work.js"],
    workMore: ["src/work-week.js", "src/pay-basics.js", "src/job-site.js", "src/ui-work-more.js"],
    business: ["src/small-business.js", "src/ui-small-business.js"],
    interview: ["src/interview-studio.js", "src/interview.js", "src/ui-interview.js"],
    travelRoutes: ["src/travel.js"],
    travel: ["src/ui-travel.js"],
    practice: ["src/money.js", "src/ui-money.js", "src/meeting.js", "src/ui-meeting.js", "src/feelings.js", "src/ui-feelings.js"],
    stepVideo: ["src/video-store.js", "src/ui-step-video.js"],
    // What My day needs once it is open: changes for today, the editing tools and help with a step. dayPlan is made last.
    dayPlan: ["src/day-changes.js", "src/ui-day-edit.js", "src/ui-day-steps.js", "src/ui-day-changes.js"],
    staffNotes: ["src/staff-notes.js", "src/ui-staff-notes.js"],
    // Who's playing, what is saved here, and backups: the windows about whose things are whose.
    players: ["src/profile-tools.js", "src/ui-profiles.js"],
    saves: [
      "src/backup.js",
      "src/backup-check.js",
      "src/ui-backup.js",
      "src/saved-things.js",
      "src/saved-more.js",
      "src/ui-saved-things.js"
    ],
    setup: ["src/share-setup.js", "src/ui-share-setup.js", "src/setup-wizard.js", "src/ui-setup-wizard.js"],
    tour: ["src/tour.js", "src/ui-tour.js"],
    // The words of the "How it's built" notes. They load when someone turns the notes on, or takes the visit.
    buildNotes: ["src/build-notes.js"],
    visit: ["src/visit.js", "src/ui-visit.js"],
    account: ["src/ui-account.js"],
    demo: ["src/demo-data.js"],
    // The Staff academy: courses, shifts, notes, glossary and records. Most visits never open it (item 95).
    academy: [
      "src/refresher.js",
      "src/academy-link.js",
      "src/staff-courses-more.js",
      "src/staff-courses-life.js",
      "src/staff-courses-care.js",
      "src/staff-branches.js",
      "src/staff-academy.js",
      "src/ethics-code.js",
      "src/states/index.js",
      "src/doc-coach.js",
      "src/shift-sim.js",
      "src/practice-record.js",
      "src/course-scenes.js",
      "src/glossary.js",
      "src/ui-glossary.js",
      "src/team-dashboard.js",
      "src/ui-team-dashboard.js",
      "src/ui-ethics.js",
      "src/learning-paths.js",
      "src/staff-talks-more.js",
      "src/staff-talks.js",
      "src/observe.js",
      "src/teaching-plan.js",
      "src/team-plan.js",
      "src/staff-desk.js",
      "src/source-register.js",
      "src/ui-staff-practice.js",
      "src/ui-staff-desk.js",
      "src/ui-learning-paths.js",
      "src/walk-first.js",
      "src/ui-staff-academy.js",
      "src/ui-staff-tools.js"
    ],
    // Where each story line starts in its recording (item 93). Made by scripts/story-voices.js.
    storyVoice: ["src/story-voice-index.js"],
    // Sync loads only once someone is signed in (item 82).
    sync: ["src/sync.js", "src/photo-sync.js"],
    // Help for when the connection drops. sw.js saves it with the first files, so it is there when it is needed.
    offline: ["src/offline-kit.js", "src/offline-help.js", "src/ui-offline-window.js"]
  };
  /** Groups whose code uses another group's data. Those load first. */
  const needs = {
    townWalk: ["storyPaths"],
    player: ["storyPaths", "readAlong"],
    dayPlan: ["readAlong"],
    depth: ["storyPaths"],
    stories: ["resume", "player", "townArt", "storyPaths"],
    chapters: ["player", "townArt", "storyPaths", "picks"],
    storyMaker: ["player", "linkCode"],
    phone: ["games", "talk"],
    jobTasks: ["games", "townArt"],
    movement: ["musicMaker"],
    visit: ["buildNotes"],
    musicMaker: ["picks"],
    apartment: ["picks", "paint"],
    paintStudio: ["picks", "paint"],
    fishing: ["hobbyBase", "picks"],
    miniGolf: ["hobbyBase", "picks"],
    bowling: ["hobbyBase", "picks"],
    photography: ["hobbyBase"],
    myPet: ["hobbyBase"],
    petTogether: ["hobbyBase", "picks"],
    mosaicTable: ["hobbyBase", "mosaic"],
    pottedPlants: ["hobbyBase", "picks"],
    games: ["picks"],
    crossStreet: ["hobbyBase"],
    myDoor: ["hobbyBase"],
    interviewRide: ["hobbyBase", "tripArt"],
    interviewDay: ["hobbyBase", "tripArt"],
    planMeeting: ["hobbyBase", "tripArt"],
    myRide: ["hobbyBase", "tripArt"],
    loudWork: ["hobbyBase", "tripArt", "townArt"],
    shouldAnswer: ["hobbyBase", "tripArt"],
    lostPhone: ["hobbyBase", "tripArt"],
    shareScreen: ["hobbyBase", "tripArt"],
    fairDay: ["hobbyBase", "tripArt"],
    dogWalk: ["hobbyBase", "tripArt"],
    karaoke: ["hobbyBase", "tripArt"],
    flyKite: ["hobbyBase", "tripArt"],
    powerOut: ["hobbyBase", "tripArt"],
    poolDay: ["hobbyBase", "tripArt"],
    lostKeys: ["hobbyBase", "tripArt"],
    camping: ["hobbyBase", "tripArt"],
    letMeTry: ["hobbyBase", "tripArt"],
    otherHelper: ["hobbyBase", "tripArt"],
    findGroup: ["hobbyBase", "tripArt"],
    brokenTalker: ["hobbyBase", "tripArt"],
    elevator: ["hobbyBase", "tripArt"],
    laundryTrip: ["hobbyBase"],
    lendMoney: ["hobbyBase", "tripArt"],
    strangeCall: ["hobbyBase"],
    haircut: ["hobbyBase"],
    smokeAlarm: ["hobbyBase"],
    orderCounter: ["hobbyBase"],
    callWork: ["hobbyBase", "townArt"],
    joinIn: ["hobbyBase"],
    firstShift: ["hobbyBase", "townArt"],
    checkIn: ["hobbyBase", "tripArt"],
    payCheckout: ["hobbyBase"],
    rideBus: ["hobbyBase", "tripArt", "townArt", "travelRoutes"],
    jigsaw: ["picks", "townArt"],
    search: ["picks", "way"],
    pageHelp: ["picks"],
    words: ["picks"],
    together: ["picks"],
    garden: ["picks"],
    cookAlong: ["living"],
    comic: ["picks", "linkCode"],
    sceneMaker: ["picks", "comic"],
    placeSounds: ["picks", "townArt"],
    street: ["placeSounds", "games", "picks", "stories", "mainStreet"],
    health: ["picks"],
    rights: ["picks", "games", "townArt", "travelRoutes"],
    kits: ["picks", "games", "townArt", "rowReader"],
    practice: ["rowReader"],
    steadyHelp: ["picks"],
    skillsTried: ["stories"],
    celebrations: ["picks"],
    lessons: ["conversations", "storyPaths"],
    conversations: ["storyPaths"],
    academy: ["storyPaths"],
    talk: ["conversations", "player", "townArt"],
    mainStreet: ["placeSounds", "stories", "chapters"],
    living: ["talk", "tools", "games"],
    supporter: ["stories", "chapters"],
    supporterCorner: ["supporter", "stories"],
    setup: ["saves"],
    work: ["picks", "stories", "resume", "supporter"],
    workMore: ["work", "practice"],
    business: ["picks"],
    interview: ["picks"],
    travel: ["stories", "travelRoutes"],
    demo: ["tools", "interview", "practice"]
  };
  /** A group and everything it needs, in loading order, each once. */
  function order(name, list = []) {
    // First add, in order, every group this one needs that isn't in the list yet.
    for (const other of needs[name] || []) if (!list.includes(other)) order(other, list);
    if (!list.includes(name)) list.push(name);
    return list;
  }
  const pending = new Map(),
    warmed = new Set();
  // After this long the note says that it is slow, and after this long a file counts as lost.
  const SLOW = 8000,
    LOST = 60000;
  // The build joins each group into one file (scripts/bundle.js) and lists the names in build-info.js.
  const bundled = name => Array.isArray(globalThis.practiceBuild?.bundles) && globalThis.practiceBuild.bundles.includes(name);
  const bundlePath = name => "src/bundles/" + name + ".js";
  /** The commit the published site was built from, when it is a real one, or null. */
  const commit = () => {
    const c = globalThis.practiceBuild?.commit;
    return typeof c === "string" && /^[0-9a-f]{7,40}$/.test(c) ? c : null;
  };
  /**
   * Where a repository file is served from.
   * @param {string} path Repository-relative path such as "src/dialogue-clips-0.js".
   * @param {{cdn?:boolean}} [options] Use the CDN when a commit is known (default true).
   * @returns {string}
   */
  function assetUrl(path, options = {}) {
    const clean = String(path).replace(/^\/+/, "");
    const c = commit();
    return options.cdn !== false && c ? "https://cdn.jsdelivr.net/gh/" + REPO + "@" + c + "/" + clean : clean;
  }
  /**
   * Runs one script file. A file that was asked for early (warm) and failed then would fail again right away, because the
   * browser hands back that first answer. So such a file gets a second try, which really goes to the network.
   */
  function inject(src) {
    const early = warmed.delete(src);
    /** Adds a script tag and waits for it to run, giving up if it takes too long. */
    return new Promise((resolve, reject) => {
      const s = document.createElement("script"),
        // A connection can hang without ever saying no.
        timer = setTimeout(() => {
          s.remove();
          reject(Object.assign(new Error("Waited too long for " + src), { slow: true }));
        }, LOST);
      s.src = src;
      s.async = true;
      /** The script ran: the wait is over. */
      s.onload = () => {
        clearTimeout(timer);
        resolve();
      };
      /** The script failed. One fetched early may have gone stale, so try once more; otherwise give up. */
      s.onerror = () => {
        clearTimeout(timer);
        s.remove();
        if (early) inject(src).then(resolve, reject);
        else reject(new Error("Could not load " + src));
      };
      document.head.append(s);
    });
  }
  /**
   * Load a classic script once. Tries the CDN, then the same site.
   * @param {string} path Repository-relative path.
   * @param {{cdn?:boolean}} [options] False for a file that only the build makes, because the CDN has the repository.
   * @returns {Promise<void>}
   */
  function loadScript(path, options = {}) {
    if (pending.has(path)) return pending.get(path);
    const cdn = assetUrl(path, options),
      local = assetUrl(path, { cdn: false });
    const job = inject(cdn).catch(() => (cdn === local ? Promise.reject(new Error("Could not load " + path)) : inject(local)));
    pending.set(
      path,
      /** A file that failed can be asked for again later. */
      job.catch(error => {
        pending.delete(path);
        throw error;
      })
    );
    return pending.get(path);
  }
  /** Load several scripts in order. */
  const loadAll = paths => paths.reduce((chain, p) => chain.then(() => loadScript(p)), Promise.resolve());
  /** Start downloading files early without running them, so opening them later is quick. */
  function warm(paths, options = {}) {
    // For each file not fetched yet, add a preload link, so the browser downloads it without running it.
    for (const path of paths) {
      const href = assetUrl(path, options);
      if (pending.has(path) || warmed.has(href)) continue;
      warmed.add(href);
      const link = document.createElement("link");
      link.rel = "preload";
      link.as = "script";
      link.href = href;
      document.head.append(link);
    }
  }
  const groups = new Map(),
    here = new Set();
  /** One group on its own: the joined file from this site, or its separate files if that fails. */
  function loadOne(name) {
    if (!groups.has(name)) {
      /** Load the group's separate files instead, unless the connection is gone or too slow to make that worth it. */
      const separate = error => {
        // Many small files don't help someone without internet, or with very little of it. They help when only the joined file is missing.
        if (error && (error.slow || globalThis.navigator?.onLine === false)) throw error;
        warm(lazy[name]);
        return loadAll(lazy[name]);
      };
      // After a drop halfway, some of the separate files may have run. Running them again in the joined file would stop it.
      const partly = lazy[name].some(path => pending.has(path));
      /** Load the joined file. When it has run, mark each of its files as loaded too. */
      const job =
        bundled(name) && !partly
          ? inject(bundlePath(name)).then(() => {
              // Every file in the group is now there.
              for (const path of lazy[name]) pending.set(path, Promise.resolve());
            }, separate)
          : separate();
      groups.set(
        name,
        job.then(
          () => void here.add(name),
          /** A group that failed can be tried again later. */
          error => {
            groups.delete(name);
            throw error;
          }
        )
      );
    }
    return groups.get(name);
  }
  /** Load a named group and what it needs: all downloads start at once, then run in order. */
  const loadGroup = name => {
    warmGroup(name);
    return order(name).reduce((chain, n) => chain.then(() => loadOne(n)), Promise.resolve());
  };
  /** Start downloading a group early, without running it. */
  function warmGroup(name) {
    // Preload each group this one needs, the joined file when there is one.
    for (const n of order(name))
      if (!groups.has(n)) {
        if (bundled(n)) warm([bundlePath(n)], { cdn: false });
        else warm(lazy[n]);
      }
  }
  /**
   * Shows a small "Opening…" note when a job takes longer than a moment. Returns the same promise.
   * @param {Promise} job What someone waits for.
   * @param {string} text What the note says.
   * @param {() => void} [stop] What Stop does. With it, the note has a Stop button, and nothing opens or complains later.
   * @param {string} [what] The name of what opens, for a long wait.
   */
  function busy(job, text, stop, what = "") {
    let note = null,
      slow = 0;
    const from = globalThis.document?.activeElement,
      /** After a third of a second, show the Opening note; after longer, say the internet is slow. */
      timer = setTimeout(() => {
        // One note at a time: the newest wait is the one that counts.
        document.querySelector(".loading-note")?.remove();
        note = document.createElement("div");
        note.className = "loading-note";
        const words = document.createElement("p");
        words.setAttribute("role", "status");
        words.textContent = text;
        note.append(words);
        if (stop) {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = "Stop";
          /** Stop: gives up waiting and puts focus back where it was. */
          b.addEventListener("click", () => {
            done();
            stop();
            if (from?.isConnected) from.focus();
          });
          note.append(b);
        }
        // An open dialog covers the page, so the note goes inside it.
        ([...document.querySelectorAll("dialog[open]")].pop() || document.body).append(note);
        /** Still waiting after a while: say the internet is slow. */
        slow = setTimeout(() => {
          words.className = "is-long";
          words.textContent =
            "Still opening" +
            (what && " " + what) +
            ". The internet is slow right now." +
            (stop ? " You can stop, and nothing opens later." : "");
        }, SLOW);
      }, 350);
    /** Takes the Opening note away and stops its timers. */
    const done = () => {
      clearTimeout(timer);
      clearTimeout(slow);
      note?.remove();
    };
    job.then(done, done);
    return job;
  }
  const api = {
    lazy,
    needs,
    order,
    busy,
    assetUrl,
    bundlePath,
    loadScript,
    loadAll,
    loadGroup,
    warm,
    warmGroup,
    /** Whether a group has loaded, so its functions can be called right away. */
    ready: name => here.has(name),
    loaded: path => pending.has(path),
    /** The files a group needs from this site, with those of the groups it needs: joined ones where the build made them. */
    filesOf: name => order(name).flatMap(n => (bundled(n) ? [bundlePath(n)] : lazy[n])),
    /** Lets a file load again, for one that arrived without what was needed from it. */
    forget: path => pending.delete(path)
  };
  if (typeof module !== "undefined") module.exports = api;
  globalThis.practiceLoader = api;
  return api;
})();
