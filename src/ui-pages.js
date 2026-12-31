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
    /** Whether Home shows everything in one long list, as saved on this device. */
    get: () => {
      try {
        return localStorage.getItem("practiceworld.homeLayout") === "all";
      } catch {
        return false;
      }
    },
    /** Saves whether Home shows everything. A browser that won't store it changes nothing. */
    set: on => {
      try {
        localStorage.setItem("practiceworld.homeLayout", on ? "all" : "pages");
      } catch {}
    }
  };
  const start = () => (everything.get() ? "all" : "home");
  let now = start(),
    // The page Town, Staff or Everything was opened from.
    from = "home",
    // The pages before this one, for "Where was I?" (836). Never saved.
    trail = [];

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
    "stories-help": story("understood", ["cafe", "Player/wave", "Mei"]),
    "stories-staff": { ...story("mystaff", ["home", "Player", "Jamie/wave"]), label: "Me and my staff" },
    "stories-emergency": { ...story("emergency", ["hallway", "Player/phone"]), label: "Emergencies" },
    "stories-helpers": { ...story("helpers", ["street", "Player", "Casey/wave"]), label: "Police and first responders" },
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
    "pet-play": { label: "Play with a pet", scene: "pet", icon: "pet", open: launch("pet") },
    music: { label: "Write a melody", scene: "music", icon: "sound", open: () => openRecreation("music") },
    gallery: { label: "Artwork gallery", scene: "gallery", icon: "pen", open: () => openRecreation("gallery") },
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
    if (!door) return door;
    // A tile counts its own use. A door is counted here.
    const open = tile
      ? door.open
      : () => {
          myUse.note(id);
          return door.open();
        };
    return { id, ...door, open, ...(Array.isArray(item) ? { label: item[1] } : {}) };
  }

  /* ---- Drawing ---- */
  /** One picture button. Its words are its name; the picture is only decoration. */
  function picture({ id, label, scene, icon, open }) {
    const b = button("", open, "page-tile");
    b.textContent = label;
    b.dataset.tile = id;
    return pictureTiles.dress(b, typeof scene === "string" && !pictureTiles.has(scene) ? ["street"] : scene, {
      icon: toolIcon(icon),
      poster: T.find(id) || id === "practice" || id === "play" ? "page-" + id : id,
      // Home has more on it than pictures, so its pictures are lower.
      low: now === "home"
    });
  }
  /** A box of pictures. */
  function grid(items) {
    const box = el("div", undefined, "page-tiles");
    box.append(...items.map(picture));
    return box;
  }
  /** Pages whose See more is open. It stays open when someone comes back, and closes when they pick a page from the menu. */
  const unfolded = new Set();
  /** Everything beyond the four pictures. The box is empty until someone opens it. */
  function more(fill) {
    const box = el("details", undefined, "page-more"),
      inside = el("div", undefined, "page-more-body"),
      page = now,
      /** Fills the box the first time it opens. Four pictures at a time is something someone can ask for (ui-page-help.js). */
      fillOnce = () => {
        if (inside.children.length) return;
        const help = el("div", undefined, "page-links");
        if (page !== "staff") help.append(link("Help with this page", () => openPageHelp()));
        inside.append(...fill(), help);
        if (byFours.get()) practiceDoors.load("pageHelp").then(ok => ok && showFours(inside, howMany()));
      };
    box.append(el("summary", "See more"), inside);
    if (unfolded.has(page)) {
      box.open = true;
      fillOnce();
    }
    /** Remembers whether See more is open on this page, and fills it when it opens. */
    box.addEventListener("toggle", () => {
      unfolded[box.open ? "add" : "delete"](page);
      if (box.open) fillOnce();
    });
    return box;
  }
  /** Whether See more shows a few pictures at a time (837). */
  const byFours = practiceSettings.flag("practiceworld.by-fours.v1", false);
  /** How many pictures a page shows: four, or two for someone who asked for two at a time. */
  const howMany = () => (readingLevel.few() ? 2 : T.SHOWN);
  /** The ids of everything on a smaller page. */
  const idsOf = topic => topic.tiles.map(T.idOf);
  /**
   * Splits a page into the four pictures that are used most and the rest. The rest keeps its usual order.
   * @param {Array} items Entries of topics.js, or whole parts of life. A part of life counts what is used inside it.
   * @param {string} page The page they are on.
   * @param {boolean} [next] The order for the next time the app is opened.
   */
  function split(items, page, next) {
    const nameOf = item => item.id || T.idOf(item),
      use = item => (item.tiles ? idsOf(item) : [nameOf(item)]).reduce((sum, id) => sum + myUse.of(id, page, next), 0),
      shown = mostUsed.hold(mostUsed.order(items, use), nameOf, myUse.pin(page, next)).slice(0, howMany());
    return { shown, rest: items.filter(item => !shown.includes(item)) };
  }
  const link = (label, open) => button(label, open, "page-link");
  const topicTile = t => ({ id: t.id, label: t.title, scene: "page-" + t.id, icon: t.icon, open: () => show(t.id) });
  const townTile = () => ({ id: "town", label: "Go to town", scene: "town", icon: "town", open: () => show("town") });
  /** The row of small buttons at the end of See more, on Practice and Play. */
  function under(key) {
    const row = el("div", undefined, "page-links");
    // A link for each quick way in.
    for (const id of T.quick[key]) {
      const e = entry(id);
      row.append(link(e.label, e.open));
    }
    row.append(link("See everything", () => show("all")));
    return row;
  }

  /** How Home names an activity. "Stories" alone doesn't say what about. */
  function homeEntry(id) {
    const topic = T.find(T.pageOf(id)),
      item = topic?.tiles.find(e => T.idOf(e) === id) || id,
      e = entry(item);
    return [T.STORIES, T.TRY].includes(item[1]) ? { ...e, label: topic.title + ": " + e.label } : e;
  }
  /** Home's pictures: favorites first, then habits, then the usual four. */
  function homeTiles(next) {
    const [last] = lastThings(1),
      favorites = myUse.usual() && !next ? [] : playCorner.favorites(),
      use = id => myUse.of(id, "home", next),
      habits = [...T.all.flatMap(idsOf), "lessons", "surprise"].filter(id => use(id) && !favorites.includes(id)),
      own = [...favorites, ...mostUsed.order(habits, use).slice(0, T.SHOWN)].map(homeEntry),
      usual = [
        { id: "practice", label: "Practice", scene: "practice", icon: "practice", open: () => show("practice") },
        { id: "play", label: "Play", scene: "play", icon: "play", open: () => show("play") },
        townTile(),
        last ? { id: "again", label: "Again: " + last.label, scene: last.scene, icon: "play", open: last.open } : entry("pick-for-me")
      ];
    return mostUsed.hold(
      [...own, ...usual.filter(u => !own.some(o => o.id === u.id || u.label === "Again: " + o.label))],
      o => o.id,
      myUse.pin("home", next)
    );
  }
  /** The first pictures of a page as {id, label, scene, icon}, now or the next time the app is opened. For ui-page-help.js. */
  function pictures(key, next) {
    if (key === "home") return homeTiles(next).slice(0, howMany());
    const topic = T.find(key),
      items = topic ? topic.tiles : key === "practice" ? T.practice : key === "play" ? [...T.play, T.town] : [];
    return split(items, key, next).shown.map(item => (topic ? entry(item) : item === T.town ? townTile() : topicTile(item)));
  }

  const builders = {
    /** What is happening now, then four pictures. The rest is under See more. */
    home(p) {
      if (simpleHome.fill(p)) return;
      p.append(townHero());
      const chip = playerChip(),
        tiles = homeTiles(),
        rest = tiles.slice(howMany());
      if (chip) p.append(chip);
      p.append(
        dayWorkspace.nowStrip(),
        grid(tiles.slice(0, howMany())),
        more(() => [...(rest.length ? [grid(rest)] : []), ...homeExtras()]),
        link("For staff and supporters", () => show("staff"))
      );
    },
    /** The Skills page: four topics, the rest under See more. */
    practice(p) {
      const { shown, rest } = split(T.practice, "practice");
      p.append(
        grid(shown.map(topicTile)),
        more(() => [grid(rest.map(topicTile)), under("practice")])
      );
    },
    /** The play page: its most-used pictures first, the rest under See more, and the town. */
    play(p) {
      const { shown, rest } = split([...T.play, T.town], "play"),
        tile = t => (t === T.town ? townTile() : topicTile(t));
      p.append(
        grid(shown.map(tile)),
        more(() => [grid(rest.map(tile)), under("play")])
      );
    },
    /** The staff page: the academy, staff practice, staff lessons and the corner for supporters. */
    staff(p) {
      p.append(
        grid([
          { id: "academy", label: "Staff academy", scene: "academy", icon: "book", open: () => openStaffAcademy() },
          { id: "staff-practice", label: "Staff practice", scene: "staff-practice", icon: "adjust", open: () => dayWorkspace.showStaff() },
          { id: "staff-lessons", label: "Staff lessons", scene: "staff-lessons", icon: "note", open: () => openLessons("staff") },
          { id: "supporter-corner", label: "For supporters", scene: "supporter-corner", icon: "heart", open: () => openSupporterCorner() }
        ]),
        more(staffExtras)
      );
      practiceLoader.warmGroup("academy");
    },
    /** The page with everything on it. */
    all(p) {
      everythingPage(p);
    }
  };
  /** One part of life, one kind of fun, or Town. */
  function topicPage(p, topic) {
    const { shown, rest } = split(topic.tiles, topic.id);
    p.append(grid(shown.map(entry)));
    if (rest.length)
      p.append(
        more(() => {
          // The town to walk in is under See more, so its files come early only for someone who looks there.
          if (topic === T.town) practiceLoader.warmGroup("townWalk");
          return [grid(rest.map(entry))];
        })
      );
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
    if (changed) trail = [...trail, now].slice(-6);
    now = key;
    const p = panel(titleOf(key));
    p.classList.add("world-home");
    p.dataset.page = key;
    if (asks[key]) p.append(el("p", asks[key], "page-ask"));
    if (builders[key]) builders[key](p);
    else topicPage(p, T.find(key));
    if (myUse.usual()) p.append(usualLine());
    frame();
    remember();
    if (changed) globalThis.visitCounter?.note("page-" + ({ practice: "skills", town: "places" }[key] || T.parentOf(key) || key));
  }
  /** Says that the usual pictures are shown for this visit, with the way back to someone's own order (835). */
  function usualLine() {
    const line = el("p", undefined, "helper-line");
    line.append(
      el("span", "Usual pictures for this visit."),
      button("Use my order", () => {
        myUse.setUsual(false);
        show(now);
      })
    );
    return line;
  }
  /** Goes to a page from anywhere: ends the activity, draws the page and starts at its top. */
  function show(key) {
    practiceDoors.leave();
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
    // Only the menu button of the page shown now is marked as current.
    for (const b of document.querySelectorAll(".main-menu button[data-page]")) {
      if (b.dataset.page === here) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    }
    // Which part of the app this is, for its color (11-pages.css). Town and the staff page have one of their own.
    document.body.dataset.area = here !== "day" && ["town", "staff"].includes(now) ? now : here;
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
  /** Records the current page as a step in the browser's history, so Back returns to it. */
  function remember() {
    if (replaying) return;
    const step = place(),
      was = history.state;
    if (was?.practiceworld === step.practiceworld && !!was.inside === !!step.inside) return;
    // The first page of a visit takes the place that is already there, so Back can still leave the site.
    if (!was?.practiceworld) history.replaceState(step, "");
    else history.pushState(step, "");
  }
  /** The browser's Back button: closes a window on top, or shows the page before. */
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
    // Connects each menu button to its page.
    for (const b of document.querySelectorAll(".main-menu button[data-page]")) {
      const key = b.dataset.page;
      // Spoken scanning reads the page first, then the menu.
      b.dataset.secondaryScan = "true";
      if (key === "day") b.addEventListener("click", () => dayWorkspace.openMyDay());
      else if (key !== "talk")
        /** Shows the page, with every See more closed. */
        b.addEventListener("click", () => {
          unfolded.clear();
          show(key);
        });
    }
    on("#back-page", () => back()?.go());
    on("#find-open", () => openSearch());
    /** The name at the top goes Home, unless it is opened in a new tab. */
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
      /** Turns the long Home list on or off, and shows Home again. */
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
    now: () => now,
    pictures,
    grid: items => grid(items.map(entry)),
    byFours,
    trail: () => trail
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
