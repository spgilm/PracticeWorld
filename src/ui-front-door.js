"use strict";
/** The welcome screen for first-time visitors, and the "Welcome screen" link in the footer. */
function savedRole() {
  try {
    return localStorage.getItem(frontDoor.KEY);
  } catch {
    return null;
  }
}
function goToPage(key) {
  document.querySelector('#screen [data-page="' + key + '"]')?.click();
}

/** Open the front door dialog. */
function openFrontDoor() {
  const dialog = dayWorkspace.open("Welcome to PracticeWorld");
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
  for (const [id, label, note] of frontDoor.roles) {
    const b = button(label, () => choose(id), "front-door-choice");
    b.dataset.role = id;
    b.append(el("span", note, "front-door-note"));
    doors.append(b);
  }
  const extras = el("div", undefined, "front-door-extras");
  if (typeof startDemo === "function")
    extras.append(
      button(
        "Just looking? Explore with sample data",
        () => {
          remember("player");
          dialog.close();
          startDemo();
        },
        "front-door-demo"
      )
    );
  extras.append(
    button(
      "See the project in 2 minutes",
      () => {
        remember("player");
        dialog.close();
        openVisit();
      },
      "front-door-visit"
    ),
    button("Show me around Home", () => {
      remember("player");
      dialog.close();
      openTour();
    })
  );
  const page = el("div"),
    { scene, words } = storySpread(page);
  scene.append(hero, pitch, sub);
  words.append(doors, extras);
  dialog.append(page);
  dialog.addEventListener(
    "close",
    () => {
      if (!savedRole()) remember("player");
    },
    { once: true }
  );
  function remember(id) {
    try {
      localStorage.setItem(frontDoor.KEY, id);
    } catch {}
  }
  function choose(id) {
    remember(id);
    dialog.close();
    // A player's first visit continues with the three setup questions (skippable).
    let asked = false;
    try {
      asked = !!localStorage.getItem("practiceworld.setup-wizard.v1");
    } catch {}
    if (id === "player" && !asked && typeof openSetupWizard === "function") {
      goToPage("home");
      openSetupWizard();
      return;
    }
    const page = frontDoor.landingFor(id);
    if (page === "staff") goToPage("staff");
    else goToPage("home");
    if (page === "supporter") {
      if (typeof openSupporterCorner === "function") openSupporterCorner();
      else announce("Supporters: Play preferences has reading, display and the setup lock.");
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
