/** switch-keyboard.js — Typing with one or two switches (roadmap item 191). Rows are scanned first, then keys in the row, so the
 * letters used most sit near the top left. Likely words come first of all. Nothing typed is kept here. */
const switchKeyboard = (() => {
  "use strict";
  // Letters by how often they are used, placed along the diagonals: the fewer steps to reach a key, the more often it is needed.
  const ROWS = Object.freeze(
    [
      ["space", "e", "a", "n", "d"], // Space is as wide as two keys
      ["t", "o", "s", "l", "c", "p"],
      ["i", "r", "u", "f", "b", "x"],
      ["h", "m", "w", "v", "j", "z"],
      ["g", "y", "k", "q", "’", ","],
      [".", "?", "1", "2", "3", "4"],
      ["5", "6", "7", "8", "9", "0"]
    ].map(r => Object.freeze(r))
  );
  const GUESSES = 4;
  const COMMON = Object.freeze(
    "I the to and a you it is in my me like want that of have was for on with not do go we can this what so be are at no yes good time help he she they day home please thank thanks work need one know just how out up when will about more people see now come get think your love make really would could should there here who where why because if or but all some today tomorrow yesterday morning night week weekend food eat drink water coffee lunch dinner breakfast play game music friend friends family mom dad brother sister dog cat bus store money job boss shift break doctor nurse medicine hurt pain tired happy sad mad scared worried sorry okay fine stop wait again done finish start open close hot cold big small new old same different right left next first last always sometimes never very too much many little bit call text phone name number address feel feeling better bad great fun nice favorite".split(
      " "
    )
  );
  // What often comes after a word. A blank key is the start of a sentence.
  const NEXT = Object.freeze({
    "": ["I", "can", "please", "what"],
    i: ["want", "need", "like", "am"],
    want: ["to", "a", "more", "help"],
    need: ["help", "a", "to", "my"],
    like: ["to", "it", "my", "the"],
    to: ["go", "eat", "play", "the"],
    go: ["to", "home", "out", "now"],
    can: ["I", "you", "we", "she"],
    please: ["help", "stop", "wait", "come"],
    thank: ["you", "the", "them", "her"],
    my: ["friend", "mom", "job", "name"],
    "i’m": ["tired", "happy", "okay", "sorry"],
    am: ["tired", "happy", "okay", "sorry"],
    the: ["store", "bus", "doctor", "game"],
    what: ["is", "time", "do", "about"],
    is: ["it", "my", "the", "good"],
    you: ["like", "want", "are", "can"],
    help: ["me", "with", "please", "now"],
    how: ["are", "much", "do", "is"],
    are: ["you", "we", "they", "the"],
    feel: ["good", "tired", "sad", "better"],
    at: ["home", "work", "the", "night"],
    in: ["the", "my", "a", "town"],
    it: ["is", "was", "hurts", "works"],
    do: ["you", "it", "not", "we"],
    for: ["my", "the", "lunch", "you"],
    with: ["my", "me", "you", "the"],
    a: ["break", "friend", "game", "good"],
    have: ["a", "to", "fun", "my"],
    not: ["want", "like", "now", "good"],
    see: ["you", "my", "a", "the"],
    call: ["my", "me", "the", "you"]
  });
  const letters = /[A-Za-z0-9’']/;
  /** The word being typed now. */
  function part(text) {
    let i = text.length;
    // Go back from the end over letters and digits to where the word starts.
    while (i && letters.test(text[i - 1])) i--;
    return text.slice(i);
  }
  const lastWord = text => (text.trim().match(/[A-Za-z’']+$/) || [""])[0].toLowerCase().replace("'", "’");
  const startsSentence = text => /(^|[.!?]\s*)$/.test(text);
  /** Up to four likely words. The person's own words come before common ones. */
  function guesses(text, own = []) {
    const now = part(text).toLowerCase(),
      before = text.slice(0, text.length - now.length),
      out = [],
      /** Adds a guess if there is room, it isn't there yet, and it isn't just what is typed already. */
      add = w => {
        if (w && out.length < GUESSES && !out.some(x => x.toLowerCase() === w.toLowerCase()) && w.toLowerCase() !== now) out.push(w);
      };
    const follow = NEXT[startsSentence(before) ? "" : lastWord(before)] || [];
    if (!now) {
      follow.forEach(add);
      if (!follow.length) NEXT[""].forEach(add);
    } else {
      const fits = w => w.toLowerCase().startsWith(now);
      follow.filter(fits).forEach(add);
      own.filter(fits).forEach(add);
      COMMON.filter(fits).forEach(add);
    }
    return out.map(w => (startsSentence(before) && w !== "I" ? w[0].toUpperCase() + w.slice(1) : w));
  }
  /** The text after one key. A sentence starts with a capital, "i" on its own becomes "I", and a name can have a capital too. */
  function type(text, key, capital = false) {
    if (key === "delete") return text.slice(0, -1);
    if (key === "word") return text.replace(/\s*\S+\s*$/, m => (/^\s/.test(m) ? " " : ""));
    if (key === "space") return !text || text.endsWith(" ") ? text : text.replace(/(^|\s)i$/, "$1I") + " ";
    if (/^[.,?!]$/.test(key)) return text.replace(/\s+$/, "").replace(/(^|\s)i$/, "$1I") + key + " ";
    return text + (capital || startsSentence(text) ? key.toUpperCase() : key);
  }
  /** Puts a guessed word in place of the part typed so far, with a space after it. */
  const accept = (text, word) => text.slice(0, text.length - part(text).length) + word + " ";
  /** Switch presses to write a sentence with the best use of guesses: two for each pick, one for the row and one for the key. */
  function presses(sentence, own = []) {
    let text = "",
      n = 0;
    const want = sentence.trim() + " ";
    // Write the sentence the cheapest way: take a guess when one fits, otherwise type the next letter. Stops after 400 steps.
    for (let guard = 0; text.trim() !== want.trim() && guard < 400; guard++) {
      const word = guesses(text, own)
        .map(w => accept(text, w))
        .filter(t => want.startsWith(t))
        .sort((a, b) => b.length - a.length)[0];
      const key = want[text.length] === " " ? "space" : want[text.length].toLowerCase(),
        typed = type(text, key),
        big = type(text, key, true);
      if (word) text = word;
      else if (want.startsWith(typed)) text = typed;
      else if (want.startsWith(big)) {
        text = big;
        n += 2;
      } else return Infinity;
      n += 2;
    }
    return n;
  }
  /** Steps the highlight takes to reach a key: rows down, then keys across. Used to check the layout. */
  function reach(key) {
    // Look for the key in each row.
    for (let r = 0; r < ROWS.length; r++) {
      const c = ROWS[r].indexOf(key);
      if (c >= 0) return r + c;
    }
    return -1;
  }
  /** Words worth guessing from things the person already has on their talk board. */
  const wordsFrom = list =>
    [...new Set(list.flatMap(t => String(t).split(/[^A-Za-z’']+/)).filter(w => w.length > 2 && w.length < 16))].slice(0, 400);
  return { ROWS, GUESSES, COMMON, part, guesses, type, accept, presses, reach, wordsFrom };
})();
if (typeof module === "object" && module.exports) module.exports = switchKeyboard;
