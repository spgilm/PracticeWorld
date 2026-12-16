/**
 * The shared AAC panel is available from any activity. Drafts and custom words
 * belong to the current session and are not submitted to the activity model.
 */
"use strict";

const sharedAACCategories = [
  ["quick", "Quick words"], ["all", "All"], ["core", "Core"],
  ["support", "Needs"], ["repair", "Clarify"], ["custom", "My words"]
];
const sharedAACQuickWords = ["water", "a break", "help", "yes", "no", "more time", "stop", "thank you"];
const sharedAACTones = ["sky", "sun", "mint", "lilac", "rose"];

/** Close the panel and return focus to its navigation button. */
function closeSharedAAC(root, toggle) {
  stopSpeech();
  root.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
  toggle.focus();
}

/** Install the persistent communication panel during application startup. */
function installSharedAAC() {
  const nav = document.querySelector('nav[aria-label="Practice modes"]');
  const root = el("section", undefined, "shared-aac");
  root.id = "shared-aac";
  root.hidden = true;
  root.setAttribute("aria-label", "Shared communication tools");

  const toggle = button("Open communication tools", () => {
    root.hidden = !root.hidden;
    toggle.setAttribute("aria-expanded", String(!root.hidden));
    if (root.hidden) {
      closeSharedAAC(root, toggle);
    } else {
      refreshSharedAAC();
      root.querySelector("h2").focus();
    }
  });
  toggle.id = "shared-aac-toggle";
  toggle.dataset.secondaryScan = "true";
  toggle.setAttribute("aria-controls", root.id);
  toggle.setAttribute("aria-expanded", "false");
  nav.append(toggle);
  nav.after(root);
}

/** Clear rendered controls during session reset; session.js owns the draft. */
function resetSharedAAC() {
  const root = document.getElementById("shared-aac");
  if (!root) return;
  root.hidden = true;
  root.replaceChildren();
  document.getElementById("shared-aac-toggle").setAttribute("aria-expanded", "false");
}

/**
 * Create a native word button with decorative artwork.
 * @param {string} word Word added to the current draft.
 * @param {string} symbol Fallback decorative symbol.
 * @param {number} index Position in the current vocabulary group.
 * @param {function} onSelect Updates the message after a word is selected.
 * @returns {HTMLButtonElement}
 */
function sharedAACWordButton(word, symbol, index, onSelect) {
  const tone = sharedAACTones[index % sharedAACTones.length];
  const control = button(word, () => {
    if (sharedDraft.length < 24) {
      sharedDraft = [...sharedDraft, word];
      onSelect();
    }
  }, "world-aac-tile tone-" + tone);
  const kind = worldAACSticker(word);
  if (kind) {
    control.prepend(worldSticker(kind));
  } else {
    const icon = el("span", symbol, "world-aac-symbol");
    icon.setAttribute("aria-hidden", "true");
    control.prepend(icon);
  }
  control.dataset.scan = "true";
  return control;
}

/** Render category controls and update only the vocabulary grid on selection. */
function renderSharedAACVocabulary(root, syncMessage) {
  const board = el("div", undefined, "board world-aac-board");
  const categories = el("div", undefined, "world-aac-categories");
  const all = new Map(A.board("all", personalWords).map(entry => [entry[0], entry]));
  let group = "quick";

  function draw() {
    board.replaceChildren();
    const entries = group === "quick"
      ? [...sharedAACQuickWords.map(word => all.get(word)).filter(Boolean),
         ...A.board("custom", personalWords)]
      : A.board(group, personalWords);
    for (const [index, [word, symbol]] of entries.entries()) {
      board.append(sharedAACWordButton(word, symbol, index, syncMessage));
    }
    for (const control of categories.querySelectorAll("button")) {
      control.setAttribute("aria-pressed", String(control.dataset.group === group));
    }
  }

  for (const [id, label] of sharedAACCategories) {
    const control = button(label, () => {
      group = id;
      draw();
    });
    control.dataset.group = id;
    categories.append(control);
  }
  root.append(categories, board);
  draw();
}

/** Rebuild the panel from the current session draft and vocabulary. */
function refreshSharedAAC() {
  const root = document.getElementById("shared-aac");
  root.replaceChildren();

  const heading = el("h2", "Communication tools");
  heading.tabIndex = -1;
  root.append(heading);
  const message = el("p", sharedDraft.join(" ") || "Your message is empty.", "world-message");
  message.setAttribute("aria-live", "polite");
  root.append(el("h3", "My message"), message);

  function syncMessage() {
    message.textContent = sharedDraft.join(" ") || "Your message is empty.";
  }
  renderSharedAACVocabulary(root, syncMessage);

  const input = el("input");
  input.maxLength = 40;
  input.setAttribute("aria-label", "Shared custom word");
  const custom = el("div", undefined, "world-aac-custom");
  custom.append(input, button("Add shared word", () => {
    try {
      personalWords = A.addCustom(personalWords, input.value);
      refreshSharedAAC();
      root.querySelector("h2").focus();
    } catch {
      announce("Choose a new word up to 40 characters.");
    }
  }));

  const actions = el("div", undefined, "world-aac-actions");
  const speak = button("Speak shared message", () => practiceAudio.readText(sharedDraft.join(" ")));
  speak.classList.add("world-say");
  actions.append(
    button("Undo shared word", () => {
      sharedDraft = sharedDraft.slice(0, -1);
      syncMessage();
    }),
    button("Clear shared message", () => {
      sharedDraft = [];
      syncMessage();
    }),
    speak,
    button("Request a break", () => document.getElementById("pause").click())
  );
  root.append(
    actions, custom, ...manualScanControls(root),
    button("Close communication tools", () => closeSharedAAC(root, document.getElementById("shared-aac-toggle")))
  );
}
