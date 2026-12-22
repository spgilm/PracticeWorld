/**
 * Personal venue rendering: apartment, gardening, bowling, creative studio, pets, events and memories. The shell owns session state.
 * Classic deferred script: definitions are loaded before app.js; shell state is read only when called.
 */
"use strict";

/**
 * Open a personal venue without resetting the shared personal world.
 * @param {string} id Authored personal room identifier.
 * @returns {void} Changes personalRoom/mode, clears the room-local draft and renders.
 */
function openPersonal(id) {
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
      garden: "Community garden",
      bowling: "Bowling lounge",
      studio: "Creative studio",
      pets: "Pet lounge",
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
    if (type === "roll" && !reduceMotion && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const ball = screen.querySelector(".lane-ball");
      ball?.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          { transform: "translate(" + { left: -26, center: 0, right: 26 }[id] + "px,-158px) scale(.42)", opacity: 1 }
        ],
        { duration: personal.rollPower === "gentle" ? 1000 : 650, easing: "ease-out" }
      );
    }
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
  p.append(el("p", "Town wallet: $" + personal.wallet));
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
  } else if (personalRoom === "garden") {
    scene.classList.add("interactive-garden");
    const pots = el("div", undefined, "garden-pot-grid");
    for (const id of personalWorld.crops) {
      const stage = personal.garden[id],
        action = stage === undefined ? "Plant" : stage < 2 ? "Water" : "Harvest",
        type = action.toLowerCase();
      const pot = add(action + " " + id, () => act(type, id));
      pot.classList.add("world-tile", "garden-pot-button", "tone-mint");
      pot.prepend(gardenPlantArt(id, stage));
      const grown = el(
        "small",
        stage === undefined ? "Empty pot" : stage === 0 ? "Seedling" : stage === 1 ? "Growing" : "Ready to harvest"
      );
      grown.id = "pot-" + id;
      pot.setAttribute("aria-describedby", grown.id);
      pot.append(grown);
      pot.setAttribute("aria-label", action + " " + id);
      pots.append(pot);
    }
    scene.append(pots);
  } else if (personalRoom === "bowling") {
    scene.append(
      hobbyStage.stage("alley", [{ name: "Player", doing: personal.pins ? "ball" : "wave" }], { standing: personal.standing }),
      el("p", personal.pins + " pins standing"),
      el("p", "Roll strength: " + personal.rollPower)
    );
    add("Gentle roll", () => act("rollPower", "gentle"), personal.rollPower === "gentle");
    add("Standard roll", () => act("rollPower", "standard"), personal.rollPower === "standard");
    for (const id of ["left", "center", "right"]) add("Roll " + id, () => act("roll", id)).disabled = !personal.pins;
    add("Reset lane", () => act("resetLane"));
  } else if (personalRoom === "studio") {
    const canvas = el("div", undefined, "paint-canvas");
    canvas.setAttribute("aria-label", "Painting canvas");
    personal.painting.forEach((color, cell) => {
      const b = button(
        "Paint tile " + (cell + 1) + " (" + color + ")",
        () => act("paint", null, { cell, color: paintColor }),
        "paint-tile paint-" + color
      );
      b.dataset.scan = "true";
      b.setAttribute("aria-label", b.textContent);
      b.textContent = String(cell + 1);
      canvas.append(b);
    });
    scene.append(hobbyStage.stage("studio", [{ name: "Player", doing: "brush" }], { painting: personal.painting }), canvas);
    for (const color of personalWorld.palette)
      add(
        "Choose " + color,
        () => {
          paintColor = color;
          render();
          focusTitle();
        },
        paintColor === color
      );
    add("Clear painting", () => act("clearPainting"));
    add("Save painting to gallery", () => {
      rec = recreation.transition(rec, { type: "saveArt", tiles: personal.painting });
      announce("Painting saved to your gallery.");
    });
  } else if (personalRoom === "pets") {
    // Pets 2.0: the chosen companion and its care are saved; growth and tricks come from pet-care.js.
    let pet = petCare.load();
    if (!personal.pet && pet.kind) personal = personalWorld.transition(personal, { type: "pet", id: pet.kind });
    if (personal.pet !== pet.kind) {
      pet = petCare.choose(pet, personal.pet);
      petCare.save(pet);
    }
    scene.append(hobbyStage.petRoom(personal.pet, personal.petAction));
    scene.append(
      el(
        "div",
        personal.pet
          ? { cat: "🐈", dog: "🐕", rabbit: "🐇", bird: "🐦", "guinea pig": "🐹", turtle: "🐢" }[personal.pet] + " " + personal.pet
          : "Choose a pet, or just visit.",
        "pet-display"
      )
    );
    if (personal.petAction)
      scene.append(
        el(
          "p",
          { play: "Your pet played with you.", brush: "You gently brushed your pet.", rest: "Your pet is resting." }[personal.petAction]
        )
      );
    for (const id of personalWorld.pets) add("Choose " + id, () => act("pet", id), personal.pet === id);
    if (personal.pet) {
      for (const id of ["play", "brush", "rest"])
        add({ play: "Play with my pet", brush: "Brush my pet", rest: "Let my pet rest" }[id], () => {
          const r = petCare.care(petCare.load(), id);
          petCare.save(r.state);
          if (r.trick) announce("Your " + personal.pet + " learned a trick: " + r.trick[1] + "!");
          act("petAction", id);
        });
      add("No pet", () => act("pet", null));
      const grown = petCare.stage(pet.careDays.length),
        known = petCare.learned(pet.plays);
      const info = el("div", undefined, "pet-growth");
      info.append(
        el("p", "Stage: " + grown + " · Cared for on " + pet.careDays.length + " day" + (pet.careDays.length === 1 ? "" : "s") + "."),
        el("p", known.length ? "Tricks: " + known.map(t => t[1]).join(", ") + "." : "Play together to teach a first trick.", "vs-note")
      );
      const bring = el("label", "Bring my pet on outings to the park and town"),
        box = el("input");
      box.type = "checkbox";
      box.id = "pet-bring";
      box.checked = pet.bring;
      box.onchange = () => {
        petCare.save({ ...petCare.load(), bring: box.checked });
        announce(box.checked ? "Your pet will come along on outings." : "Your pet will stay home.");
      };
      bring.prepend(box);
      info.append(
        bring,
        button("Pet school", () => openPetSchool()),
        button("A visit to the vet", openVetVisit)
      );
      scene.append(info);
    }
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
    for (const id of personal.memories) {
      scene.append(el("div", titles[id] || id, "memory-card"));
      add("Remove memory: " + titles[id], () => act("forgetMemory", id));
    }
    for (const [, label] of personalWorld.souvenirs.filter(i => personal.souvenirs.includes(i[0])))
      scene.append(el("div", "Souvenir: " + label, "memory-card"));
    if (!personal.memories.length) scene.append(el("p", "Your album is empty. Save a memory whenever you visit a place you like."));
    scene.append(button("Open my photo album", () => openPhotoAlbum()));
  }
  if (personalRoom === "garden")
    scene.append(
      el(
        "p",
        "Harvest collection: " +
          Object.entries(personal.harvests)
            .map(([id, n]) => id + ": " + n)
            .join(", ")
      )
    );
  if (personalWorld.memoryPlaces.includes(personalRoom))
    add("Save a memory", () => act("memory", personalRoom), personal.memories.includes(personalRoom));
  // On a laptop the picture sits beside what you can do. The garden puts Walt beside the pots; the album is a plain list.
  if (personalRoom === "garden") p.append(playSpread(gameStage("garden", ["Walt", "Player"]), scene), board);
  else if (personalRoom === "album") p.append(scene, board);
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
    for (const [word, symbol] of A.board("all", personalWords)) {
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
          personalWords = A.addCustom(personalWords, input.value);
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
      button("Speak my message", () => practiceAudio.readText(personalDraft.join(" ")))
    );
    p.append(comm);
  }
  p.append(
    ...manualScanControls(p),
    button("Take a break", () => {
      personalPaused = true;
      render();
      focusTitle();
    }),
    button("Return to town", back),
    guidance("Play at your own pace. No score, timer or real money.")
  );
}
