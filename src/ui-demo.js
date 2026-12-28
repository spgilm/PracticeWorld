/** ui-demo.js — Starts and leaves demo mode, and shows the "Demo data" banner while it is on. */
function demoReload() {
  location.replace(location.pathname + location.search);
}
/** Read here so the sample data itself loads only when someone starts or leaves the demo. */
const demoIsOn = () => {
  try {
    return localStorage.getItem("practiceworld.demo.v1") === "on";
  } catch {
    return false;
  }
};
/** Sets the person's own things aside and loads example data. */
function startDemo() {
  /** Waits for the demo's code, then loads the example data and reloads. */
  return practiceDoors.bring("demo", () => {
    try {
      if (demoMode.start(localStorage)) demoReload();
      else announce("The demo is already on.");
    } catch {
      announce("This browser is not saving right now, so the demo can't start.");
    }
  });
}
/** Brings the person's own things back. */
function leaveDemo() {
  /** Waits for the demo's code, then puts the person's own things back and reloads. */
  return practiceDoors.bring("demo", () => {
    try {
      demoMode.leave(localStorage);
    } catch {
      /* nothing saved */
    }
    demoReload();
  });
}
/** A line at the top while the demo is on, so nobody takes it for real data. */
function showDemoBanner() {
  if (document.querySelector(".demo-banner")) return;
  const on = demoIsOn();
  document.body.classList.toggle("demo-on", on);
  if (!on) return;
  const bar = el("section", undefined, "demo-banner");
  bar.setAttribute("aria-label", "Demo data");
  const text = el("p");
  text.append(
    el("strong", "Demo data. "),
    document.createTextNode("You're exploring Avery, a sample person. Your own data is set aside and comes back when you leave.")
  );
  const leave = button("Leave demo", leaveDemo, "demo-leave");
  bar.append(text, leave);
  document.querySelector("header")?.before(bar);
}
// The page reloads on start and leave, so the label set at load time stays right.
(() => {
  const on = demoIsOn();
  practiceSettings.register({
    id: "demo",
    label: on ? "Leave demo" : "Explore with sample data",
    type: "action",
    run: on ? leaveDemo : startDemo
  });
})();
