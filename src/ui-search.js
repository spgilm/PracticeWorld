/**
 * ui-search.js — "Find something": one search for stories, places, routines, recipes, games, jobs, staff courses and settings.
 * What helps with the results (a question, a face, why it matched, where it lives) is in ui-search-help.js.
 */
const searchKinds = Object.freeze({
  story: ["Practice stories", id => openSkillsPractice(id)],
  place: ["Places", id => openTownPlace(id)],
  go: ["Places", id => launchPractice(id)],
  hobby: ["Games and hobbies", id => openRecreation(id)],
  room: ["Games and hobbies", id => openPersonal(id)],
  tile: ["Games and hobbies", id => playCorner.tiles.find(t => t.id === id).open()],
  tool: ["Tools", id => globalThis[id]()],
  skill: ["Tools", id => playCorner.tiles.find(t => t.id === id).open()],
  kit: ["Hands-on activities", id => openKits(id)],
  recipe: ["Recipes", id => openRecipes(id)],
  steps: ["Picture steps", id => dayWorkspace.openSteps(id)],
  chapter: ["Practice stories", id => openChapters(id)],
  conversation: ["Talking and phone", id => openConversation(id)],
  call: ["Talking and phone", id => openPhoneCalls(id)],
  video: ["Talking and phone", id => openVideoCall(id)],
  social: ["Talking and phone", id => openSocialSim(id)],
  job: ["Jobs to explore", id => openCareers(id)],
  course: ["Staff courses", id => openStaffAcademy(id)],
  moment: ["One part of an activity", id => openMoment(id)],
  setting: ["Settings", id => openSetting(id)]
});
/** Opens a trip at one of its rounds (822). An id is the trip's tile and the number of the round, such as "pool-day/2". */
function openMoment(id) {
  const [tile, round] = id.split("/");
  myUse.note(tile);
  return globalThis[searchMoments.opens[tile]](Number(round));
}
/** Opens Settings at one setting, or runs it if it is an action. */
function openSetting(label) {
  const action = practiceSettings.list().find(s => s.label === label && s.type === "action");
  if (action) {
    action.run();
    return;
  }
  document.querySelector("[aria-controls=play-preferences]").click();
  const row = [...document.querySelectorAll("#play-preferences :is(label,button)")].find(n => n.textContent.trim().startsWith(label));
  const control = row?.matches("button") ? row : row?.querySelector("input,select");
  if (control) {
    row.closest("details").open = true;
    row.scrollIntoView({ block: "center" });
    control.focus();
  }
}
/** Everything search can open here: the saved list, the game and tool tiles, and the settings. */
function searchEntries() {
  const rows = searchList.map(([type, id, title, words, scene]) => ({ type, id, title, words, scene }));
  const extra = {
    "talk-board": "aac speak communication words pictures",
    "make-story": "write own custom create",
    paint: "draw color art brush stamp coloring picture",
    fishing: "lake fish hobby trout bass",
    photo: "camera pictures photography hobby",
    "pet-room": "dog cat rabbit animal tricks lounge room",
    "art-studio": "mosaic paint draw color tiles stones art creative studio pattern",
    "garden-beds": "garden grow flowers herbs beds pots community garden basil mint tomato lavender sunflower",
    golf: "hobby sport putt mini golf windmill",
    bowling: "hobby sport pins lane strike friend morgan",
    comic: "cartoon draw speech bubbles joke funny",
    jigsaw: "puzzle pieces photo",
    words: "crossword odd one out letters spelling",
    together: "two players friend checkers four in a row connect turn",
    "my-garden": "plant grow water vegetables flowers",
    "pet-school": "dog train teach tricks bird turtle guinea pig",
    surprise: "joke riddle fact daily",
    "cook-along": "cook kitchen stove recipe",
    "work-week": "schedule coworker sick payday monday friday",
    "pay-basics": "w-4 i-9 direct deposit time clock overtime taxes paycheck forms",
    "job-site": "online search apply form follow up",
    "job-shadow": "career day watch",
    "small-business": "sell price craft market money",
    "lend-money": "lend loan borrow cash friend bus fare pay back wallet movie ticket bank debit card PIN missing trust help",
    "strange-call": "phone call scam bank PIN card number gift card fake prize money text block trust help",
    haircut: "hair cut haircut trim barbershop salon scissors buzz clippers headphones stop break permission touch speak up",
    "smoke-alarm": "smoke alarm chirp fire kitchen safety burnt toast low battery get outside escape call 911 ask for help",
    "order-counter": "restaurant cafe order food soup salad sandwich menu nuts allergy ingredients check wrong meal ask take out to go",
    "call-work": "work job sick late bus shift call text Sofia schedule day off time off help ask",
    "join-in": "people friends cards ask join group wait wave hug space no thanks private address game",
    "first-shift": "work job boss Sofia shift apron badge clock label maker break spill glass help",
    "place-sounds": "noise loud quiet hear listen headphones rain bus kitchen",
    "my-apartment": "decorate room furniture kitchen bedroom",
    "street-walk": "shops doors town weather",
    "cross-street": "road corner travel crosswalk signal traffic light cars curb pedestrian safety",
    "should-answer": "message text parcel package link spam scam code photo picture post friend account privacy",
    "lost-phone": "lost missing find gone forgot left phone pin lock number library desk scam message",
    "share-screen": "share screen window video call computer private message pop up stranger help scam stop sharing",
    "fair-day": "fair ride ferris wheel carousel horse dragon game prize tickets fireworks fun friends",
    "dog-walk": "dog walk leash pet paws hot street squirrel stranger neighbor job",
    camping: "camping tent campfire fire stars raccoon night outdoors pack bag",
    "let-me-try":
      "help too much take over myself jar cook touch arm stranger let go ask first bags neighbor kitchen cups boundaries independent",
    "power-out":
      "power outage blackout lights out dark electricity flashlight candles fridge food unplug power company report line wire down storm help neighbor",
    "lost-keys":
      "keys lost locked out lock door spare key locksmith price id building manager landlord neighbor wait key hook key box new lock",
    "find-group": "museum find group separated friends missing lost meeting place whale clock directions signs desk help announcement",
    "other-helper":
      "staff helper change someone else different new person choose pick meet interview questions schedule office why shower dressed",
    karaoke: "sing singing song music stage microphone friends night out fun dance clap loud tambourine cafe watch quiet hall",
    "pool-day":
      "pool swim swimming swimsuit lifeguard water changing room locker rules deep end shallow dive splash tired rest whistle pool lift wheelchair access ada sofia nia",
    "fly-kite": "kite fly flying wind park sunday sky string outdoors weather storm thunder lightning rain power lines safety friends",
    "broken-talker":
      "talker aac speech device tablet broken dead charge paper board card point yes no wait clinic ask me borrow loan repair fix",
    "loud-work": "noise loud light radio headphones break quiet sensory accommodation job boss too much overwhelmed",
    "my-ride": "ride share car van taxi driver license plate name app safe seat belt pickup uber lyft",
    "plan-meeting":
      "plan meeting support team coordinator sign hard words talk about me rights change bowling agenda goals friends movies disagree notes read back",
    "interview-ride": "job interview time changed new ride van pickup arrive late change rides booking reschedule return home",
    "interview-day": "job interview early nervous questions disability ask employer hire cart boxes office hours",
    "my-door": "apartment door visitor knocking neighbor repair worker friend guest office landlord boundaries no bag stay lease",
    elevator: "lift floor button up down door full stuck help building stairs",
    laundromat: "laundry wash clothes dryer soap detergent pay card machine fold basket counter help",
    "check-in":
      "doctor clinic appointment check in form ask consent card visit waiting room quiet desk letter moved reschedule interpreter ride late number entrance name copy private",
    "pay-checkout": "store shop money pay cash change card pin receipt cashier line too much budget refund",
    "ride-bus": "travel training bus stop route fare card seat pole bell missed stop red button",
    "town-map": "directions find my way bus walk",
    decide: "choice choose decision",
    voting: "vote ballot election",
    letters: "complain email message landlord",
    "home-choice": "apartment roommate move rent",
    celebrate: "holiday birthday party",
    "work-supports": "accommodation disability headphones",
    "body-map": "pain sick doctor body",
    "health-cards": "doctor hospital visit communicate",
    "calm-plan": "angry upset stress worried",
    movement: "exercise stretch dance",
    "wind-down": "sleep night bed",
    "food-labels": "allergy date cook read",
    "job-tasks": "cashier bag groceries mail table shelf work hands on",
    "music-maker": "song beat drum band sound board loop music maker",
    "practice-phone": "scam password code bank app shopping wifi battery subscription ai fake",
    memory: "cards pairs",
    find: "look hidden",
    route: "road map",
    chores: "cleaning tidy",
    meds: "medicine pills",
    money2: "bank atm bills savings pin",
    time: "clock late",
    resume: "cv job",
    advocacy: "help rights speak up",
    stickers: "rewards badges",
    album: "pictures photos",
    "ai-partner": "computer chat"
  };
  const skills = pageTopics.practice.flatMap(t => t.tiles.map(pageTopics.idOf));
  // Every picture on the Play and Skills pages can be found, with extra words to find it by.
  for (const t of playCorner.tiles)
    rows.push({
      type: skills.includes(t.id) ? "skill" : "tile",
      id: t.id,
      title: t.label,
      words: (extra[t.id] || "") + (skills.includes(t.id) ? " practice" : " game play"),
      scene: "@" + t.id
    });
  // Practice that isn't a picture tile, with words to find it by.
  for (const [id, title, words] of [
    ["openInterviewStudio", "Interview studio", "job questions strengths"],
    ["openMoneyPractice", "Money practice", "pay budget change stub"],
    ["openTravelTraining", "Travel training", "bus route trip"],
    ["openSupporterCorner", "For supporters", "family friends staff tips plans ten minutes help someone"],
    ["openMyMeeting", "My meeting", "plan goals team"],
    ["openFeelingsPractice", "How do they feel?", "feelings faces emotions sad angry happy"]
  ])
    rows.push({ type: "tool", id, title, words, scene: "@" + id });
  // Each round of each picture trip. The name of the trip is shown under it.
  for (const [tile, round, title, words] of searchMoments.rounds)
    rows.push({
      type: "moment",
      id: tile + "/" + round,
      title,
      words,
      scene: "@" + tile,
      note: playCorner.tiles.find(t => t.id === tile)?.label
    });
  rows.push({ type: "tool", id: "openMyTools", title: "My tools", words: "about me goals break plan hurts choice wheel", scene: "@day" });
  const settings = [
    "Larger text",
    "Fewer pictures",
    "More space between words and lines",
    "One column for activity choices",
    "Allow motion",
    "Show recreation hints",
    "Simplify scenery",
    "Theme",
    "Back up or move my data",
    "Use without internet",
    ...practiceDisplay.toggles.map(t => t[1]),
    ...practiceSettings.list().map(s => s.label)
  ];
  // Every setting, once each.
  for (const label of new Set(settings))
    rows.push({
      type: "setting",
      id: label,
      title: label,
      words: "setting settings preferences" + (label === "Theme" ? " dark light color calm contrast" : ""),
      scene: ""
    });
  return rows;
}
/** What was asked last, so that closing an activity comes back to the same result (826). Kept for this visit only, never saved. */
const lastSearch = { asked: null, opened: 0 };
/** Topics to start from, with their pictures (827). */
const searchTopics = Object.freeze([
  ["Bus", "🚌"],
  ["Money", "💵"],
  ["Friends", "🧑‍🤝‍🧑"],
  ["Cooking", "🍳"],
  ["Work", "💼"],
  ["Doctor", "🩺"],
  ["Games", "🎲"]
]);
/**
 * Find something: type, pick a picture or pick a face, and open a result.
 * @param {string} [text] Words to start with.
 * @param {{back?: boolean, where?: boolean}} [how] `back` shows the last results again, at the result that was opened.
 *   `where` shows where each result has its picture in the menu.
 */
function openSearch(text = "", { back = false, where = false } = {}) {
  if (document.querySelector("dialog.find-anything[open]")) return;
  const dialog = dayWorkspace.open("Find something", { tools: false });
  dialog.classList.add("find-anything");
  const all = searchEntries(),
    prepared = searchIndex.prepare(all),
    SHOWN = 5;
  /**
   * What is asked now. `pieces` means the words came from pictures, `adding` and `faces` say which pictures are out to pick from,
   * and `more`, `why`, `where` and `twins` what is shown about the results.
   */
  let ask = { ...searchHelp.fresh, text, where, more: where };
  if (back && lastSearch.asked) ask = { ...lastSearch.asked };
  const box = el("input"),
    label = el("label", "What are you looking for?", "vs-field"),
    pieces = el("div", undefined, "find-pieces"),
    ideas = el("div", undefined, "find-ideas"),
    count = el("p", undefined, "vs-note find-count"),
    help = el("div", undefined, "find-help"),
    results = el("div", undefined, "find-results");
  box.type = "search";
  box.id = "find-box";
  box.value = ask.text;
  box.autocomplete = "off";
  box.maxLength = 60;
  label.append(box);
  count.setAttribute("role", "status");
  count.tabIndex = -1;
  dialog.append(label, pieces, ideas, count, help, results);

  /** Changes what is asked and draws again. The keyboard stays on the control that was used, or goes to the results. */
  function set(change, focus) {
    const place = keepPlace.note(dialog, document.activeElement);
    ask = { ...ask, ...change };
    if ("text" in change) box.value = change.text;
    draw();
    (focus ? dialog.querySelector(focus) : keepPlace.find(dialog, place) || count)?.focus();
  }
  /** Closes search and opens what was chosen. When its window closes, the results come back. */
  function go(entry, open = () => searchKinds[entry.type][1](entry.id)) {
    lastSearch.asked = { ...ask, key: searchHelp.keyOf(entry), top: dialog.scrollTop };
    dialog.close();
    searchReturn(open(), entry);
  }
  /** One search result as a button that opens it, with what was asked for about it: why it matched and where it lives. */
  function row(entry) {
    const b = button("", () => go(entry), "find-result"),
      words = el("span", undefined, "find-words");
    b.dataset.find = entry.type + ":" + entry.id;
    const scene = entry.scene.startsWith("@") ? pictureTiles.scenes[entry.scene.slice(1)] : entry.scene ? entry.scene.split(",") : null;
    if (scene) b.append(pictureTiles.figure(scene));
    words.append(el("span", entry.title, "find-title"));
    if (entry.note) words.append(el("span", entry.note, "find-note"));
    b.append(words);
    const extras = searchExtras(entry, ask, go, dialog);
    if (!extras.length) return b;
    const item = el("div", undefined, "find-hit");
    item.append(b, ...extras);
    return item;
  }
  /** One group of results under its heading: the first few, and a button for the rest. */
  function part(name, list, about) {
    const section = el("section"),
      grid = el("div", undefined, "find-grid"),
      open = ask.open.includes(name);
    grid.append(...list.slice(0, open ? list.length : SHOWN).map(row));
    section.append(el("h3", name), ...(about ? [el("p", about, "vs-note")] : []), grid);
    if (list.length > SHOWN && !open)
      section.append(
        button(
          "Show " + (list.length - SHOWN) + " more: " + name,
          /** Shows the rest of the group and moves the focus to the first new one. */
          event => {
            ask.open = [...ask.open, name];
            grid.append(...list.slice(SHOWN).map(row));
            event.currentTarget.remove();
            grid.querySelectorAll(".find-result")[SHOWN].focus();
          },
          "find-more"
        )
      );
    return section;
  }
  /** What fits what is asked: the words, then the person, then what a word means. Someone only talked about is apart. */
  function look() {
    const words = ask.text.trim(),
      byWords = words ? searchIndex.find(prepared, words) : all,
      who = ask.person ? searchHelp.withPerson(byWords, searchPeople[ask.person]) : null,
      meaning = !who && searchHelp.meaningOf(words),
      meant = meaning && ask.meant !== null ? meaning.picks[ask.meant] : null;
    const found = who ? who.in : words ? (meant ? searchHelp.lift(byWords, meant.first, all) : byWords) : [];
    return { found, named: who?.named || [], meaning, asked: !!(words || who) };
  }
  let first = null;
  /** Shows the pieces, what can be asked, and the results in their groups, or a way on when nothing is found. */
  function draw() {
    const { found, named, meaning, asked } = look(),
      kinds = searchHelp.hasBoth(found),
      shown = kinds ? searchHelp.only(found, ask.kind) : found;
    first = shown[0] || null;
    pieces.replaceChildren(...searchPieces(ask, set));
    ideas.hidden = asked && !ask.adding && !ask.faces;
    ideas.replaceChildren(...(ideas.hidden ? [] : searchIdeas(ask, set, () => (dialog.close(), openSearch("", { back: true })))));
    count.textContent = !asked
      ? ask.where
        ? "Find an activity, then see where its picture is."
        : ""
      : shown.length
        ? shown.length + (shown.length === 1 ? " match" : " matches")
        : named.length
          ? ask.person + " isn’t in any of these."
          : "Nothing matched" + (searchIndex.asked(ask.text).length > 1 ? " all of it." : ". Try one word, like “bus”.");
    // While someone picks another picture, the results wait.
    count.hidden = help.hidden = results.hidden = ask.adding;
    help.replaceChildren(
      ...searchQuestions({
        ask,
        set,
        found,
        shown,
        meaning,
        kinds,
        empty: asked && !shown.length && !named.length,
        count: alone,
        dialog,
        go
      })
    );
    // Groups follow their best match, so what fits most is on top.
    const groups = new Map();
    // Put each result in the group for its kind, in order of how well it fits.
    for (const e of shown) {
      const name = searchKinds[e.type][0];
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(e);
    }
    results.replaceChildren(...[...groups].map(([name, list]) => part(name, list)));
    if (named.length) results.append(part("Only talked about", named, ask.person + " isn’t there. Someone says the name."));
  }
  /** How many results one word has alone. */
  const alone = word => searchIndex.find(prepared, word).length;
  /** Typing starts over: a meaning, a kind and the open groups belonged to the words before. */
  box.addEventListener("input", () => {
    ask = { ...ask, ...searchHelp.anew, text: box.value };
    draw();
  });
  /** Enter opens the best result. */
  box.addEventListener("keydown", event => {
    if (event.key === "Enter" && first) {
      event.preventDefault();
      go(first);
    }
  });
  draw();
  if (!back || !lastSearch.asked) {
    box.focus();
    return;
  }
  // Back at the results: the same groups are open, the list is where it was, and the result that was opened has the focus.
  const same = [...results.querySelectorAll(".find-result")].find(
    b => searchHelp.keyOf({ type: b.dataset.find.split(":")[0], id: b.dataset.find.slice(b.dataset.find.indexOf(":") + 1) }) === ask.key
  );
  dialog.scrollTop = ask.top;
  (same || box).focus({ preventScroll: true });
  same?.scrollIntoView({ block: "nearest" });
  announce("Back to what you found.");
}
