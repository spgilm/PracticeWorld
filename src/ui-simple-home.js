/** ui-simple-home.js — Simple mode: Home shows three huge buttons (My day, Talk, Play) and Gus.
 * Everything else is one "More" button away. Saved per player; hidden from changes while setup is locked. */
const simpleHome = (() => {
  const flag = practiceSettings.flag("practiceworld.simple.v1", false);
  function apply(panel) {
    if (!flag.get()) return;
    panel.classList.add("simple-home");
    const keep = new Set([panel.querySelector("#screen-title"), panel.querySelector(".guide-card")]);
    const hidden = [...panel.children].filter(n => !keep.has(n) && !n.hidden);
    hidden.forEach(n => {
      n.hidden = true;
      n.dataset.simpleHidden = "true";
    });
    const box = el("div", undefined, "simple-actions");
    const big = (label, icon, fn) => {
      const b = button("", fn, "simple-action");
      b.append(toolIcon(icon), el("span", label));
      return b;
    };
    box.append(
      big("My day", "day", () => dayWorkspace.openMyDay()),
      big("Talk", "talk", () => document.getElementById("shared-aac-toggle")?.click()),
      big("Play", "play", () => startLearnerPlay())
    );
    const more = button(
      "More",
      () => {
        hidden.forEach(n => {
          n.hidden = false;
          delete n.dataset.simpleHidden;
        });
        box.remove();
        more.remove();
        panel.classList.remove("simple-home");
        panel.querySelector('button[data-page="home"]')?.click();
        panel.querySelector('button[data-page="home"]')?.focus();
      },
      "simple-more"
    );
    more.dataset.secondaryScan = "true";
    panel.querySelector("#screen-title").after(box);
    (panel.querySelector(".guide-card") || box).after(more);
  }
  practiceSettings.register({
    id: "simple",
    label: "Simple Home: three big buttons",
    type: "toggle",
    lockable: true,
    get: flag.get,
    set: v => {
      flag.set(v);
      home();
    }
  });
  return { apply, isOn: flag.get };
})();
