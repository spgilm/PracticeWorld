/** word-games.js — Match a word to a picture, a small crossword with picture clues, and odd one out (roadmap item 174). */
const wordGames = (() => {
  "use strict";
  // Each word has a picture. The first eight in a set are the short, everyday words.
  const sets = Object.freeze({
    town: [
      "Town signs",
      [
        ["exit", "🚪"],
        ["bus", "🚌"],
        ["stop", "🛑"],
        ["bank", "🏦"],
        ["shop", "🛒"],
        ["park", "🌳"],
        ["train", "🚆"],
        ["school", "🏫"],
        ["hospital", "🏥"],
        ["library", "📚"],
        ["restroom", "🚻"],
        ["elevator", "🛗"],
        ["pharmacy", "💊"],
        ["theater", "🎭"]
      ]
    ],
    kitchen: [
      "Kitchen",
      [
        ["cup", "☕"],
        ["egg", "🥚"],
        ["milk", "🥛"],
        ["bread", "🍞"],
        ["fork", "🍴"],
        ["apple", "🍎"],
        ["soup", "🍲"],
        ["knife", "🔪"],
        ["cheese", "🧀"],
        ["carrot", "🥕"],
        ["banana", "🍌"],
        ["popcorn", "🍿"],
        ["pancakes", "🥞"],
        ["sandwich", "🥪"]
      ]
    ],
    work: [
      "Work",
      [
        ["box", "📦"],
        ["mail", "✉️"],
        ["broom", "🧹"],
        ["phone", "📞"],
        ["clock", "⏰"],
        ["glove", "🧤"],
        ["pen", "🖊️"],
        ["cart", "🛒"],
        ["laptop", "💻"],
        ["ladder", "🪜"],
        ["laundry", "🧺"],
        ["printer", "🖨️"],
        ["calendar", "📅"],
        ["helmet", "⛑️"]
      ]
    ],
    feelings: [
      "Feelings",
      [
        ["happy", "😀"],
        ["sad", "😢"],
        ["mad", "😠"],
        ["tired", "😴"],
        ["scared", "😨"],
        ["calm", "😌"],
        ["sick", "🤒"],
        ["proud", "😎"],
        ["worried", "😟"],
        ["confused", "😕"],
        ["excited", "🤩"],
        ["surprised", "😲"],
        ["loved", "🥰"],
        ["bored", "😑"]
      ]
    ]
  });
  /** Short reading keeps to the first eight words of a set. */
  const words = (set, short = false) => (short ? sets[set][1].slice(0, 8) : sets[set][1]).map(([word, pic]) => ({ word, pic }));
  /** The list in a mixed order that is always the same for the same seed. */
  const mix = (list, seed) => {
    const a = [...list];
    let s = ((seed + 1) * 7919) % 233280;
    // Shuffle the copy with a seeded number maker, the Fisher–Yates way, so the same seed gives the same order.
    for (let i = a.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  /** Six rounds. Each has a picture and three words, one of them right. */
  function match(set, seed = 1, short = false) {
    const all = mix(words(set, short), seed);
    /** One match round: the word, its picture and two other words from the set. */
    return all.slice(0, 6).map((w, i) => ({
      ...w,
      options: mix(
        [
          w.word,
          ...mix(
            all.filter(x => x !== w),
            seed + i + 3
          )
            .slice(0, 2)
            .map(x => x.word)
        ],
        seed + i
      )
    }));
  }
  /** Six rounds of "What does it start with?": a picture, the word said aloud, and three letters. */
  function first(set, seed = 1, short = false) {
    /** One first-letter round: the word and three letters, one of them right. */
    return mix(words(set, short), seed)
      .slice(0, 6)
      .map((w, i) => {
        const letter = w.word[0].toUpperCase(),
          others = mix(
            [..."ABCDEFGHIJKLMNOPRSTUVWY"].filter(x => x !== letter),
            seed + i
          ).slice(0, 2);
        return { ...w, letter, options: mix([letter, ...others], seed + i + 1) };
      });
  }
  // Odd one out: three that go together and one that does not. [the group, three pictures, the other, why]
  const odd = Object.freeze([
    [
      "food",
      [
        ["Apple", "🍎"],
        ["Bread", "🍞"],
        ["Cheese", "🧀"]
      ],
      ["Shoe", "👟"],
      "You can eat the others. You wear a shoe."
    ],
    [
      "animals",
      [
        ["Dog", "🐕"],
        ["Cat", "🐈"],
        ["Rabbit", "🐇"]
      ],
      ["Chair", "🪑"],
      "The others are animals."
    ],
    [
      "things you ride",
      [
        ["Bus", "🚌"],
        ["Train", "🚆"],
        ["Bike", "🚲"]
      ],
      ["Banana", "🍌"],
      "You can ride the others."
    ],
    [
      "clothes",
      [
        ["Shirt", "👕"],
        ["Socks", "🧦"],
        ["Coat", "🧥"]
      ],
      ["Spoon", "🥄"],
      "You wear the others."
    ],
    [
      "tools for cleaning",
      [
        ["Broom", "🧹"],
        ["Sponge", "🧽"],
        ["Soap", "🧼"]
      ],
      ["Guitar", "🎸"],
      "You clean with the others."
    ],
    [
      "things that tell time",
      [
        ["Clock", "⏰"],
        ["Watch", "⌚"],
        ["Calendar", "📅"]
      ],
      ["Pillow", "🛏️"],
      "The others tell you the time or the day."
    ],
    [
      "things that make music",
      [
        ["Guitar", "🎸"],
        ["Drum", "🥁"],
        ["Piano", "🎹"]
      ],
      ["Hammer", "🔨"],
      "You play music on the others."
    ],
    [
      "cold things",
      [
        ["Ice", "🧊"],
        ["Snowman", "⛄"],
        ["Ice cream", "🍦"]
      ],
      ["Fire", "🔥"],
      "The others are cold. Fire is hot."
    ],
    [
      "things in the sky",
      [
        ["Sun", "☀️"],
        ["Moon", "🌙"],
        ["Star", "⭐"]
      ],
      ["Fish", "🐟"],
      "You look up to see the others."
    ],
    [
      "things for rain",
      [
        ["Umbrella", "☂️"],
        ["Raincoat", "🧥"],
        ["Boots", "🥾"]
      ],
      ["Sunglasses", "🕶️"],
      "The others keep you dry."
    ],
    [
      "people who help",
      [
        ["Nurse", "👩‍⚕️"],
        ["Firefighter", "🧑‍🚒"],
        ["Teacher", "🧑‍🏫"]
      ],
      ["Pizza", "🍕"],
      "The others are people."
    ],
    [
      "round things",
      [
        ["Ball", "⚽"],
        ["Orange", "🍊"],
        ["Coin", "🪙"]
      ],
      ["Book", "📕"],
      "The others are round. A book has corners."
    ]
  ]);
  /** Six rounds of odd one out for the seed: a group’s pictures plus one that doesn’t belong, mixed, with why. */
  const oddRounds = (seed = 1) =>
    mix(odd, seed)
      .slice(0, 6)
      .map(([group, same, other, why], i) => ({
        group,
        why,
        answer: other[0],
        options: mix([...same, other], seed + i).map(([name, pic]) => ({ name, pic }))
      }));
  /**
   * A small crossword. Words are placed one at a time so that each new one crosses another.
   * @returns {{across:number,down:number,cells:object,entries:{word:string,pic:string,x:number,y:number,dir:"across"|"down",number:number}[]}}
   */
  function crossword(set, seed = 1, short = false, most = 6) {
    const list = mix(
        words(set, short).filter(w => w.word.length <= 8),
        seed
      ).sort((a, b) => b.word.length - a.word.length),
      grid = {},
      entries = [];
    const key = (x, y) => x + "," + y,
      at = (x, y) => grid[key(x, y)];
    const step = dir => (dir === "across" ? [1, 0] : [0, 1]);
    /** Whether a word fits at x, y going `dir`: -1 when it can't, otherwise how many letters it shares. */
    function fits(word, x, y, dir) {
      const [dx, dy] = step(dir);
      let crosses = 0;
      if (at(x - dx, y - dy) || at(x + dx * word.length, y + dy * word.length)) return -1;
      // Check each letter's square: it must be empty or already hold the same letter, and an empty one must not touch another word from the side.
      for (let i = 0; i < word.length; i++) {
        const X = x + dx * i,
          Y = y + dy * i,
          here = at(X, Y);
        if (here) {
          if (here !== word[i]) return -1;
          crosses++;
        } else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return -1;
      }
      return crosses;
    }
    /** Writes a word into the grid at x, y going across or down, and keeps it as an entry. */
    const place = (w, x, y, dir) => {
      const [dx, dy] = step(dir);
      /** Put each letter in its square. */
      [...w.word].forEach((c, i) => {
        grid[key(x + dx * i, y + dy * i)] = c;
      });
      entries.push({ ...w, x, y, dir });
    };
    /** The edges of the filled part of the grid. */
    const size = () => {
      const xs = Object.keys(grid).map(k => k.split(",").map(Number));
      return {
        x0: Math.min(...xs.map(p => p[0])),
        x1: Math.max(...xs.map(p => p[0])),
        y0: Math.min(...xs.map(p => p[1])),
        y1: Math.max(...xs.map(p => p[1]))
      };
    };
    place(list[0], 0, 0, "across");
    // Two passes over the words, so a word that fit nowhere the first time may fit later.
    for (let pass = 0; pass < 2; pass++)
      // Try each word that isn't placed yet, until the grid has enough.
      for (const w of list.slice(1)) {
        if (entries.length >= most) break;
        if (entries.some(e => e.word === w.word)) continue;
        let best = null;
        // Look at every filled square and every letter of the word that matches it.
        for (const [k, c] of Object.entries(grid))
          // Only a letter that is the same as the square's can cross there.
          for (const [i, letter] of [...w.word].entries()) {
            if (letter !== c) continue;
            const [X, Y] = k.split(",").map(Number);
            // Try the word across and down through that square, keeping the place that crosses most and keeps the grid small.
            for (const dir of ["across", "down"]) {
              const [dx, dy] = step(dir),
                x = X - dx * i,
                y = Y - dy * i,
                n = fits(w.word, x, y, dir);
              if (n < 1 || n === w.word.length) continue;
              const s = size(),
                wide = Math.max(s.x1, x + dx * (w.word.length - 1)) - Math.min(s.x0, x) + 1,
                tall = Math.max(s.y1, y + dy * (w.word.length - 1)) - Math.min(s.y0, y) + 1;
              if (wide > 9 || tall > 10) continue;
              const score = n * 10 - wide - tall;
              if (!best || score > best.score) best = { x, y, dir, score };
            }
          }
        if (best) place(w, best.x, best.y, best.dir);
      }
    const s = size(),
      starts = {};
    let number = 0;
    // Move every entry so the grid starts at 0, 0.
    for (const e of entries) {
      e.x -= s.x0;
      e.y -= s.y0;
    }
    // Number the entries from top to bottom, left to right; two words that start in the same square share a number.
    for (const e of [...entries].sort((a, b) => a.y - b.y || a.x - b.x)) {
      const k = key(e.x, e.y);
      starts[k] ??= ++number;
      e.number = starts[k];
    }
    const cells = Object.fromEntries(
      /** Each filled square, moved the same way. */
      Object.entries(grid).map(([k, c]) => {
        const [x, y] = k.split(",").map(Number);
        return [key(x - s.x0, y - s.y0), c];
      })
    );
    return {
      across: s.x1 - s.x0 + 1,
      down: s.y1 - s.y0 + 1,
      cells,
      entries: entries.sort((a, b) => a.number - b.number || a.dir.localeCompare(b.dir))
    };
  }
  const cellsOf = e => [...e.word].map((c, i) => (e.dir === "across" ? e.x + i + "," + e.y : e.x + "," + (e.y + i)));
  return { sets, words, match, first, odd, oddRounds, crossword, cellsOf, mix };
})();
if (typeof module === "object" && module.exports) module.exports = wordGames;
