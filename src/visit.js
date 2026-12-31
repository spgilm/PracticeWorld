/** visit.js — "See the project in 2 minutes": eight stops for someone looking at the work, such as an employer.
 * Each stop opens a real screen, says what it is for and how it is made, and links to the code. Pure data. */
const guidedVisit = (() => {
  "use strict";
  const stops = Object.freeze([
    {
      id: "home",
      title: "This is Home",
      text: "Adults with intellectual and developmental disabilities practice everyday life here, at their own pace. The street follows the time of day and the season.",
      made: "Every picture is drawn in code. Photos load only if someone turns them on.",
      file: "src/places-outdoors.js"
    },
    {
      id: "story",
      title: "A practice story",
      text: "Pick an answer and see what happens. Every choice is okay to try, and you can always go back. Nothing is timed or scored.",
      made: "{stories} stories run on one small engine. A test walks every path of each one.",
      file: "src/engine.js"
    },
    {
      id: "shift",
      title: "A real situation, step by step",
      text: "Touch the picture to get through a first shift, a bus ride or a clinic visit. Asking, waiting and saying no all count, and speaking is never the only way.",
      made: "The rules are in one file and the drawing is in another, so a test can walk every path. A script draws every step and reports anything too small or covered.",
      file: "src/first-shift.js"
    },
    {
      id: "talk",
      title: "The talk board",
      text: "Some people don't use speech. They can build a message with pictures and have it read aloud, from any screen.",
      made: "It opens at once and works without internet. Messages are never saved or sent.",
      file: "src/ui-aac.js"
    },
    {
      id: "play",
      title: "Time off counts too",
      text: "Fishing, music, painting, pets and a garden. Hobbies are part of a full life, so they are part of the app.",
      made: "The scene, the line and the water are drawn from the state of the game.",
      file: "src/hobby-art.js"
    },
    {
      id: "staff",
      title: "Training for support staff",
      text: "Short courses with a practice scene, a quick check and the rules for each state. Staff can read them in four languages.",
      made: "{courses} courses and rules for every state, each with its official source and the date it was checked.",
      file: "src/staff-academy.js"
    },
    {
      id: "comfort",
      title: "Made to fit the person",
      text: "Large text, calm or high-contrast colors, a quiet space, and full use by keyboard, one switch or eye gaze.",
      made: "Every screen is checked by keyboard, zoomed in on a small phone and in every color theme.",
      file: "src/scanner.js"
    },
    {
      id: "tests",
      title: "How it's kept working",
      text: "More than {unitTests} unit tests and {browserTests} browser tests run on every change. The live site only updates when they pass.",
      made: "Sean Gilmore started PracticeWorld small, then used a team of AI, Claude and ChatGPT, to build most of what you see. He decides what comes next. The case study says who did what.",
      file: ".github/workflows/test.yml"
    }
  ]);
  return { stops };
})();
if (typeof module === "object" && module.exports) module.exports = guidedVisit;
