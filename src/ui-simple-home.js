/** ui-simple-home.js — Simple Home: three huge buttons (My day, Talk, Play) and nothing else. "See more" shows the usual Home.
 * Saved per player. It can't be changed while setup is locked. */
const simpleHome = (() => {
  const flag = practiceSettings.flag("practiceworld.simple.v1", false);
  // "See more" shows the usual Home until the app is opened again or Simple Home is switched on again.
  let wantsMore = false;
  /** Fills Home with the three buttons. Returns false when the usual Home should be drawn. */
  function fill(panel) {
    if (!flag.get() || wantsMore) return false;
    panel.classList.add("simple-home");
    const box = el("div", undefined, "simple-actions");
    /** A big button with its icon and words. */
    const big = (label, icon, fn) => {
      const b = button("", fn, "simple-action");
      b.append(toolIcon(icon), el("span", label));
      return b;
    };
    box.append(
      big("My day", "day", () => dayWorkspace.openMyDay()),
      big("Talk", "talk", () => openTalkBoard()),
      big("Play", "play", () => mainPages.show("play"))
    );
    const more = button(
      "See more",
      /** Shows the full Home this time, until Simple Home is set again. */
      () => {
        wantsMore = true;
        mainPages.show("home");
      },
      "simple-more"
    );
    more.dataset.secondaryScan = "true";
    panel.append(box, more);
    return true;
  }
  practiceSettings.register({
    id: "simple",
    label: "Simple Home: three big buttons",
    type: "toggle",
    lockable: true,
    get: flag.get,
    /** Turns Simple Home on or off, and shows Home again. */
    set: v => {
      flag.set(v);
      wantsMore = false;
      home("home");
    }
  });
  return { fill, isOn: flag.get };
})();
