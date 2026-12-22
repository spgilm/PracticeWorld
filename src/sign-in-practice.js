/** sign-in-practice.js — Passwords and sign-in codes (roadmap item 132). Passwords here are made by tapping pictures, so nobody types a real one, and nothing is saved. */
const signInPractice = (() => {
  "use strict";
  const pictures = Object.freeze([
    ["🌵", "cactus"],
    ["🪕", "banjo"],
    ["🐢", "turtle"],
    ["🥞", "pancake"],
    ["🚲", "bike"],
    ["🌧️", "rain"],
    ["🧦", "sock"],
    ["🎈", "balloon"],
    ["🍋", "lemon"],
    ["🚀", "rocket"],
    ["🦉", "owl"],
    ["🥁", "drum"]
  ]);
  const words = picks => picks.map(i => pictures[i]?.[1]).filter(Boolean);
  /** How strong the picked pictures are, in words. */
  function strength(picks) {
    const list = words(picks),
      different = new Set(list).size;
    if (!list.length) return { level: 0, text: "Tap three pictures." };
    if (list.length === 1) return { level: 1, text: "One word is easy to guess. Add two more." };
    if (different < list.length) return { level: 1, text: "The same word twice is easy to guess. Pick different ones." };
    if (list.length === 2) return { level: 2, text: "Better. One more makes it strong." };
    return { level: 3, text: "Strong! Three words that don’t go together are hard to guess." };
  }
  const password = picks => words(picks).join("-");
  /** A pretend six-digit code. */
  const code = (random = Math.random) => String(Math.floor(random() * 900000) + 100000);
  const pretty = text => text.slice(0, 3) + " " + text.slice(3);
  /** Who asks, what they say, and what is safe to do. */
  const askers = Object.freeze([
    {
      who: "A caller who says he is from my bank",
      says: "Read me the code we just sent.",
      share: false,
      why: "A real bank never asks for your code."
    },
    {
      who: "The sign-in screen I opened myself",
      says: "Enter the code we sent you.",
      share: true,
      why: "You opened it, so this is where the code goes."
    },
    {
      who: "A friend",
      says: "What’s your password? I just want to look.",
      share: false,
      why: "A password is only for you, even with friends."
    },
    {
      who: "A text from a number I don’t know",
      says: "Send your code, or your account will close!",
      share: false,
      why: "It tries to scare you. Delete it."
    }
  ]);
  const tips = Object.freeze([
    "Use a different password for each account.",
    "A password manager remembers them, so you only need one.",
    "Write one down only if you keep it in a safe place at home.",
    "No one should ever ask you for a code."
  ]);
  return { pictures, words, strength, password, code, pretty, askers, tips };
})();
if (typeof module === "object" && module.exports) module.exports = signInPractice;
