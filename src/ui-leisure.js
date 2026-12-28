/**
 * Hands-on town leisure renderer. Owns venue entry and presentation; the shared wallet is debited only after explicit confirmation.
 * Classic deferred script: definitions are loaded before app.js; shell state is read only when called.
 */
"use strict";

/**
 * Open a fictional venue, restoring any cached state.
 * @param {string} id Authored townLeisure venue ID.
 * @returns {void} Updates leisure and mode, then renders and restores focus.
 */
function openLeisure(id) {
  leisure = leisureCache[id] || townLeisure.start(id);
  mode = "leisure";
  render();
  focusTitle();
}
/**
 * Render current hands-on venue activity and optional dining.
 * @returns {void} Replaces panel; bound confirm action may debit shared wallet after review.
 */
function renderLeisure() {
  const d = townLeisure.get(leisure.id),
    p = panel(d.title);
  /** Does one step of the town activity. Confirming after review pays from the shared wallet when it costs money. */
  const act = (type, extra = {}) => {
    if (type === "confirm" && leisure.stage === "review" && d.budget !== undefined) {
      const paid = personalWorld.purchase(personal, d.id, townLeisure.cost(leisure));
      if (!paid.accepted) {
        leisure = { ...leisure, notice: "Not enough money in your town wallet. Change your choices or return to town." };
        render();
        focusTitle();
        return;
      }
      personal = paid.state;
      leisure = {
        ...townLeisure.transition(leisure, { type, ...extra }),
        notice: "Practice purchase complete. Town wallet: $" + personal.wallet + "."
      };
    } else if (type === "back" && leisure.stage === "done" && d.budget !== undefined) {
      leisure = townLeisure.start(d.id);
    } else leisure = townLeisure.transition(leisure, { type, ...extra });
    render();
    focusTitle();
  };
  /** Leaves the place, keeping where the task was so it can go on later. */
  const back = () => {
    leisureCache[d.id] = leisure;
    /** Once back, the place is closed here. */
    returnFromVenue(() => {
      leisure = null;
    });
  };
  const hear = authoredLineButton;
  if (leisure.paused) {
    p.append(
      el("p", "Take as much time as you need."),
      button("Resume activity", () => act("resume"), "primary"),
      button("Return to town", back)
    );
    return;
  }
  p.append(el("p", d.person + " · Activity partner"), el("p", leisure.notice, "reply"), hear("Hear activity message", leisure.notice));
  if (d.budget !== undefined)
    p.append(
      el("p", "Town wallet: $" + personal.wallet),
      el(
        "p",
        "Practice money: $" +
          d.budget +
          " · Selected total: $" +
          townLeisure.cost(leisure) +
          " · Remaining: $" +
          (d.budget - townLeisure.cost(leisure))
      )
    );
  /** More or less guidance, from here on. */
  const support = button(leisure.level === "guided" ? "Use less guidance" : "Use step-by-step guidance", () =>
    act("level", { level: leisure.level === "guided" ? "independent" : "guided" })
  );
  p.append(support);
  if (leisure.level === "guided")
    p.append(
      el(
        "p",
        leisure.stage === "choose"
          ? leisure.held
            ? "Place or return the item."
            : "Choose an item to carry."
          : "Review your choices, or change your plan."
      )
    );
  const board = el("div", undefined, "grid");
  /** A button on the board that switch scanning can reach. */
  const add = (label, fn) => {
    const b = button(label, fn, "primary");
    b.dataset.scan = "true";
    board.append(b);
    return b;
  };
  if (leisure.stage === "choose") {
    if (d.id === "cafe") {
      const menu = el("section", undefined, "cafe-menu");
      menu.append(
        el("h3", "Café menu"),
        el(
          "p",
          {
            entrance: "Welcome. You can look at the menu or approach Morgan.",
            menu: "Look at the items and their prices.",
            counter: "Morgan is ready when you are."
          }[leisure.arrival]
        )
      );
      // The menu: each thing and its price.
      for (const [, label, , price] of d.items) {
        const row = el("div", undefined, "cafe-menu-item");
        row.append(el("span", label), el("strong", "$" + price));
        menu.append(row);
      }
      p.append(menu);
      add("Look at menu", () => act("browseMenu"));
      add("Approach counter", () => act("approachCounter"));
    }
    // A button for each thing: pick it up, or take it back once placed. Nothing can be picked up while holding something.
    for (const [id, label, icon, price] of d.items) {
      const placed = leisure.placed.includes(id);
      /** Picks this thing up, or takes it back. */
      const b = add((placed ? "Retrieve " : "Pick up ") + label + (price ? " · $" + price : ""), () =>
        act(placed ? "remove" : "pick", { id })
      );
      b.disabled = !!leisure.held;
      const art = el("span", icon, "kitchen-launch-icon");
      art.setAttribute("aria-hidden", "true");
      b.prepend(art);
    }
    const place = add("Place in " + d.target, () => act("place"));
    place.disabled = !leisure.held;
    const ret = add("Return carried item", () => act("return"));
    ret.disabled = !leisure.held;
    add("Review choices", () => act("review")).disabled = !!leisure.held;
  } else if (leisure.stage === "review") {
    add("Confirm practice choices", () => act("confirm"));
    add("Change choices", () => act("back"));
  } else {
    add("Change choices", () => act("back"));
    add("Start again", () => act("reset"));
    if (d.id === "cafe") {
      if (leisure.table !== "seated") add("Choose a table", () => act("seat"));
      if (leisure.table === "seated") {
        add("Choose window table", () => act("seatChoice", { id: "window" }));
        add("Choose quiet table", () => act("seatChoice", { id: "quiet" }));
        // A Serve button for each thing on the tray, then Finish dining.
        for (const [id, label] of d.items.filter(i => leisure.placed.includes(i[0])))
          add("Serve " + label + " at table", () => act("serve", { id })).disabled = leisure.served.includes(id);
        add("Finish dining", () => act("finishMeal"));
      }
      if (leisure.table !== "counter") add("Leave table", () => act("leaveTable"));
    }
  }
  const carried = d.items.find(i => i[0] === leisure.held);
  p.append(el("p", "Carrying: " + (carried ? carried[1] : "nothing")));
  const scene = el("section", undefined, "leisure-scene leisure-" + d.id);
  scene.setAttribute("aria-label", "Illustrated activity scene");
  if (d.id === "cafe") {
    scene.append(recreationArt("cafe-interior"));
    if (leisure.table !== "counter")
      scene.append(el("p", leisure.seatChoice === "quiet" ? "Quiet table" : "Window table", "cafe-seat-label"));
  }
  const partner = el("div", undefined, "leisure-partner");
  partner.append(characterIllustration(d.person, "waiting"), el("strong", d.person));
  scene.append(partner);
  const tray = el("section", undefined, "leisure-tray");
  tray.append(el("h3", d.id === "cafe" && leisure.table !== "counter" ? "Your dining table" : d.target));
  const display = el("div", undefined, "leisure-display");
  // A card for each thing placed, and at a café table whether it is served.
  for (const i of d.items.filter(i => leisure.placed.includes(i[0]))) {
    const tile = el("div", undefined, "leisure-object");
    const art = el("span", i[2]);
    art.setAttribute("aria-hidden", "true");
    tile.append(art, el("strong", i[1]));
    if (d.id === "cafe" && leisure.table !== "counter")
      tile.append(el("small", leisure.served.includes(i[0]) ? "On table" : "Ready to serve"));
    display.append(tile);
  }
  if (!leisure.placed.length) display.append(el("p", "Empty"));
  tray.append(display);
  scene.append(tray);
  const inventory = el("div", undefined, "leisure-inventory");
  inventory.append(el("strong", "In your hands"), el("span", carried ? carried[2] + " " + carried[1] : "Nothing"));
  scene.append(inventory);
  p.append(scene, board);
  const comm = el("div", undefined, "actions");
  // A button for each thing to say.
  for (const value of townLeisure.phrases) {
    const b = button(value, () => act("communicate", { value }));
    b.dataset.scan = "true";
    comm.append(b);
  }
  p.append(el("h3", "Communicate with " + d.person), comm);
  p.append(
    ...manualScanControls(p),
    button("Take a break", () => act("pause")),
    button("Return to town", back),
    guidance("Fictional activity only. No real purchases. You can stop or change your choices.")
  );
}
