/**
 * ui-learner.js — Focused learner entry and turn-by-turn role-labeled dialogue. Keep the first actions clear and optional tools progressively disclosed.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Focused learner entry: one action at a time, with explicit role and contextual replies.
function startLearnerPlay() {
  startWalk("learner");
  guidedReturn = false;
  learnerPaused = false;
  learnerChat = null;
  mode = "learner-hub";
  render();
  focusTitle();
}
/** Back to "Where would you like to go?" */
function learnerHome() {
  learnerChat = null;
  learnerPaused = false;
  guidedReturn = false;
  mode = "learner-hub";
  render();
  focusTitle();
}
/** A few places to pick from, and people to talk to. */
function renderLearnerHub() {
  const p = panel("Where would you like to go?");
  if (learnerPaused) {
    p.append(
      el("p", "Take your time. You can come back whenever you want."),
      button(
        "Keep playing",
        /** Goes on with the guided visit. */
        () => {
          learnerPaused = false;
          render();
          focusTitle();
        },
        "primary"
      ),
      /** Ends the visit and goes Home. */
      button("Stop playing", () => {
        home();
        focusTitle();
      })
    );
    return;
  }
  p.classList.add("world-learner");
  p.append(townHero(), el("p", "You are playing as yourself. Choose one place or activity.", "player-role"));
  const board = el("div", undefined, "grid visual-launcher learner-places picture-row");
  // A picture button for each first place to visit.
  for (const [label, art, tone, action] of [
    ["Visit the café", "cafe", "sun", () => openLearnerChat("cafe")],
    ["Talk with Morgan", "talk", "sky", () => openLearnerChat("friend")],
    ["Go bowling", "bowling", "lilac", () => openBowling()]
  ]) {
    const b = pictureTiles.dress(worldQuickTile(label, action, art, tone), art === "talk" ? "friend" : art);
    b.dataset.scan = "true";
    board.append(b);
  }
  const support = el("div", undefined, "world-support");
  support.append(
    worldTile(
      "Take a break",
      /** Takes a break from the guided visit. */
      () => {
        learnerPaused = true;
        render();
        focusTitle();
      },
      "calm",
      "mint"
    ),
    worldTile(
      "Stop playing",
      /** Goes Home. */
      () => {
        home();
        focusTitle();
      },
      "no",
      "rose"
    )
  );
  const freePlay = el("div", undefined, "picture-row picture-row-small");
  // A picture button for each next thing to try.
  for (const [label, scene, icon, tone, action] of [
    ["Make a café snack", "snack", "cafe", "sun", () => openCafePlay()],
    ["Potted plants", "garden", "calm", "mint", () => openPottedPlants()],
    ["Go grocery shopping", "shop", "town", "sky", () => openMarketPlay("shop")],
    ["Play with a pet", "pet", "home", "lilac", () => openMarketPlay("pet")]
  ])
    freePlay.append(pictureTiles.dress(worldTile(label, action, icon, tone), scene));
  p.append(board, freePlay, support, button("Customize my avatar", openAvatarEditor), ...manualScanControls(p));
  const more = el("details", undefined, "learner-more");
  more.append(
    el("summary", "Want to explore more?"),
    el("p", "The full town has more places and activities. You can return to this simple start from the main menu."),
    /** Leaves the guided visit for the whole town. */
    button("Explore full town", () => {
      guidedReturn = false;
      mode = "explore";
      render();
      focusTitle();
    })
  );
  p.append(more);
}
/** Starts a talk with one person. */
function openLearnerChat(id) {
  learnerChat = learnerDialogue.start(id);
  mode = "learner-chat";
  render();
  focusTitle();
}
/** One turn of a talk: what they said, and ways to answer. Pick, write or use pictures. */
function renderLearnerChat() {
  const d = learnerDialogue.scene(learnerChat.id),
    n = learnerDialogue.current(learnerChat),
    p = panel(d.title);
  p.classList.add("world-conversation");
  p.append(el("p", "You: " + d.player + "  ·  " + d.person + ": " + d.other, "player-role"));
  if (learnerChat.lastChoice) p.append(el("p", "You said: " + learnerChat.lastChoice, "player-turn"));
  const scene = el("div", undefined, "learner-chat-scene");
  const picture = d.person === "Morgan" ? worldMorgan() : characterPortrait(d.person);
  const portrait = el("div", undefined, "world-portrait");
  portrait.append(picture);
  const speech = el("div", undefined, "learner-speech");
  speech.dataset.character = d.person;
  speech.append(el("h3", d.person + " says:"), el("p", n.line, "reply"));
  const hear = button("Hear " + d.person, () => practiceAudio.readAuthored(n.line, { character: d.person }), "character-audio");
  hear.dataset.explicitAudio = "true";
  speech.append(hear);
  scene.append(portrait, speech);
  p.append(scene);
  /** Chooses reply number `index` and draws the talk again. */
  const reply = index => {
    learnerChat = learnerDialogue.transition(learnerChat, { type: "choose", index });
    render();
    focusTitle();
  };
  if (learnerChat.paused) {
    p.append(
      el("p", "Take as much time as you need."),
      button(
        "Keep talking",
        /** Goes on with the talk after a break. */
        () => {
          learnerChat = learnerDialogue.transition(learnerChat, { type: "resume" });
          render();
          focusTitle();
        },
        "primary"
      ),
      button("Leave conversation", learnerHome)
    );
    return;
  }
  if (n.choices.length) {
    p.append(el("h3", "What would you like to say?"));
    const board = el("div", undefined, "learner-replies");
    // For each reply: a button to hear it and one to choose it.
    for (const [i, [label]] of n.choices.entries()) {
      const row = el("div", undefined, "spoken-choice"),
        speak = button("Hear reply " + (i + 1), () => practiceAudio.readAuthored(label), "choice-audio");
      speak.dataset.explicitAudio = "true";
      speak.textContent = "🔊";
      speak.setAttribute("aria-label", "Hear reply " + (i + 1));
      const b = button(label, () => reply(i), "choice-response world-answer tone-" + ["sky", "mint", "sun"][i % 3]);
      b.dataset.scan = "true";
      row.append(speak, b);
      board.append(row);
    }
    p.append(board, ...manualScanControls(board));
    const more = el("details", undefined, "learner-more");
    more.append(
      el("summary", "Use your own words (optional)"),
      el(
        "p",
        "This is a scripted practice conversation. Try one of the suggested replies or use the the talk board to speak your own words."
      )
    );
    const input = el("input");
    input.maxLength = 300;
    input.setAttribute("aria-label", "Your own reply");
    const send = button("Send reply", () => {
      /** Makes typed words easy to compare: small letters and plain apostrophes. */
      const clean = v =>
        v
          .trim()
          .toLowerCase()
          .replace(/[’]/g, "'")
          .replace(/[.!?,]+$/g, "");
      const i = n.choices.findIndex(c => clean(c[0]) === clean(input.value));
      if (i >= 0) reply(i);
      else {
        input.value = "";
        announce("Morgan may not understand that reply in this practice. You can choose a suggested reply or leave.");
      }
    });
    more.append(input, send);
    p.append(more);
  } else p.append(el("p", "You can choose another activity now."), button("Choose another activity", learnerHome, "primary"));
  const support = el("div", undefined, "world-support");
  support.append(
    worldTile(
      "Take a break",
      /** Takes a break from the talk. */
      () => {
        learnerChat = learnerDialogue.transition(learnerChat, { type: "pause" });
        render();
        focusTitle();
      },
      "calm",
      "mint"
    ),
    worldTile("Leave conversation", learnerHome, "no", "rose")
  );
  p.append(support);
}
