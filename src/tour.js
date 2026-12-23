/** "Show me around": a short guided tour of Home. Pure step data. */
const practiceTour = (() => {
  "use strict";
  const inMenu = page => '.main-menu [data-page="' + page + '"]';
  const steps = [
    {
      target: '#screen [aria-label="Now and next"] button',
      title: "Now and next",
      text: "This is what's happening now, and what's next. Press it to see one picture step at a time."
    },
    { target: inMenu("day"), title: "My day", text: "Your whole day in pictures. You can change it, print it and check things off." },
    {
      target: inMenu("practice"),
      title: "Practice",
      text: "Pick a part of life, like home, work or health. Every choice is okay to try."
    },
    { target: inMenu("play"), title: "Play", text: "Games, hobbies, pets and making things. Time off counts, too." },
    {
      target: inMenu("talk"),
      title: "Talk",
      text: "Build a message with pictures and have it read out loud. It's on every page."
    },
    {
      target: ".header-tools",
      title: "Always at the top",
      text: "Find something, listen to the page, take a quiet moment, or change the settings. A supporter can lock setup."
    }
  ];
  const api = { steps };
  if (typeof module !== "undefined") module.exports = api;
  globalThis.practiceTour = api;
  return api;
})();
