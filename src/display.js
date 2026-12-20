"use strict";
/**
 * Look-and-feel settings and the supporter setup lock, saved in this browser.
 * Themes: standard, calm (softer colors, no movement) and dark. Plus reduce motion, bigger buttons and
 * the reading options from Play preferences. The setup lock hides schedule editing and other setup controls.
 */
const practiceDisplay = (() => {
  const KEY = "practiceworld.display.v1", LOCK = "practiceworld.setup-lock";
  const themes = [["standard", "Standard"], ["calm", "Calm"], ["dark", "Dark"]];
  const toggles = [["reduce-motion", "Reduce motion everywhere"], ["big-buttons", "Bigger buttons"]];
  const reading = ["text-first", "roomy", "wide-controls"];
  let state = { theme: "standard", on: [] };
  try { const saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved && themes.some(([t]) => t === saved.theme) && Array.isArray(saved.on)) state = { theme: saved.theme, on: saved.on.filter(c => [...toggles.map(([c]) => c), ...reading].includes(c)) }; } catch { /* defaults */ }
  let locked = false;
  try { locked = localStorage.getItem(LOCK) === "on"; } catch { /* unlocked */ }
  function apply() {
    const html = document.documentElement, body = document.body;
    for (const [t] of themes) html.classList.toggle("theme-" + t, state.theme === t && t !== "standard");
    if (body) {
      for (const c of [...toggles.map(([c]) => c), ...reading]) body.classList.toggle(c, state.on.includes(c));
      body.classList.toggle("setup-locked", locked);
    }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* not saved */ } }
  function setTheme(theme) { if (themes.some(([t]) => t === theme)) { state.theme = theme; save(); apply(); } }
  function setOption(cls, on) { state.on = state.on.filter(c => c !== cls); if (on) state.on.push(cls); save(); apply(); }
  function setLocked(value) { locked = value === true; try { localStorage.setItem(LOCK, locked ? "on" : "off"); } catch { /* not saved */ } apply(); }
  if (typeof document !== "undefined") { apply(); if (!document.body) document.addEventListener("DOMContentLoaded", apply, { once: true }); }
  return { themes, toggles, get: () => ({ theme: state.theme, on: [...state.on] }), isLocked: () => locked, setTheme, setOption, setLocked, apply };
})();
globalThis.practiceDisplay = practiceDisplay;
