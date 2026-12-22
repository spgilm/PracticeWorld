/**
 * app.js — Application shell and session owner. All feature scripts must load first. Mode routes select renderers; home resets fictional state; panel owns cancellation and focus boundaries.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Shared session state, shell navigation, DOM helpers and startup.
const E = globalThis.practiceEngine,
  screen = document.getElementById("screen"),
  status = document.getElementById("announcement");
let rec = recreation.start(),
  recRoom = null,
  recPaused = false,
  townWalk = downtown.start(),
  centerPaused = false,
  centerReturn = false,
  downtownReturn = false;
let adventure = null,
  leisure = null,
  leisureCache = {},
  personal = personalWorld.start(),
  personalRoom = null,
  paintColor = "teal",
  personalPaused = false,
  personalWords = [],
  personalDraft = [],
  sharedDraft = [];
let mode = "home",
  scenario = null,
  state = null,
  context = null,
  tokens = [],
  typed = "",
  response = "",
  paused = false;
let learnerChat = null,
  learnerPaused = false,
  guidedReturn = false;
let hands = null,
  helper = null,
  helperMethod = "choice",
  helperTokens = [],
  helperText = "",
  helperWords = [],
  helperGroup = "all";
const H = globalThis.skillPlay,
  R = globalThis.skillRoom;
let kitchen = null,
  daily = null,
  skillReturn = false,
  skillCache = {},
  roomGame = null,
  sceneSelection = null;
const Y = globalThis.dailyKit,
  I = globalThis.dailyArt;
const J = globalThis.kitchenKit;
const G = globalThis.roomPlay,
  C = globalThis.contextPlay,
  V = globalThis.visualKit,
  D = globalThis.scenePlay;
let exploration = null,
  spatial = null,
  spatialEnabled = false,
  lifeCategory = "all",
  reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const X = globalThis.exploreKit,
  S = globalThis.spatialKit;
let life = null,
  lifeMethod = "choice";
const L = globalThis.lifeSim;
let activity = null,
  activityGroup = "all",
  activitySymbols = true;
const A = globalThis.activityKit;
let grocery = null,
  customWords = [];
const K = globalThis.workplaceKit;
let W = K.world("grocery");
// What is on the café plate and in the basket. The screens for them load when they are opened (src/doors.js).
let cafeGame = cafePlay.start(),
  marketGame = marketPlay.start();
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
  V.decorate(b, V.actionIcon(label));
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
  d.addEventListener("toggle", () => {
    try {
      localStorage.setItem("practiceworld.catalogOpen." + id, String(d.open));
    } catch {}
  });
  return d;
}
// Cancel transient effects before replacing the screen; simulation state remains intact.
/**
 * Replace the current screen after cancelling transient audio and animation.
 * @param {string} title Authored screen heading.
 * @returns {HTMLDivElement} Mounted panel containing a focusable heading.
 * @sideEffects Stops recreation tones, speech and animation; replaces screen DOM only.
 */
function panel(title) {
  notePlace();
  stopRecreationTone();
  globalThis.soundFx?.stopAmbient();
  R.cancel();
  globalThis.practiceAudio?.stop();
  globalThis.skillSound?.stop();
  screen.getAnimations?.({ subtree: true }).forEach(a => a.cancel());
  screen.replaceChildren();
  const p = el("div", undefined, "panel world-panel"),
    h = el("h2", title);
  p.dataset.screenMode = mode;
  h.id = "screen-title";
  h.tabIndex = -1;
  document.title = mode === "home" ? "PracticeWorld | Interactive learning" : title + " | PracticeWorld";
  p.append(h);
  screen.append(p);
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
    marketGame.paused ||
    cafeGame.paused ||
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
    grocery?.paused ||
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
    document.getElementById("screen-title").focus();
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
 * Start a new fictional session and render its dashboard.
 * @returns {void} Clears active world state and private drafts; retains explicitly supported appearance/preferences.
 * @sideEffects Stops speech, resets in-memory feature models, creates new dashboard controls.
 */
function home() {
  resetPracticeSession();
  const p = panel("Choose a practice experience");
  p.classList.add("world-home");
  p.append(townHero());
  const exploreChoices = el("div", undefined, "grid visual-launcher"),
    staffChoices = el("div", undefined, "grid visual-launcher");
  for (const [role, label] of [
    ["learner", "Explore the town"],
    ["staff", "Explore the staff residence"]
  ]) {
    const b = button(
      label,
      () => {
        exploration = X.start(role, Math.floor(Math.random() * 4294967296));
        roomGame = newAvatarRoom(role);
        mode = "explore";
        render();
        focusTitle();
      },
      "primary visual-mode"
    );
    b.prepend(V.art(role === "learner" ? "town" : "residence"));
    if (role === "learner") {
      const start = button("Start playing", startLearnerPlay, "primary visual-mode world-tile tone-lilac");
      start.replaceChildren(launchArt("play"), document.createTextNode("Start playing"));
      start.classList.add("guided-launch");
      const townArt = launchArt("town");
      townArt.classList.add("mode-art");
      b.replaceChildren(townArt, document.createTextNode(label));
      b.classList.add("world-tile", "tone-sky");
      exploreChoices.classList.add("world-home-tiles");
      exploreChoices.append(start, b);
    } else staffChoices.append(b);
  }
  p.append(exploreChoices);
  const quick = el("div", undefined, "world-quick-grid");
  const launchDayActivity = launchPractice;
  const dayButton = button("My day", () => dayWorkspace.openMyDay(), "primary day-entry");
  dayButton.replaceChildren(launchArt("day"), document.createTextNode("My day"));
  p.append(dayButton);
  const studentLessons = button("Everyday lessons", () => openLessons("student"), "primary day-entry");
  studentLessons.prepend(toolIcon("book"));
  const staffLessons = button("Staff lessons", () => openLessons("staff"), "primary staff-entry");
  staffLessons.prepend(toolIcon("book"));
  p.append(studentLessons, staffLessons);
  for (const [id, label, kind, tone] of dayKit.catalog) {
    quick.append(worldQuickTile(label, () => launchDayActivity(id), kind, tone, id));
  }
  const staffEntry = button("Staff practice", dayWorkspace.showStaff, "primary staff-entry");
  staffEntry.prepend(toolIcon("adjust"));
  const edit = worldTile("Customize my avatar", openAvatarEditor, "talk", "lilac");
  edit.classList.add("avatar-home-entry");
  edit.replaceChildren(characterIllustration("Player", "waiting", avatarProfile.outfit), el("span", "Customize my avatar"));
  const games = el("div", undefined, "world-play-grid");
  for (const [id, label, kind, tone] of dayKit.games) {
    games.append(worldQuickTile(label, () => launchDayActivity(id), kind, tone, id));
  }
  const foldAll = el("div", undefined, "world-catalog-fold-all");
  foldAll.append(
    button(
      "Fold all groups closed",
      () => {
        document.querySelectorAll("#screen .world-catalog-section").forEach(d => {
          d.open = false;
        });
      },
      "secondary-action"
    ),
    button(
      "Open all groups",
      () => {
        document.querySelectorAll("#screen .world-catalog-section").forEach(d => {
          d.open = true;
        });
      },
      "secondary-action"
    )
  );
  p.append(
    quick,
    games,
    edit,
    el("h3", "More places and activities", "world-catalog-heading"),
    el("p", "Choose a group to see its activities.", "world-catalog-caption"),
    foldAll
  );
  const adventureCards = el("div", undefined, "grid visual-launcher");
  // The adventures themselves load when one is picked (group "adventures" in src/loader.js).
  for (const [id, title] of [
    ["picnic", "Plan a park picnic"],
    ["market", "Visit the weekend market"],
    ["library", "Find a new hobby"],
    ["concert", "Catch a live show"]
  ]) {
    const b = button(
      title,
      async () => {
        if (!(await practiceDoors.load("adventures"))) return;
        adventure = adventureKit.start(id);
        mode = "adventure";
        render();
        focusTitle();
      },
      "primary visual-mode"
    );
    const icon = placeArt.draw(id, "mode-art");
    icon.setAttribute("aria-hidden", "true");
    b.prepend(icon);
    adventureCards.append(b);
  }
  p.append(browseSection("adventures", "Everyday adventures", adventureCards));
  const kitchenCards = el("div", undefined, "grid visual-launcher");
  for (const r of J.recipes) {
    const b = button(
      r.name,
      () => {
        kitchen = J.start(r.id);
        mode = "kitchen";
        render();
        focusTitle();
      },
      "primary visual-mode"
    );
    b.prepend(I.art({ sandwich: "bread", fruit: "apple", cereal: "milk" }[r.id]));
    b.firstChild.setAttribute("aria-hidden", "true");
    kitchenCards.append(b);
  }
  const dailyCards = el("div", undefined, "grid visual-launcher");
  for (const d of Y.defs) dailyCards.append(skillCard(d.title, d.art, () => openDaily(d.id, false)));
  p.append(browseSection("life-skills", "Everyday life skills", kitchenCards, dailyCards));
  const roles = el("div", undefined, "grid visual-launcher secondary-launcher");
  for (const [role, place, label] of [
    ["staff", "home", "Staff simulator · support at home"],
    ["learner", "work", "Life practice · workplace"],
    ["learner", "community", "Life practice · community"],
    ["learner", "daily", "Life practice · everyday living"]
  ]) {
    const b = button(
      label,
      () => {
        life = L.start(role, place, Math.floor(Math.random() * 4294967296));
        lifeMethod = "choice";
        lifeCategory = "all";
        tokens = [];
        typed = "";
        customWords = [];
        mode = "life";
        render();
        focusTitle();
      },
      "primary visual-mode"
    );
    b.prepend(V.art(role === "staff" ? "residence" : place));
    if (role === "staff") staffChoices.append(b);
    else roles.append(b);
  }
  p.append(browseSection("conversations", "Life practice conversations", roles));
  p.append(
    staffEntry,
    browseSection(
      "staff-training",
      "Staff training — play as a support professional",
      el("p", "These activities are for staff, not the learner game."),
      staffChoices
    )
  );
  const g = el("div", undefined, "grid");
  for (const s of [...scenarios, K.partner]) {
    const b = button(
      s.title,
      () => {
        scenario = s;
        state = E.begin(s);
        mode = "dsp";
        render();
        focusTitle();
      },
      "primary"
    );
    b.append(el("small", s.tag));
    g.append(b);
  }
  p.append(browseSection("dsp-academy", "DSP Academy", g));
  const worlds = el("div", undefined, "grid");
  for (const id of Object.keys(K.definitions)) {
    const label = id === "grocery" ? "Explore the grocery store" : id === "cafe" ? "Explore the café" : "Explore the library";
    worlds.append(
      button(
        label,
        () => {
          W = K.world(id);
          mode = "grocery";
          grocery = W.start();
          tokens = [];
          typed = "";
          customWords = [];
          render();
          focusTitle();
        },
        "primary"
      )
    );
  }
  p.append(browseSection("workplace", "Interactive Workplace", worlds));
  const activitiesGrid = el("div", undefined, "grid");
  for (const d of A.activities) {
    const b = button(
      d.title,
      () => {
        activity = A.start(d.id);
        activityGroup = "all";
        activitySymbols = true;
        tokens = [];
        typed = "";
        customWords = [];
        mode = "activity";
        render();
        focusTitle();
      },
      "primary"
    );
    b.append(el("small", d.tag));
    activitiesGrid.append(b);
  }
  p.append(browseSection("hands-on", "Hands-on practice", activitiesGrid));
  try {
    if (K.load(localStorage))
      p.append(
        button("Restore saved practice", () => {
          try {
            const saved = K.load(localStorage);
            if (!saved) return;
            W = K.world(saved.id);
            grocery = saved.state;
            mode = "grocery";
            render();
            focusTitle();
          } catch {
            announce("Saved practice is unavailable or invalid.");
          }
        })
      );
  } catch {
    p.append(el("p", "Saved practice is unavailable or invalid."));
  }
  const deletePractice = button("Delete saved practice", () => {
    try {
      K.forget(localStorage);
      home();
      focusTitle();
      announce("Saved practice deleted.");
    } catch {
      announce("Browser storage is unavailable.");
    }
  });
  deletePractice.classList.add("delete-practice");
  const w = el("div", undefined, "grid");
  for (const c of contexts)
    w.append(
      button(
        c.title,
        () => {
          context = c;
          mode = "aac";
          tokens = [];
          typed = "";
          response = c.prompt;
          render();
          focusTitle();
        },
        "primary"
      )
    );
  p.append(
    browseSection(
      "communication-lab",
      "Workplace Communication Lab",
      el("p", "Use a practice board or your own words to communicate with fictional people."),
      w
    )
  );
  if (typeof playerChip === "function") {
    const chip = playerChip();
    if (chip) p.append(chip);
  }
  if (typeof suggestionCard === "function") {
    const card = suggestionCard();
    if (card) p.append(card);
  }
  if (typeof townEventBanner === "function") p.append(townEventBanner());
  if (typeof playCorner !== "undefined") p.append(playCorner.section("play"), playCorner.section("skills"));
  p.append(deletePractice);
  organizeHome(p, { quick, games, edit, exploreChoices, dayButton, staffEntry, studentLessons, staffLessons, foldAll });
  announce("");
}
/**
 * Open a practice game by its stable launch id. Used by home tiles and My day "Practice this".
 * @param {string} id One of dayKit.practiceTargets; unknown ids are ignored.
 * @returns {void} Starts a fresh fictional town session for the game; never marks a schedule item done.
 */
function launchPractice(id) {
  if (!dayKit.practiceTargets.includes(id)) return;
  exploration = X.start("learner", Math.floor(Math.random() * 4294967296));
  roomGame = newAvatarRoom("learner");
  guidedReturn = false;
  const [kind, target] = id.split(":");
  if (kind === "daily") {
    openDaily(target, false);
    return;
  }
  if (kind === "kitchen") {
    kitchen = J.start(target);
    mode = "kitchen";
    render();
    focusTitle();
    return;
  }
  if (kind === "skill") {
    openSkillsPractice(target);
    return;
  }
  // Places and games announce themselves for stickers and the album.
  if (["snack", "garden", "shop", "pet"].includes(id)) globalThis.practiceEvents?.emit("game-tried", { id });
  else if (["cafe", "friend", "bowling", "apartment"].includes(id)) globalThis.practiceEvents?.emit("place-visited", { id });
  if (["snack", "shop", "pet"].includes(id)) {
    mode = "learner-hub";
    if (id === "snack") openCafePlay();
    else openMarketPlay(id);
    return;
  }
  if (id === "friend" || id === "cafe") openLearnerChat(id);
  else {
    guidedReturn = true;
    openPersonal(id);
  }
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
  if (mode === "learner-hub") {
    renderLearnerHub();
    return;
  }
  if (mode === "learner-chat") {
    renderLearnerChat();
    return;
  }
  if (mode === "downtown") {
    renderDowntown();
    return;
  }
  if (mode === "center") {
    renderCenter();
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
  if (mode === "daily") {
    renderDaily();
    return;
  }
  if (mode === "kitchen") {
    renderKitchen();
    return;
  }
  if (mode === "explore") {
    renderExplore();
    return;
  }
  if (mode === "life") {
    renderLife();
    return;
  }
  if (mode === "activity") {
    renderActivity();
    return;
  }
  if (mode === "grocery") {
    renderGrocery();
    return;
  }
  // Legacy modes retain their existing pause and scenario handling.
  if (paused) {
    const p = panel("Practice paused");
    p.append(
      el("p", response || "Take as much time as you need. No response is required."),
      button(
        "Resume when ready",
        () => {
          paused = false;
          render();
          focusTitle();
        },
        "primary"
      ),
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
  if (mode === "dsp") {
    renderDSP();
    return;
  }
  renderCommunicationLab();
}
document.getElementById("home").addEventListener("click", () => {
  home();
  focusTitle();
});
document.getElementById("pause").addEventListener("click", pausePracticeSession);
// Larger text stays on for the next visit, like the other comfort settings.
{
  const box = document.getElementById("large"),
    saved = practiceSettings.flag("practiceworld.larger-text.v1", false),
    apply = () => {
      document.body.classList.toggle("large", box.checked);
      document.documentElement.classList.toggle("large-text", box.checked);
    };
  box.checked = saved.get();
  apply();
  box.addEventListener("change", () => {
    saved.set(box.checked);
    apply();
  });
}

document.getElementById("quiet-space").addEventListener("click", openQuietSpace);
installSharedAAC();
installPlayPreferences();
for (const [selector, kind] of [
  ["#home", "home"],
  ["#pause", "pause"],
  ["#shared-aac-toggle", "talk"],
  ["[aria-controls=play-preferences]", "adjust"],
  ["#audio-start", "sound"],
  ["#quiet-space", "quiet"]
]) {
  const control = document.querySelector(selector);
  control.querySelector("span")?.remove();
  control.prepend(toolIcon(kind));
}
rec = { ...rec, access: savedPlayAccess(rec.access) };
applyPlayPreferences();
document.getElementById("audio-stop").addEventListener("click", stopRecreationTone);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopRecreationTone();
});
home();
globalThis.showDemoBanner?.();
if (typeof buildNotesView !== "undefined") buildNotesView.start();
globalThis.maybeShowFrontDoor?.(globalThis.openDeepLink?.() === true);
/**
 * Return from a venue to its recorded hub, prioritizing center, downtown, then guided play.
 * @returns {void} Clears return flags, updates mode, redraws and focuses the title.
 */
function returnFromVenue() {
  mode = centerReturn ? "center" : downtownReturn ? "downtown" : guidedReturn ? "learner-hub" : "explore";
  centerReturn = false;
  downtownReturn = false;
  guidedReturn = false;
  render();
  focusTitle();
}

/** Keep the familiar long layout available as an explicit display preference. */
function organizeHome(panel, { quick, games, edit, exploreChoices, dayButton, staffEntry, studentLessons, staffLessons, foldAll }) {
  const pages = [
    ["home", "Home"],
    ["places", "Places"],
    ["play", "Play"],
    ["skills", "Skills"],
    ["staff", "Staff"],
    ["all", "All activities"]
  ];
  const deck = el("div", undefined, "launch-deck");
  exploreChoices.before(deck);
  deck.append(exploreChoices, dayButton, edit);
  const [startPlaying, exploreTown] = exploreChoices.querySelectorAll("button");
  pictureTiles.dress(startPlaying, "play");
  pictureTiles.dress(exploreTown, "town");
  pictureTiles.dress(dayButton, "day");
  // The avatar tile shows the player up close instead of a place.
  const me = cropCharacter(edit.querySelector("svg"), "0 0 240 200"),
    meBox = el("span", undefined, "launch-figure avatar-figure"),
    meLabel = el("span", undefined, "launch-label");
  meBox.append(me);
  meLabel.append(el("strong", "Customize my avatar"));
  edit.replaceChildren(meBox, meLabel);
  edit.classList.add("picture-tile");
  const practice = button("Practice real situations", () => openLessons("student", true), "lead-tile");
  practice.setAttribute("aria-label", "Practice real situations");
  const description = el("span", "Social · Education · Work");
  description.id = "practice-areas";
  practice.setAttribute("aria-describedby", description.id);
  pictureTiles.dress(practice, "practice", { icon: toolIcon("book"), note: description, wide: true });
  practice.dataset.secondaryScan = "true";
  const skills = button("Work and community skills", () => openSkillsPractice(), "lead-tile");
  const skillsNote = el("span", "Jobs · Money · Safety");
  skillsNote.id = "skills-areas";
  skills.setAttribute("aria-label", "Work and community skills");
  skills.setAttribute("aria-describedby", skillsNote.id);
  pictureTiles.dress(skills, "skills", { icon: toolIcon("bag"), note: skillsNote, wide: true });
  skills.dataset.secondaryScan = "true";
  const lead = el("div", undefined, "picture-row picture-row-lead");
  lead.append(practice, skills);
  deck.before(lead);
  // Practice tools for work and everyday life; each appears once its module is loaded.
  const lifeTools = el("section", undefined, "life-tools");
  const lifeGrid = el("div", undefined, "picture-row life-tool-grid");
  studentLessons.classList.remove("day-entry", "primary");
  studentLessons.dataset.secondaryScan = "true";
  lifeGrid.append(pictureTiles.dress(studentLessons, "lessons"));
  for (const [label, fn, icon] of [
    ["Interview studio", "openInterviewStudio", "💼"],
    ["Money practice", "openMoneyPractice", "💵"],
    ["Travel training", "openTravelTraining", "🚌"],
    ["My meeting", "openMyMeeting", "🗣️"],
    ["How do they feel?", "openFeelingsPractice", "🙂"]
  ]) {
    if (typeof globalThis[fn] !== "function") continue;
    const tile = button(label, () => globalThis[fn](), "life-tool");
    tile.dataset.tool = fn;
    tile.dataset.secondaryScan = "true";
    const mark = el("span", icon, "life-tool-icon");
    lifeGrid.append(pictureTiles.dress(tile, fn, { icon: mark }));
  }
  lifeTools.append(el("h3", "Tools for work and life"), lifeGrid);
  lead.after(lifeTools);
  // AccessFlow's visual schedule leads the home page: Now, Next and support before everything else.
  const now = dayWorkspace.nowCard();
  panel.querySelector(".town-hero").after(now);
  const academy = button("Staff academy", () => openStaffAcademy(), "staff-entry academy-entry");
  const academyNote = el("span", "Courses, practice shifts and a note coach, with rules for every state. In four languages.");
  academyNote.id = "academy-about";
  academy.setAttribute("aria-label", "Staff academy");
  academy.setAttribute("aria-describedby", academyNote.id);
  const staffRow = el("div", undefined, "picture-row staff-row");
  staffLessons.before(staffRow);
  for (const b of [staffLessons, staffEntry]) b.classList.remove("primary");
  staffRow.append(
    pictureTiles.dress(academy, "academy", { icon: toolIcon("book"), note: academyNote, wide: true }),
    pictureTiles.dress(staffLessons, "staff-lessons"),
    pictureTiles.dress(staffEntry, "staff-practice"),
    pictureTiles.dress(
      button("For supporters", () => openSupporterCorner(), "staff-entry"),
      "supporter-corner"
    )
  );
  for (const [box, ids] of [
    [quick, dayKit.catalog],
    [games, dayKit.games]
  ])
    [...box.children].forEach((b, i) => pictureTiles.dress(b, ids[i][0]));
  // Main Street's places, one tap away.
  const street = el("section", undefined, "street-places"),
    streetGrid = el("div", undefined, "picture-row picture-row-small");
  for (const place of townPlaces.places) {
    const b = button(place.title, () => openTownPlace(place.id), "street-place");
    b.dataset.secondaryScan = "true";
    streetGrid.append(pictureTiles.dress(b, [place.setting, ...place.cast.slice(0, 1)]));
  }
  street.append(el("h3", "On Main Street"), streetGrid);
  quick.after(street);
  // Gus, the town guide, sits under the Now card.
  const guide = typeof guideCard === "function" ? guideCard() : null;
  if (guide) now.after(guide);
  // Picture groups come before the older fold-out groups on their pages.
  const corner = name => panel.querySelector('[data-catalog="' + name + '"]');
  if (corner("play-corner")) games.after(corner("play-corner"));
  if (corner("skill-corner")) lifeTools.after(corner("skill-corner"));
  // What was practiced last comes right after the Now card. Until there is something, Gus has that spot.
  const again = recentRow();
  if (again) {
    now.after(again);
    if (guide) deck.after(guide);
  }
  // This week's event sits beside the Now card on a wide screen.
  const event = panel.querySelector(".town-event-banner");
  if (event) (again || guide || now).after(event);
  const finder = button("Find something", () => openSearch(), "find-open");
  finder.dataset.secondaryScan = "true";
  const groups = new Map([
    ...(guide ? [[guide, "home"]] : []),
    ...(again ? [[again, "home"]] : []),
    [now, "home"],
    [lead, "home"],
    [lifeTools, "skills"],
    [staffRow, "staff"],
    [quick, "places"],
    [street, "places"],
    [games, "play"],
    [deck, "home"],
    [foldAll, "all"]
  ]);
  const categories = {
    "staff-training": "staff",
    "dsp-academy": "staff",
    adventures: "play",
    "hands-on": "play",
    workplace: "skills",
    "life-skills": "skills",
    conversations: "places",
    "communication-lab": "skills",
    "play-corner": "play",
    "skill-corner": "skills",
    "town-event": "home",
    "player-chip": "home",
    "try-today": "home"
  };
  const title = panel.querySelector("#screen-title");
  for (const node of panel.children) {
    if (node === title || groups.has(node)) continue;
    if (node.matches(".town-hero")) groups.set(node, "home");
    else if (node.matches(".world-catalog-heading,.world-catalog-caption")) groups.set(node, "all");
    else groups.set(node, categories[node.dataset.catalog] || "skills");
  }
  let initial = "home";
  try {
    if (localStorage.getItem("practiceworld.homeLayout") === "all") initial = "all";
  } catch {}
  const heading = el("h3", undefined, "page-heading");
  heading.setAttribute("aria-live", "polite");
  const prompts = {
    places: "Where would you like to go?",
    play: "Choose a game",
    skills: "What would you like to learn?",
    staff: "Staff training and practice",
    all: "All activities"
  };
  const bar = pageChoices("Activity pages", pages, initial, key => {
    for (const [node, group] of groups) node.hidden = key !== "all" && key !== group && !(node === lead && key === "skills");
    panel.dataset.page = key;
    if (key === "staff") practiceLoader.warmGroup("academy");
    heading.hidden = key === "home";
    heading.textContent = prompts[key] || "";
    try {
      localStorage.setItem("practiceworld.homeLayout", key === "all" ? "all" : "pages");
    } catch {}
  });
  // Keep the primary play and town controls first in manual spoken scanning.
  for (const item of bar.children) item.dataset.secondaryScan = "true";
  title.after(bar, finder, heading);
  if (typeof simpleHome !== "undefined") simpleHome.apply(panel);
}
