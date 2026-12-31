"use strict";
/** Gus on Home: one tip at a time, read aloud, next tip, hide. */
const guideState = {
  /** Gus's saved state: the tips seen, and whether he is hidden. */
  load() {
    try {
      const v = JSON.parse(localStorage.getItem(townGuide.KEY) || "{}");
      return { seen: Array.isArray(v.seen) ? v.seen.filter(x => typeof x === "string") : [], hidden: v.hidden === true };
    } catch {
      return { seen: [], hidden: false };
    }
  },
  /** Saves Gus's state. A browser that won't store it changes nothing. */
  save(v) {
    try {
      localStorage.setItem(townGuide.KEY, JSON.stringify(v));
    } catch {}
  }
};
practiceSettings.register({
  id: "guide",
  label: "Show Gus, the town guide",
  type: "toggle",
  get: () => !guideState.load().hidden,
  /** Shows or hides Gus from Settings. */
  set: on => {
    const v = guideState.load();
    v.hidden = !on;
    guideState.save(v);
  }
});

/** The Gus card for Home, or null when hidden. */
function guideCard() {
  const state = guideState.load();
  if (state.hidden) return null;
  /** Who is using the app, so Gus picks tips for them. */
  const role = (() => {
    try {
      return localStorage.getItem("practiceworld.role.v1") || "player";
    } catch {
      return "player";
    }
  })();
  const card = el("section", undefined, "guide-card");
  card.setAttribute("aria-label", "Gus, the town guide");
  const figure = el("div", undefined, "guide-figure");
  const art = characterIllustration("Gus", "speaking");
  cropCharacter(art, "0 0 240 232");
  figure.append(art);
  const bubble = el("div", undefined, "guide-bubble");
  const tip = el("p", undefined, "guide-tip");
  tip.setAttribute("aria-live", "polite");
  let current = townGuide.nextTip(state.seen, role);
  /** Shows the tip, marked when it is about something new. */
  const show = () => {
    tip.textContent = (current?.isNew ? "What's new: " : "") + (current?.text || "");
  };
  show();
  const read = authoredLineButton("Read aloud", () => tip.textContent);
  /** Marks this tip as seen and shows the next one. */
  const next = button("Next tip", () => {
    const v = guideState.load();
    v.seen = townGuide.markSeen(v.seen, current.id, role);
    guideState.save(v);
    current = townGuide.nextTip(v.seen, role);
    show();
  });
  /** Hides Gus and remembers it. */
  const hide = button("Hide Gus", () => {
    const v = guideState.load();
    v.hidden = true;
    guideState.save(v);
    card.remove();
    announce("Gus is hidden. You can bring him back in Settings.");
  });
  const way = button("Show me the way", () => openSearch("", { where: true }));
  // In switch scanning, Gus's buttons come after the screen's main buttons.
  for (const b of [read, next, way, hide]) b.dataset.secondaryScan = "true";
  const actions = el("div", undefined, "guide-actions");
  actions.append(read, next, way, hide);
  bubble.append(el("strong", "Gus says"), tip, actions);
  card.append(figure, bubble);
  return card;
}
