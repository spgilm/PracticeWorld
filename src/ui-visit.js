/** ui-visit.js — Runs the guided visit. The card sits inside whatever window is open, because an open window blocks the rest of the page. */
function openVisit() {
  if (document.querySelector(".visit-card")) return;
  const { stops } = guidedVisit,
    opener = document.activeElement;
  let at = 0,
    moving = false,
    over = false,
    stats = {};
  const screens = {
    home: () => goToPage("home"),
    story: () => openSkillsPractice("skill-customer"),
    shift: () => openFirstShift(),
    talk: () => openTalkBoard("core"),
    play: () => openFishing(),
    staff: () => openStaffAcademy("reporting"),
    comfort: () => document.querySelector("[aria-controls=play-preferences]").click(),
    tests: () => goToPage("home")
  };
  const card = el("section", undefined, "visit-card");
  card.setAttribute("aria-label", "Guided visit");
  const clear = () => document.querySelectorAll("dialog[open]").forEach(d => d.close());
  /** Puts the visit card inside the top open window, or on the page when none is open. */
  function settle() {
    const room = [...document.querySelectorAll("dialog[open]")].pop();
    (room || document.body).append(card);
    card.classList.toggle("in-window", !!room);
    // Closing the window keeps the visit going on the page.
    room?.addEventListener(
      "close",
      () => {
        if (!over && card.parentElement === room) {
          document.body.append(card);
          card.classList.remove("in-window");
          card.querySelector("h2").focus();
        }
      },
      { once: true }
    );
  }
  /** Draws the current stop of the visit: what it shows and how it was made, a link to the code, and back, next or end. */
  function draw() {
    const stop = stops[at],
      title = el("h2", stop.title),
      code = el("a", "See the code"),
      row = el("div", undefined, "visit-actions");
    title.tabIndex = -1;
    code.href = buildNotes.link(stop.file);
    code.target = "_blank";
    code.rel = "noopener";
    if (at > 0) row.append(button("Back", () => go(at - 1)));
    if (at < stops.length - 1) row.append(button("Next", () => go(at + 1), "primary"));
    else {
      const study = el("a", "Read the case study", "visit-link");
      study.href = "case-study.html";
      row.append(study);
    }
    row.append(code, button(at < stops.length - 1 ? "End the visit" : "Finish", end));
    const inner = el("div", undefined, "visit-inner");
    inner.append(
      el("p", "Stop " + (at + 1) + " of " + stops.length, "visit-count"),
      title,
      el("p", buildNotes.fill(stop.text, stats)),
      el("p", buildNotes.fill(stop.made, stats), "visit-made"),
      row
    );
    card.replaceChildren(inner);
  }
  /** Moves to another stop, opening what it shows first. */
  async function go(next) {
    if (moving) return;
    moving = true;
    at = next;
    clear();
    home();
    try {
      await screens[stops[at].id]();
    } catch (error) {
      console.warn(error);
    }
    draw();
    settle();
    moving = false;
    // The card comes last on the page. Going to it must not scroll away what this stop is about.
    card.querySelector("h2").focus({ preventScroll: true });
    const room = card.parentElement;
    if (room.matches("dialog")) room.scrollTop = 0;
    else scrollTo(0, 0);
  }
  /** Ends the visit: takes its card away, goes Home and puts the focus back where it came from. */
  function end() {
    over = true;
    clear();
    card.remove();
    home();
    (opener?.isConnected ? opener : document.getElementById("screen-title")).focus();
  }
  fetch("build-stats.json", { cache: "no-cache" })
    .then(r => (r.ok ? r.json() : {}))
    /** Keeps the numbers once they load and redraws the card. */
    .then(s => {
      stats = s || {};
      if (card.isConnected) {
        const focused = card.contains(document.activeElement);
        draw();
        if (focused) card.querySelector("h2").focus();
      }
    })
    .catch(() => {});
  go(0);
}
