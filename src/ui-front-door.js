"use strict";
/** The welcome screen for first-time visitors, and the "Welcome screen" link in the footer. */
function savedRole() {
  try {
    return localStorage.getItem(frontDoor.KEY);
  } catch {
    return null;
  }
}
/** Open the front door dialog. */
function openFrontDoor() {
  const dialog = dayWorkspace.open("Welcome to PracticeWorld", { tools: false });
  dialog.classList.add("front-door");
  const hero = el("div", undefined, "front-door-hero");
  hero.append(
    sceneWithPeople("street", "front-door-scene", [
      { name: "Gus", doing: "wave" },
      { name: "Sofia", feeling: "happy" },
      { name: "Morgan", feeling: "happy", doing: "cup" }
    ])
  );
  const pitch = el("p", "Practice life skills at your own pace.", "front-door-pitch");
  const sub = el(
    "p",
    "Plan your day, explore a friendly town, and practice work and community situations. Free, with no account needed.",
    "front-door-sub"
  );
  const doors = el("div", undefined, "front-door-doors");
  // A button for each kind of person who comes in, with a note on what they find.
  for (const [id, label, note] of frontDoor.roles) {
    const b = button("", () => choose(id), "front-door-choice"),
      picture = el("img", undefined, "door-poster");
    picture.alt = "";
    picture.src = posters.file({ supporter: "supporter-corner", staff: "academy" }[id] || "page-practice");
    b.dataset.role = id;
    b.append(picture, el("span", label), el("span", note, "front-door-note"));
    doors.append(b);
  }
  // For someone who looks at the project, such as an employer. "Show me around" is in Settings.
  const extras = el("div", undefined, "front-door-extras");
  extras.append(el("p", "Just looking?", "front-door-looking"));
  extras.append(
    button(
      "See the project in 2 minutes",
      /** Shows the two-minute visit, and remembers this person as a player. */
      () => {
        remember("player");
        dialog.close();
        openVisit();
      },
      "front-door-visit"
    )
  );
  if (typeof startDemo === "function")
    extras.append(
      button(
        "Explore with sample data",
        /** Starts the demo with sample data, and remembers this person as a player. */
        () => {
          remember("player");
          dialog.close();
          startDemo();
        },
        "front-door-demo"
      )
    );
  const page = el("div"),
    { scene, words } = storySpread(page);
  scene.append(hero, pitch, sub);
  words.append(doors, extras);
  dialog.append(page);
  dialog.addEventListener(
    "close",
    /** Closing without choosing counts as a player, so the front door doesn't come back. */
    () => {
      if (!savedRole()) remember("player");
    },
    { once: true }
  );
  /** Remembers who came in, so the front door shows only once. */
  function remember(id) {
    try {
      localStorage.setItem(frontDoor.KEY, id);
    } catch {}
  }
  /** Remembers the choice made at the front door and goes on. A first visit asks two setup questions, which can be skipped. */
  function choose(id) {
    remember(id);
    dialog.close();
    // A player's first visit continues with two setup questions (skippable).
    let asked = false;
    try {
      asked = !!localStorage.getItem("practiceworld.setup-wizard.v1");
    } catch {}
    if (id === "player" && !asked && typeof openSetupWizard === "function") {
      goToPage("home");
      // Who is here was the question of this screen, so the setup doesn't ask it again.
      openSetupWizard({ who: "me" });
      return;
    }
    const page = frontDoor.landingFor(id);
    if (page === "staff") goToPage("staff");
    else goToPage("home");
    if (page === "supporter") {
      if (typeof openSupporterCorner === "function") openSupporterCorner();
      else announce("Supporters: open Settings for reading, display and the setup lock.");
    }
  }
  dialog.querySelector("h2")?.focus();
}

/** Show the front door to first-time visitors. Called once by app.js after Home renders (el and button exist by then). */
/** Adds the footer link; opens the welcome screen unless a deep link already chose a screen. */
function maybeShowFrontDoor(skipOpen = false) {
  // A small link in the footer reopens the welcome screen at any time.
  const foot = document.querySelector("footer");
  if (foot && !foot.querySelector(".front-door-link")) {
    const link = button("Welcome screen", openFrontDoor, "front-door-link");
    link.dataset.secondaryScan = "true";
    (foot.querySelector(".footer-links") || foot).append(link);
  }
  if (!skipOpen && frontDoor.shouldShow({ role: savedRole(), webdriver: navigator.webdriver === true, hash: location.hash }))
    openFrontDoor();
}
