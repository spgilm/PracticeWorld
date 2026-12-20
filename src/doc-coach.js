/** Documentation coach: flags judgment words in practice notes and suggests objective wording.
 * Pure and offline. Notes are checked in memory and never stored. */
const practiceDocCoach=(()=>{
 "use strict";
 // [pattern, label, why, try instead]
 const rules=[
  ["lazy","lazy","“Lazy” is a judgment. It says what you think, not what you saw.","Write what happened, for example: “Sam stayed in bed until 10:15 and said, ‘I’m tired.’”"],
  ["refus(?:ed|es|ing|al)","refused","“Refused” can sound like blame.","Write what the person said or did, for example: “Rosa said, ‘No thank you,’ when offered her 8 AM pills.”"],
  ["non-?complian(?:t|ce)","noncompliant","“Noncompliant” judges the person.","Describe the choice: “Drew chose not to go to the store.”"],
  ["uncooperative","uncooperative","“Uncooperative” is an opinion.","Describe what you asked and what the person did or said."],
  ["agitated","agitated","“Agitated” is a label. Different readers picture different things.","Describe what you saw and heard: “Alex paced the hall and said, ‘Leave me alone,’ in a loud voice.”"],
  ["aggressive(?:ly)?","aggressive","“Aggressive” is a label, not an observation.","Describe the actions: “Alex hit the table twice with an open hand.”"],
  ["violent","violent","“Violent” is a label, not an observation.","Describe exactly what happened, who was involved and whether anyone was hurt."],
  ["manipulat(?:ive|ing)","manipulative","“Manipulative” guesses at someone’s motive.","Write what the person said or did, in their words if you can."],
  ["attention[- ]seeking","attention-seeking","“Attention-seeking” guesses at someone’s motive.","Write what the person did and what happened right before and after."],
  ["stubborn","stubborn","“Stubborn” is a judgment.","Describe the request and the person’s response."],
  ["rude(?:ly)?","rude","“Rude” is a judgment.","Quote what the person said, or describe what they did."],
  ["defiant","defiant","“Defiant” is a judgment.","Describe the request and what the person said or did."],
  ["difficult","difficult","“Difficult” is an opinion.","Describe what made the task or moment hard, with facts."],
  ["acting out|acted out","acting out","“Acting out” is vague.","Describe the actions you saw."],
  ["tantrum|meltdown|outburst","tantrum","These words are vague and can be disrespectful for adults.","Describe what you saw and heard, how long it lasted and what helped."],
  ["behav(?:ed|ing) (?:badly|well)|bad behavior|good behavior","good or bad behavior","“Good” or “bad” behavior is a judgment.","Describe what the person did."],
  ["(?:in a )?(?:good|bad) mood","good or bad mood","A mood is a guess.","Describe what you noticed: smiling, laughing, crying, a quiet voice, words the person said."],
  ["angry|upset|happy|sad|anxious|depressed","feeling word","Feelings are guesses unless the person tells you.","Write what you saw, or quote the person: “Rosa said, ‘I’m sad today.’”"],
  ["(?:seem|seemed|seems|appear|appeared|appears) (?:to be )?","seemed","“Seemed” means you are guessing.","Write only what you saw and heard."],
  ["I think|I feel like|I believe|probably|obviously","opinion","Opinions don’t belong in a factual note.","Remove the opinion, or tell your supervisor your concern separately."],
  ["always|never","always or never","“Always” and “never” are rarely accurate.","Write what happened this time, with the time."]
 ];
 const compiled=rules.map(([pattern,label,why,tip])=>({re:new RegExp("\\b(?:"+pattern+")\\b","gi"),label,why,tip}));

 /**
  * Find judgment words in a note.
  * @param {string} text The note.
  * @returns {{word:string,label:string,why:string,tip:string,index:number}[]} Flags in order.
  */
 function check(text){
  const value=String(text||"").slice(0,4000), flags=[];
  // Words inside quotation marks are the person's own words, so they are never flagged.
  const quoted=[], quote=/“[^”]*”|"[^"]*"/g;
  let q;
  while((q=quote.exec(value))) quoted.push([q.index,q.index+q[0].length]);
  const inQuote=i=>quoted.some(([start,stop])=>i>start && i<stop);
  for(const rule of compiled){
   rule.re.lastIndex=0;
   let match;
   while((match=rule.re.exec(value))){
    if(!inQuote(match.index) && !flags.some(f=>match.index<f.index+f.word.length && f.index<match.index+match[0].length))
     flags.push({word:match[0].trim(),label:rule.label,why:rule.why,tip:rule.tip,index:match.index});
    if(!match[0].length) rule.re.lastIndex++;
   }
  }
  return flags.sort((a,b)=>a.index-b.index);
 }

 /**
  * Review a whole note: judgment words plus missing parts of a good note.
  * @param {string} text The note.
  * @returns {{flags:ReturnType<typeof check>,hasTime:boolean,hasQuote:boolean,long:boolean,tips:string[],ok:boolean}}
  */
 function review(text){
  const value=String(text||"").trim(), flags=check(value);
  const hasTime=/\b(?:[01]?\d|2[0-3]):[0-5]\d\b|\b\d{1,2}\s?(?:AM|PM|am|pm|a\.m\.|p\.m\.)/.test(value);
  const hasQuote=/["“”‘’']/.test(value) && /\bsaid|asked|told|answered|yelled|shouted|whispered\b/i.test(value);
  const long=value.split(/\s+/).filter(Boolean).length>=12;
  const tips=[];
  if(!value) tips.push("Write what happened: who, what, when and where.");
  else {
   if(!hasTime) tips.push("Add the time, for example 4:15 PM.");
   if(!hasQuote) tips.push("If the person said something important, quote their words.");
   if(!long) tips.push("Add more detail: what happened before, during and after, and what you did.");
  }
  return {flags,hasTime,hasQuote,long,tips,ok:Boolean(value) && !flags.length && hasTime && long};
 }

 const samples=[
  "Sam was lazy and refused to get up for work.",
  "Alex got agitated and aggressive at the store. He always does this.",
  "Rosa was in a bad mood at dinner and seemed upset."
 ];

 const api={check,review,samples,rules:compiled.map(r=>r.label)};
 if(typeof module!=="undefined")module.exports=api;
 return api;
})();
