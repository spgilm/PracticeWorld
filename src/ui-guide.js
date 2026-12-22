"use strict";
/** Gus on Home: one tip at a time, read aloud, next tip, hide. */
const guideState = {
  load() {
    try {
      const v = JSON.parse(localStorage.getItem(townGuide.KEY) || "{}");
      return { seen: Array.isArray(v.seen) ? v.seen.filter(x => typeof x === "string") : [], hidden: v.hidden === true };
    } catch {
      return { seen: [], hidden: false };
    }
  },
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
  const show = () => {
    tip.textContent = (current?.isNew ? "What's new: " : "") + (current?.text || "");
  };
  show();
  const read = button("Read aloud", () => practiceAudio.readText(tip.textContent));
  const next = button("Next tip", () => {
    const v = guideState.load();
    v.seen = townGuide.markSeen(v.seen, current.id, role);
    guideState.save(v);
    current = townGuide.nextTip(v.seen, role);
    show();
  });
  const hide = button("Hide Gus", () => {
    const v = guideState.load();
    v.hidden = true;
    guideState.save(v);
    card.remove();
    announce("Gus is hidden. You can bring him back in Play preferences.");
  });
  for (const b of [read, next, hide]) b.dataset.secondaryScan = "true";
  const actions = el("div", undefined, "guide-actions");
  actions.append(read, next, hide);
  bubble.append(el("strong", "Gus says"), tip, actions);
  card.append(figure, bubble);
  return card;
}
