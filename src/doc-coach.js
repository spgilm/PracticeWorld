/** Documentation coach: flags judgment words in practice notes and suggests objective wording.
 * Pure and offline. Notes are checked in memory and never stored. */
const practiceDocCoach = (() => {
  "use strict";
  // [label, why, try instead, {en, es, pt, ht} patterns]. Why and tips are English; staff screens translate them.
  const rules = [
    [
      "lazy",
      "“Lazy” is a judgment. It says what you think, not what you saw.",
      "Write what happened, for example: “Sam stayed in bed until 10:15 and said, ‘I’m tired.’”",
      { en: "lazy", es: "perezos[oa]s?|flojo|floja", pt: "preguiços[oa]s?", ht: "parese" }
    ],
    [
      "refused",
      "“Refused” can sound like blame.",
      "Write what the person said or did, for example: “Rosa said, ‘No thank you,’ when offered her 8 AM pills.”",
      {
        en: "refus(?:ed|es|ing|al)",
        es: "(?:se )?neg(?:ó|aba)|rechaz(?:ó|aba)|se rehus(?:ó|aba)",
        pt: "(?:se )?recus(?:ou|ava)",
        ht: "refize|refi"
      }
    ],
    [
      "noncompliant",
      "“Noncompliant” judges the person.",
      "Describe the choice: “Drew chose not to go to the store.”",
      { en: "non-?complian(?:t|ce)", es: "desobediente", pt: "desobediente", ht: "dezobeyisan" }
    ],
    [
      "uncooperative",
      "“Uncooperative” is an opinion.",
      "Describe what you asked and what the person did or said.",
      { en: "uncooperative", es: "poco cooperativ[oa]|no cooperó", pt: "pouco cooperativ[oa]|não cooperou", ht: "pa kolabore" }
    ],
    [
      "agitated",
      "“Agitated” is a label. Different readers picture different things.",
      "Describe what you saw and heard: “Alex paced the hall and said, ‘Leave me alone,’ in a loud voice.”",
      { en: "agitated", es: "agitad[oa]", pt: "agitad[oa]", ht: "ajite" }
    ],
    [
      "aggressive",
      "“Aggressive” is a label, not an observation.",
      "Describe the actions: “Alex hit the table twice with an open hand.”",
      { en: "aggressive(?:ly)?", es: "agresiv[oa]", pt: "agressiv[oa]", ht: "agresif" }
    ],
    [
      "violent",
      "“Violent” is a label, not an observation.",
      "Describe exactly what happened, who was involved and whether anyone was hurt.",
      { en: "violent", es: "violent[oa]", pt: "violent[oa]", ht: "vyolan" }
    ],
    [
      "manipulative",
      "“Manipulative” guesses at someone’s motive.",
      "Write what the person said or did, in their words if you can.",
      { en: "manipulat(?:ive|ing)", es: "manipulador[a]?", pt: "manipulador[a]?", ht: "manipilatè" }
    ],
    [
      "attention-seeking",
      "“Attention-seeking” guesses at someone’s motive.",
      "Write what the person did and what happened right before and after.",
      {
        en: "attention[- ]seeking",
        es: "llamar la atención|busca(?:ba|ndo)? atención",
        pt: "chamar atenção|busca(?:va|ndo)? atenção",
        ht: "chèche atansyon"
      }
    ],
    [
      "stubborn",
      "“Stubborn” is a judgment.",
      "Describe the request and the person’s response.",
      { en: "stubborn", es: "terc[oa]|testarud[oa]", pt: "teimos[oa]", ht: "tèt di" }
    ],
    [
      "rude",
      "“Rude” is a judgment.",
      "Quote what the person said, or describe what they did.",
      { en: "rude(?:ly)?", es: "groser[oa]|maleducad[oa]", pt: "grosseir[oa]|mal-educad[oa]", ht: "malelve" }
    ],
    [
      "defiant",
      "“Defiant” is a judgment.",
      "Describe the request and what the person said or did.",
      { en: "defiant", es: "desafiante", pt: "desafiador[a]?", ht: "rebèl" }
    ],
    [
      "difficult",
      "“Difficult” is an opinion.",
      "Describe what made the task or moment hard, with facts.",
      { en: "difficult", es: "difícil", pt: "difícil", ht: "difisil" }
    ],
    [
      "acting out",
      "“Acting out” is vague.",
      "Describe the actions you saw.",
      { en: "acting out|acted out", es: "se portó mal|portarse mal", pt: "se comportou mal|comportar-se mal", ht: "aji mal" }
    ],
    [
      "tantrum",
      "These words are vague and can be disrespectful for adults.",
      "Describe what you saw and heard, how long it lasted and what helped.",
      { en: "tantrum|meltdown|outburst", es: "berrinche|rabieta", pt: "birra|chilique", ht: "kriz kòlè|kapris" }
    ],
    [
      "good or bad behavior",
      "“Good” or “bad” behavior is a judgment.",
      "Describe what the person did.",
      {
        en: "behav(?:ed|ing) (?:badly|well)|bad behavior|good behavior",
        es: "buen comportamiento|mal comportamiento|se portó bien",
        pt: "bom comportamento|mau comportamento|se comportou bem",
        ht: "bon konpòtman|move konpòtman"
      }
    ],
    [
      "good or bad mood",
      "A mood is a guess.",
      "Describe what you noticed: smiling, laughing, crying, a quiet voice, words the person said.",
      { en: "(?:in a )?(?:good|bad) mood", es: "de (?:buen|mal) humor", pt: "de (?:bom|mau) humor", ht: "(?:nan )?(?:bon|move) imè" }
    ],
    [
      "feeling word",
      "Feelings are guesses unless the person tells you.",
      "Write what you saw, or quote the person: “Rosa said, ‘I’m sad today.’”",
      {
        en: "angry|upset|happy|sad|anxious|depressed",
        es: "enojad[oa]|molest[oa]|feliz|triste|ansios[oa]|deprimid[oa]",
        pt: "zangad[oa]|chatead[oa]|feliz|triste|ansios[oa]|deprimid[oa]",
        ht: "fache|kontrarye|kontan|tris|enkyete|deprime"
      }
    ],
    [
      "seemed",
      "“Seemed” means you are guessing.",
      "Write only what you saw and heard.",
      { en: "(?:seem|seemed|seems|appear|appeared|appears)(?: to be)?", es: "parec(?:ía|e|ió)", pt: "parec(?:ia|e|eu)", ht: "sanble" }
    ],
    [
      "opinion",
      "Opinions don’t belong in a factual note.",
      "Remove the opinion, or tell your supervisor your concern separately.",
      {
        en: "I think|I feel like|I believe|probably|obviously",
        es: "creo que|pienso que|probablemente|obviamente",
        pt: "acho que|penso que|acredito que|provavelmente|obviamente",
        ht: "mwen panse|mwen kwè|petèt|evidamman"
      }
    ],
    [
      "always or never",
      "“Always” and “never” are rarely accurate.",
      "Write what happened this time, with the time.",
      { en: "always|never", es: "siempre|nunca", pt: "sempre|nunca", ht: "toujou|pa janm|janm pa" }
    ]
  ];
  const LANG_CODES = ["en", "es", "pt", "ht"];
  // Letter-aware word edges, so accented words like “negó” or “difícil” match whole.
  const word = pattern => new RegExp("(?<![\\p{L}\\p{N}])(?:" + pattern + ")(?![\\p{L}\\p{N}])", "giu");
  const compiled = Object.fromEntries(
    LANG_CODES.map(code => [code, rules.map(([label, why, tip, patterns]) => ({ re: word(patterns[code]), label, why, tip }))])
  );
  const quoteVerbs = {
    en: "said|asked|told|answered|yelled|shouted|whispered",
    es: "dijo|preguntó|respondió|contestó|gritó",
    pt: "disse|perguntou|respondeu|gritou|falou",
    ht: "di|mande|reponn|rele"
  };

  /**
   * Find judgment words in a note.
   * @param {string} text The note.
   * @param {string} [lang] en, es, pt or ht.
   * @returns {{word:string,label:string,why:string,tip:string,index:number}[]} Flags in order.
   */
  function check(text, lang = "en") {
    const value = String(text || "").slice(0, 4000),
      flags = [];
    // Words inside quotation marks are the person's own words, so they are never flagged.
    const quoted = [],
      quote = /“[^”]*”|"[^"]*"/g;
    let q;
    // Find every quotation in the note.
    while ((q = quote.exec(value))) quoted.push([q.index, q.index + q[0].length]);
    const inQuote = i => quoted.some(([start, stop]) => i > start && i < stop);
    // Look for each rule's words in the note.
    for (const rule of compiled[lang] || compiled.en) {
      rule.re.lastIndex = 0;
      let match;
      // Every place the rule's words appear: flag it, unless it is inside a quotation or overlaps a word already flagged.
      while ((match = rule.re.exec(value))) {
        if (!inQuote(match.index) && !flags.some(f => match.index < f.index + f.word.length && f.index < match.index + match[0].length))
          flags.push({ word: match[0].trim(), label: rule.label, why: rule.why, tip: rule.tip, index: match.index });
        if (!match[0].length) rule.re.lastIndex++;
      }
    }
    return flags.sort((a, b) => a.index - b.index);
  }

  /**
   * Review a whole note: judgment words plus missing parts of a good note.
   * @param {string} text The note.
   * @param {string} [lang] en, es, pt or ht.
   * @returns {{flags:ReturnType<typeof check>,hasTime:boolean,hasQuote:boolean,long:boolean,tips:string[],ok:boolean}}
   */
  function review(text, lang = "en") {
    const value = String(text || "").trim(),
      flags = check(value, lang);
    const hasTime = /\b(?:[01]?\d|2[0-3])(?::|h)[0-5]\d\b|\b\d{1,2}\s?(?:AM|PM|am|pm|a\.m\.|p\.m\.)/.test(value);
    const hasQuote = /["“”‘’']/.test(value) && word(quoteVerbs[lang] || quoteVerbs.en).test(value);
    const long = value.split(/\s+/).filter(Boolean).length >= 12;
    const tips = [];
    if (!value) tips.push("Write what happened: who, what, when and where.");
    else {
      if (!hasTime) tips.push("Add the time, for example 4:15 PM.");
      if (!hasQuote) tips.push("If the person said something important, quote their words.");
      if (!long) tips.push("Add more detail: what happened before, during and after, and what you did.");
    }
    return { flags, hasTime, hasQuote, long, tips, ok: Boolean(value) && !flags.length && hasTime && long };
  }

  const samples = [
    "Sam was lazy and refused to get up for work.",
    "Alex got agitated and aggressive at the store. He always does this.",
    "Rosa was in a bad mood at dinner and seemed upset."
  ];

  const api = { check, review, samples, rules: rules.map(([label, why, tip]) => ({ label, why, tip })), languages: LANG_CODES };
  if (typeof module !== "undefined") module.exports = api;
  return api;
})();
