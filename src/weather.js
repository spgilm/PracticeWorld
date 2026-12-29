/** weather.js — Made-up weather for the town (roadmap item 123). It comes from the date and season, so it stays the same all day. It is not a real forecast. */
const townWeather = (() => {
  "use strict";
  const KEY = "practiceworld.weather.v1";
  const w = (id, name, pic, say, plan) => Object.freeze({ id, name, pic, say, plan });
  const kinds = Object.freeze({
    sun: w("sun", "Sunny", "☀️", "It’s a clear day.", ""),
    cloud: w("cloud", "Cloudy", "☁️", "It’s cloudy and dry.", ""),
    rain: w("rain", "Rain", "🌧️", "It’s raining.", "You could go another day, or take the bus door to door."),
    snow: w("snow", "Snow", "❄️", "It’s snowing. The sidewalk may be icy.", "Walk slowly, or go another day."),
    wind: w("wind", "Windy", "🌬️", "The wind is strong.", "Hold the rail at the bus stop."),
    heat: w("heat", "Very hot", "🥵", "It’s very hot today.", "Go early, and rest in the shade."),
    fog: w("fog", "Fog", "🌫️", "It’s hard to see far.", "Stay on the sidewalk, and wait for the walk sign."),
    storm: w("storm", "Storm warning", "⛈️", "A big storm is coming.", "Stay inside. You can go tomorrow.")
  });
  /** How likely each kind is in each season, in twentieths. */
  const odds = Object.freeze({
    winter: [
      ["sun", 5],
      ["cloud", 5],
      ["snow", 6],
      ["wind", 2],
      ["fog", 2]
    ],
    spring: [
      ["sun", 7],
      ["cloud", 4],
      ["rain", 5],
      ["wind", 2],
      ["fog", 1],
      ["storm", 1]
    ],
    summer: [
      ["sun", 8],
      ["cloud", 3],
      ["heat", 4],
      ["rain", 3],
      ["storm", 2]
    ],
    fall: [
      ["sun", 6],
      ["cloud", 5],
      ["rain", 4],
      ["wind", 3],
      ["fog", 2]
    ]
  });
  /** The season of a date, by its month: December to February is winter, and so on. */
  const seasonOf = date => {
    const m = date.getMonth();
    return m === 11 || m <= 1 ? "winter" : m <= 4 ? "spring" : m <= 7 ? "summer" : "fall";
  };
  /** A whole number from text that is always the same for the same text. */
  const hash = text => {
    let h = 2166136261;
    // Mix each character's code into the number, the FNV-1a way.
    for (const ch of text) {
      h ^= ch.codePointAt(0);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 13;
    h = Math.imul(h, 3266489917);
    return (h ^ (h >>> 16)) >>> 0;
  };
  /** The weather on a date, chosen by the season's odds. The same date always gets the same weather. */
  function on(date) {
    let n = hash(date.getFullYear() + "-" + date.getMonth() + "-" + date.getDate()) % 20;
    // Pick the weather by its share of the season: walk down the list until the number falls inside one.
    for (const [id, share] of odds[seasonOf(date)]) {
      if (n < share) return kinds[id];
      n -= share;
    }
    return kinds.sun;
  }
  /** [thing, picture, the weather it helps with] */
  const things = Object.freeze([
    ["Umbrella", "☂️", ["rain"]],
    ["Rain boots", "🥾", ["rain", "snow"]],
    ["Warm coat", "🧥", ["snow", "wind"]],
    ["Gloves and hat", "🧤", ["snow"]],
    ["Water bottle", "💧‍🧴", ["heat", "sun"]],
    ["Sunscreen", "🧴", ["heat", "sun"]],
    ["Sun hat", "👒", ["heat", "sun"]],
    ["Bright jacket", "🦺", ["fog", "rain"]],
    ["Light jacket", "🧥", ["cloud", "wind", "fog"]],
    ["Phone and bus card", "📱", ["sun", "cloud", "rain", "snow", "wind", "heat", "fog"]],
    ["Swimsuit", "🩱", []],
    ["Big heavy blanket", "🛏️", []]
  ]);
  /** "What should I bring?" as a set for the sort board. A storm has none: staying in is the plan. */
  function bring(kind) {
    const useful = things.filter(t => t[2].includes(kind.id)),
      rest = things
        .filter(t => !t[2].includes(kind.id))
        .slice(0, 1)
        .concat(things.slice(-2));
    return {
      title: "What should I bring?",
      bins: [
        ["bring", "Bring it", "🎒"],
        ["leave", "Leave it home", "🏠"]
      ],
      items: [
        ...useful.map(t => [
          t,
          "bring",
          "It helps when it’s " +
            { sun: "sunny", cloud: "cloudy", rain: "raining", snow: "snowing", wind: "windy", heat: "hot", fog: "foggy" }[kind.id] +
            ", or on any trip."
        ]),
        ...[...new Set(rest)].map(t => [t, "leave", "You won’t need it today."])
      ].map(([t, bin, why], i) => ["w" + i, t[0], t[1], bin, why])
    };
  }
  /** What the player holds after packing. */
  const holds = kind => ({ rain: "umbrella", heat: "bottle", sun: "bottle" })[kind.id] || null;
  /** Shapes over an outdoor scene, 720 by 360. Movement is in styles/ and stops with reduced motion. */
  function art(kind) {
    const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
    if (kind.id === "rain" || kind.id === "storm")
      return `<g class="weather-art"><rect width="720" height="360" fill="#33475c" opacity="${kind.id === "storm" ? 0.42 : 0.24}"/><g class="weather-rain" stroke="#dcecf5" stroke-width="2" stroke-linecap="round" opacity=".7">${repeat(
        70,
        /** One raindrop, spread across the picture in a fixed pattern. */
        i => {
          const x = (i * 97 + 13) % 740,
            y = ((i * 61) % 380) - 20;
          return `<path d="M${x} ${y}l-5 17"/>`;
        }
      )}</g>${repeat(5, i => `<ellipse cx="${90 + i * 138}" cy="${312 + (i % 2) * 26}" rx="40" ry="6" fill="#cfe2ee" opacity=".45"/>`)}</g>`;
    if (kind.id === "snow")
      return `<g class="weather-art"><g class="weather-snow" fill="#ffffff">${repeat(64, i => `<circle cx="${(i * 83 + 11) % 720}" cy="${(i * 59) % 360}" r="${2 + (i % 3)}"/>`)}</g></g>`;
    if (kind.id === "fog")
      return `<g class="weather-art">${repeat(5, i => `<rect x="-40" y="${70 + i * 52}" width="800" height="64" rx="32" fill="#eef2f5" opacity="${0.34 + i * 0.04}"/>`)}</g>`;
    if (kind.id === "wind")
      return `<g class="weather-art"><g class="weather-wind" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".75">${repeat(6, i => `<path d="M${30 + i * 120} ${70 + ((i * 37) % 120)}h70q22 0 22 -16q0 -14 -14 -14q-12 0 -12 11"/>`)}</g>${repeat(9, i => `<ellipse cx="${(i * 89 + 40) % 720}" cy="${150 + ((i * 43) % 150)}" rx="8" ry="4" fill="${["#d9732f", "#7cb26a"][i % 2]}" transform="rotate(${i * 37} ${(i * 89 + 40) % 720} ${150 + ((i * 43) % 150)})"/>`)}</g>`;
    if (kind.id === "heat")
      return `<g class="weather-art"><rect width="720" height="360" fill="#ff9f3d" opacity=".13"/><circle cx="600" cy="66" r="58" fill="#ffe08a" opacity=".55"/><circle cx="600" cy="66" r="38" fill="#ffd34d"/></g>`;
    if (kind.id === "cloud") return `<g class="weather-art"><rect width="720" height="360" fill="#7f8fa0" opacity=".16"/></g>`;
    return "";
  }
  /** Whether weather in the town is turned on. On unless turned off, also when storage fails. */
  const isOn = storage => {
    try {
      return storage.getItem(KEY) !== "off";
    } catch {
      return true;
    }
  };
  return { KEY, kinds, odds, seasonOf, on, things, bring, holds, art, isOn };
})();
if (typeof module === "object" && module.exports) module.exports = townWeather;
