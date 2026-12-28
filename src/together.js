/** together.js — Two people, one device: whose turn it is, four in a row, checkers, a matching game and questions to ask
 * each other (roadmap item 175). A character can be the other player. They play kindly and say what they are thinking. */
const together = (() => {
  "use strict";
  const other = p => (p === 1 ? 2 : 1);
  const pick = (list, random = Math.random) => list[Math.floor(random() * list.length)];

  // ── Four in a row: 7 across, 6 down. cells[row*7+col], row 0 on top. ──
  const four = (() => {
    const W = 7,
      H = 6,
      start = () => ({ cells: Array(W * H).fill(0), turn: 1, won: 0, line: null, last: null });
    /** The lowest empty row in column `c`, where a dropped piece lands, or -1 when the column is full. */
    const row = (s, c) => {
      // Look from the bottom row up for the first empty cell.
      for (let r = H - 1; r >= 0; r--) if (!s.cells[r * W + c]) return r;
      return -1;
    };
    const moves = s => (s.won ? [] : Array.from({ length: W }, (_, c) => c).filter(c => row(s, c) >= 0));
    /** The four in a row through cell r, c for player p, or null. */
    function lineAt(cells, r, c, p) {
      // Check the four directions a line can go: across, down and both diagonals.
      for (const [dr, dc] of [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1]
      ]) {
        const line = [[r, c]];
        // Count the player's pieces both ways along the direction from the new piece.
        for (const k of [1, -1])
          // Up to three more cells that way, stopping at the edge or a cell that isn't the player's.
          for (let i = 1; i < 4; i++) {
            const R = r + dr * i * k,
              C = c + dc * i * k;
            if (R < 0 || R >= H || C < 0 || C >= W || cells[R * W + C] !== p) break;
            line.push([R, C]);
          }
        if (line.length >= 4) return line.map(([R, C]) => R * W + C);
      }
      return null;
    }
    /** Drops a piece in column c. A full column or a finished game changes nothing. */
    function play(s, c) {
      const r = s.won ? -1 : row(s, c);
      if (r < 0) return s;
      const cells = [...s.cells];
      cells[r * W + c] = s.turn;
      const line = lineAt(cells, r, c, s.turn);
      return { cells, turn: line ? s.turn : other(s.turn), won: line ? s.turn : 0, line, last: r * W + c };
    }
    const over = s => Boolean(s.won) || !moves(s).length;
    /** Kind play: takes four in a row, sometimes blocks, and otherwise plays near the middle. Never the hardest move. */
    function think(s, random = Math.random) {
      const all = moves(s),
        /** The columns where player `p` would make four in a row right now. */
        wins = p =>
          /** Try dropping the piece in this column and see if it makes a line. */
          all.filter(c => {
            const r = row(s, c),
              cells = [...s.cells];
            cells[r * W + c] = p;
            return lineAt(cells, r, c, p);
          }),
        mine = wins(s.turn),
        yours = wins(other(s.turn));
      if (mine.length) return { move: mine[0], say: "I see four in a row!" };
      if (yours.length && random() < 0.6) return { move: yours[0], say: "You were close! I’ll go here." };
      const near = all.filter(c => c >= 2 && c <= 4);
      return {
        move: pick(near.length ? near : all, random),
        say: pick(["I like the middle.", "Hmm. I’ll try this one.", "Let me see. Here!"], random)
      };
    }
    return { W, H, start, row, moves, play, over, think };
  })();

  // ── Checkers: 8 by 8. 1 moves up, 2 moves down; 3 and 4 are their kings. A jump is a choice, and can go on. ──
  const checkers = (() => {
    const N = 8,
      at = (r, c) => r * N + c,
      inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N,
      side = v => (v === 0 ? 0 : v % 2 ? 1 : 2),
      king = v => v > 2;
    /** A new checkers board: each side's pieces on the dark squares of its three rows. */
    const start = () => ({
      /** Each square of the 8 by 8 board: player 2's pieces on the dark squares of the top three rows, player 1's on the bottom three. */
      cells: Array.from({ length: 64 }, (_, i) => {
        const r = Math.floor(i / N),
          c = i % N;
        return (r + c) % 2 === 0 ? 0 : r < 3 ? 2 : r > 4 ? 1 : 0;
      }),
      turn: 1,
      must: null,
      quiet: 0
    });
    /** The moves a piece can make from cell i: steps, or jumps when it must jump again. */
    function from(s, i) {
      const v = s.cells[i];
      if (side(v) !== s.turn || (s.must !== null && s.must !== i)) return [];
      const r = Math.floor(i / N),
        c = i % N,
        steps = [],
        jumps = [];
      // A king moves both ways; other pieces only forward.
      for (const dr of king(v) ? [1, -1] : [side(v) === 1 ? -1 : 1])
        // Look at both diagonal squares: an empty one is a step, and an opponent's piece with an empty square behind it is a jump.
        for (const dc of [1, -1]) {
          const R = r + dr,
            C = c + dc;
          if (!inside(R, C)) continue;
          if (!s.cells[at(R, C)]) {
            if (s.must === null) steps.push({ from: i, to: at(R, C), took: null });
          } else if (side(s.cells[at(R, C)]) === other(s.turn) && inside(R + dr, C + dc) && !s.cells[at(R + dr, C + dc)])
            jumps.push({ from: i, to: at(R + dr, C + dc), took: at(R, C) });
        }
      return [...jumps, ...steps];
    }
    const moves = s => s.cells.flatMap((_, i) => from(s, i));
    /** Makes a move, takes a jumped piece, crowns a king and passes the turn unless another jump is possible. */
    function play(s, m) {
      const ok = from(s, m.from).find(x => x.to === m.to);
      if (!ok) return s;
      const cells = [...s.cells];
      let v = cells[ok.from];
      cells[ok.from] = 0;
      if (ok.took !== null) cells[ok.took] = 0;
      const end = side(v) === 1 ? 0 : 7,
        crowned = !king(v) && Math.floor(ok.to / N) === end;
      if (crowned) v += 2;
      cells[ok.to] = v;
      const next = { cells, turn: s.turn, must: ok.to, quiet: ok.took === null ? s.quiet + 1 : 0 };
      if (ok.took !== null && !crowned && from(next, ok.to).length) return next;
      return { ...next, turn: other(s.turn), must: null };
    }
    /** Stops a jump that could go on. */
    const stop = s => (s.must === null ? s : { ...s, turn: other(s.turn), must: null });
    const count = (s, p) => s.cells.filter(v => side(v) === p).length;
    /** 0 while playing, 1 or 2 for who won, 3 for a tie after 40 quiet moves. */
    const result = s => (!moves(s).length ? other(s.turn) : s.quiet >= 40 ? 3 : 0);
    /** The robot's move: a jump if it can, then a crowning, otherwise any move. */
    function think(s, random = Math.random) {
      const all = moves(s),
        jumps = all.filter(m => m.took !== null),
        crown = all.filter(m => !king(s.cells[m.from]) && Math.floor(m.to / N) === (s.turn === 1 ? 0 : 7));
      if (jumps.length && random() < 0.75) return { move: pick(jumps, random), say: "I can jump here." };
      if (crown.length) return { move: pick(crown, random), say: "I’m getting a king!" };
      return { move: pick(all, random), say: pick(["I’ll go here.", "Hmm. This one.", "My turn. Okay!"], random) };
    }
    const name = i => "row " + (Math.floor(i / N) + 1) + ", box " + ((i % N) + 1);
    return { N, start, side, king, from, moves, play, stop, count, result, think, name };
  })();

  // ── Pairs for two: the same player goes again after a match. ──
  const pairs = (() => {
    const pics = Object.freeze([
      ["Apple", "🍎"],
      ["Bus", "🚌"],
      ["Cat", "🐈"],
      ["Guitar", "🎸"],
      ["Sun", "☀️"],
      ["Pizza", "🍕"],
      ["Ball", "⚽"],
      ["Flower", "🌷"],
      ["Book", "📕"],
      ["Cup", "☕"]
    ]);
    /** A new memory game: `count` pairs of pictures, shuffled. */
    function start(count = 6, random = Math.random) {
      const set = [...pics].sort(() => random() - 0.5).slice(0, count),
        cards = [...set, ...set].map(([name, pic]) => ({ name, pic }));
      // Shuffle the cards the Fisher–Yates way.
      for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }
      return { cards, up: [], found: {}, turn: 1, seen: {} };
    }
    const open = (s, i) => s.up.includes(i) || s.found[i] !== undefined;
    /** Turns a card over. After two, `settle` puts them back or keeps the pair. */
    function flip(s, i) {
      if (open(s, i) || s.up.length === 2) return s;
      return { ...s, up: [...s.up, i], seen: { ...s.seen, [i]: s.cards[i].name } };
    }
    /** After two cards are up: a pair stays with the player who found it and they go again; otherwise both turn back and the turn passes. */
    function settle(s) {
      if (s.up.length < 2) return s;
      const [a, b] = s.up,
        same = s.cards[a].name === s.cards[b].name;
      return { ...s, up: [], found: same ? { ...s.found, [a]: s.turn, [b]: s.turn } : s.found, turn: same ? s.turn : other(s.turn) };
    }
    const score = (s, p) => Object.values(s.found).filter(x => x === p).length / 2,
      over = s => Object.keys(s.found).length === s.cards.length;
    /** The character remembers some of the cards, not all of them. */
    function think(s, random = Math.random) {
      const free = s.cards.map((_, i) => i).filter(i => !open(s, i)),
        known = free.filter(i => s.seen[i]);
      if (s.up.length === 1) {
        const want = s.cards[s.up[0]].name,
          hit = known.find(i => s.seen[i] === want);
        return hit !== undefined && random() < 0.6 ? hit : pick(free, random);
      }
      const pair = known.find(i => known.some(j => j !== i && s.seen[j] === s.seen[i]));
      return pair !== undefined && random() < 0.5 ? pair : pick(free, random);
    }
    return { pics, start, open, flip, settle, score, over, think };
  })();

  /** Questions to get to know each other. Anyone can skip one. */
  // ── Café for two: one reads the order, the other makes it, then they swap. No clock, no score. ──
  const cafe = (() => {
    const menu = Object.freeze([
      ["tea", "Tea", "🍵"],
      ["coffee", "Coffee", "☕"],
      ["juice", "Juice", "🧃"],
      ["bagel", "Bagel", "🥯"],
      ["soup", "Soup", "🍲"],
      ["cake", "Cake", "🍰"],
      ["salad", "Salad", "🥗"],
      ["egg", "Egg", "🍳"]
    ]);
    const find = id => menu.find(m => m[0] === id);
    /** Three different things. */
    function deal(random = Math.random) {
      const left = menu.map(m => m[0]),
        order = [];
      // Take three different things from the menu at random.
      while (order.length < 3) order.push(left.splice(Math.floor(random() * left.length), 1)[0]);
      return order;
    }
    const start = random => ({ reader: 1, order: deal(random), made: [], orders: 0 });
    const maker = s => other(s.reader);
    /** Put something on the tray. It stays only if it is on the order; anything else changes nothing. */
    const put = (s, id) => (s.order.includes(id) && !s.made.includes(id) ? { ...s, made: [...s.made, id] } : s);
    const ready = s => s.made.length === s.order.length;
    /** The next order, with the jobs swapped. */
    const next = (s, random) => (ready(s) ? { reader: other(s.reader), order: deal(random), made: [], orders: s.orders + 1 } : s);
    const words = s => s.order.map(id => find(id)[1].toLowerCase()).join(", ");
    return { menu, find, deal, start, maker, put, ready, next, words };
  })();

  const questions = Object.freeze([
    "What food could you eat every day?",
    "What makes you laugh?",
    "What is a good thing that happened this week?",
    "What music do you like?",
    "Where would you go on a free day?",
    "What are you good at?",
    "What animal would you like to be?",
    "What do you like to do when it rains?",
    "Who is someone you like to spend time with?",
    "What is your favorite place in town?",
    "What smell do you like?",
    "What is something new you want to try?",
    "What helps you when you have a bad day?",
    "What was your first job, or what job would you like?",
    "What do you like about your home?",
    "What is the best gift you ever got?",
    "What movie could you watch again and again?",
    "Do you like mornings or nights?",
    "What is something people should know about you?",
    "What would you cook for a friend?",
    "What color makes you happy?",
    "What is something you are proud of?",
    "What do you like to do outside?",
    "What would you do with a hundred dollars?",
    "What is a small thing that makes your day better?",
    "Do you like quiet or loud places?",
    "What did you like to do as a kid?",
    "What is your favorite holiday?",
    "What do you want to learn?",
    "What makes someone a good friend?",
    "If you had a boat, what would you name it?",
    "What sound do you like?",
    "What is your favorite thing to wear?",
    "What do you like for breakfast?",
    "What would you like to do next summer?",
    "What is something you do every day?"
  ]);
  /** What a good sport can say. */
  const kind = Object.freeze([
    "Good game!",
    "Your turn.",
    "Nice move!",
    "I’d like to stop now.",
    "Can we play again?",
    "Can I have a minute?"
  ]);
  const partners = Object.freeze([
    ["Bea", "Bea"],
    ["Kofi", "Kofi"],
    ["Ines", "Ines"],
    ["Walt", "Walt"]
  ]);
  return { other, four, checkers, pairs, cafe, questions, kind, partners };
})();
if (typeof module === "object" && module.exports) module.exports = together;
