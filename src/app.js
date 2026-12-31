/**
 * app.js — Starts the app and holds what the whole page shares: the state of each screen, Home, the drawing of the page and a few small helpers (el, button, panel, announce). It loads last.
 */
"use strict";
/*
 * What the whole page shares. Every screen that is drawn on the page (not in a window) reads and changes these, so they are
 * kept in one place. A new visit sets most of them back (src/session.js). `mode` says which screen shows; render() reads it.
 */
const screen = document.getElementById("screen"),
  status = document.getElementById("announcement");
let mode = "home";

// The walkable town: where the person is, the room they are in, and what they carry.
let exploration = null,
  roomGame = null,
  spatial = null,
  spatialEnabled = false,
  sceneSelection = null;
// Downtown's street and the recreation center. The two `…Return` flags say where "Return" leads.
let townWalk = downtown.start(),
  centerPaused = false,
  centerReturn = false,
  downtownReturn = false;
// Hobbies (`rec`) and what is going on in the personal rooms: the apartment, the pots, the album. `recRoom` and `personalRoom` are the open ones.
let rec = recreation.start(),
  recRoom = null,
  recPaused = false,
  personal = personalWorld.start(),
  personalRoom = null,
  personalPaused = false,
  personalWords = [],
  personalDraft = [];
// The café, the market and the older town activities. Their screens load when they are opened (src/doors.js).
// The café and the market start when someone opens one. Their rules come with them (the snacks group in src/loader.js).
let cafeGame = null,
  marketGame = null,
  leisure = null,
  leisureCache = {},
  adventure = null;
// Talks with one person, and life events.
let learnerChat = null,
  learnerPaused = false,
  guidedReturn = false,
  life = null,
  lifeMethod = "choice",
  lifeCategory = "all";
// Cooking and daily activities: the activity, the hands-on controls, and the helper to talk to about it.
let kitchen = null,
  daily = null,
  skillReturn = false,
  skillCache = {},
  hands = null,
  helper = null,
  helperMethod = "choice",
  helperTokens = [],
  helperText = "",
  helperWords = [],
  helperGroup = "all";
// The older staff scenarios, the Communication Lab and hands-on practice.
let scenario = null,
  state = null,
  context = null,
  tokens = [],
  typed = "",
  response = "",
  paused = false,
  activity = null,
  activityGroup = "all",
  activitySymbols = true;
// Words on the talk board, and words the person added.
let sharedDraft = [],
  customWords = [];
let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The older grocery store, café and library are gone. So is what someone saved there, because nothing can open it now.
try {
  localStorage.removeItem("practiceworld:workplace:v1");
} catch {}
/** Whether "Use two buttons" is open, so it stays open from one screen to the next. */
let stepControlsOpen = false;
/**
 * Build voluntary two-switch scanning controls for a single rendered board. They stay folded until someone opens them.
 * The root owns selection via its CSS marker; no persistent scan index is needed.
 * @param {HTMLElement} root - Current board container.
 * @param {boolean} announceMissing - Preserve each screen's empty-activation policy.
 * @returns {HTMLElement[]} One folded section with a button to move and a button to pick.
 */
function manualScanControls(root, announceMissing = true) {
  const box = el("details", undefined, "step-controls"),
    row = el("div", undefined, "actions");
  row.append(
    /** Next choice: moves the outline to the next choice that can be used, and says which one it is. */
    button("Next choice", () => {
      const controls = [...root.querySelectorAll("[data-scan]")].filter(b => !b.disabled);
      const previous = root.querySelector(".scan-target");
      previous?.classList.remove("scan-target");
      const next = practiceUI.nextControl(controls, previous);
      if (next) {
        next.classList.add("scan-target");
        announce("Selected: " + (next.getAttribute("aria-label") || next.textContent));
      }
    }),
    /** Pick this choice: uses the outlined choice, or asks to press Next choice first. */
    button("Pick this choice", () => {
      const target = root.querySelector(".scan-target");
      if (target && !target.disabled) target.click();
      else if (announceMissing) announce("Press Next choice first.");
    })
  );
  box.append(
    el("summary", "Use two buttons"),
    el("p", "One button moves to the next choice. The other picks it. Nothing moves on its own."),
    row
  );
  // Someone who opened it keeps it open, on this screen and the next.
  box.open = stepControlsOpen;
  /** Remember whether the two buttons are open, for this screen and the next. */
  box.addEventListener("toggle", () => {
    stepControlsOpen = box.open;
  });
  return [box];
}

/**
 * Construct optional guidance that remains available to assistive technologies.
 * @param {string} value Authored instruction.
 * @returns {HTMLParagraphElement} Unattached guidance paragraph.
 */
function guidance(value) {
  return el("p", value, "optional-guidance");
}
/**
 * Construct an unattached native element; do not parse participant-controlled markup.
 * @param {string} tag Authored HTML tag name.
 * @param {string|undefined} value Optional plain-text contents.
 * @param {string} [cls] Authored class names.
 * @returns {HTMLElement} Element ready for insertion.
 */
function el(tag, value, cls) {
  const x = document.createElement(tag);
  if (value !== undefined) x.textContent = value;
  if (cls) x.className = cls;
  return x;
}
/**
 * Create a native, non-submit button with authored decorative art.
 * @param {string} label Visible accessible name.
 * @param {function(Event):void} fn Click handler; owns the action and any state update.
 * @param {string} [cls] Optional style classes.
 * @returns {HTMLButtonElement} Unattached native control with bound listener.
 */
function button(label, fn, cls) {
  const b = el("button", label, cls);
  b.type = "button";
  b.addEventListener("click", fn);
  visualKit.decorate(b, visualKit.actionIcon(label));
  return b;
}
/**
 * Puts a small picture and its words in an element. A screen reader hears only the words, not the name of the picture
 * ("White shirt", not "T-shirt, white large square, White shirt").
 * @param {HTMLElement} node The button, list row or other element they go in.
 * @param {string} picture A small picture (emoji).
 * @param {string} words What it is.
 * @returns {HTMLElement} The same element.
 */
function pictured(node, picture, words) {
  const pic = el("span", picture);
  pic.setAttribute("aria-hidden", "true");
  node.append(pic, " " + words);
  return node;
}
/**
 * A choice as a card: a large picture with its words under it. Goes in a `goal-grid`, where all cards are the same size.
 * A screen reader hears only the words.
 * @param {string} picture A small picture (emoji).
 * @param {string} words The name of the choice.
 * @param {Function} fn What happens when it is pressed.
 * @returns {HTMLButtonElement} The card.
 */
function pictureTile(picture, words, fn) {
  const b = button("", fn, "goal-tile"),
    pic = el("span", picture, "goal-pic");
  pic.setAttribute("aria-hidden", "true");
  b.append(pic, el("span", words));
  return b;
}
/**
 * Create a collapsible, remembered-state catalog section for the home screen.
 * Starts folded and remembers the visitor’s choice.
 * @param {string} id Stable key used for the remembered open/closed state.
 * @param {string} title Section heading text.
 * @param {...Node} nodes Child content shown inside the section.
 * @returns {HTMLDetailsElement}
 */
function browseSection(id, title, ...nodes) {
  // Closed by default on a first visit: a long page of every group expanded is the single biggest
  // source of visual overwhelm on the home screen. Once a person opens (or folds) a group, that
  // choice is remembered, so returning visitors see the layout they left it in.
  let openPref = false;
  try {
    openPref = localStorage.getItem("practiceworld.catalogOpen." + id) === "true";
  } catch {}
  const d = el("details", undefined, "world-catalog-section");
  d.dataset.catalog = id;
  d.open = openPref;
  const summary = document.createElement("summary");
  summary.append(el("h3", title));
  d.append(summary, ...nodes);
  /** Remember on this device whether this group of the catalog is open or closed. */
  d.addEventListener("toggle", () => {
    try {
      localStorage.setItem("practiceworld.catalogOpen." + id, String(d.open));
    } catch {}
  });
  return d;
}
// Cancel transient effects before replacing the screen; simulation state remains intact.
/** Stops a melody, if the hobby rooms (ui-hobby-rooms.js) were opened at all. */
function stopMelody() {
  globalThis.stopRecreationTone?.();
}
/**
 * Replace the current screen after cancelling transient audio and animation.
 * @param {string} title Authored screen heading.
 * @returns {HTMLDivElement} Mounted panel containing a focusable heading.
 * @sideEffects Stops recreation tones, speech and animation; replaces screen DOM only.
 */
function panel(title) {
  notePlace();
  stopMelody();
  globalThis.soundFx?.stopAmbient();
  globalThis.skillRoom?.cancel();
  globalThis.practiceAudio?.stop();
  globalThis.skillSound?.stop();
  screen.getAnimations?.({ subtree: true }).forEach(a => a.cancel());
  screen.replaceChildren();
  const p = el("div", undefined, "panel world-panel"),
    h = el("h2", title);
  p.dataset.screenMode = shownMode = mode;
  h.id = "screen-title";
  h.tabIndex = -1;
  document.title = title === "Home" ? "PracticeWorld | Interactive learning" : title + " | PracticeWorld";
  p.append(h);
  screen.append(p);
  if (mode !== "home") {
    mainPages.frame();
    mainPages.remember();
  }
  return p;
}
// Suppress automatic narration during all active pauses, including nested helpers.
/**
 * Read all active pause flags, including nested helpers.
 * @returns {boolean|undefined} Truthy when an active session is paused.
 * @sideEffects None; never changes a session or starts audio.
 */
function isPracticePaused() {
  return (
    marketGame?.paused ||
    cafeGame?.paused ||
    avatarPaused ||
    learnerPaused ||
    learnerChat?.paused ||
    paused ||
    townWalk.paused ||
    centerPaused ||
    recPaused ||
    personalPaused ||
    leisure?.paused ||
    adventure?.paused ||
    life?.paused ||
    exploration?.paused ||
    activity?.paused ||
    kitchen?.paused ||
    daily?.paused ||
    helper?.paused
  );
}
// Heard by screen readers only: what an action changed. The same words are already on the screen for everyone else.
const changes = el("p", undefined, "only-heard");
changes.id = "changes";
changes.setAttribute("role", "status");
status.after(changes);
// Where the person was before this redraw. It only counts until the current action is done.
let placeBefore = null;
/** Remembers the control in use and the one the board highlight was on. See keep-place.js. */
function notePlace() {
  const old = screen.querySelector(".panel"),
    focused = keepPlace.note(old, document.activeElement),
    marked = keepPlace.note(old, old?.querySelector(".scan-target"));
  if (!focused && !marked) return;
  placeBefore = { focused: focused || placeBefore?.focused, marked: marked || placeBefore?.marked };
  /** After the screen is drawn again, put the scan outline back on the same control. */
  queueMicrotask(() => {
    if (!placeBefore) return;
    const next =
      placeBefore.marked && !screen.querySelector(".scan-target") && keepPlace.find(screen.querySelector(".panel"), placeBefore.marked);
    if (next?.matches("[data-scan]")) next.classList.add("scan-target");
    placeBefore = null;
  });
}
/**
 * After a redraw, stay on the control that was used and say what changed. On a new screen, focus its title.
 * @returns {void} Changes focus and may request optional authored narration, within the pause policy.
 */
function focusTitle() {
  const root = screen.querySelector(".panel"),
    was = placeBefore?.focused,
    next = keepPlace.find(root, was);
  if (!next) {
    // A new screen starts at its top, with the way back and the tools in view.
    document.getElementById("screen-title").focus({ preventScroll: true });
    scrollTo(0, 0);
    if (!isPracticePaused()) globalThis.practiceAudio?.readFocus();
    return;
  }
  next.focus({ preventScroll: true });
  keepPlace.show(root, next);
  const news = keepPlace.news(was.lines, keepPlace.linesOf(root));
  sayIn(changes, news);
  if (isPracticePaused()) return;
  if (document.getElementById("audio-auto").checked) globalThis.practiceAudio?.readFocus();
  else if (news) globalThis.practiceAudio?.readStatus(news);
}
/** Screen readers skip a message that is the same as before, so a repeat gets an invisible difference. */
function sayIn(line, text) {
  line.textContent = text && line.textContent === text ? text + "\u00a0" : text;
}
/** An open dialog hides the rest of the page from screen readers, the status line too. The words also go inside it. */
function sayInDialog(text) {
  const room = [...document.querySelectorAll("dialog[open]")].pop();
  if (!room?.matches(":modal")) return;
  let line = room.querySelector(":scope>.only-heard[role=status]");
  if (line) {
    sayIn(line, text);
    return;
  }
  line = el("p", undefined, "only-heard");
  line.setAttribute("role", "status");
  room.append(line);
  // A new status line has to be there for a moment before its words are noticed.
  setTimeout(() => sayIn(line, text), 80);
}
/**
 * Publish transient feedback without retaining a message log.
 * @param {string} t Status text to announce.
 * @returns {void} Updates the live region and may request speech.
 */
function announce(t) {
  if (changes.textContent.includes(t)) changes.textContent = "";
  sayIn(status, t);
  sayInDialog(t);
  if (!isPracticePaused()) globalThis.practiceAudio?.readStatus(t);
}
/** Cancel current narration through the central audio owner. */
function stopSpeech() {
  globalThis.practiceAudio?.stop();
}
// Explicitly start a fresh session; saved fictional task state is handled separately.
/**
 * Ends the current activity and shows a page of the main menu (ui-pages.js).
 * @param {string} [page] Which page. Without one, it is the page someone was on before the activity.
 * @returns {void} Clears the session, but not what is saved, and draws the page.
 */
function home(page) {
  resetPracticeSession();
  mainPages.draw(page);
  announce("");
}
/**
 * Open a practice game by its stable launch id. Used by home tiles and My day "Practice this".
 * It starts a fresh fictional session for the game and never marks a schedule item done.
 * @param {string} id One of dayKit.practiceTargets; unknown ids are ignored.
 * @returns {Promise|void} What the door returns: it ends when the game is on the screen.
 */
function launchPractice(id) {
  if (!dayKit.practiceTargets.includes(id)) return;
  // A walk that was going on is over. The town begins a new one when someone goes there.
  exploration = null;
  roomGame = null;
  guidedReturn = false;
  const [kind, target] = id.split(":");
  if (kind === "daily") return openDaily(target, false);
  if (kind === "kitchen") return openKitchen(target);
  if (kind === "skill") return openSkillsPractice(target);
  if (id === "garden") return openPottedPlants();
  /** Opens a place or game, and only then tells the sticker book, the album and the activity log. What didn't open didn't happen. */
  const go = (group, type, open) =>
    practiceDoors.bring(group, () => {
      globalThis.practiceEvents?.emit(type, { id });
      return open();
    });
  // From a café or a shop, the way out leads to the choice of places in town.
  if (id === "snack") return go("snacks", "game-tried", () => openCafePlay("learner-hub"));
  if (id === "shop" || id === "pet") return go("snacks", "game-tried", () => openMarketPlay(id, "learner-hub"));
  if (id === "bowling") return go("bowling", "place-visited", () => openBowling());
  if (id === "friend" || id === "cafe") return go("townWalk", "place-visited", () => openLearnerChat(id));
  /** Opens the apartment from the guided learner page, so going back returns there. */
  const room = () => {
    guidedReturn = true;
    return openPersonal(id);
  };
  return id === "apartment" ? go("personalRooms", "place-visited", room) : practiceDoors.bring("personalRooms", room);
}
/** The screens of the group "townWalk" (src/loader.js). Their files load when one of them is opened. */
const townScreens = {
  "learner-hub": () => renderLearnerHub(),
  "learner-chat": () => renderLearnerChat(),
  downtown: () => renderDowntown(),
  center: () => renderCenter(),
  daily: () => renderDaily(),
  kitchen: () => renderKitchen(),
  explore: () => renderExplore(),
  life: () => renderLife(),
  activity: () => renderActivity(),
  dsp: () => renderDSP()
};
/** The mode whose screen is on the page. panel() sets it. */
let shownMode = "home";
/**
 * Draws one of them. "Return" in a café, a room or a hobby can lead here before the files have arrived. Then the screen stays as it
 * is, with everything made on it, until the town can take its place. If the town can't load, nothing is lost.
 */
function renderTownScreen() {
  if (practiceLoader.ready("townWalk")) return townScreens[mode]();
  const wanted = mode;
  mode = shownMode;
  /** The town files have arrived: show the screen that was asked for. */
  practiceDoors.bring("townWalk", () => {
    mode = wanted;
    render();
    focusTitle();
  });
}
// Dispatch to feature renderers before shell-owned DSP/AAC screens.
/**
 * Dispatch the current mode to its feature renderer.
 * @returns {void} Redraws the current panel, preserving committed state except for the explicit home route.
 */
function render() {
  // Feature screens own their renderers; dispatch does not reset session data.
  if (mode === "my-day") {
    renderMyDay();
    return;
  }
  if (mode === "my-tools") {
    renderMyTools();
    return;
  }
  if (mode === "market-play") {
    renderMarketPlay();
    return;
  }
  if (mode === "cafe-play") {
    renderCafePlay();
    return;
  }
  if (mode === "avatar") {
    renderAvatarEditor();
    return;
  }
  if (mode === "recreation") {
    renderRecreation();
    return;
  }
  if (mode === "personal") {
    renderPersonal();
    return;
  }
  if (mode === "leisure") {
    renderLeisure();
    return;
  }
  if (mode === "adventure") {
    renderAdventure();
    return;
  }
  if (Object.hasOwn(townScreens, mode)) {
    renderTownScreen();
    return;
  }
  // The communication lab retains its existing pause handling.
  if (paused) {
    const p = panel("Practice paused");
    p.append(
      el("p", response || "Take as much time as you need. No response is required."),
      button(
        "Resume when ready",
        /** Resume: goes back to the practice where it was paused. */
        () => {
          paused = false;
          render();
          focusTitle();
        },
        "primary"
      ),
      /** End practice: goes Home. */
      button("End practice", () => {
        home();
        focusTitle();
      })
    );
    return;
  }
  if (mode === "home") {
    home();
    return;
  }
  renderCommunicationLab();
}
document.getElementById("pause").addEventListener("click", pausePracticeSession);
document.getElementById("quiet-space").addEventListener("click", openQuietSpace);
installSharedAAC();
installPlayPreferences();
// Larger text stays on for the next visit, like the other comfort settings.
{
  const box = document.getElementById("large"),
    saved = practiceSettings.flag("practiceworld.larger-text.v1", false),
    /** Applies Larger text to the page. */
    apply = () => {
      document.body.classList.toggle("large", box.checked);
      document.documentElement.classList.toggle("large-text", box.checked);
    };
  box.checked = saved.get();
  apply();
  /** Turning Larger text on or off saves it on this device and applies it. */
  box.addEventListener("change", () => {
    saved.set(box.checked);
    apply();
  });
}
mainPages.install();
// Every button of the frame has a picture and a word.
for (const [selector, kind] of [
  ["#home", "home"],
  ['.main-menu [data-page="day"]', "day"],
  ['.main-menu [data-page="practice"]', "practice"],
  ['.main-menu [data-page="play"]', "play"],
  ["#shared-aac-toggle", "talk"],
  ["#find-open", "find"],
  ["#audio-start", "sound"],
  ["#quiet-space", "quiet"],
  ["[aria-controls=play-preferences]", "adjust"],
  ["#back-page", "back"],
  ["#pause", "pause"]
])
  document.querySelector(selector).prepend(menuIcon(kind));
rec = { ...rec, access: savedPlayAccess(rec.access) };
applyPlayPreferences();
document.getElementById("audio-stop").addEventListener("click", stopMelody);
/** When the page is hidden, stop the recreation tune. */
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMelody();
});
home();
globalThis.showDemoBanner?.();
if (typeof buildNotesView !== "undefined") buildNotesView.start();
globalThis.maybeShowFrontDoor?.(globalThis.openDeepLink?.() === true);
/**
 * Return from a venue to its recorded hub, prioritizing center, downtown, then guided play.
 * @returns {void} Clears return flags, updates mode, redraws and focuses the title.
 */
function returnFromVenue(done) {
  /** Back from a place in town: runs `done`, then shows the screen the person came from. */
  return practiceDoors.bring("townWalk", () => {
    done?.();
    mode = centerReturn ? "center" : downtownReturn ? "downtown" : guidedReturn ? "learner-hub" : "explore";
    centerReturn = false;
    downtownReturn = false;
    guidedReturn = false;
    render();
    focusTitle();
  });
}
