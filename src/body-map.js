/** body-map.js — Show where it hurts (roadmap item 141): body areas, words for a feeling, and a card to show. It doesn't name an illness or say what to do about one. */
const bodyMap = (() => {
  "use strict";
  const KEY = "practiceworld.body-card.v1";
  /** id, name, side, and where its button sits on the picture (percent across and down). */
  const areas = Object.freeze(
    [
      ["head", "Head", "front", 50, 5],
      ["eyes", "Eyes", "front", 33, 9],
      ["ear", "Ear", "front", 67, 9],
      ["mouth", "Mouth or teeth", "front", 50, 13.6],
      ["throat", "Throat", "front", 50, 21],
      ["shoulder", "Shoulder", "front", 27, 24],
      ["chest", "Chest", "front", 50, 30],
      ["arm", "Arm", "front", 20, 36],
      ["hand", "Hand", "front", 13, 52],
      ["stomach", "Stomach", "front", 50, 41],
      ["private", "Private parts", "front", 50, 53],
      ["thigh", "Top of my leg", "front", 36, 62],
      ["knee", "Knee", "front", 38, 73],
      ["shin", "Lower leg", "front", 38, 84],
      ["foot", "Foot", "front", 34, 96],
      ["back-head", "Back of my head", "back", 50, 8],
      ["back-neck", "Back of my neck", "back", 50, 19],
      ["upper-back", "Upper back", "back", 50, 29],
      ["lower-back", "Lower back", "back", 50, 42],
      ["elbow", "Elbow", "back", 21, 39],
      ["wrist", "Wrist", "back", 14, 49],
      ["bottom", "Bottom", "back", 50, 53],
      ["back-thigh", "Back of my leg", "back", 36, 65],
      ["calf", "Back of my lower leg", "back", 37, 82],
      ["heel", "Heel", "back", 36, 96]
    ].map(a => Object.freeze({ id: a[0], name: a[1], side: a[2], x: a[3], y: a[4] }))
  );
  /** For someone who can't point to it or doesn't want to: what the button says, and the card it shows. */
  const other = Object.freeze([
    ["It’s all over", ["I feel it all over my body.", "Please ask me questions I can answer with yes or no."]],
    ["I’m not sure where", ["Something is wrong, and I can’t say where.", "Please ask me questions I can answer with yes or no."]],
    ["I’d rather not say here", ["I’d rather not say this here.", "Can we talk somewhere private?"]]
  ]);
  const feels = Object.freeze([
    ["sharp", "Sharp", "📌"],
    ["sore", "Sore", "🥊"],
    ["tight", "Tight", "🪢"],
    ["itchy", "Itchy", "🐜"],
    ["burning", "Burning", "🔥"],
    ["numb", "I can’t feel it well", "🧊"],
    ["throbbing", "It beats like a drum", "🥁"],
    ["sick", "I feel sick", "🤢"]
  ]);
  const starts = Object.freeze([
    ["now", "It just started"],
    ["today", "It started today"],
    ["days", "It started a few days ago"],
    ["long", "It has hurt for a long time"]
  ]);
  const amounts = Object.freeze([
    ["little", "It hurts a little", "🙂"],
    ["some", "It hurts some", "😐"],
    ["lot", "It hurts a lot", "😣"],
    ["worst", "It’s the worst", "😭"]
  ]);
  /** Whether it stays the same. When it comes and goes, the card says what is true now and what it was like before (593). */
  const patterns = Object.freeze([
    ["always", "It’s there all the time"],
    ["comes", "It comes and goes"]
  ]);
  const nows = Object.freeze([
    ["yes", "I feel it"],
    ["no", "I don’t feel it"]
  ]);
  /** Things to say right away, before anything else. */
  const urgent = Object.freeze([
    ["chest", "My chest hurts or feels tight"],
    ["breath", "It’s hard to breathe"],
    ["face", "One side of my face or body feels weak"],
    ["blood", "I’m bleeding a lot"],
    ["passout", "I feel like I will pass out"]
  ]);
  const hurry = "Tell someone near you right now, or call 911.";
  const find = id => areas.find(a => a.id === id);
  /** Does this card need the "right now" message first? */
  const isUrgent = card => card.area === "chest" || (card.amount === "worst" && ["head", "back-head", "stomach"].includes(card.area));
  const label = (list, id) => list.find(x => x[0] === id)?.[1] || "";
  /** The card as short sentences. Parts that were skipped are left out. */
  function sentences(card) {
    const a = find(card.area);
    if (!a) return [];
    const feel = (card.feels || []).map(f => label(feels, f)).filter(Boolean),
      out = ["It hurts here: " + a.name.toLowerCase() + (a.side === "back" && !/back/i.test(a.name) ? " (from the back)" : "") + "."];
    const how = feel.join(", ").toLowerCase().replace(/\bi\b/g, "I"),
      much = label(amounts, card.amount);
    if (card.pattern === "comes") {
      // Now and before never share a sentence, so nobody thinks it hurts this much all the time.
      out.push("It comes and goes.");
      if (label(nows, card.now)) out.push("Right now: " + label(nows, card.now) + ".");
      if (how || much) out.push("When it comes: " + (how ? how + (much ? ". " + much : "") : much.replace(/^It/, "it")) + ".");
    } else {
      if (feel.length) out.push("How it feels: " + how + ".");
      if (label(patterns, card.pattern)) out.push(label(patterns, card.pattern) + ".");
    }
    if (label(starts, card.start)) out.push(label(starts, card.start) + ".");
    if (much && card.pattern !== "comes") out.push(much + ".");
    return out;
  }
  /** One place on the card made safe: a known area, up to three known feelings, and only known answers to the rest. */
  const one = raw => ({
    area: find(raw?.area)?.id || "",
    feels: (Array.isArray(raw?.feels) ? raw.feels : []).filter(f => label(feels, f)).slice(0, 3),
    start: label(starts, raw?.start) ? raw.start : "",
    amount: label(amounts, raw?.amount) ? raw.amount : "",
    pattern: label(patterns, raw?.pattern) ? raw.pattern : "",
    // Whether it hurts now only means something when it comes and goes.
    now: raw?.pattern === "comes" && label(nows, raw?.now) ? raw.now : ""
  });
  /** A saved card made safe. It can have a second place, with its own words, in `also` (592). */
  const clean = raw => {
    const card = one(raw),
      also = one(raw?.also);
    return card.area && also.area && also.area !== card.area ? { ...card, also } : card;
  };
  /** The places on a card, each on its own: one or two. */
  const places = card => {
    const { also, ...first } = clean(card);
    return [first, ...(also ? [also] : [])].filter(p => p.area);
  };
  /** The card made of these places again, to keep on this device. */
  const together = list => clean({ ...list[0], also: list[1] });
  return { other, KEY, areas, feels, starts, amounts, patterns, nows, urgent, hurry, find, isUrgent, sentences, clean, places, together };
})();
if (typeof module === "object" && module.exports) module.exports = bodyMap;
