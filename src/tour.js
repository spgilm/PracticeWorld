/** "Show me around": a short guided tour of Home. Pure step data. */
const practiceTour = (() => {
  "use strict";
  const steps = [
    {
      target: '#screen [aria-label="Now and next"]',
      title: "My day",
      text: "This card shows what you're doing now and what's next. Tap Show steps to see one picture step at a time."
    },
    {
      target: '#screen [aria-label="Now and next"] button',
      label: "Show steps",
      text: "Show steps opens picture steps for the activity you're doing now.",
      title: "Picture steps"
    },
    {
      target: "#screen button",
      label: "Start playing",
      title: "Start playing",
      text: "Start playing, or explore a friendly town with a café, a bank, a clinic and more."
    },
    {
      target: "#screen .skills-practice-entry",
      title: "Practice stories",
      text: "Short stories about work, money, health, travel and friends. Every choice is okay to try."
    },
    {
      target: "#screen button",
      label: "My tools",
      title: "My tools",
      text: "Yes and no, what hurts, how I feel, a break timer and About me."
    },
    {
      target: '#play-preferences-toggle, nav[aria-label="Practice modes"] button[aria-controls="play-preferences"]',
      title: "Play preferences",
      text: "Reading, themes, sounds, Gus and backups live here. A supporter can lock setup."
    }
  ];
  const api = { steps };
  if (typeof module !== "undefined") module.exports = api;
  globalThis.practiceTour = api;
  return api;
})();
