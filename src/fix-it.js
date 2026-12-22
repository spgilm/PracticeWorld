/** fix-it.js — Common phone problems, one step at a time, and settings that make a phone easier (roadmap item 134). */
const fixIt = (() => {
  "use strict";
  const problems = Object.freeze([
    {
      id: "wifi",
      title: "No Wi-Fi",
      pic: "📶",
      steps: [
        ["Look at the top of the screen for the Wi-Fi picture.", "👀"],
        ["Open Settings, then Wi-Fi. Turn it off, then on.", "🔄"],
        ["Move closer to the Wi-Fi box.", "🚶"],
        ["Turn the phone off. Wait. Turn it on.", "⏻"],
        ["See if other people have Wi-Fi.", "🙋"]
      ]
    },
    {
      id: "battery",
      title: "A flat battery",
      pic: "🔋",
      steps: [
        ["Plug in the charger.", "🔌"],
        ["Check both ends of the cord.", "👀"],
        ["Try another plug in the wall.", "🔌"],
        ["Wait ten minutes.", "⏳"]
      ]
    },
    {
      id: "sound",
      title: "No sound",
      pic: "🔇",
      steps: [
        ["Press the “louder” button on the side.", "🔊"],
        ["Check for a silent switch.", "🔕"],
        ["Take out headphones, or turn off Bluetooth.", "🎧"],
        ["Turn the phone off. Wait. Turn it on.", "⏻"]
      ]
    },
    {
      id: "frozen",
      title: "A frozen app",
      pic: "🧊",
      steps: [
        ["Wait for one minute.", "⏳"],
        ["Close the app and open it again.", "❎"],
        ["Turn the phone off. Wait. Turn it on.", "⏻"],
        ["See if the app needs an update.", "⬆️"]
      ]
    },
    {
      id: "update",
      title: "It wants an update",
      pic: "⬆️",
      steps: [
        ["Check that it’s in Settings, not a pop-up on a website.", "👀"],
        ["Plug in the charger.", "🔌"],
        ["Get on Wi-Fi.", "📶"],
        ["Press “Update” at a time when you don’t need the phone.", "🌙"]
      ]
    },
    {
      id: "full",
      title: "The phone is full",
      pic: "📦",
      steps: [
        ["Open Settings and look for “Storage.”", "👀"],
        ["Delete apps you don’t use.", "🗑️"],
        ["Delete pictures you don’t want.", "🖼️"],
        ["Ask someone before you delete things you’re not sure of.", "🙋"]
      ]
    }
  ]);
  const help = "Ask for help. Show someone the phone and say what you tried.";
  /** What happens after "Did that fix it?". Every path ends in fixed or ask for help. */
  function answer(problem, step, fixed) {
    return fixed
      ? { end: "fixed", text: "You fixed it!" }
      : step + 1 < problem.steps.length
        ? { step: step + 1 }
        : { end: "help", text: help };
  }
  const easier = Object.freeze([
    ["Bigger words", "🔠", "Settings, then Display, then Text size."],
    ["Captions", "💬", "Settings, then Accessibility, then Captions. Words show up for videos and calls."],
    ["A phone that reads to you", "🔊", "Settings, then Accessibility. Look for VoiceOver or TalkBack."],
    ["Talk to your phone", "🎙️", "Settings, then Accessibility, then Voice Control or Voice Access."],
    ["Fewer things on the screen", "🧹", "Move the apps you use to the first page. Hide the rest."],
    ["Quiet times", "🌙", "Look for “Do Not Disturb.” Only people you pick can ring."]
  ]);
  const find = id => problems.find(p => p.id === id);
  return { problems, help, answer, easier, find };
})();
if (typeof module === "object" && module.exports) module.exports = fixIt;
