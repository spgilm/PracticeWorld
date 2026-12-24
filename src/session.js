/**
 * Session lifecycle boundary. The shell owns live bindings; this definitions-only
 * script groups explicit reset and pause commands without creating a second state store.
 */
"use strict";

/**
 * Reset one fictional play session in the same order as the original home action.
 * @returns {void} Cancels speech, clears world progress and transient communication,
 * preserves the existing avatar and preference policy, and removes game-view styling.
 * @sideEffects Calls feature initializers and closes shared AAC; does not mount the dashboard.
 */
function resetPracticeSession() {
  stopSpeech();
  marketGame = marketPlay.start();
  cafeGame = cafePlay.start();
  avatarDraft = null;
  avatarPaused = false;
  learnerChat = null;
  learnerPaused = false;
  guidedReturn = false;
  townWalk = downtown.start();
  centerPaused = false;
  centerReturn = false;
  downtownReturn = false;
  globalThis.practiceAvatarAccessory = avatarProfile.accessory;
  rec = { ...recreation.start(), access: rec.access, accessory: avatarProfile.accessory };
  recRoom = null;
  recPaused = false;
  resetSharedAAC();
  adventure = null;
  leisure = null;
  leisureCache = {};
  personal = { ...personalWorld.start(), outfit: avatarProfile.outfit };
  personalRoom = null;
  personalPaused = false;
  personalWords = [];
  personalDraft = [];
  sharedDraft = [];
  hands = null;
  clearSkillHelper();
  kitchen = null;
  daily = null;
  skillReturn = false;
  skillCache = {};
  activity = null;
  life = null;
  exploration = null;
  roomGame = null;
  sceneSelection = null;
  spatial = null;
  spatialEnabled = false;
  document.body.classList.remove("game-view");
  customWords = [];
  mode = "home";
  paused = false;
  tokens = [];
  typed = "";
  response = "";
  scenario = null;
  state = null;
  context = null;
}

/**
 * Pause the active mode using its own domain transition or existing pause flag.
 * @returns {void} Renders once after committing pause, except the home instruction.
 * @sideEffects Preserves mode-specific speech cancellation and focus ordering.
 */
function pausePracticeSession() {
  switch (mode) {
    case "market-play":
      marketGame = marketPlay.transition(marketGame, { type: "pause" });
      break;
    case "cafe-play":
      cafeGame = cafePlay.transition(cafeGame, { type: "pause" });
      break;
    case "avatar":
      avatarPaused = true;
      break;
    case "learner-chat":
      learnerChat = learnerDialogue.transition(learnerChat, { type: "pause" });
      break;
    case "learner-hub":
      learnerPaused = true;
      break;
    case "downtown":
      townWalk = downtown.transition(townWalk, { type: "pause" });
      break;
    case "center":
      centerPaused = true;
      break;
    case "recreation":
      recPaused = true;
      break;
    case "personal":
      personalPaused = true;
      break;
    case "leisure":
      leisure = townLeisure.transition(leisure, { type: "pause" });
      break;
    case "adventure":
      adventure = adventureKit.transition(adventure, { type: "pause" });
      break;
    case "daily":
      daily = dailyKit.transition(daily, { type: "pause" });
      break;
    case "kitchen":
      kitchen = kitchenKit.transition(kitchen, { type: "pause" });
      break;
    case "home":
      announce("Take your time. Pick something whenever you're ready.");
      return;
    case "my-day":
      stopSpeech();
      announce("My day has no timer. Take as much time as you need.");
      return;
    case "my-tools":
      stopSpeech();
      announce("Take as much time as you need. Break timers are only a guide.");
      return;
    case "explore":
      exploration = exploreKit.pause(exploration);
      break;
    case "life":
      life = lifeSim.pause(life);
      stopSpeech();
      break;
    case "activity":
      activity = activityKit.transition(activity, { type: "pause" });
      stopSpeech();
      break;
    default:
      paused = true;
      if (mode === "aac") response = "Of course. Take as much time as you need.";
      stopSpeech();
  }
  render();
  focusTitle();
}

/** Ends the talk about the activity. */
function clearSkillHelper() {
  helper = null;
  helperMethod = "choice";
  helperTokens = [];
  helperText = "";
  helperWords = [];
  helperGroup = "all";
}
