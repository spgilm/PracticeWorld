/**
 * ui-downtown.js — Illustrated downtown and recreation center. Interpolation is optional and follows committed movement; entrances select playable interiors.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Accessible downtown: native controls drive the authoritative path; SVG is decorative.
function downtownArt() {
  // Each building's sign and window match its name, so "Café" is under the cup.
  const svg = placeArt.draw("street", "downtown-art", undefined, { shops: downtown.buildings.map(b => b.id) });
  svg.setAttribute("viewBox", "0 36 720 270");
  return svg;
}
/** Opens downtown. */
function openDowntown() {
  mode = "downtown";
  render();
  focusTitle();
}
/** Opens the community center. */
function openCenter() {
  mode = "center";
  render();
  focusTitle();
}
/** A street to walk along, with doors to go into. */
function renderDowntown() {
  const p = panel("Walkable downtown"),
    /** One move. The picture slides to the new place unless movement is off. */
    act = (type, extra = {}) => {
      const moving = type === "step" || type === "approach",
        previous = townWalk.x;
      const old = moving ? screen.querySelector(".downtown-step[aria-current] .character-illustration")?.getBoundingClientRect() : null;
      const active = document.activeElement?.textContent;
      townWalk = downtown.transition(townWalk, { type, ...extra });
      render();
      const control = moving ? [...screen.querySelectorAll("button")].find(b => b.textContent === active && !b.disabled) : null;
      if (control) control.focus();
      else focusTitle();
      if (old && previous !== townWalk.x && !reduceMotion && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const avatar = screen.querySelector(".downtown-step[aria-current] .character-illustration"),
          next = avatar?.getBoundingClientRect();
        if (next && avatar.animate)
          avatar.animate(
            [{ transform: "translate(" + (old.left - next.left) + "px," + (old.top - next.top) + "px)" }, { transform: "translate(0,0)" }],
            { duration: Math.min(750, Math.abs(previous - townWalk.x) * 125 + 100), easing: "ease-in-out" }
          );
      }
    },
    /** Back to the town map. */
    back = () => {
      townWalk = downtown.transition(townWalk, { type: "resume" });
      mode = "explore";
      render();
      focusTitle();
    };
  if (townWalk.paused) {
    p.append(
      el("p", "Take as much time as you need."),
      button("Resume downtown", () => act("resume"), "primary"),
      button("Return to town map", back)
    );
    return;
  }
  const scene = el("section", undefined, "downtown-scene");
  scene.append(downtownArt());
  const entrances = el("div", undefined, "downtown-entrances");
  // A Walk to button for each building, pressed when the player is next to it.
  for (const b of downtown.buildings) {
    const approach = button("Walk to " + b.label, () => act("approach", { id: b.id }));
    approach.dataset.scan = "true";
    approach.setAttribute("aria-pressed", String(downtown.near(townWalk, b.id)));
    entrances.append(approach);
  }
  const track = el("div", undefined, "downtown-track");
  track.setAttribute("role", "img");
  track.setAttribute("aria-label", "Downtown walking path");
  // Nine steps along the street, with the player on the one they are at.
  for (let i = 0; i < 9; i++) {
    const cell = el("div", undefined, "downtown-step");
    if (i === townWalk.x) {
      cell.append(characterIllustration("Player", "waiting", personal.outfit));
      cell.setAttribute("aria-current", "location");
    } else cell.append(el("span", "·"));
    track.append(cell);
  }
  scene.append(track, entrances);
  const near = downtown.buildings.find(b => b.x === townWalk.x);
  p.append(scene, el("p", near ? "You are near " + near.label + "." : "You are on the footpath, position " + (townWalk.x + 1) + " of 9."));
  const board = el("div", undefined, "grid");
  /** One more button under the street. */
  const add = (label, fn) => {
    const b = button(label, fn, "primary");
    b.dataset.scan = "true";
    board.append(b);
    return b;
  };
  add("Walk left", () => act("step", { delta: -1 })).disabled = townWalk.x === 0;
  add("Walk right", () => act("step", { delta: 1 })).disabled = townWalk.x === 8;
  // An Enter button for each building the player is next to.
  for (const b of downtown.buildings) {
    if (downtown.near(townWalk, b.id))
      /** Goes into the building: the center, home, the bus, or a place in town. */
      add("Enter " + b.label, () => {
        townWalk = downtown.transition(townWalk, { type: "enter", id: b.id });
        if (b.id === "center") {
          openCenter();
          return;
        }
        downtownReturn = true;
        if (b.id === "home") openPersonal("apartment");
        else if (b.id === "bus") openRecreation("transit");
        else openLeisure(b.id);
      });
  }
  if (townWalk.x === 4) {
    const social = el("section", undefined, "downtown-social");
    social.append(characterIllustration("Morgan", "waiting"), el("p", "Morgan: Would you like to visit the music studio together?"));
    if (townWalk.invitation)
      social.append(
        el(
          "p",
          {
            join: "Morgan: Great, we can visit whenever you want.",
            watch: "Morgan: Watching is fine.",
            decline: "Morgan: Of course. See you around."
          }[townWalk.invitation]
        )
      );
    // A button for each answer to Morgan's invitation.
    for (const [id, label] of [
      ["join", "Join Morgan"],
      ["watch", "Watch first"],
      ["decline", "Decline invitation"]
    ]) {
      const b = button(label, () => act("invite", { id }));
      b.setAttribute("aria-pressed", String(townWalk.invitation === id));
      b.dataset.scan = "true";
      social.append(b);
    }
    if (townWalk.invitation === "join")
      social.append(
        /** Opens the music studio, coming back to downtown after. */
        button("Visit music studio", () => {
          downtownReturn = true;
          openRecreation("music");
        })
      );
    p.append(social);
  }
  p.append(
    board,
    ...manualScanControls(p),
    button("Take a break", () => act("pause")),
    button("Return to town map", back),
    guidance("Choose any place, or walk one step at a time. Invitations are optional.")
  );
}
/** The recreation center and its rooms. */
function renderCenter() {
  const p = panel("Recreation center");
  if (centerPaused) {
    p.append(
      el("p", "Take as much time as you need."),
      /** Goes on at the center after a break. */
      button("Resume center", () => {
        centerPaused = false;
        render();
        focusTitle();
      }),
      /** Leaves the center for the town map. */
      button("Return to town map", () => {
        centerPaused = false;
        mode = "explore";
        render();
        focusTitle();
      })
    );
    return;
  }
  p.append(gameStage("centerhall", ["Dana", "Player"]), el("p", "Choose a hobby. You can leave at any time."));
  const board = el("div", undefined, "grid visual-launcher picture-row");
  // A picture button for each hobby at the center.
  for (const [id, title, kind] of [
    ["bowling", "Go bowling", "personal"],
    ["golf", "Miniature golf", "rec"],
    ["studio", "Make a mosaic", "personal"],
    ["music", "Write a melody", "rec"],
    ["gallery", "Artwork gallery", "rec"],
    ["photo", "Photography walk", "rec"],
    ["pets", "My pet", "personal"]
  ]) {
    const b = button(
      title,
      () => {
        // These hobbies are windows, so the center stays where it is.
        if (id === "bowling") return openBowling();
        if (id === "golf") return openMiniGolf();
        if (id === "photo") return openPhotographyWalk();
        if (id === "pets") return openMyPet();
        if (id === "studio") return openMosaic();
        centerReturn = true;
        if (kind === "personal") openPersonal(id);
        else openRecreation(id);
      },
      "primary visual-mode"
    );
    pictureTiles.dress(b, id === "bowling" ? "lane" : id);
    b.dataset.scan = "true";
    board.append(b);
  }
  p.append(
    board,
    ...manualScanControls(board),
    /** Takes a break at the center. */
    button("Take a break", () => {
      centerPaused = true;
      render();
      focusTitle();
    }),
    /** Back to downtown. */
    button("Return to downtown", () => {
      mode = "downtown";
      render();
      focusTitle();
    }),
    /** Back to the town map. */
    button("Return to town map", () => {
      mode = "explore";
      render();
      focusTitle();
    })
  );
}
