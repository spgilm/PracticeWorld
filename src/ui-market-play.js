/**
 * ui-market-play.js — Supermarket, cupboard, picnic and companion play renderer. Calls the shared wallet and pet model; scene transitions preserve fictional session inventory.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
let marketRoom = "shop",
  marketOrigin = "learner-hub";
/**
 * Open a connected room and remember the originating mode.
 * @param {string} [room=shop] Shop, pantry, picnic or pet.
 * @param {string} [origin] The mode that Leave goes back to.
 * @returns {void} Synchronizes companion state when applicable, changes mode and renders.
 */
function openMarketPlay(room = "shop", origin = mode) {
  marketOrigin = origin;
  marketRoom = room;
  marketGame ||= marketPlay.start();
  if (room === "pet") {
    marketGame = { ...marketGame, pet: personal.pet, petPose: personal.petAction || "rest", petToy: null };
  }
  mode = "market-play";
  render();
  focusTitle();
}
/**
 * Render the connected market room from committed session state.
 * @returns {void} Replaces panel and binds native actions; checkout commits wallet and inventory together.
 */
function renderMarketPlay() {
  const titles = { shop: "Town supermarket", pantry: "My kitchen cupboard", picnic: "Picnic in the park", pet: "Play with a pet" },
    p = panel(titles[marketRoom]);
  p.classList.add("market-play");
  /** Back to where the person came from. */
  const leave = () => {
    marketGame = marketPlay.transition(marketGame, { type: "resume" });
    mode = marketOrigin;
    render();
    focusTitle();
  };
  /** One action. The keyboard stays on the same button after the screen is drawn again. */
  const act = (type, id) => {
    const focused = document.activeElement?.dataset.marketAction;
    marketGame = marketPlay.transition(marketGame, { type, id });
    if (type === "pet") personal = personalWorld.transition(personal, { type: "pet", id });
    if (type === "interact" && marketGame.pet) personal = personalWorld.transition(personal, { type: "petAction", id: marketGame.petPose });
    render();
    restoreFeatureActionFocus(screen, "[data-market-action]", "marketAction", focused, focusTitle);
    if (type === "interact" && !reduceMotion && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const picture = screen.querySelector(".pet-play-scene .recreation-art");
      if (marketGame.petPose === "play")
        picture?.animate([{ transform: "translateY(0)" }, { transform: "translateY(-12px)" }, { transform: "translateY(0)" }], {
          duration: 440
        });
      else if (marketGame.petPose === "brush")
        picture?.animate([{ transform: "rotate(0)" }, { transform: "rotate(-2deg)" }, { transform: "rotate(0)" }], { duration: 400 });
    }
  };
  /** Goes to another room of the market and draws it. */
  const visit = room => {
    marketRoom = room;
    render();
    focusTitle();
  };
  if (marketGame.paused) {
    p.append(
      el("p", "Everything will be here when you are ready."),
      button("Keep playing", () => act("resume"), "primary"),
      button("Leave activity", leave)
    );
    return;
  }
  const intro = el("div", undefined, "cafe-play-welcome" + (marketRoom === "pet" && marketGame.pet ? "" : " has-stage"));
  intro.append(
    marketRoom === "pet"
      ? marketGame.pet
        ? ""
        : hobbyStage.petRoom(null, null)
      : gameStage(
          ...{ shop: ["store", ["Casey", "Player"]], pantry: ["kitchen", ["Player"]], picnic: ["park", ["Player", "Morgan"]] }[marketRoom]
        ),
    el(
      "p",
      {
        shop: "Choose food you like. Tap a shelf item to put it in your basket.",
        pantry: "Your groceries are here! Choose what to take on a picnic.",
        picnic: "Spread out your picnic, or put things back in your cupboard.",
        pet: "Choose a pet and something to play with. Your pet can rest whenever you want."
      }[marketRoom]
    )
  );
  const board = el("div", undefined, "market-object-grid");
  /** One more button, with a picture. */
  const add = (label, fn, id, art) => {
    const b = button(label, fn, "world-tile tone-" + ["sky", "sun", "mint", "lilac", "rose"][board.children.length % 5]);
    b.dataset.scan = "true";
    b.dataset.marketAction = label;
    if (art) b.prepend(art);
    board.append(b);
    return b;
  };
  /** A group of things to pick up or put down, such as the shelf or the cart. */
  const objects = (list, label, type) => {
    const section = el("section", undefined, "market-container");
    section.append(el("h3", label));
    const items = el("div", undefined, "market-object-grid");
    if (!list.length) section.append(el("p", "Empty"));
    // A button for each kind of food in this place, with how many there are.
    for (const [id, name, , art] of marketPlay.goods) {
      const count = list.filter(x => x === id).length;
      if (!count) continue;
      const b = button(
        (type === "remove" ? "Return " : type === "pack" ? "Pack " : "Unpack ") + name + " (" + count + ")",
        () => act(type, id),
        "world-tile tone-mint"
      );
      b.prepend(foodArt(art));
      b.dataset.scan = "true";
      b.dataset.marketAction = type + id;
      b.disabled = type === "remove" && marketGame.review;
      items.append(b);
    }
    section.append(items);
    return section;
  };
  if (marketRoom === "shop") {
    const status = el("p", "Town wallet: $" + personal.wallet + " · Basket: $" + marketPlay.total(marketGame), "market-wallet");
    status.setAttribute("role", "status");
    const sides = [[intro, status, el("p", marketGame.notice, "reply")]],
      basket = [objects(marketGame.basket, "Your basket", "remove")];
    if (!marketGame.review) {
      sides.push([el("h3", "Food shelf"), board]);
      // An Add button for each food, with its price. They stop working once the basket holds 8.
      for (const [id, name, price, art] of marketPlay.goods)
        add("Add " + name + " · $" + price, () => act("add", id), id, foodArt(art)).disabled = marketGame.basket.length >= 8;
    }
    if (marketGame.review) {
      basket.push(
        button(
          "Pay $" + marketPlay.total(marketGame),
          /** Pays for the basket. If the money is enough, the food goes home to the cupboard. */
          () => {
            const result = marketPlay.checkout(marketGame, personal, personalWorld.purchase);
            marketGame = result.state;
            personal = result.world;
            if (result.accepted) visit("pantry");
            else {
              render();
              focusTitle();
            }
          },
          "primary"
        ),
        button("Change basket", () => act("back"))
      );
    } else basket.push(button("Review basket", () => act("review"), "primary"));
    basket.push(button("Visit my cupboard", () => visit("pantry")));
    p.append(playSpread(...sides, basket));
  } else if (marketRoom === "pantry") {
    p.append(
      playSpread(
        [intro, objects(marketGame.pantry, "Your cupboard", "pack")],
        [
          objects(marketGame.picnic, "Picnic bag", "unpack"),
          button("Go to the park", () => visit("picnic"), "primary"),
          button("Back to supermarket", () => visit("shop"))
        ]
      )
    );
  } else if (marketRoom === "picnic") {
    const mat = el("div", undefined, "picnic-mat");
    mat.append(objects(marketGame.picnic, "Picnic bag", "unpack"));
    const spread = button("Spread out picnic", () => act("serve"), "primary");
    spread.disabled = !marketGame.picnic.length;
    const collection = el("section", undefined, "market-container");
    collection.append(el("h3", "Picnics you made"));
    if (!marketGame.served.length) collection.append(el("p", "Your picnic creations will appear here."));
    // Each meal made so far, as pictures and words.
    for (const meal of marketGame.served) {
      const row = el("div", undefined, "cafe-serving-art");
      // The picture of each food in the meal.
      for (const id of meal) row.append(foodArt(id));
      collection.append(row, el("p", meal.join(", ")));
    }
    p.append(playSpread([intro, mat, spread], [collection, button("Return to cupboard", () => visit("pantry"))]));
  } else {
    const stage = [intro],
      choices = [board];
    if (marketGame.pet) {
      const scene = el("div", undefined, "pet-play-scene");
      const pet = hobbyStage.petRoom(marketGame.pet, marketGame.petPose);
      scene.append(
        pet,
        el(
          "p",
          { play: "Your pet played with the ball.", brush: "You brushed your pet.", rest: "Your pet is resting." }[marketGame.petPose]
        )
      );
      if (marketGame.petToy) {
        const item = el("div", { ball: "⚾", brush: "🪮", blanket: "🧺" }[marketGame.petToy], "pet-held-item");
        item.setAttribute("aria-hidden", "true");
        scene.append(item);
        const b = button("Use the " + marketGame.petToy + " with my pet", () => act("interact"), "primary");
        b.dataset.scan = "true";
        scene.append(b);
      }
      stage.push(scene);
    }
    // A button for each pet to look after.
    for (const id of ["cat", "dog", "rabbit"]) {
      const b = add("Choose " + id, () => act("pet", id), id, recreationArt(id === "cat" ? "pet" : id));
      b.setAttribute("aria-pressed", String(marketGame.pet === id));
    }
    if (marketGame.pet) {
      const toys = el("div", undefined, "grid");
      // A button for each thing to give the pet.
      for (const [id, label, icon] of [
        ["ball", "Ball", "⚾"],
        ["brush", "Brush", "🪮"],
        ["blanket", "Blanket", "🧺"]
      ]) {
        const b = button(icon + " " + label, () => act("toy", id));
        b.setAttribute("aria-pressed", String(marketGame.petToy === id));
        b.dataset.scan = "true";
        toys.append(b);
      }
      choices.push(
        el("h3", "Choose a toy or care item"),
        toys,
        button("No pet", () => act("pet", null))
      );
    }
    p.append(playSpread(stage, choices));
  }
  p.append(
    button("Take a break", () => act("pause")),
    button("Leave activity", leave),
    ...manualScanControls(p),
    guidance("Fictional free play. No real purchases or required tasks.")
  );
}
