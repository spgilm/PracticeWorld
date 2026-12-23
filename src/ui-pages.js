/**
 * ui-pages.js — The pages of the main menu: Home, Practice, Play, Town and Staff, and the smaller pages inside them.
 * What is on each page comes from topics.js. This file draws it, keeps the menu bar and the Back button right, and makes the
 * phone's own Back button work. home() in app.js calls draw(), so leaving an activity goes back to the page it was opened from.
 */
const mainPages = (() => {
  "use strict";
  const T = pageTopics;
  /** What each page is called. The smaller pages have their names in topics.js. */
  const titles = { home: "Home", practice: "Practice", play: "Play", staff: "For staff and supporters", all: "Everything" };
  const asks = { practice: "Pick a part of life.", play: "What sounds good?", town: "Where would you like to go?" };
  /** Names from older links. */
  const renamed = { places: "town", skills: "practice" };
  /** Pages with a button in the main menu need no way back. */
  const inMenu = new Set(["home", "practice", "play"]);
  const titleOf = key => titles[key] || T.find(key)?.title || "";
  const known = key => (titleOf(renamed[key] || key) ? renamed[key] || key : null);

  /** Someone can choose the long list as their Home (Settings). Then every way home leads there. */
  const everything = {
    get: () => {
      try {
        return localStorage.getItem("practiceworld.homeLayout") === "all";
      } catch {
        return false;
      }
    },
    set: on => {
      try {
        localStorage.setItem("practiceworld.homeLayout", on ? "all" : "pages");
      } catch {}
    }
  };
  const start = () => (everything.get() ? "all" : "home");
  let now = start(),
    // The page Town, Staff or Everything was opened from.
    from = "home";

  /* ---- What a picture on a page opens. Most are tiles from doors.js. These are the ones that aren't. ---- */
  const launch = id => () => launchPractice(id),
    story = (group, scene) => ({ label: "Stories", scene, icon: "book", open: () => openSkillsPractice(group) });
  const doors = {
    "stories-home": story("homelife", ["home", "Kwame/wave", "Player/cup"]),
    "stories-out": story("town", ["postoffice", "Player/box", "Priya"]),
    "stories-people": story("friends", ["cafe", "Sam/cup", "Player/wave"]),
    "stories-health": story("health", ["clinic", "Player/point", "Mei/clipboard"]),
    "stories-safe": { ...story("homesafety", ["kitchen", "Player/phone"]), label: "Staying safe" },
    "stories-money": story("money", ["bank", "Player/money", "Omar"]),
    "stories-job": story("job", ["office", "Robin/clipboard", "Player"]),
    "stories-work": story("work", ["store", "Casey/box", "Player"]),
    "stories-phone": story("digital", ["home", "Player/phone"]),
    "stories-rights": story("mychoice", ["park", "Player/think", "pet:dog"]),
    situations: { label: "Practice real situations", scene: "practice", icon: "talk", open: () => openLessons("student", true) },
    lessons: { label: "Everyday lessons", scene: "lessons", icon: "book", open: () => openLessons("student") },
    interview: { label: "Interview studio", scene: "openInterviewStudio", icon: "talk", open: () => openInterviewStudio() },
    "money-practice": { label: "Money practice", scene: "openMoneyPractice", icon: "bank", open: () => openMoneyPractice() },
    "travel-training": { label: "Travel training", scene: "openTravelTraining", icon: "bus", open: () => openTravelTraining() },
    meeting: { label: "My meeting", scene: "openMyMeeting", icon: "note", open: () => openMyMeeting() },
    feelings: { label: "How do they feel?", scene: "openFeelingsPractice", icon: "heart", open: () => openFeelingsPractice() },
    "daily-routine": { label: "Get ready for the day", scene: "day", icon: "time", open: launch("daily:routine") },
    "daily-laundry": { label: "Do laundry", scene: "washer", icon: "box", open: launch("daily:laundry") },
    "daily-tidy": { label: "Tidy the room", scene: "chores", icon: "home", open: launch("daily:tidy") },
    "cafe-snack": { label: "Make a café snack", scene: "snack", icon: "cafe", open: launch("snack") },
    "grocery-game": { label: "Go grocery shopping", scene: "shop", icon: "shop", open: launch("shop") },
    bowling: { label: "Go bowling", scene: "bowling", icon: "bowling", open: launch("bowling") },
    "pet-play": { label: "Play with a pet", scene: "pet", icon: "pet", open: launch("pet") },
    "garden-beds": { label: "Garden beds", scene: "garden", icon: "calm", open: launch("garden") },
    fishing: { label: "Lakeside fishing", scene: "fishing", icon: "water", open: () => openRecreation("fishing") },
    golf: { label: "Miniature golf", scene: "golf", icon: "play", open: () => openRecreation("golf") },
    music: { label: "Music studio", scene: "music", icon: "sound", open: () => openRecreation("music") },
    photo: { label: "Photography walk", scene: "photo", icon: "note", open: () => openRecreation("photo") },
    gallery: { label: "Artwork gallery", scene: "gallery", icon: "pen", open: () => openRecreation("gallery") },
    "art-studio": { label: "Art studio", scene: "studio", icon: "pen", open: () => openPersonal("studio") },
    "pet-room": { label: "Pet room", scene: "pets", icon: "pet", open: () => openPersonal("pets") },
    "adventure-picnic": { label: "Plan a park picnic", scene: "picnic", icon: "calm", open: () => openAdventure("picnic") },
    "adventure-market": { label: "Visit the weekend market", scene: "small-business", icon: "shop", open: () => openAdventure("market") },
    "adventure-library": { label: "Find a new hobby", scene: "words", icon: "book", open: () => openAdventure("library") },
    "adventure-concert": { label: "Catch a live show", scene: "festival", icon: "sound", open: () => openAdventure("concert") },
    "explore-town": { label: "Explore the town", scene: "town", icon: "town", open: () => openTownWalk() },
    downtown: { label: "Walkable downtown", scene: ["street", "Player/bag"], icon: "town", open: () => openDowntown() },
    "recreation-center": { label: "Recreation center", scene: "center", icon: "play", open: () => openCenter() }
  };
  /** The words, picture and action for one entry of topics.js. */
  function entry(item) {
    const id = T.idOf(item),
      tile = playCorner.tiles.find(t => t.id === id),
      door = tile ? { label: tile.label, scene: id, icon: tile.icon, open: tile.open } : doors[id];
    return door && { id, ...door, ...(Array.isArray(item) ? { label: item[1] } : {}) };
  }

  /* ---- Drawing ---- */
  /** One picture button. Its words are its name; the picture is only decoration. */
  function picture({ id, label, scene, icon, open }) {
    const b = button("", open, "page-tile");
    b.textContent = label;
    b.dataset.tile = id;
    return pictureTiles.dress(b, typeof scene === "string" && !pictureTiles.has(scene) ? ["street"] : scene, {
      icon: toolIcon(icon),
      low: true
    });
  }
  /** Up to eight pictures, with the number on the box so the styles can fill the rows. */
  function grid(items) {
    const box = el("div", undefined, "page-tiles");
    box.append(...items.map(picture));
    box.dataset.count = box.children.length;
    return box;
  }
  /** Things that would crowd the page wait here. The box is empty until someone opens it. */
  function more(fill, label = "More") {
    const box = el("details", undefined, "page-more"),
      inside = el("div", undefined, "page-more-body");
    box.append(el("summary", label), inside);
    box.addEventListener("toggle", () => {
      if (box.open && !inside.children.length) inside.append(...fill());
    });
    return box;
  }
  const link = (label, open) => button(label, open, "page-link");
  const topicTile = t => ({ id: t.id, label: t.title, scene: t.scene, icon: t.icon, open: () => show(t.id) });
  const townTile = () => ({ id: "town", label: "Go to town", scene: "town", icon: "town", open: () => show("town") });
  /** The row of small buttons under the pictures of Practice and Play. */
  function under(key) {
    const row = el("div", undefined, "page-links");
    for (const id of T.quick[key]) {
      const e = entry(id);
      row.append(link(e.label, e.open));
    }
    row.append(link("See everything", () => show("all")));
    return row;
  }

  const builders = {
    /** What is happening now, then four big choices. The rest is under More. */
    home(p) {
      if (simpleHome.fill(p)) return;
      const [last] = lastThings(1),
        idea = last
          ? { id: "again", label: "Again: " + last.label, scene: last.scene, icon: "play", open: last.open }
          : entry("pick-for-me");
      p.append(townHero());
      const chip = playerChip();
      if (chip) p.append(chip);
      p.append(
        dayWorkspace.nowStrip(),
        grid([
          { id: "practice", label: "Practice", scene: "practice", icon: "practice", open: () => show("practice") },
          { id: "play", label: "Play", scene: "play", icon: "play", open: () => show("play") },
          townTile(),
          idea
        ]),
        more(() => homeExtras()),
        link("For staff and supporters", () => show("staff"))
      );
    },
    practice(p) {
      p.append(grid(T.practice.map(topicTile)), under("practice"));
    },
    play(p) {
      const mine = playCorner.favorites();
      if (mine.length) {
        const part = el("section", undefined, "page-favorites"),
          h = el("h3", "My favorites");
        h.id = "my-favorites";
        part.setAttribute("aria-labelledby", h.id);
        part.append(h, grid(mine.map(entry)));
        p.append(part);
      }
      p.append(grid([...T.play.map(topicTile), townTile()]), under("play"));
    },
    staff(p) {
      p.append(
        grid([
          { id: "academy", label: "Staff academy", scene: "academy", icon: "book", open: () => openStaffAcademy() },
          { id: "staff-practice", label: "Staff practice", scene: "staff-practice", icon: "adjust", open: () => dayWorkspace.showStaff() },
          { id: "staff-lessons", label: "Staff lessons", scene: "staff-lessons", icon: "note", open: () => openLessons("staff") },
          { id: "supporter-corner", label: "For supporters", scene: "supporter-corner", icon: "heart", open: () => openSupporterCorner() }
        ]),
        more(() => staffExtras(), "More staff practice")
      );
      practiceLoader.warmGroup("academy");
    },
    all(p) {
      everythingPage(p);
    }
  };
  /** A page of up to eight activities, and Town. */
  function topicPage(p, topic) {
    p.append(grid(topic.tiles.map(entry).filter(Boolean)));
    if (topic.more?.length) p.append(more(() => [grid(topic.more.map(entry).filter(Boolean))]));
  }

  /**
   * Draws a page. Without a name it draws the page someone was on, so an activity ends where it began.
   * @param {string} [key] A page from `titles` or topics.js. An unknown name draws Home.
   */
  function draw(key = now) {
    key = known(key) || start();
    if (key === "home") key = start();
    const changed = key !== now;
    // Town and the long list open from more than one page. The door for staff is on Home.
    if (key === "staff") from = "home";
    else if (changed && (key === "town" || key === "all") && inMenu.has(now)) from = now;
    now = key;
    const p = panel(titleOf(key));
    p.classList.add("world-home");
    p.dataset.page = key;
    if (asks[key]) p.append(el("p", asks[key], "page-ask"));
    if (builders[key]) builders[key](p);
    else topicPage(p, T.find(key));
    frame();
    remember();
    if (changed) globalThis.visitCounter?.note("page-" + ({ practice: "skills", town: "places" }[key] || T.parentOf(key) || key));
  }
  /** Goes to a page from anywhere: ends the activity, draws the page and starts at its top. */
  function show(key) {
    home(key);
    focusTitle();
  }

  /* ---- The menu bar and the way back ---- */
  const parent = key => T.parentOf(key) || from;
  /** Where Back goes: {label, go}, or null where the menu is enough. */
  function back() {
    if (mode === "my-day") {
      const title = document.getElementById("screen-title")?.textContent;
      return title === "My day" ? null : { label: "My day", go: () => dayWorkspace.openMyDay() };
    }
    if (mode === "my-tools") return { label: "My day", go: () => dayWorkspace.openMyDay() };
    if (mode !== "home") return { label: titleOf(now), go: () => show(now) };
    if (inMenu.has(now) || now === start()) return null;
    return { label: titleOf(parent(now)), go: () => show(parent(now)) };
  }
  /** Marks the page in the menu, and shows Back and Pause when they have something to do. */
  function frame() {
    const here = mode === "my-day" || mode === "my-tools" ? "day" : inMenu.has(now) ? now : now === start() ? "home" : parent(now);
    for (const b of document.querySelectorAll(".main-menu button[data-page]")) {
      if (b.dataset.page === here) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    }
    const way = back(),
      button = document.getElementById("back-page");
    button.hidden = !way;
    button.setAttribute("aria-label", way ? "Back to " + way.label : "Back");
    document.getElementById("pause").hidden = mode === "home" || mode === "my-day" || mode === "my-tools";
  }

  /* ---- The phone's own Back button (and the browser's). Each page, and the first screen past it, is one step. ---- */
  let replaying = false;
  /** Where someone is, as one step of the browser's history. My day counts as a page. */
  const place = () =>
    mode === "my-day" || mode === "my-tools" ? { practiceworld: "day" } : { practiceworld: now, inside: mode !== "home" };
  function remember() {
    if (replaying) return;
    const step = place(),
      was = history.state;
    if (was?.practiceworld === step.practiceworld && !!was.inside === !!step.inside) return;
    // The first page of a visit takes the place that is already there, so Back can still leave the site.
    if (!was?.practiceworld) history.replaceState(step, "");
    else history.pushState(step, "");
  }
  addEventListener("popstate", e => {
    if (!e.state?.practiceworld) return;
    const open = [...document.querySelectorAll("dialog[open]")].pop();
    if (open) {
      // A window is on top: Back closes it, and the page under it stays.
      open.close();
      history.pushState(place(), "");
      return;
    }
    replaying = true;
    if (e.state.practiceworld === "day") dayWorkspace.openMyDay();
    else show(e.state.practiceworld);
    replaying = false;
  });

  /** Connects the buttons that are always on the screen. Runs once, at the start. */
  function install() {
    // Every page starts at its top, also when someone comes back to it.
    history.scrollRestoration = "manual";
    const on = (selector, fn) => document.querySelector(selector).addEventListener("click", fn);
    for (const b of document.querySelectorAll(".main-menu button[data-page]")) {
      const key = b.dataset.page;
      // Spoken scanning reads the page first, then the menu.
      b.dataset.secondaryScan = "true";
      if (key === "day") b.addEventListener("click", () => dayWorkspace.openMyDay());
      else if (key !== "talk") b.addEventListener("click", () => show(key));
    }
    on("#back-page", () => back()?.go());
    on("#find-open", () => openSearch());
    on(".brand", e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      show("home");
    });
    practiceSettings.register({
      id: "home-everything",
      label: "Home shows everything in one long list",
      type: "toggle",
      lockable: true,
      get: everything.get,
      set: on => {
        everything.set(on);
        if (mode === "home") home("home");
      }
    });
  }
  return {
    draw,
    show,
    install,
    frame,
    remember,
    entry,
    doors,
    titleOf,
    known,
    keys: () => [...Object.keys(titles), ...T.all.map(t => t.id)],
    now: () => now
  };
})();

/** Everything on Home that isn't one of its main choices: this week in town, Gus, an idea for today and the avatar. */
function homeExtras() {
  const avatar = button("Customize my avatar", openAvatarEditor, "page-link"),
    tools = button("My tools", () => openMyTools(), "page-link"),
    row = el("div", undefined, "page-links");
  row.append(avatar, tools);
  return [townEventBanner(), suggestionCard(), guideCard(), row].filter(Boolean);
}
/** Goes to a page by name. The welcome screen, the tour and links use it. */
function goToPage(key) {
  mainPages.show(key);
}
