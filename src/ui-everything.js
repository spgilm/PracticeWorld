/**
 * ui-everything.js — "See everything": one long list of all there is, with the older groups of activities at the end.
 * The short pages (ui-pages.js) are the way in for most people. This list is for someone who would rather see it all at once,
 * and it can be their Home (Settings). An older version of an activity has its place here and in Find, and nowhere else.
 */

/** Opens one of the four adventures. They load when one is picked (group "adventures" in src/loader.js). */
function openAdventure(id) {
  /** Waits for the adventures to load, then starts one. */
  return practiceDoors.bring("adventures", () => {
    adventure = adventureKit.start(id);
    mode = "adventure";
    render();
    focusTitle();
  });
}
/** A row of tiles for the older groups. Each is [name, poster, what it opens]. */
const catalogGrid = tiles => pictureRow("picture-row-small", ...tiles.map(([label, poster, open]) => everythingTile(label, open, poster)));
/** The two groups for staff: play as a support professional, and the DSP Academy. They are on the Staff page, too. */
function staffExtras() {
  const play = catalogGrid([
      ["Explore the staff residence", "my-people", () => openTownWalk("staff")],
      ["Staff simulator · support at home", "stories-staff", () => openLifePractice("staff", "home")]
    ]),
    academy = el("div", undefined, "grid");
  // A button for each academy scenario.
  for (const s of scenarios) {
    const b = button(s.title, () => openDSP(s), "primary");
    b.append(el("small", s.tag));
    academy.append(b);
  }
  return [
    browseSection(
      "staff-training",
      "Staff training — play as a support professional",
      el("p", "These activities are for staff, not the learner game."),
      play
    ),
    browseSection("dsp-academy", "DSP Academy", academy)
  ];
}
/** The older groups for players. They start folded, and each remembers whether it was open (browseSection). */
function olderGroups() {
  const adventures = catalogGrid(
    [
      ["picnic", "Plan a park picnic"],
      ["market", "Visit the weekend market"],
      ["library", "Find a new hobby"],
      ["concert", "Catch a live show"]
    ].map(([id, title]) => [title, "adventure-" + id, () => openAdventure(id)])
  );
  const kitchenTiles = catalogGrid(
    kitchenKit.recipes.map(r => [
      r.name,
      { sandwich: "recipes", fruit: "food-labels", cereal: "daily-routine" }[r.id],
      () => openKitchen(r.id)
    ])
  );
  const dailyPosters = { shopping: "grocery-game", travel: "ride-bus" };
  const dailyTiles = catalogGrid(dailyKit.defs.map(d => [d.title, dailyPosters[d.id] || "daily-" + d.id, () => openDaily(d.id, false)]));
  const talks = catalogGrid(
    [
      ["work", "Life practice · workplace", "stories-work"],
      ["community", "Life practice · community", "stories-people"],
      ["daily", "Life practice · everyday living", "stories-home"]
    ].map(([place, label, poster]) => [label, poster, () => openLifePractice("learner", place)])
  );
  const handsOn = el("div", undefined, "grid");
  // A button for each hands-on activity.
  for (const d of activityKit.activities) {
    const b = button(d.title, () => openHandsOn(d.id));
    b.append(el("small", d.tag));
    handsOn.append(b);
  }
  const lab = el("div", undefined, "grid");
  // A button for each lab context.
  for (const c of contexts) lab.append(button(c.title, () => openLab(c)));
  return [
    browseSection("adventures", "Everyday adventures", adventures),
    browseSection("life-skills", "Everyday life skills", kitchenTiles, dailyTiles),
    browseSection("conversations", "Life practice conversations", talks),
    ...staffExtras(),
    browseSection("hands-on", "Hands-on practice", handsOn),
    browseSection(
      "communication-lab",
      "Workplace Communication Lab",
      el("p", "Use a practice board or your own words to communicate with fictional people."),
      lab
    )
  ];
}

/** A picture tile that spoken scanning reaches after the main choices. */
function everythingTile(label, open, scene, { cls = "", icon, note, wide } = {}) {
  const b = button(label, open, cls);
  b.dataset.secondaryScan = "true";
  if (note) {
    // The note under the name is read after it, not as part of it.
    b.setAttribute("aria-label", label);
    b.setAttribute("aria-describedby", note.id);
  }
  return pictureTiles.dress(b, scene, { icon, note, wide });
}
/** A row of picture buttons. */
const pictureRow = (cls, ...tiles) => {
  const row = el("div", undefined, "picture-row" + (cls ? " " + cls : ""));
  row.append(...tiles);
  return row;
};
/** A short note with an id, for a button to point to. */
function tileNote(id, text) {
  const note = el("span", text);
  note.id = id;
  return note;
}
/** The three tiles that start play: Start playing, Explore the town and the avatar. */
function startDeck() {
  const deck = el("div", undefined, "launch-deck"),
    pair = el("div", undefined, "grid visual-launcher world-home-tiles");
  const start = worldTile("Start playing", () => startLearnerPlay(), "play", "lilac"),
    explore = worldTile("Explore the town", () => openTownWalk(), "town", "sky");
  start.classList.add("guided-launch");
  pair.append(pictureTiles.dress(start, "play"), pictureTiles.dress(explore, "town"));
  // The avatar tile shows the player up close instead of a place.
  const edit = button("Customize my avatar", openAvatarEditor, "primary visual-mode world-tile tone-lilac avatar-home-entry picture-tile"),
    face = el("span", undefined, "launch-figure avatar-figure"),
    label = el("span", undefined, "launch-label");
  face.append(cropCharacter(characterIllustration("Player", "waiting", avatarProfile.outfit), "0 0 240 200"));
  label.append(el("strong", "Customize my avatar"));
  edit.replaceChildren(face, label);
  deck.append(pair, edit);
  return deck;
}
/** The café, a friend, the garden and the other first places and games (day.js), without the ones that have a tile of their own. */
function firstPlaces(cls, list) {
  const row = el("div", undefined, cls),
    // Potted plants is "garden" in day.js, and links depend on that name.
    tileOf = id => (id === "garden" ? "garden-beds" : id);
  // A picture button for each first place that doesn't have its own tile on Play.
  for (const [id, label, kind, tone] of list.filter(([id]) => !playCorner.tiles.some(t => t.id === tileOf(id))))
    row.append(
      pictureTiles.dress(
        worldQuickTile(label, () => launchPractice(id), kind, tone, id),
        id
      )
    );
  return row;
}
/** Main Street's places, one tap away. */
function streetPlaces() {
  const street = el("section", undefined, "street-places"),
    row = pictureRow("picture-row-small");
  // A picture button for each place in town.
  for (const place of townPlaces.places)
    row.append(
      everythingTile(place.title, () => openTownPlace(place.id), [place.setting, ...place.cast.slice(0, 1)], { cls: "street-place" })
    );
  street.append(el("h3", "On Main Street"), row);
  return street;
}
/** Lessons and the bigger practice tools. */
function lifeTools() {
  const box = el("section", undefined, "life-tools"),
    row = pictureRow(
      "life-tool-grid",
      everythingTile("Everyday lessons", () => openLessons("student"), "lessons")
    );
  // A picture button for each bigger practice tool.
  for (const [label, name, icon] of [
    ["Interview studio", "openInterviewStudio", "💼"],
    ["Money practice", "openMoneyPractice", "💵"],
    ["Travel training", "openTravelTraining", "🚌"],
    ["My meeting", "openMyMeeting", "🗣️"],
    ["How do they feel?", "openFeelingsPractice", "🙂"]
  ]) {
    const tile = everythingTile(label, () => globalThis[name](), name, { cls: "life-tool", icon: el("span", icon, "life-tool-icon") });
    tile.dataset.tool = name;
    row.append(tile);
  }
  box.append(el("h3", "Tools for work and life"), row);
  return box;
}
/** The four doors for staff and supporters. */
function staffRow() {
  return pictureRow(
    "staff-row",
    everythingTile("Staff academy", () => openStaffAcademy(), "academy", {
      cls: "staff-entry academy-entry",
      icon: toolIcon("book"),
      note: tileNote("academy-about", "Courses, practice shifts and a note coach, with rules for every state. In four languages."),
      wide: true
    }),
    everythingTile("Staff lessons", () => openLessons("staff"), "staff-lessons", { cls: "staff-entry" }),
    everythingTile("Staff practice", () => dayWorkspace.showStaff(), "staff-practice", { cls: "staff-entry" }),
    everythingTile("For supporters", () => openSupporterCorner(), "supporter-corner", { cls: "staff-entry" })
  );
}
/** "Open all groups" and "Fold all groups closed". */
function foldButtons() {
  const row = el("div", undefined, "world-catalog-fold-all"),
    fold = open => () => document.querySelectorAll("#screen .world-catalog-section").forEach(d => (d.open = open));
  row.append(button("Fold all groups closed", fold(false), "secondary-action"), button("Open all groups", fold(true), "secondary-action"));
  return row;
}

/** Fills the page. Now and Next come first, then what was done last, the big practice tools, play, the town and staff. */
function everythingPage(p) {
  const lead = pictureRow(
    "picture-row-lead",
    everythingTile("Practice real situations", () => openLessons("student", true), "practice", {
      cls: "lead-tile",
      icon: toolIcon("book"),
      note: tileNote("practice-areas", "Social · Education · Work"),
      wide: true
    }),
    everythingTile("Work and community skills", () => openSkillsPractice(), "skills", {
      cls: "lead-tile",
      icon: toolIcon("bag"),
      note: tileNote("skills-areas", "Jobs · Money · Safety"),
      wide: true
    })
  );
  const help = button("Help with this page", () => openPageHelp(), "page-link page-help-door");
  // Switch scanning starts with what is happening now.
  help.dataset.secondaryScan = "true";
  p.append(
    ...[
      help,
      townHero(),
      dayWorkspace.nowCard(),
      recentRow(),
      guideCard(),
      townEventBanner(),
      playerChip(),
      suggestionCard(),
      lead,
      startDeck(),
      lifeTools(),
      playCorner.section("skills"),
      firstPlaces("world-play-grid", dayKit.games),
      playCorner.section("play"),
      firstPlaces("world-quick-grid", dayKit.catalog),
      streetPlaces(),
      staffRow(),
      el("h3", "More places and activities", "world-catalog-heading"),
      el("p", "Choose a group to see its activities.", "world-catalog-caption"),
      foldButtons(),
      ...olderGroups()
    ].filter(Boolean)
  );
  // One part of the list, or a mark in it, stays for this visit (ui-page-help.js).
  globalThis.longList?.restore(p);
}
