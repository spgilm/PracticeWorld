/** sharing-circles.js — What I share, and who sees it (roadmap item 140). A set for the sort board: some things fit in more than one circle. */
const sharingCircles = (() => {
  "use strict";
  const ME = "me",
    TRUST = "trust",
    ALL = "all";
  /** Things that are never fine for everyone. */
  const privateThings = Object.freeze(["address", "code", "money", "health", "where"]);
  const set = Object.freeze({
    title: "Who can see it?",
    bins: [
      [ME, "Just me", "🔒"],
      [TRUST, "People I trust", "🤝"],
      [ALL, "Everyone", "🌍"]
    ],
    items: [
      ["address", "My home address", "🏠", [ME, TRUST], "Your address is for you and people you trust."],
      ["code", "My password", "🔑", [ME], "A password is only for you."],
      ["money", "How much money I have", "💵", [ME, TRUST], "People may try to take it. Keep it close."],
      ["dog", "A picture of my dog", "🐶", [TRUST, ALL], "A dog picture is fine for anyone. You can keep it to friends, too."],
      ["health", "My doctor’s letter", "🩺", [ME, TRUST], "Your health is private. You pick who knows."],
      ["where", "Where I am right now", "📍", [TRUST], "Share it with one or two people you trust."],
      ["song", "A song I like", "🎵", [TRUST, ALL], "A song is fine to share with anyone."],
      ["friend-photo", "A picture of my friend", "🖼️", [ME, TRUST], "Ask your friend first. Until they say yes, keep it."]
    ]
  });
  return { ME, TRUST, ALL, privateThings, set };
})();
if (typeof module === "object" && module.exports) module.exports = sharingCircles;
