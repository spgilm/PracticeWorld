/**
 * ui-way-finder.js — Shows where an activity's picture is in the menu (830), and leads there one press at a time (840). Neither
 * opens the activity by itself, and neither counts as using it. The way is worked out in way-finder.js.
 */
/** The names along the way, such as Practice, Out and about, Ride the bus. */
const wayNames = path => [
  mainPages.titleOf(path.menu),
  mainPages.titleOf(path.page),
  mainPages.entry(pageTopics.find(path.page).tiles.find(item => pageTopics.idOf(item) === path.id)).label
];
/** The way in words: Practice, then Out and about, then Ride the bus. */
const wayLine = path => wayNames(path).join(", then ");
/** The picture of an activity, or of a page, on the page that is open. */
const wayTile = id => document.querySelector('#screen .page-tile[data-tile="' + id + '"]');
/** Puts a ring around one control, and takes the last ring away. */
function wayRing(control) {
  document.querySelectorAll(".way-here").forEach(node => node.classList.remove("way-here"));
  if (!control) return;
  control.classList.add("way-here");
  control.scrollIntoView({ block: "center" });
  control.focus({ preventScroll: true });
}
/** Goes to the page an activity is on and puts a ring around its picture. It doesn't open. */
function showWhere(id) {
  const path = wayFinder.pathOf(id);
  if (!path) return;
  mainPages.show(path.page);
  const more = document.querySelector("#screen .page-more"),
    /** Rings the picture, once it is there, and says the way. */
    point = () => {
      globalThis.revealTile?.(id);
      wayRing(wayTile(id));
      announce("It’s here: " + wayNames(path).join(", ") + ".");
    };
  if (!wayTile(id) && more) {
    // See more fills itself when it opens, a moment later.
    more.addEventListener("toggle", () => setTimeout(point), { once: true });
    more.open = true;
  } else point();
}
/** Leads to an activity's picture, one press at a time. Stop goes back to the page where it began. */
function startWay(id) {
  const path = wayFinder.pathOf(id);
  if (!path) return;
  document.querySelector(".way-card")?.remove();
  const began = mode === "my-day" ? "day" : mainPages.now(),
    names = wayNames(path),
    card = el("section", undefined, "visit-card way-card"),
    words = el("p");
  let done = false;
  card.setAttribute("aria-label", "The way to " + names[2]);
  words.setAttribute("role", "status");
  /** Ends it: the card and the ring go away. */
  function finish() {
    done = true;
    document.removeEventListener("click", after, true);
    card.remove();
    wayRing(null);
  }
  /** Rings the next thing to press and says it. */
  function draw() {
    if (done) return;
    // An activity opened: this is where the way ends.
    if (document.querySelector("dialog[open]")) {
      finish();
      return;
    }
    const shown = [...document.querySelectorAll("#screen .page-tile")].filter(b => b.getClientRects().length).map(b => b.dataset.tile),
      step = wayFinder.next(path, { page: mainPages.now(), home: mode === "home", shown });
    const control = {
      menu: () => document.querySelector('.main-menu button[data-page="' + step.id + '"]'),
      tile: () => wayTile(step.id),
      more: () => document.querySelector("#screen .page-more:not([open])>summary") || document.querySelector("#screen .fours-next")
    }[step.kind]();
    words.textContent = {
      menu: "Press " + names[0] + " in the menu.",
      tile: step.id === path.id ? "Here it is. Press " + names[2] + " to open it." : "Press " + names[1] + ".",
      more: "Press " + (control?.matches("summary") ? "See more." : "Next.")
    }[step.kind];
    wayRing(control);
  }
  /** After any press, looks again at where someone is. The picture itself opens its activity, and that is the end. */
  function after(event) {
    if (card.contains(event.target)) return;
    if (event.target.closest?.('.page-tile[data-tile="' + id + '"]')) finish();
    else setTimeout(draw, 60);
  }
  const row = el("div", undefined, "visit-actions");
  row.append(
    button("Stop", () => {
      finish();
      if (began === "day") dayWorkspace.openMyDay();
      else mainPages.show(began);
      announce("Stopped. You’re back where you began.");
    })
  );
  card.append(el("h2", "The way to " + names[2]), words, row);
  document.body.append(card);
  document.addEventListener("click", after, true);
  draw();
}
