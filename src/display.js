"use strict";
/**
 * Look-and-feel settings and the supporter setup lock, saved in this browser.
 * Themes: standard, match my device, calm (softer colors, no movement), dark and high contrast. Plus reduce motion, bigger buttons and
 * the reading options from Settings. The dark theme's colors are a file of their own (scripts/dark-theme.js). The setup lock hides schedule editing and other setup controls.
 */
const practiceDisplay = (() => {
  const KEY = "practiceworld.display.v1",
    LOCK = "practiceworld.setup-lock";
  const themes = [
    ["standard", "Standard"],
    ["device", "Match my device"],
    ["calm", "Calm"],
    ["dark", "Dark"],
    ["contrast", "High contrast"]
  ];
  const toggles = [
    ["reduce-motion", "Reduce motion everywhere"],
    ["big-buttons", "Bigger buttons"],
    ["easy-font", "Reading-friendly font"]
  ];
  const reading = ["text-first", "roomy", "wide-controls", "letters-wide", "letters-wider", "lines-wide", "lines-wider"];
  // Someone whose device asks for more contrast starts with the high-contrast theme until they choose one.
  const asks = query => typeof matchMedia === "function" && matchMedia(query).matches;
  let state = { theme: asks("(prefers-contrast: more)") ? "contrast" : "standard", on: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && themes.some(([t]) => t === saved.theme) && Array.isArray(saved.on))
      state = { theme: saved.theme, on: saved.on.filter(c => [...toggles.map(([c]) => c), ...reading].includes(c)) };
  } catch {
    /* defaults */
  }
  let locked = false;
  try {
    locked = localStorage.getItem(LOCK) === "on";
  } catch {
    /* unlocked */
  }
  /** The theme on screen. "Match my device" follows the device's own dark and contrast settings. */
  const shown = () =>
    state.theme !== "device"
      ? state.theme
      : asks("(prefers-contrast: more)")
        ? "contrast"
        : asks("(prefers-color-scheme: dark)")
          ? "dark"
          : "standard";
  /** Asks for the dark colors the first time they are needed. While the app starts, the page waits for them, so it never flashes white. */
  function wantDark(html) {
    if (shown() !== "dark" || document.getElementById("dark-colors")) return;
    const link = document.createElement("link"),
      show = () => html.classList.remove("theme-wait");
    link.id = "dark-colors";
    link.rel = "stylesheet";
    link.href = "dark.css";
    link.onload = link.onerror = show;
    if (document.readyState === "loading") {
      html.classList.add("theme-wait");
      setTimeout(show, 3000);
    }
    document.head.append(link);
  }
  /** Puts the display settings on the page: dark mode, the theme, the switches and the setup lock. */
  function apply() {
    const html = document.documentElement,
      body = document.body;
    wantDark(html);
    const theme = shown();
    // Turn on the class of the chosen color theme and off the others. The standard theme has no class.
    for (const [t] of themes) html.classList.toggle("theme-" + t, theme === t && t !== "standard");
    if (body) {
      // Turn each display switch and reading option on or off on the page.
      for (const c of [...toggles.map(([c]) => c), ...reading]) body.classList.toggle(c, state.on.includes(c));
      body.classList.toggle("setup-locked", locked);
    }
  }
  /** Saves the display settings on this device. A browser that won't store them changes nothing. */
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* not saved */
    }
  }
  /** Chooses a color theme, if it is a known one, saves it and applies it. */
  function setTheme(theme) {
    if (themes.some(([t]) => t === theme)) {
      state.theme = theme;
      save();
      apply();
    }
  }
  /** Turns one display option on or off, saves it and applies it. */
  function setOption(cls, on) {
    state.on = state.on.filter(c => c !== cls);
    if (on) state.on.push(cls);
    save();
    apply();
  }
  /** Locks or unlocks the setup settings and remembers it on this device. */
  function setLocked(value) {
    locked = value === true;
    try {
      localStorage.setItem(LOCK, locked ? "on" : "off");
    } catch {
      /* not saved */
    }
    apply();
  }
  if (typeof document !== "undefined") {
    apply();
    if (!document.body) document.addEventListener("DOMContentLoaded", apply, { once: true });
    if (typeof matchMedia === "function")
      // When the device switches to dark mode or more contrast, apply the settings again.
      for (const query of ["(prefers-color-scheme: dark)", "(prefers-contrast: more)"])
        matchMedia(query).addEventListener?.("change", apply);
  }
  return {
    themes,
    toggles,
    get: () => ({ theme: state.theme, on: [...state.on] }),
    isLocked: () => locked,
    setTheme,
    setOption,
    setLocked,
    apply
  };
})();
globalThis.practiceDisplay = practiceDisplay;
// Letter and line spacing (item 94): one choice each, stored as display classes.
if (typeof practiceSettings !== "undefined")
  // Two settings, space between letters and space between lines, each with standard, wide and extra wide.
  for (const [id, label, wide, wider] of [
    ["letters", "Space between letters", "letters-wide", "letters-wider"],
    ["lines", "Space between lines", "lines-wide", "lines-wider"]
  ]) {
    practiceSettings.register({
      id,
      group: "Reading and touch",
      label,
      type: "select",
      options: [
        ["", "Standard"],
        [wide, "Wide"],
        [wider, "Extra wide"]
      ],
      get: () => [wide, wider].find(c => practiceDisplay.get().on.includes(c)) || "",
      /** Turns on the chosen width and turns off the other. */
      set: v => {
        // Wide and extra wide: only the chosen one is on.
        for (const c of [wide, wider]) practiceDisplay.setOption(c, c === v);
      }
    });
  }
