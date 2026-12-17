/**
 * app.js — Application shell and session owner. All feature scripts must load first. Mode routes select renderers; home resets fictional state; panel owns cancellation and focus boundaries.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Shared session state, shell navigation, DOM helpers and startup.
const E=globalThis.practiceEngine, screen=document.getElementById("screen"), status=document.getElementById("announcement");
let rec=recreation.start(),recRoom=null,recPaused=false,townWalk=downtown.start(),centerPaused=false,centerReturn=false,downtownReturn=false;
let adventure=null,leisure=null,leisureCache={},personal=personalWorld.start(),personalRoom=null,paintColor="teal",personalPaused=false,personalWords=[],personalDraft=[],sharedDraft=[];
let mode="home",scenario=null,state=null,context=null,tokens=[],typed="",response="",paused=false;
let learnerChat=null,learnerPaused=false,guidedReturn=false;
let hands=null,helper=null,helperMethod="choice",helperTokens=[],helperText="",helperWords=[],helperGroup="all";const H=globalThis.skillPlay,R=globalThis.skillRoom;
let kitchen=null,daily=null,skillReturn=false,skillCache={},roomGame=null,sceneSelection=null;const Y=globalThis.dailyKit,I=globalThis.dailyArt;const J=globalThis.kitchenKit;const G=globalThis.roomPlay,C=globalThis.contextPlay,V=globalThis.visualKit,D=globalThis.scenePlay;
let exploration=null,spatial=null,spatialEnabled=false,lifeCategory="all",reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const X=globalThis.exploreKit,S=globalThis.spatialKit;
let life=null,lifeMethod="choice"; const L=globalThis.lifeSim;
let activity=null,activityGroup="all",activitySymbols=true; const A=globalThis.activityKit;
let grocery=null,customWords=[]; const K=globalThis.workplaceKit; let W=K.world("grocery");
/**
 * Build voluntary two-switch scanning controls for a single rendered board.
 * The root owns selection via its CSS marker; no persistent scan index is needed.
 * Optional secondary controls follow primary word/choice tiles, independent of visual layout.
 * @param {HTMLElement} root - Current board container.
 * @param {boolean} announceMissing - Preserve each screen's empty-activation policy.
 * @returns {HTMLButtonElement[]} Native navigation and activation buttons.
 */
function manualScanControls(root, announceMissing = true) {
  return [
    button("Next board control", () => {
      const controls = [...root.querySelectorAll("[data-scan]"), ...root.querySelectorAll("[data-scan-secondary]")].filter(b => !b.disabled);
      const previous = root.querySelector(".scan-target");
      previous?.classList.remove("scan-target");
      const next = practiceUI.nextControl(controls, previous);
      if (next) {
        next.classList.add("scan-target");
        announce("Selected: " + (next.getAttribute("aria-label") || next.textContent));
      }
    }),
    button("Activate selected control", () => {
      const target = root.querySelector(".scan-target");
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
function el(tag,value,cls){const x=document.createElement(tag);if(value!==undefined)x.textContent=value;if(cls)x.className=cls;return x;}
/**
 * Create a native, non-submit button with authored decorative art.
 * @param {string} label Visible accessible name.
 * @param {function(Event):void} fn Click handler; owns the action and any state update.
 * @param {string} [cls] Optional style classes.
 * @returns {HTMLButtonElement} Unattached native control with bound listener.
 */
function button(label,fn,cls){const b=el("button",label,cls);b.type="button";b.addEventListener("click",fn);V.decorate(b,V.actionIcon(label));return b;}
// Cancel transient effects before replacing the screen; simulation state remains intact.
/**
 * Replace the current screen after cancelling transient audio and animation.
 * @param {string} title Authored screen heading.
 * @returns {HTMLDivElement} Mounted panel containing a focusable heading.
 * @sideEffects Stops recreation tones, speech and animation; replaces screen DOM only.
 */
function panel(title){stopRecreationTone();R.cancel();globalThis.practiceAudio?.stop();globalThis.skillSound?.stop();screen.getAnimations?.({subtree:true}).forEach(a=>a.cancel());screen.replaceChildren();const p=el("div",undefined,"panel world-panel"),h=el("h2",title);p.dataset.screenMode=mode;h.id="screen-title";h.tabIndex=-1;p.append(h);screen.append(p);return p;}
// Suppress automatic narration during all active pauses, including nested helpers.
/**
 * Read all active pause flags, including nested helpers.
 * @returns {boolean|undefined} Truthy when an active session is paused.
 * @sideEffects None; never changes a session or starts audio.
 */
function isPracticePaused() {
  return marketGame.paused||cafeGame.paused||avatarPaused||learnerPaused||learnerChat?.paused||paused||townWalk.paused||centerPaused||recPaused||personalPaused||leisure?.paused||adventure?.paused||life?.paused||exploration?.paused||activity?.paused||grocery?.paused||kitchen?.paused||daily?.paused||helper?.paused;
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
// Explicitly start a fresh session; saved fictional task state is handled separately.
/**
 * Start a new fictional session and render its dashboard.
 * @returns {void} Clears active world state and private drafts; retains explicitly supported appearance/preferences.
 * @sideEffects Stops speech, resets in-memory feature models, creates new dashboard controls.
 */
function home(staff=false){resetPracticeSession();if(staff)mode="staff-home";const p=panel(staff?"Staff training":"Choose a practice experience");p.classList.add("world-home");p.append(worldWelcome());const exploreChoices=el("div",undefined,"grid visual-launcher"),staffChoices=el("div",undefined,"grid visual-launcher");for(const [role,label] of [["learner","Explore the student town"],["staff","Explore the staff residence"]]){const b=button(label,()=>{exploration=X.start(role,Math.floor(Math.random()*4294967296));roomGame=newAvatarRoom(role);mode="explore";render();focusTitle();},"primary visual-mode");b.prepend(V.art(role==="learner"?"town":"residence"));if(role==="learner"){const start=worldTile("Start playing",startLearnerPlay,"play","lilac");start.classList.add("guided-launch");const townArt=worldSticker("town");townArt.classList.add("mode-art");b.replaceChildren(townArt,document.createTextNode(label));b.classList.add("world-tile","tone-sky");exploreChoices.classList.add("world-home-tiles");exploreChoices.append(start,b);}else staffChoices.append(b);}p.append(exploreChoices);
const quick=el("div",undefined,"world-quick-grid");
const prepare=()=>{exploration=X.start("learner",Math.floor(Math.random()*4294967296));roomGame=newAvatarRoom("learner");guidedReturn=false;};
quick.append(worldQuickTile("Visit the café",()=>{prepare();openLearnerChat("cafe");},"cafe","sun"),worldQuickTile("Talk with Morgan",()=>{prepare();openLearnerChat("friend");},"talk","mint"),worldQuickTile("Go bowling",()=>{prepare();guidedReturn=true;openPersonal("bowling");},"bowling","rose"),worldQuickTile("My apartment",()=>{prepare();guidedReturn=true;openPersonal("apartment");},"home","lilac"));
const edit=worldTile("Customize my avatar",openAvatarEditor,"talk","lilac");edit.classList.add("avatar-home-entry");edit.replaceChildren(characterIllustration("Player","waiting",avatarProfile.outfit),el("span","Customize my avatar"));const games=el("div",undefined,"world-play-grid");games.append(worldQuickTile("Make a café snack",()=>{prepare();mode="learner-hub";openCafePlay();},"cafe","sun"),worldQuickTile("Grow a garden",()=>{prepare();guidedReturn=true;openPersonal("garden");},"calm","mint"));games.append(worldQuickTile("Go grocery shopping",()=>{prepare();mode="learner-hub";openMarketPlay("shop");},"town","sky"),worldQuickTile("Play with a pet",()=>{prepare();mode="learner-hub";openMarketPlay("pet");},"home","lilac"));p.append(quick,games,edit,el("h3","More places and activities","world-catalog-heading"),el("p","Explore at your own pace, or choose a specific activity below.","world-catalog-caption"),el("h3","Everyday adventures"));const adventureCards=el("div",undefined,"grid visual-launcher");for(const d of adventureKit.adventures){const b=button(d.title,()=>{adventure=adventureKit.start(d.id);mode="adventure";render();focusTitle();},"primary visual-mode");const icon=el("span",d.icon,"kitchen-launch-icon");icon.setAttribute("aria-hidden","true");b.prepend(icon);adventureCards.append(b);}p.append(adventureCards,el("h3","Everyday life skills"));const kitchenCards=el("div",undefined,"grid visual-launcher");for(const r of J.recipes){const b=button(r.name,()=>{kitchen=J.start(r.id);mode="kitchen";render();focusTitle();},"primary visual-mode");b.prepend(el("span",r.symbol,"kitchen-launch-icon"));b.firstChild.setAttribute("aria-hidden","true");kitchenCards.append(b);}p.append(kitchenCards);const dailyCards=el("div",undefined,"grid visual-launcher");for(const d of Y.defs)dailyCards.append(skillCard(d.title,d.art,()=>openDaily(d.id,false)));p.append(dailyCards,el("h3","Student life conversations"));const roles=el("div",undefined,"grid visual-launcher secondary-launcher");for(const [role,place,label] of [["staff","home","Staff simulator · support at home"],["learner","work","Student life · workplace"],["learner","community","Student life · community"],["learner","daily","Student life · everyday living"]]){const b=button(label,()=>{life=L.start(role,place,Math.floor(Math.random()*4294967296));lifeMethod="choice";lifeCategory="all";tokens=[];typed="";customWords=[];mode="life";render();focusTitle();},"primary visual-mode");b.prepend(V.art(role==="staff"?"residence":place));if(role==="staff")staffChoices.append(b);else roles.append(b);}p.append(roles);const g=el("div",undefined,"grid");for(const s of [...scenarios,K.partner]){const b=button(s.title,()=>{scenario=s;state=E.begin(s);mode="dsp";render();focusTitle();});b.append(el("small",s.tag));g.append(b);}if(staff){p.replaceChildren(p.firstElementChild,el("p","These activities are for staff, not the learner game."),staffChoices,el("h3","DSP Academy"),g,button("Back to player home",()=>{home();focusTitle();}));announce("");return;}p.append(el("h3","Interactive Workplace"));
const worlds=el("div",undefined,"grid");for(const id of Object.keys(K.definitions)){const label=id==="grocery"?"Explore the grocery store":id==="cafe"?"Explore the café":"Explore the library";worlds.append(button(label,()=>{W=K.world(id);mode="grocery";grocery=W.start();tokens=[];typed="";customWords=[];render();focusTitle();},"primary"));}p.append(worlds,el("h3","Hands-on practice"));const activitiesGrid=el("div",undefined,"grid");for(const d of A.activities){const b=button(d.title,()=>{activity=A.start(d.id);activityGroup="all";activitySymbols=true;tokens=[];typed="";customWords=[];mode="activity";render();focusTitle();},"primary");b.append(el("small",d.tag));activitiesGrid.append(b);}p.append(activitiesGrid);
try{if(K.load(localStorage))p.append(button("Restore saved practice",()=>{try{const saved=K.load(localStorage);if(!saved)return;W=K.world(saved.id);grocery=saved.state;mode="grocery";render();focusTitle();}catch{announce("Saved practice is unavailable or invalid.");}}));}catch{p.append(el("p","Saved practice is unavailable or invalid."));}
p.append(button("Delete saved practice",()=>{try{K.forget(localStorage);home();focusTitle();announce("Saved practice deleted.");}catch{announce("Browser storage is unavailable.");}}),el("h3","Workplace Communication Lab"),el("p","Use a practice board or your own words to communicate with fictional people."));const w=el("div",undefined,"grid");for(const c of contexts)w.append(button(c.title,()=>{context=c;mode="aac";tokens=[];typed="";response=c.prompt;render();focusTitle();}));p.append(w,button("Staff training",()=>{home(true);focusTitle();},"staff-entry"));announce("");}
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
  if(mode==="home"||mode==="staff-home"){home(mode==="staff-home");return;}
  if(mode==="dsp"){renderDSP();return;}
  renderCommunicationLab();
}
document.getElementById("home").addEventListener("click",()=>{closeAudioSettings(false);home();focusTitle();});
document.getElementById("pause").addEventListener("click",()=>{closeAudioSettings(false);pausePracticeSession();});
document.getElementById("large").addEventListener("change",e=>document.body.classList.toggle("large",e.target.checked));

/** Open dedicated audio settings without resetting the current activity or message. */
function openAudioSettings(){
  stopSpeech();stopRecreationTone();globalThis.skillSound?.stop();
  const settings=document.getElementById("audio-settings-page");
  const root=document.getElementById("shared-aac");
  if(!root.hidden)document.getElementById("shared-aac-toggle").click();
  const preferences=document.getElementById("play-preferences");if(!preferences.hidden)document.getElementById("play-preferences-toggle").click();
  screen.hidden=true;document.getElementById("play-audio-tools").hidden=true;
  settings.hidden=false;document.getElementById("audio-quick-status").removeAttribute("role");document.getElementById("audio-status").setAttribute("role","status");document.getElementById("audio-settings").setAttribute("aria-expanded","true");
  document.getElementById("audio-settings-title").focus();
}
/** Return to the exact mounted activity; never reset, serialize or retain private drafts. */
function closeAudioSettings(restoreFocus=true){
  const settings=document.getElementById("audio-settings-page");
  if(settings.hidden)return;
  settings.hidden=true;document.getElementById("audio-status").removeAttribute("role");document.getElementById("audio-quick-status").setAttribute("role","status");screen.hidden=false;document.getElementById("play-audio-tools").hidden=false;
  document.getElementById("audio-settings").setAttribute("aria-expanded","false");
  if(restoreFocus)document.getElementById("audio-settings").focus();
}
document.getElementById("audio-settings").addEventListener("click",()=>document.getElementById("audio-settings-page").hidden?openAudioSettings():closeAudioSettings());
document.getElementById("close-audio-settings").addEventListener("click",()=>closeAudioSettings());
installSharedAAC();
installPlayPreferences();
// The optional playback disclosure stays near navigation, not below the game or behind a settings page.
document.querySelector("nav").after(document.getElementById("play-audio-tools"));
document.querySelector("nav").append(document.getElementById("audio-settings"),document.getElementById("sound-toggle"));
applyPlayPreferences();
document.getElementById("audio-stop").addEventListener("click",stopRecreationTone);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopRecreationTone();});
home();
/**
 * Return from a venue to its recorded hub, prioritizing center, downtown, then guided play.
 * @returns {void} Clears return flags, updates mode, redraws and focuses the title.
 */
function returnFromVenue(){mode=centerReturn?"center":downtownReturn?"downtown":guidedReturn?"learner-hub":"explore";centerReturn=false;downtownReturn=false;guidedReturn=false;render();focusTitle();}
