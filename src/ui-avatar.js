/**
 * ui-avatar.js — One-category-at-a-time avatar editor. Drafts change preview only until explicitly applied; saving is voluntary and separate.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// One appearance category at a time. Drafts are not applied until the player chooses Use this avatar.
let avatarProfile = (() => {
  try {
    return avatarKit.load(localStorage);
  } catch {
    return avatarKit.start();
  }
})();
globalThis.practiceAvatarProfile = avatarProfile;
/**
 * Gives the hands in the small pictures the player's own skin tone, such as the hand for "stop" and the person for "I".
 * Faces and other people keep their colors, because they aren't the player.
 */
function wearPictureTones() {
  const [skin, line, hair] = avatarKit.pictureColors(avatarProfile),
    tones = document.getElementById("picture-tones") || document.createElement("style"),
    set = (name, base) =>
      `@font-palette-values ${name}{font-family:"PracticeWorld Pictures";base-palette:${base};override-colors:0 ${skin},1 ${line},2 ${hair}}`;
  tones.id = "picture-tones";
  // The second set starts from the font's colors for dark pages.
  tones.textContent = set("--mine", 0) + set("--mine-dark", 1) + "html{font-palette:--mine}html:root.theme-dark{font-palette:--mine-dark}";
  document.head.append(tones);
}
wearPictureTones();
let avatarDraft = null,
  avatarCategory = "skin",
  avatarOrigin = "home",
  avatarPaused = false;
let avatarUndo = [],
  avatarRedo = [],
  avatarPortrait = false;
// Preview windows use the same drawing coordinates as characterIllustration.
const avatarCategories = [
  ["age", "Age look"],
  ["mobility", "Mobility"],
  ["arms", "Arms"],
  ["build", "Body"],
  ["skin", "Skin tone"],
  ["face", "Face shape"],
  ["eyes", "Eye color"],
  ["glasses", "Glasses"],
  ["style", "Hair style"],
  ["hair", "Hair color"],
  ["facial", "Facial hair"],
  ["accessory", "Accessory"],
  ["top", "Top style"],
  ["outfit", "Clothing color"],
  ["legs", "Pants or skirt"],
  ["pants", "Pants or skirt color"],
  ["shoes", "Shoes"]
];
const avatarCrops = {
  mobility: "-8 0 256 680",
  build: "-8 0 256 680",
  arms: "-8 110 256 300",
  accessory: "-8 0 256 356",
  top: "-8 110 256 340",
  legs: "-8 270 256 400",
  // Someone who sits or is shorter has their legs lower in the drawing, and cropCharacter moves the window down with their head.
  seatedLegs: "-8 262 256 236",
  shortLegs: "-8 236 256 344",
  face: "35 0 170 165",
  portrait: "0 0 240 248"
};
/** Makes this look the person's look everywhere: town, rooms, hobbies and stories. */
function syncAvatar(profile) {
  avatarProfile = avatarKit.sanitize(profile);
  globalThis.practiceAvatarProfile = avatarProfile;
  globalThis.practiceAvatarAccessory = avatarProfile.accessory;
  personal = { ...personal, outfit: avatarProfile.outfit };
  rec = { ...rec, accessory: avatarProfile.accessory };
  if (roomGame) roomGame = { ...roomGame, avatar: avatarProfile.outfit };
  wearPictureTones();
}
/** Opens the avatar studio on a draft. Nothing changes until "Use this avatar". */
function openAvatarEditor() {
  avatarUndo = [];
  avatarRedo = [];
  avatarPortrait = true;
  // Opened again from search while it is already open: keep the screen that comes after it.
  if (mode !== "avatar") avatarOrigin = mode;
  avatarDraft = { ...avatarProfile };
  avatarCategory = "skin";
  avatarPaused = false;
  mode = "avatar";
  render();
  focusTitle();
}
/** Leaves the studio, with or without the changes. */
function exitAvatarEditor(apply) {
  if (apply) syncAvatar(avatarDraft);
  avatarDraft = null;
  avatarUndo = [];
  avatarRedo = [];
  avatarPaused = false;
  mode = avatarOrigin;
  render();
  focusTitle();
}
/** The studio: a mirror, tabs for each part, and the choices for one part at a time. */
function renderAvatarEditor() {
  const p = panel("Avatar studio");
  p.classList.add("world-avatar-editor");
  if (avatarPaused) {
    p.append(
      el("p", "Take your time."),
      button(
        "Keep customizing",
        /** Goes on with the appearance editor after a break. */
        () => {
          avatarPaused = false;
          render();
          focusTitle();
        },
        "primary"
      ),
      button("Cancel changes", () => exitAvatarEditor(false))
    );
    return;
  }
  p.append(el("p", "Select a feature to try it on. You can undo any change.", "player-role"));
  const preview = el("section", undefined, "avatar-editor-preview");
  preview.setAttribute("aria-label", "Your avatar preview");
  const studio = el("div", undefined, "avatar-studio");
  const mirror = el("div", undefined, "avatar-mirror");
  const tools = el("div", undefined, "mirror-tools");
  /** Switches between the whole person and a close-up. */
  const zoom = button("Close-up", () => {
    avatarPortrait = !avatarPortrait;
    refresh();
  });
  zoom.dataset.scan = "true";
  /** Undo and redo: takes the last look from one list and puts today's on the other. */
  function moveDraft(from, to, message) {
    if (!from.length) return;
    to.push(avatarDraft);
    avatarDraft = from.pop();
    refresh();
    draw();
    announce(message);
  }
  const undo = button("Undo", () => moveDraft(avatarUndo, avatarRedo, "Last change undone."));
  const redo = button("Redo", () => moveDraft(avatarRedo, avatarUndo, "Change restored."));
  redo.dataset.scan = "true";
  /** Draws the mirror and the choices again. */
  function refresh() {
    const player = characterIllustration("Player", "waiting", avatarDraft.outfit, avatarDraft);
    preview.dataset.view = avatarPortrait ? "portrait" : "full";
    if (avatarPortrait) {
      cropCharacter(player, avatarCrops.portrait);
      player.setAttribute("preserveAspectRatio", "xMidYMin slice");
    }
    redo.disabled = !avatarRedo.length;
    undo.disabled = !avatarUndo.length;
    // Mirror: show the avatar in a place.
    if (mirrorPlace.value !== "none") {
      preview.dataset.place = mirrorPlace.value;
      preview.replaceChildren(placeArt.draw(mirrorPlace.value, "avatar-mirror-backdrop"), player);
    } else {
      delete preview.dataset.place;
      preview.replaceChildren(player);
    }
    zoom.textContent = avatarPortrait ? "Full body" : "Close-up";
    undo.setAttribute("aria-disabled", String(!avatarUndo.length));
  }
  /** A new look. It can be undone, up to 50 steps back. */
  function change(next) {
    avatarRedo = [];
    avatarUndo.push(avatarDraft);
    if (avatarUndo.length > 50) avatarUndo.shift();
    avatarDraft = next;
    refresh();
  }
  undo.dataset.scan = "true";
  const mirrorPlace = el("select");
  mirrorPlace.id = "avatar-mirror-place";
  // A choice for each background behind the person.
  for (const [v, l] of [
    ["none", "No background"],
    ["cafe", "Café"],
    ["park", "Park"],
    ["street", "Street"],
    ["store", "Store"],
    ["office", "Office"],
    ["home", "Home"]
  ]) {
    const o = el("option", l);
    o.value = v;
    mirrorPlace.append(o);
  }
  mirrorPlace.onchange = () => refresh();
  const mirrorLabel = el("label", "Mirror: see me in a place", "vs-field avatar-mirror-choice");
  mirrorLabel.append(mirrorPlace);
  tools.append(zoom, undo, redo);
  mirror.append(preview, tools, mirrorLabel);
  refresh();
  const settings = el("div");
  studio.append(mirror, settings);
  p.append(studio);
  const tabs = el("div", undefined, "avatar-editor-tabs");
  tabs.setAttribute("role", "group");
  tabs.setAttribute("aria-label", "Appearance categories");
  const choices = el("section", undefined, "avatar-editor-choices");
  /** The choices for the part that is open. */
  const draw = () => {
    choices.replaceChildren(
      el(
        "h3",
        avatarCategory === "hair" && ["hijab", "turban"].includes(avatarDraft.style)
          ? "Head covering color"
          : avatarCategories.find(c => c[0] === avatarCategory)[1]
      )
    );
    const grid = el("div", undefined, "avatar-option-grid");
    const swatchesOnly = avatarCategory === "skin";
    if (swatchesOnly) grid.classList.add("skin-swatches");
    // A button for each option in this part of the look.
    for (const [id, label, color] of avatarKit.options[avatarCategory]) {
      const b = button(
        swatchesOnly ? "" : label,
        /** Chooses this option and marks it as the one chosen. */
        () => {
          if (avatarDraft[avatarCategory] !== id) change(avatarKit.update(avatarDraft, avatarCategory, id));
          // Only the option chosen is pressed.
          for (const option of grid.querySelectorAll("button")) option.setAttribute("aria-pressed", String(option.dataset.value === id));
          if (!swatchesOnly) summary.textContent = "Selected: " + label;
        },
        "avatar-option"
      );
      if (swatchesOnly) b.setAttribute("aria-label", label);
      b.dataset.value = id;
      b.dataset.scan = "true";
      b.setAttribute("aria-pressed", String(avatarDraft[avatarCategory] === id));
      if (color) {
        const swatch = el("span", undefined, "avatar-color-swatch");
        swatch.style.backgroundColor = color;
        swatch.setAttribute("aria-hidden", "true");
        b.prepend(swatch);
      } else {
        const sample = characterIllustration("Player", "waiting", avatarDraft.outfit, avatarKit.update(avatarDraft, avatarCategory, id));
        const crop =
          avatarCategory !== "legs"
            ? avatarCategory
            : /chair/.test(sample.dataset.mobility)
              ? "seatedLegs"
              : sample.dataset.short
                ? "shortLegs"
                : "legs";
        cropCharacter(sample, avatarCrops[crop] || avatarCrops.face);
        b.prepend(sample);
      }
      grid.append(b);
    }
    choices.append(grid);
    const summary = el("p");
    if (!swatchesOnly) {
      summary.textContent = "Selected: " + avatarKit.options[avatarCategory].find(o => o[0] === avatarDraft[avatarCategory])[1];
      summary.setAttribute("aria-live", "polite");
      choices.append(summary);
    }
    // Only the part being changed is pressed.
    for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.category === avatarCategory));
  };
  // A tab for each part of the look.
  for (const [id, label] of avatarCategories) {
    /** Changes this part. The face, hair and the like are shown close up. */
    const b = button(label, () => {
      avatarCategory = id;
      avatarPortrait = ["skin", "face", "style", "hair", "eyes", "glasses", "facial"].includes(id);
      refresh();
      draw();
    });
    b.dataset.category = id;
    b.dataset.scan = "true";
    tabs.append(b);
  }
  settings.append(tabs, choices);
  draw();
  const actions = el("div", undefined, "studio-actions");
  const apply = button("Use this avatar", () => exitAvatarEditor(true), "primary");
  const cancel = button("Cancel changes", () => exitAvatarEditor(false));
  apply.dataset.scan = cancel.dataset.scan = "true";
  actions.append(apply, cancel);
  p.append(actions);
  const advanced = el("details", undefined, "learner-more");
  advanced.append(
    el("summary", "Save or reset appearance"),
    el(
      "p",
      "Your appearance stays for this visit. Save it on this browser only if you want it remembered. On a shared device, anyone using this browser may see it."
    )
  );
  advanced.append(
    /** Saves the appearance on this device and leaves the editor. */
    button("Remember on this device", () => {
      try {
        avatarKit.save(localStorage, avatarDraft);
        exitAvatarEditor(true);
        announce("Avatar saved on this device.");
      } catch {
        announce("Device storage is unavailable. Use this avatar for this visit instead.");
      }
    }),
    /** Forgets the saved appearance on this device. */
    button("Forget saved appearance", () => {
      try {
        avatarKit.forget(localStorage);
        announce("Saved appearance removed from this device.");
      } catch {
        announce("Device storage is unavailable.");
      }
    }),
    /** Starts the appearance over. */
    button("Reset appearance", () => {
      change(avatarKit.start());
      render();
      focusTitle();
    })
  );
  p.append(
    advanced,
    ...manualScanControls(p),
    /** Takes a break from the editor. */
    button("Take a break", () => {
      avatarPaused = true;
      render();
      focusTitle();
    })
  );
}
