/**
 * interests.js — Favorite things. Picking some moves matching stories, games and events up the
 * lists and into "Try this today". Tags are data: each interest names the things it fits.
 */
const interestTags = (() => {
  const list = Object.freeze(
    [
      ["music", "Music", "🎵", ["talent", "ev-talent-sign", "ev-talent-cheer", "memory"]],
      ["sports", "Sports", "⚽", ["bowling", "ev-bowling-shoes", "ev-bowling-turn", "fair", "gym", "skill-gym-machine"]],
      [
        "cooking",
        "Cooking",
        "🍳",
        ["snack", "lemonade", "skill-food-hot", "skill-food-gloves", "skill-food-rush", "skill-allergy", "restaurant", "skill-rest-order"]
      ],
      ["animals", "Animals", "🐾", ["pet", "pet-vet", "skill-land-bees", "find"]],
      ["games", "Games", "🎲", ["memory", "find", "route", "sort"]],
      ["art", "Art", "🎨", ["album", "stickers", "find", "ev-talent-sign"]],
      ["movies", "Movies and stories", "🎬", ["chapters", "album", "talent", "theater", "skill-movie-tickets", "skill-movie-snacks"]],
      ["outdoors", "Outdoors", "🌳", ["garden", "fair", "market", "ev-garden-job", "skill-land-heat", "skill-land-gear"]],
      ["cars", "Cars and travel", "🚗", ["skill-rideshare", "route", "skill-bus-late", "skill-missed-stop"]],
      ["fashion", "Clothes and fashion", "👗", ["sort", "shop", "skill-laundromat", "salon", "skill-salon-what"]],
      [
        "tech",
        "Phones and tech",
        "📱",
        [
          "skill-office-phone",
          "skill-office-copier",
          "skill-posting",
          "skill-online-friend",
          "skill-telehealth",
          "skill-lost-phone",
          "skill-id-form"
        ]
      ],
      ["reading", "Reading", "📚", ["skill-library-card", "books", "ev-books-find", "ev-books-card", "chapters", "skill-apt-notice"]],
      ["dancing", "Dancing", "💃", ["talent", "fair", "ev-talent-sign"]],
      ["gardening", "Gardening", "🌱", ["garden", "ev-garden-job", "ev-garden-gloves", "skill-land-bees"]],
      [
        "community",
        "Faith and community",
        "🤲",
        ["lights", "ev-lights-gift", "market", "ev-snow-shovel", "communitycenter", "skill-cc-club"]
      ],
      [
        "helping",
        "Helping others",
        "🙌",
        ["skill-customer", "skill-retail-find", "ev-snow-shovel", "ev-garden-job", "skill-friend-upset", "skill-cc-contact"]
      ]
    ].map(([id, label, pic, items]) => Object.freeze({ id, label, pic, items: Object.freeze(items) }))
  );
  const KEY = "practiceworld.interests.v1";
  const clean = ids => [...new Set((Array.isArray(ids) ? ids : []).filter(id => list.some(i => i.id === id)))];
  const score = (id, chosen) => list.filter(i => chosen.includes(i.id) && i.items.includes(id)).length;
  /** Stable sort: items matching more chosen interests come first; ties keep their order. */
  function rank(items, chosen, idOf = x => x.id) {
    const picks = clean(chosen);
    if (!picks.length) return [...items];
    return items
      .map((item, i) => ({ item, i, s: score(idOf(item), picks) }))
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map(x => x.item);
  }
  /** The interests picked on this device, cleaned, or none. */
  const load = () => {
    try {
      return clean(JSON.parse(localStorage.getItem(KEY) || "null"));
    } catch {
      return [];
    }
  };
  /** Saves the interests picked. Returns false when the browser won't store them. */
  const save = ids => {
    try {
      localStorage.setItem(KEY, JSON.stringify(clean(ids)));
    } catch {}
  };
  return { list, KEY, clean, score, rank, load, save };
})();
if (typeof module === "object" && module.exports) module.exports = interestTags;
else globalThis.interestTags = interestTags;
