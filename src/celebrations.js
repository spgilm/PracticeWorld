/**
 * celebrations.js — What I celebrate (roadmap item 158). Nothing is assumed: the town stays plain until someone picks.
 * Dates that move each year are listed for 2027 to 2030. Eid depends on seeing the moon, so its date is "about".
 */
const celebrations = (() => {
  "use strict";
  const KEY = "practiceworld.holidays.v1";
  const move = (...days) => Object.freeze(Object.fromEntries(days.map((d, i) => [2027 + i, d])));
  /** One celebration, frozen: its id, name, picture, what it is, when it starts, how many days, colors and decoration. */
  const c = (id, name, pic, about, when, days, colors, shape, more = {}) =>
    Object.freeze({ id, name, pic, about, when, days, colors: Object.freeze(colors), shape, ...more });
  const list = Object.freeze([
    c(
      "birthday",
      "My birthday",
      "🎂",
      "A day about you. You can have a party, a quiet day, or skip it.",
      "own",
      1,
      ["#ea493e", "#148ef0", "#f0b712"],
      "balloon"
    ),
    c(
      "lunar",
      "Lunar New Year",
      "🧧",
      "A new year for many people from China, Vietnam, Korea and other places. Families share a big meal.",
      move("02-06", "01-26", "02-13", "02-03"),
      15,
      ["#cd2827", "#e5a206"],
      "lantern"
    ),
    c(
      "eid",
      "Eid al-Fitr",
      "🌙",
      "Muslims celebrate the end of Ramadan, a month of fasting. People pray, share food and give to others.",
      move("03-09", "02-26", "02-14", "02-04"),
      3,
      ["#04805f", "#f0bc0c"],
      "moon",
      { around: true }
    ),
    c(
      "juneteenth",
      "Juneteenth",
      "✊🏾",
      "On June 19, 1865, enslaved people in Galveston, Texas, learned they were free. It’s a day for freedom and Black history.",
      "06-19",
      1,
      ["#cd2827", "#1f1f1f", "#0b812c"],
      "flag"
    ),
    c(
      "pride",
      "Pride",
      "🏳️‍🌈",
      "LGBTQ+ people and their friends celebrate who they are and who they love. It’s in June.",
      "06-01",
      30,
      ["#dd3a35", "#ea870d", "#e8c422", "#0e9946", "#166ee6", "#833abd"],
      "flag"
    ),
    c(
      "diwali",
      "Diwali",
      "🪔",
      "A festival of lights for Hindus, Sikhs, Jains and others. People light small lamps and share sweets.",
      move("10-29", "10-17", "11-05", "10-26"),
      1,
      ["#e48816", "#cd2827", "#efbf1e"],
      "lamp"
    ),
    c(
      "muertos",
      "Día de los Muertos",
      "💀",
      "In Mexico and other places, families remember people who have died. They put out photos, flowers and food.",
      "11-01",
      2,
      ["#ea870d", "#b02b94", "#0f919d"],
      "flag"
    ),
    c(
      "hanukkah",
      "Hanukkah",
      "🕎",
      "A Jewish holiday that lasts eight nights. People light one more candle each night.",
      move("12-24", "12-12", "12-01", "12-20"),
      9,
      ["#166ee6", "#cce4fe"],
      "star",
      { evening: true }
    ),
    c(
      "christmas",
      "Christmas",
      "🎄",
      "Christians celebrate the birth of Jesus. Many people decorate a tree and give gifts.",
      "12-25",
      1,
      ["#0b812c", "#cd2827", "#efbf1e"],
      "light"
    ),
    c(
      "kwanzaa",
      "Kwanzaa",
      "🕯️",
      "A week to celebrate African American family, community and culture. People light a candle each night.",
      "12-26",
      7,
      ["#1f1f1f", "#cd2827", "#0b812c"],
      "light"
    )
  ]);
  const find = id => list.find(x => x.id === id);
  /** Saved celebration choices made safe: known picks, and a birthday written as month-day. */
  const clean = raw => ({
    picks: (Array.isArray(raw?.picks) ? raw.picks : []).filter(id => find(id)),
    birthday: /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(raw?.birthday) ? raw.birthday : ""
  });
  /** The first day of one celebration in a year, or null when it isn't known. */
  function startOf(item, year, birthday = "") {
    const day = item.when === "own" ? birthday : typeof item.when === "string" ? item.when : item.when[year];
    if (!day) return null;
    const [m, d] = day.split("-").map(Number);
    return new Date(year, m - 1, d);
  }
  /** What is on now, or comes within a week, from the ones a person picked. */
  function current(state, today) {
    const at = new Date(today.getFullYear(), today.getMonth(), today.getDate()),
      out = [];
    // For each celebration picked, look at last year, this year and next year...
    for (const id of state.picks)
      // ...and keep it when today is in the week before it or during it.
      for (const year of [at.getFullYear() - 1, at.getFullYear(), at.getFullYear() + 1]) {
        const item = find(id),
          start = startOf(item, year, state.birthday);
        if (!start) continue;
        const days = Math.round((at - start) / 864e5);
        if (days >= -7 && days < item.days) out.push({ item, start, days });
      }
    return out.sort((a, b) => Math.abs(a.days) - Math.abs(b.days));
  }
  /** A string of shapes across the top of a 720 by 400 scene. Only fixed shapes and colors are used. */
  function art(item) {
    /** The decoration for this item in the given color: a balloon, a lantern, a moon, a flag, a cup and more. */
    const one = color =>
      ({
        balloon: `<path d="M0 34V8" stroke="#373f74" stroke-width="1.5"/><ellipse cx="0" cy="-8" rx="13" ry="16" fill="${color}"/><path d="M-4 8h8l-4 -5Z" fill="${color}"/>`,
        lantern: `<path d="M0 -14V-4M0 24V36" stroke="#814604" stroke-width="2"/><ellipse cx="0" cy="10" rx="17" ry="14" fill="${color}"/><path d="M-8 -3Q-12 10 -8 23M8 -3Q12 10 8 23M0 -4V24" stroke="#ffffff" stroke-width="1.4" opacity=".5" fill="none"/><path d="M-6 -6H6V-2H-6ZM-6 22H6V26H-6Z" fill="#8e580a"/>`,
        moon: `<path d="M7 -8A15 15 0 1 0 7 20A12 12 0 1 1 7 -8Z" fill="${color}"/>`,
        flag: `<path d="M-15 -8H15L0 20Z" fill="${color}"/>`,
        lamp: `<path d="M0 -14Q9 0 0 6Q-9 0 0 -14Z" fill="#fed65d"/><path d="M-18 6H18Q14 20 0 20T-18 6Z" fill="${color}"/>`,
        star: `<path d="M0 -14L13 9H-13ZM0 17L13 -6H-13Z" fill="none" stroke="${color}" stroke-width="3.4" stroke-linejoin="round"/>`,
        light: `<path d="M0 -14V-6" stroke="#373f74" stroke-width="2"/><ellipse cx="0" cy="4" rx="7" ry="11" fill="${color}"/>`
      })[item.shape];
    const n = 13,
      y = i => 34 + Math.sin((i / (n - 1)) * Math.PI * 3) ** 2 * 16;
    return `<g class="celebration-art" data-celebration="${item.id}"><path d="M0 22${Array.from({ length: 3 }, (_, k) => `Q${120 + k * 240} 64 ${240 + k * 240} 22`).join("")}" fill="none" stroke="#373f74" stroke-width="2"/>${Array.from({ length: n }, (_, i) => `<g transform="translate(${20 + i * 56.7} ${y(i).toFixed(1)})">${one(item.colors[i % item.colors.length])}</g>`).join("")}</g>`;
  }
  /** A small party, one part at a time. */
  const party = Object.freeze([
    {
      id: "who",
      title: "Who will come?",
      picks: [
        ["🧑", "One friend"],
        ["🧑‍🤝‍🧑", "A few friends"],
        ["👪", "My family"],
        ["🙋", "Just me"]
      ]
    },
    {
      id: "food",
      title: "What will we eat?",
      picks: [
        ["🍕", "Pizza"],
        ["🌮", "Tacos"],
        ["🎂", "Cake"],
        ["🍎", "Fruit and snacks"],
        ["🍲", "Everyone brings a dish"]
      ]
    },
    {
      id: "fun",
      title: "What will we do?",
      picks: [
        ["🎵", "Play music"],
        ["🎲", "Play a game"],
        ["🎬", "Watch a movie"],
        ["🗣️", "Just talk"]
      ]
    },
    {
      id: "calm",
      title: "What will make it easy for everyone?",
      picks: [
        ["🤫", "A quiet corner"],
        ["🔉", "Music that isn’t too loud"],
        ["🕗", "A time when it ends"],
        ["🥜", "Ask about food allergies"]
      ]
    },
    {
      id: "clean",
      title: "Who will clean up?",
      picks: [
        ["🧹", "Me"],
        ["🤝", "All of us"],
        ["🙋", "I’ll ask for help"]
      ]
    }
  ]);
  return { KEY, list, find, clean, startOf, current, art, party };
})();
if (typeof module === "object" && module.exports) module.exports = celebrations;
