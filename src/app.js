/**
 * app.js — Application shell and session owner. All feature scripts must load first. Mode routes select renderers; home resets fictional state; panel owns cancellation and focus boundaries.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Shell references
const E = globalThis.practiceEngine;
const screen = document.getElementById("screen");
const status = document.getElementById("announcement");

// Recreation and town navigation
let rec = recreation.start();
let recRoom = null;
let recPaused = false;
let townWalk = downtown.start();
let centerPaused = false;
let centerReturn = false;
let downtownReturn = false;

// Personal venues and session-only communication
let adventure = null;
let leisure = null;
let leisureCache = {};
let personal = personalWorld.start();
let personalRoom = null;
let paintColor = "teal";
let personalPaused = false;
let personalWords = [];
let personalDraft = [];
let sharedDraft = [];

// Active screen and legacy scenario state
let mode = "home";
let scenario = null;
let state = null;
let context = null;
let tokens = [];
let typed = "";
let response = "";
let paused = false;
let learnerChat = null;
let learnerPaused = false;
let guidedReturn = false;

// Daily living and optional partner conversation
let hands = null;
let helper = null;
let helperMethod = "choice";
let helperTokens = [];
let helperText = "";
let helperWords = [];
let helperGroup = "all";
const H = globalThis.skillPlay;
const R = globalThis.skillRoom;
let kitchen = null;
let daily = null;
let skillReturn = false;
let skillCache = {};
let roomGame = null;
let sceneSelection = null;
const Y = globalThis.dailyKit;
const I = globalThis.dailyArt;
const J = globalThis.kitchenKit;
const G = globalThis.roomPlay;
const C = globalThis.contextPlay;
const V = globalThis.visualKit;
const D = globalThis.scenePlay;

// Exploration and authored conversations
let exploration = null;
let spatial = null;
let spatialEnabled = false;
let lifeCategory = "all";
let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const X = globalThis.exploreKit;
const S = globalThis.spatialKit;
let life = null;
let lifeMethod = "choice";
const L = globalThis.lifeSim;

// Communication lab and workplace
let activity = null;
let activityGroup = "all";
let activitySymbols = true;
const A = globalThis.activityKit;
let grocery = null;
let customWords = [];
const K = globalThis.workplaceKit;
let W = K.world("grocery");

/**
 * Build voluntary two-switch scanning controls for a single rendered board.
 * The root owns selection via its CSS marker; no persistent scan index is needed.
 * @param {HTMLElement} root - Current board container.
 * @param {boolean} announceMissing - Preserve each screen's empty-activation policy.
 * @returns {HTMLButtonElement[]} Native navigation and activation buttons.
 */
function manualScanControls(root, announceMissing = true) {
  const scanScope = () => root.querySelector("[data-priority-scan]:not([hidden])") || root;
  return [
    button("Next board control", () => {
      const controls = [...scanScope().querySelectorAll("[data-scan]")].filter(b => !b.disabled);
      const previous = root.querySelector(".scan-target");
      previous?.classList.remove("scan-target");
      const next = practiceUI.nextControl(controls, previous);
      if (next) {
        next.classList.add("scan-target");
        announce("Selected: " + (next.getAttribute("aria-label") || next.textContent));
      }
    }),
    button("Activate selected control", () => {
      const target = scanScope().querySelector(".scan-target");
      if (target && !target.disabled) target.click();
      else if (announceMissing) announce("Choose the next board control first.");
    })
  ];
}

/**
 * Construct optional guidance that remains available to assistive technologies.
 * @param {string} value Authored instruction.
 * @returns {HTMLParagraphElement} Unattached guidance paragraph.
 */
function guidance(value){return el("p",value,"optional-guidance");}
/**
 * Construct an unattached native element; do not parse participant-controlled markup.
 * @param {string} tag Authored HTML tag name.
 * @param {string|undefined} value Optional plain-text contents.
 * @param {string} [cls] Authored class names.
 * @returns {HTMLElement} Element ready for insertion.
 */
function el(tag, value, cls) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (cls) element.className = cls;
  return element;
}
/**
 * Create a native, non-submit button with authored decorative art.
 * @param {string} label Visible accessible name.
 * @param {function(Event):void} fn Click handler; owns the action and any state update.
 * @param {string} [cls] Optional style classes.
 * @returns {HTMLButtonElement} Unattached native control with bound listener.
 */
function button(label, fn, cls) {
  const control = el("button", label, cls);
  control.type = "button";
  control.addEventListener("click", fn);
  V.decorate(control, V.actionIcon(label));
  return control;
}
// Cancel transient effects before replacing the screen; simulation state remains intact.
/**
 * Replace the current screen after cancelling transient audio and animation.
 * @param {string} title Authored screen heading.
 * @returns {HTMLDivElement} Mounted panel containing a focusable heading.
 * @sideEffects Stops recreation tones, speech and animation; replaces screen DOM only.
 */
function panel(title) {
  stopRecreationTone();
  R.cancel();
  globalThis.practiceAudio?.stop();
  globalThis.skillSound?.stop();
  screen.getAnimations?.({subtree:true}).forEach(animation => animation.cancel());
  screen.replaceChildren();

  const container = el("div", undefined, "panel world-panel");
  const heading = el("h2", title);
  container.dataset.screenMode = mode;
  heading.id = "screen-title";
  heading.tabIndex = -1;
  container.append(heading);
  screen.append(container);
  return container;
}
// Suppress automatic narration during all active pauses, including nested helpers.
/**
 * Read all active pause flags, including nested helpers.
 * @returns {boolean|undefined} Truthy when an active session is paused.
 * @sideEffects None; never changes a session or starts audio.
 */
function isPracticePaused() {
  return marketGame.paused||cafeGame.paused||avatarPaused||learnerPaused||learnerChat?.paused||paused||townWalk.paused||centerPaused||recPaused||(isPracticeRoundActive() ? isPracticeRoundPaused() : personalPaused)||leisure?.paused||adventure?.paused||life?.paused||exploration?.paused||activity?.paused||grocery?.paused||kitchen?.paused||daily?.paused||helper?.paused;
}
/**
 * Focus the current screen title and respect the narration pause policy.
 * @returns {void} Changes focus and may request optional authored narration.
 */
function focusTitle(){document.getElementById("screen-title").focus();if(!(isPracticePaused()))globalThis.practiceAudio?.readFocus();}
/**
 * Publish transient feedback without retaining a message log.
 * @param {string} t Status text to announce.
 * @returns {void} Updates the live region and may request speech.
 */
function announce(t){status.textContent=t;if(!(isPracticePaused()))globalThis.practiceAudio?.readStatus(t);}
/** Cancel current narration through the central audio owner. */
function stopSpeech(){globalThis.practiceAudio?.stop();}
// Dispatch to feature renderers before shell-owned DSP/AAC screens.
/**
 * Dispatch the current mode to its feature renderer.
 * @returns {void} Redraws the current panel, preserving committed state except for the explicit home route.
 */
function render(){
  // Feature screens own their renderers; dispatch does not reset session data.
  if(mode==="market-play"){renderMarketPlay();return;}
  if(mode==="cafe-play"){renderCafePlay();return;}
  if(mode==="avatar"){renderAvatarEditor();return;}
  if(mode==="learner-hub"){renderLearnerHub();return;}
  if(mode==="learner-chat"){renderLearnerChat();return;}
  if(mode==="downtown"){renderDowntown();return;}
  if(mode==="center"){renderCenter();return;}
  if(mode==="recreation"){renderRecreation();return;}
  if(mode==="personal"){renderPersonal();return;}
  if(mode==="leisure"){renderLeisure();return;}
  if(mode==="adventure"){renderAdventure();return;}
  if(mode==="daily"){renderDaily();return;}
  if(mode==="kitchen"){renderKitchen();return;}
  if(mode==="explore"){renderExplore();return;}
  if(mode==="life"){renderLife();return;}
  if(mode==="activity"){renderActivity();return;}
  if(mode==="grocery"){renderGrocery();return;}
  // Legacy modes retain their existing pause and scenario handling.
  if(paused){const p=panel("Practice paused");p.append(el("p",response||"Take as much time as you need. No response is required."),button("Resume when ready",()=>{paused=false;render();focusTitle();},"primary"),button("End practice",()=>{home();focusTitle();}));return;}
  if(mode==="home"){home();return;}
  if(mode==="dsp"){renderDSP();return;}
  renderCommunicationLab();
}
document.getElementById("home").addEventListener("click",()=>{home();focusTitle();});
document.getElementById("pause").addEventListener("click",pausePracticeSession);
document.getElementById("large").addEventListener("change",e=>document.body.classList.toggle("large",e.target.checked));

installSharedAAC();
installPlayPreferences();
applyPlayPreferences();
document.getElementById("audio-stop").addEventListener("click",stopRecreationTone);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopRecreationTone();});
home();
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
