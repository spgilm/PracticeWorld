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
  const back = () => {
    personalPaused = false;
    personalDraft = [];
    returnFromVenue();
  };
  const act = (type, id, extra = {}) => {
    personal = personalWorld.transition(personal, { type, id, ...extra });
    if (type === "outfit") syncAvatar(avatarKit.update(avatarProfile, "outfit", id));
    render();
    focusTitle();
  };
  if (personalPaused) {
    p.append(
      el("p", "Take as much time as you need."),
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
    for (const row of ["back", "front"])
      for (const slot of ["left", "middle", "right"]) {
        const zone = el("div", undefined, "furniture-zone");
        zone.dataset.zone = row + "-" + slot;
        zone.setAttribute("aria-label", row + " " + slot);
        zone.append(el("small", row + " " + slot));
        zones[row + "-" + slot] = zone;
        display.append(zone);
      }
    for (const [id, label] of personalWorld.decor.filter(([id]) => townGrowth.decorOpen(id, townGrowth.count()))) {
      if (personal.decor.includes(id)) {
        const item = el("div", undefined, "apartment-furniture");
        item.append(furnitureArt(id), el("span", label));
        item.dataset.slot = personal.positions[id] || "middle";
        item.dataset.depth = personal.depths[id] || "back";
        zones[item.dataset.depth + "-" + item.dataset.slot].append(item);
        for (const slot of ["left", "middle", "right"])
          add("Move " + label + " " + slot, () => act("position", id, { slot }), item.dataset.slot === slot);
        for (const row of ["back", "front"])
          add("Move " + label + " to " + row, () => act("depth", id, { row }), item.dataset.depth === row);
      }
      add((personal.decor.includes(id) ? "Remove " : "Display ") + label, () => act("decor", id), personal.decor.includes(id));
    }
    display.classList.add("furniture-layout");
    scene.append(display);
    add("Open my kitchen cupboard", () => openMarketPlay("pantry"));
    for (const id of personalWorld.outfits) add(id + " outfit", () => act("outfit", id), personal.outfit === id);
    for (const id of personalWorld.themes) add(id + " room theme", () => act("theme", id), personal.theme === id);
  } else if (personalRoom === "festival") {
    scene.append(hobbyStage.event(personal.event), el("p", personal.event || "Morgan: Would you like to explore a community event?"));
    for (const id of personalWorld.events) add(id, () => act("event", id), personal.event === id);
    add("Leave event", () => act("event", null));
    for (const [id, label, price] of personalWorld.souvenirs) {
      const owned = personal.souvenirs.includes(id);
      add(owned ? label + " collected" : "Buy " + label + " · $" + price, () => act("souvenir", id)).disabled =
        owned || personal.wallet < price;
    }
  } else if (personalRoom === "album") {
    const places = { ...titles, garden: "Potted plants", studio: "Make a mosaic", pets: "My pet", bowling: "Go bowling" };
    for (const id of personal.memories) {
      scene.append(el("div", places[id], "memory-card"));
      add("Remove memory: " + places[id], () => act("forgetMemory", id));
    }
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
    for (const [word, symbol] of activityKit.board("all", personalWords)) {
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
      button("Add my word", () => {
        try {
          personalWords = activityKit.addCustom(personalWords, input.value);
          render();
          focusTitle();
        } catch (e) {
          announce(e.message);
        }
      }),
      button("Undo word", () => {
        personalDraft = personalDraft.slice(0, -1);
        render();
        focusTitle();
      }),
      button("Clear message", () => {
        personalDraft = [];
        render();
        focusTitle();
      }),
      button("Speak my message", () =>
        personalDraft.length ? practiceAudio.readText(personalDraft.join(" ")) : announce("Your message is empty. Pick a word first.")
      )
    );
    p.append(comm);
  }
  p.append(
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
