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
  return { read, speaker };
})();
if (typeof module === "object" && module.exports) module.exports = acting;
