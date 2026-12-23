/** Gus, the town guide: tips and what's new. Pure. */
const townGuide = (() => {
  "use strict";
  const KEY = "practiceworld.guide.v1";
  // New tips go at the top with isNew:true so they show first.
  const tips = [
    { id: "mostused", isNew: true, text: "What you use most comes first now. See more has the rest." },
    { id: "menu", isNew: true, text: "The main menu stays in one place now: Home, My day, Practice, Play and Talk." },
    { id: "mychoice", isNew: true, text: "A tattoo? A dog? Going out alone? Look in Practice, under My rights." },
    { id: "mypeople", isNew: true, text: "There are new stories about getting older, living together and the staff who help you." },
    { id: "ways", isNew: true, text: "Stories can go another way now. Pick the same answer on another day and see what changes." },
    { id: "cast", isNew: true, text: "New neighbors moved in! Look for Sofia, Andre, Priya and her guide dog, and more around town." },
    { id: "sounds", isNew: true, text: "The town has gentle sounds now. Turn them on or off in Settings." },
    { id: "myday", text: "Press Now, at the top of Home, to see one picture step at a time." },
    { id: "town", text: "Go to town to visit the bank, the pharmacy, the gym and more." },
    { id: "stories", text: "Each part of Practice starts with stories. Every choice is okay to try." },
    { id: "tools", text: "My tools is in My day. It has yes and no, what hurts, how I feel and a break timer." },
    { id: "quiet", text: "Need a calm moment? Press Quiet, at the top of every page." },
    { id: "read", text: "Press Listen, at the top, to hear each page. Press it again to stop." },
    { id: "avatar", text: "Make your avatar look like you. It's on Home, under See more." },
    { id: "print", text: "You can print your day, your steps and About me." },
    { id: "backup", text: "Back up your things to a file in Settings, then load them on another device." },
    {
      id: "staff",
      text: "Short courses and a practice shift are at the bottom of Home, under For staff and supporters.",
      roles: ["staff", "supporter"]
    }
  ];
  /** Next tip to show: new ones first, never repeating until all have been seen. */
  function nextTip(seen = [], role = "player") {
    const fits = tips.filter(t => !t.roles || t.roles.includes(role));
    const fresh = fits.filter(t => !seen.includes(t.id));
    return fresh.find(t => t.isNew) || fresh[0] || fits[0] || null;
  }
  /** Record a tip as seen; once every tip is seen the list starts over. */
  function markSeen(seen, id, role = "player") {
    const fits = tips.filter(t => !t.roles || t.roles.includes(role)).map(t => t.id);
    const next = [...new Set([...seen, id])];
    return fits.every(t => next.includes(t)) ? [] : next;
  }
  const api = { KEY, tips, nextTip, markSeen };
  if (typeof module !== "undefined") module.exports = api;
  globalThis.townGuide = api;
  return api;
})();
