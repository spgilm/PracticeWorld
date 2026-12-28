/**
 * acting.js — Faces and hands that match the words (roadmap item 125). Reads a line of a story and says who feels what,
 * what they do with their hands, and who is talking. It only looks for plain cues that the stories really use, such as
 * "Rosa smiles" or "Casey shrugs", and leaves people as they are when it finds none.
 */
const acting = (() => {
  "use strict";
  // The first cue that fits wins, so the clearer feelings come first.
  const feelings = [
    ["mad", /\b(angry|mad|louder|yells|shouts|frowns|annoyed|rude|crosses (?:his|her|their) arms)\b/i],
    ["sad", /\b(sad|cries|crying|disappointed|upset|hurt feelings|looks down|misses)\b/i],
    [
      "worried",
      /\b(worried|worries|nervous|scared|afraid|anxious|looks away|uncomfortable|lost|stressed|gets quiet|goes quiet|quieter)\b/i
    ],
    ["confused", /\b(confused|puzzled|surprised|unsure|doesn[’']t understand|shrugs|looks around|asks again|who you are)\b/i],
    ["tired", /\b(tired|yawns|sleepy|exhausted)\b/i],
    ["excited", /\b(excited|cheers|so pleased|amazing|great eye|can[’']t wait)\b/i],
    [
      "happy",
      /\b(smiles|laughs|happy|glad|pleased|relieved|relaxes|loves|likes|thanks you|thanks|says thank you|waves|nice work|well done|welcome|good catch|great)\b|“(?:thank|thanks|sure|yes|great|welcome|of course|good)/i
    ]
  ];
  const hands = [
    ["wave", /\b(waves|says hi|says hello|says goodbye|welcomes)\b|“(?:hi|hello|welcome)\b/i],
    ["point", /\b(points|shows you|walks you to|leads you|hands you a map)\b/i],
    ["shrug", /\b(shrugs|doesn[’']t know|isn[’']t sure)\b/i],
    ["think", /\b(thinks|wonders|looks it up|checks the|reads (?:it|the|every))\b/i]
  ];
  const cut = text => String(text || "").match(/(?:“[^”]*”|[^.!?“])+[.!?]*[”]?/g) || [];
  /** Whom a sentence is about: a name in it, or the person just named when it says he, she or they. */
  function subject(sentence, cast, before) {
    const outside = sentence.replace(/“[^”]*”/g, " “ ”");
    const named = cast.filter(n => new RegExp("\\b" + n + "\\b").test(outside)).sort((a, b) => outside.indexOf(a) - outside.indexOf(b));
    if (named.length) return named[0];
    if (/^\s*(he|she|they)\b/i.test(outside)) return before;
    return null;
  }
  /** @returns {Object<string,{feeling?:string,doing?:string}>} One entry for each person a cue was found for. Later lines win. */
  function read(text, cast) {
    const out = {};
    let before = null;
    // Read the text a sentence at a time: who it is about, and a feeling or a gesture it describes for them.
    for (const sentence of cut(text)) {
      const who = subject(sentence, cast, before);
      if (!who) continue;
      before = who;
      const feeling = feelings.find(([, cue]) => cue.test(sentence))?.[0],
        doing = hands.find(([, cue]) => cue.test(sentence))?.[0];
      if (feeling || doing) out[who] = { ...out[who], ...(feeling ? { feeling } : {}), ...(doing ? { doing } : {}) };
    }
    return out;
  }
  /** Who is speaking at a place in the text, or null when it isn't inside a quotation. */
  function speaker(text, index, cast) {
    const open = text.lastIndexOf("“", index),
      close = text.lastIndexOf("”", index);
    if (open < 0 || close > open) return null;
    const lead = text.slice(0, open),
      at = cast
        .map(n => [lead.lastIndexOf(n), n])
        .filter(([i]) => i >= 0)
        .sort((a, b) => b[0] - a[0])[0];
    if (at) return at[1];
    return cast.length === 1 && !/\byou (?:say|tell|ask)\b[^.]*$/i.test(lead) ? cast[0] : null;
  }
  /** Words that tell the time of day. The first that fits wins. */
  const times = [
    ["evening", /\b(?:getting|almost) dark\b/i],
    ["night", /\b(?:night|midnight|dark|(?:9|1[01])(?::\d\d)? ?p\.?m)\b/i],
    ["evening", /\b(?:evening|sunset|dinner|movie starts|(?:[5-8])(?::\d\d)? ?p\.?m)\b/i],
    ["morning", /\b(?:morning|breakfast|wake up|woke up|(?:[5-9])(?::\d\d)? ?a\.?m)\b/i],
    [
      "day",
      /\b(?:noon|afternoon|lunch|(?:days?|weeks?|months?) later|next (?:day|week|month)|(?:mon|tues|wednes|thurs|fri|satur|sun)day|(?:1[0-2]) ?a\.?m|[1-4](?::\d\d)? ?p\.?m)\b/i
    ]
  ];
  const timeOf = text => times.find(([, cue]) => cue.test(text || ""))?.[0] || null;
  /**
   * The time of day in a story's pictures. The story's own `hour` or its start says it, or a step does: its `hour`, "The next morning" or "It’s 10 pm".
   * Without a clue it is day, so a trip to work doesn't happen under the moon because someone plays late.
   * @param {object} story
   * @param {string[]} walked Steps so far, from the first to the last.
   * @returns {"morning"|"day"|"evening"|"night"}
   */
  function hour(story, walked) {
    let phase = story.hour || timeOf([story.card, story.nodes[story.start].text].filter(Boolean).join(" ")) || "day";
    // Go along the steps taken: each one may set the hour, or say the time ("It's getting dark").
    for (const id of walked) {
      const { hour, time, text } = story.nodes[id],
        now = /\bIt[’']s (?:\d|(?:getting |almost )?dark|midnight|late\b|the middle of the night)[^,.]*/.exec(text);
      phase = hour || timeOf(time) || (now && timeOf(now[0])) || phase;
    }
    return phase;
  }
  /**
   * Where a story is after the steps so far, who is there and the season its words speak of. A later step can move somewhere else.
   * @param {object} story
   * @param {string[]} walked Ids of the steps, from the first to the last.
   * @returns {{setting:string,cast:string[],season:string|undefined}}
   */
  function where(story, walked) {
    let { setting, season, cast = [] } = story;
    // Go along the steps taken: a later step can move the story to another place, season or set of people.
    for (const id of walked) {
      const node = story.nodes[id];
      setting = node.at || setting;
      season = node.season || season;
      cast = node.with || cast;
    }
    return { setting, cast, season };
  }
  return { read, speaker, timeOf, hour, where };
})();
if (typeof module === "object" && module.exports) module.exports = acting;
