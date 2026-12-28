/**
 * Personal venue rendering: apartment, events and memories. Potted plants, mosaics and pets are windows of their own. The shell owns session state.
 * Loads when one of the rooms is opened (group "personalRooms" in src/loader.js); shell state is read only when called.
 */
"use strict";

/**
 * Open a personal venue without resetting the shared personal world.
 * @param {string} id Authored personal room identifier.
 * @returns {void} Changes personalRoom/mode, clears the room-local draft and renders.
 */
function openPersonal(id) {
  if (id === "pets") return openMyPet();
  if (id === "garden") return openPottedPlants();
  if (id === "studio") return openMosaic();
  personalRoom = id;
  personalPaused = false;
  personalDraft = [];
  mode = "personal";
  render();
  focusTitle();
}
/**
 * Render the selected personal venue and its native controls.
 * @returns {void} Replaces panel; bound actions update the shared world and optional visual effects.
 */
function renderPersonal() {
  const titles = {
      apartment: "My apartment",
      festival: "Community events",
      album: "Adventure album"
    },
    p = panel(titles[personalRoom]);
  /** Leaves, keeping the place as it was, and empties the message once back. */
  const back = () => {
    personalPaused = false;
    /** Once back, the message is emptied. */
    returnFromVenue(() => {
      personalDraft = [];
    });
  };
  /** Does one thing in the apartment, at the event or in the album, and draws it again. */
  const act = (type, id, extra = {}) => {
    personal = personalWorld.transition(personal, { type, id, ...extra });
    if (type === "outfit") syncAvatar(avatarKit.update(avatarProfile, "outfit", id));
    render();
    focusTitle();
  };
  if (personalPaused) {
    p.append(
      el("p", "Take as much time as you need."),
      /** Goes on after a break. */
      button("Resume play", () => {
        personalPaused = false;
        render();
        focusTitle();
      }),
      button("Return to town", back)
    );
    return;
  }
  if (personalRoom === "festival") p.append(el("p", "Town wallet: $" + personal.wallet));
  const scene = el("section", undefined, "personal-scene theme-" + personal.theme);
  scene.setAttribute("aria-label", titles[personalRoom] + " illustration");
  const board = el("div", undefined, "grid play-board");
  /** A button on the board, first letter a capital, pressed when it is on. */
  const add = (label, fn, pressed) => {
    const b = button(label[0].toUpperCase() + label.slice(1), fn, "play-choice");
    b.dataset.scan = "true";
    if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
    board.append(b);
    return b;
  };
  if (personalRoom === "apartment") {
    scene.classList.add("is-apartment");
    scene.append(placeArt.draw("home", "recreation-art hobby-scene"), characterIllustration("Player", "waiting", personal.outfit));
    const display = el("div", undefined, "personal-decor"),
      zones = {};
    // Six places for furniture: left, middle and right, at the back and front.
    for (const row of ["back", "front"])
      // One place in this row.
      for (const slot of ["left", "middle", "right"]) {
        const zone = el("div", undefined, "furniture-zone");
        zone.dataset.zone = row + "-" + slot;
        zone.setAttribute("aria-label", row + " " + slot);
        zone.append(el("small", row + " " + slot));
        zones[row + "-" + slot] = zone;
        display.append(zone);
      }
    // For each thing the town has opened: shown in the room with buttons to move it, and a button to show or put it away.
    for (const [id, label] of personalWorld.decor.filter(([id]) => townGrowth.decorOpen(id, townGrowth.count()))) {
      if (personal.decor.includes(id)) {
        const item = el("div", undefined, "apartment-furniture");
        item.append(furnitureArt(id), el("span", label));
        item.dataset.slot = personal.positions[id] || "middle";
        item.dataset.depth = personal.depths[id] || "back";
        zones[item.dataset.depth + "-" + item.dataset.slot].append(item);
        // Move it left, to the middle or right.
        for (const slot of ["left", "middle", "right"])
          add("Move " + label + " " + slot, () => act("position", id, { slot }), item.dataset.slot === slot);
        // Move it to the back or the front.
        for (const row of ["back", "front"])
          add("Move " + label + " to " + row, () => act("depth", id, { row }), item.dataset.depth === row);
      }
      add((personal.decor.includes(id) ? "Remove " : "Display ") + label, () => act("decor", id), personal.decor.includes(id));
    }
    display.classList.add("furniture-layout");
    scene.append(display);
    add("Open my kitchen cupboard", () => openMarketPlay("pantry"));
    // A button for each outfit.
    for (const id of personalWorld.outfits) add(id + " outfit", () => act("outfit", id), personal.outfit === id);
    // A button for each room theme.
    for (const id of personalWorld.themes) add(id + " room theme", () => act("theme", id), personal.theme === id);
  } else if (personalRoom === "festival") {
    scene.append(hobbyStage.event(personal.event), el("p", personal.event || "Morgan: Would you like to explore a community event?"));
    // A button for each event.
    for (const id of personalWorld.events) add(id, () => act("event", id), personal.event === id);
    add("Leave event", () => act("event", null));
    // A button to buy each souvenir, if there is enough money and it isn't owned.
    for (const [id, label, price] of personalWorld.souvenirs) {
      const owned = personal.souvenirs.includes(id);
      add(owned ? label + " collected" : "Buy " + label + " · $" + price, () => act("souvenir", id)).disabled =
        owned || personal.wallet < price;
    }
  } else if (personalRoom === "album") {
    const places = { ...titles, garden: "Potted plants", studio: "Make a mosaic", pets: "My pet", bowling: "Go bowling" };
    // Each memory saved, with a button to remove it.
    for (const id of personal.memories) {
      scene.append(el("div", places[id], "memory-card"));
      add("Remove memory: " + places[id], () => act("forgetMemory", id));
    }
    // Each souvenir bought.
    for (const [, label] of personalWorld.souvenirs.filter(i => personal.souvenirs.includes(i[0])))
      scene.append(el("div", "Souvenir: " + label, "memory-card"));
    if (!personal.memories.length) scene.append(el("p", "Your album is empty. Save a memory whenever you visit a place you like."));
    scene.append(button("Open my photo album", () => openPhotoAlbum()));
  }
  if (personalWorld.memoryPlaces.includes(personalRoom))
    add("Save a memory", () => act("memory", personalRoom), personal.memories.includes(personalRoom));
  // On a laptop the picture sits beside what you can do. The album is a plain list.
  if (personalRoom === "album") p.append(scene, board);
  else p.append(playSpread(scene, board));
  if (!guidedReturn) {
    const mission = el("section");
    const plans = el("div", undefined, "actions");
    mission.append(el("h3", "Optional plans"), plans);
    // A button for each optional plan.
    for (const [id, label] of personalWorld.missions) {
      const b = button(label, () => act("mission", id));
      b.setAttribute("aria-pressed", String(personal.mission === id));
      plans.append(b);
    }
    plans.append(button("No plan", () => act("mission", null)));
    p.append(mission);
    const comm = el("section");
    comm.append(el("h3", "Communication board"));
    const msg = el("p", personalDraft.join(" ") || "Your message is empty.");
    msg.setAttribute("aria-live", "polite");
    const words = el("div", undefined, "actions");
    comm.append(msg, words);
    // A button for each word on the board.
    for (const [word, symbol] of activityKit.board("all", personalWords)) {
      /** Adds the word, up to 24. */
      const b = button(symbol + " " + word, () => {
        if (personalDraft.length < 24) {
          personalDraft = [...personalDraft, word];
          render();
          focusTitle();
        }
      });
      b.dataset.scan = "true";
      words.append(b);
    }
    const input = el("input");
    input.maxLength = 40;
    input.setAttribute("aria-label", "Add my word");
    comm.append(
      input,
      /** Adds my own word, or says why it can't be added. */
      button("Add my word", () => {
        try {
          personalWords = activityKit.addCustom(personalWords, input.value);
          render();
          focusTitle();
        } catch (e) {
          announce(e.message);
        }
      }),
      /** Takes the last word off. */
      button("Undo word", () => {
        personalDraft = personalDraft.slice(0, -1);
        render();
        focusTitle();
      }),
      /** Empties the message. */
      button("Clear message", () => {
        personalDraft = [];
        render();
        focusTitle();
      }),
      /** Reads the message aloud, or says it is empty. */
      button("Speak my message", () =>
        personalDraft.length ? practiceAudio.readText(personalDraft.join(" ")) : announce("Your message is empty. Pick a word first.")
      )
    );
    p.append(comm);
  }
  p.append(
    /** Takes a break. */
    button("Take a break", () => {
      personalPaused = true;
      render();
      focusTitle();
    }),
    button("Return to town", back),
    ...manualScanControls(p),
    guidance("Play at your own pace. No score, timer or real money.")
  );
}
/** The picture of one piece of furniture. */
function furnitureArt(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 100 90");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("furniture-art");
  const pieces = {
    plant:
      '<path d="M49 57V20M49 42Q15 43 16 15Q45 12 49 42M49 34Q80 36 83 9Q54 8 49 34" stroke="#47765c" stroke-width="4" fill="#8db18a"/><path d="M29 55H72L65 83H36Z" fill="#b98260" stroke="#805944" stroke-width="2"/>',
    art: '<rect x="9" y="9" width="82" height="71" rx="3" fill="#f1e5cc" stroke="#8b6c51" stroke-width="5"/><circle cx="68" cy="27" r="10" fill="#e7b76c"/><path d="M16 71L43 34L66 58L84 44V72Z" fill="#73978a"/>',
    lamp: '<path d="M50 35V80M29 82H71" stroke="#695c50" stroke-width="5" stroke-linecap="round"/><path d="M30 11H70L83 43H17Z" fill="#e7c179" stroke="#8c7149" stroke-width="2"/>',
    poster:
      '<rect x="20" y="8" width="60" height="74" rx="3" fill="#fff3c4" stroke="#6d4232" stroke-width="3"/><circle cx="50" cy="34" r="14" fill="#7fc4c9"/><path d="M28 70Q50 48 72 70Z" fill="#5c9a5a"/>',
    lights:
      '<path d="M4 24Q50 52 96 24" fill="none" stroke="#4b5565" stroke-width="2"/><circle cx="18" cy="34" r="5" fill="#ffd65a"/><circle cx="34" cy="40" r="5" fill="#ff9fb2"/><circle cx="50" cy="42" r="5" fill="#9fe0ff"/><circle cx="66" cy="40" r="5" fill="#b6f0a8"/><circle cx="82" cy="34" r="5" fill="#ffd65a"/>',
    shelf:
      '<rect x="18" y="6" width="64" height="80" rx="3" fill="#a86f4c" stroke="#6d4232" stroke-width="3"/><path d="M20 32H80M20 58H80" stroke="#6d4232" stroke-width="3"/><path d="M26 30V14h6v16M34 30V16h5v14M42 30V12h7v18M28 56V40h6v16M37 56V42h8v14M60 56V38h6v18" fill="#e9b949" stroke="#6d4232" stroke-width="1.5"/>',
    rug: '<rect x="8" y="20" width="84" height="51" rx="8" fill="#997c9e" stroke="#634d70" stroke-width="3"/><path d="M18 30H82V61H18Z" fill="none" stroke="#e5d5b9" stroke-width="3"/><path d="M50 32L65 45L50 59L35 45Z" fill="#e5d5b9"/>'
  };
  svg.innerHTML = pieces[id] || "";
  return svg;
}
