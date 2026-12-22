"use strict";
/** "How do they feel?" practice: a face, a short situation, and three feelings to choose from. Pure data. */
const feelingsKit = (() => {
  const names = {
    happy: "Happy",
    sad: "Sad",
    mad: "Mad",
    worried: "Worried",
    confused: "Confused",
    tired: "Tired",
    excited: "Excited",
    calm: "Calm"
  };
  const items = [
    {
      name: "Morgan",
      setting: "cafe",
      feeling: "happy",
      context: "Morgan just found out she got a raise at work.",
      options: ["happy", "sad", "mad"],
      clue: "Morgan is smiling. Good news can make people happy.",
      say: "“Congratulations, Morgan!”"
    },
    {
      name: "Riley",
      setting: "bus",
      feeling: "worried",
      context: "The bus is late. Riley has a job interview in 20 minutes.",
      options: ["excited", "worried", "tired"],
      clue: "Riley’s eyebrows are up and the mouth is wavy. Running late can make people worried.",
      say: "“Do you want help checking when the next bus comes?”"
    },
    {
      name: "Drew",
      setting: "warehouse",
      feeling: "mad",
      context: "Someone knocked over the boxes Drew just stacked.",
      options: ["happy", "tired", "mad"],
      clue: "Drew’s eyebrows point down. Having your work knocked over can make people mad.",
      say: "“I can help you stack them again.”"
    },
    {
      name: "Jordan",
      setting: "home",
      feeling: "sad",
      context: "Jordan’s best friend just moved to another city.",
      options: ["sad", "excited", "confused"],
      clue: "Jordan’s mouth turns down. Missing a friend can make people sad.",
      say: "“That sounds hard. Do you want to talk about it?”"
    },
    {
      name: "Pat",
      setting: "library",
      feeling: "confused",
      context: "Pat is reading directions that don’t make sense.",
      options: ["mad", "confused", "happy"],
      clue: "One of Pat’s eyebrows is up. Directions that don’t make sense can be confusing.",
      say: "“Want to figure it out together?”"
    },
    {
      name: "Lee",
      setting: "park",
      feeling: "excited",
      context: "Lee is about to see a favorite band play in the park.",
      options: ["tired", "worried", "excited"],
      clue: "Lee has a big open smile and raised eyebrows. Something fun is about to happen.",
      say: "“That’s great! Have fun!”"
    },
    {
      name: "Dana",
      setting: "office",
      feeling: "tired",
      context: "Dana worked a double shift and keeps yawning.",
      options: ["tired", "mad", "excited"],
      clue: "Dana’s eyes look heavy. Long work days make people tired.",
      say: "“You must be tired. I hope you can rest soon.”"
    },
    {
      name: "Walt",
      setting: "clinic",
      feeling: "worried",
      context: "Walt is waiting for his name to be called at the clinic.",
      options: ["happy", "worried", "confused"],
      clue: "Walt’s eyebrows are pulled up in the middle. Waiting for a doctor can make people worried.",
      say: "“Do you want some company while you wait?”"
    },
    {
      name: "Casey",
      setting: "store",
      feeling: "mad",
      context: "The checkout line hasn’t moved in ten minutes and Casey is late.",
      options: ["mad", "sad", "excited"],
      clue: "Casey’s eyebrows point down and the mouth is tight. Waiting when you are late can make people mad.",
      say: "“This line is slow today.”"
    },
    {
      name: "Riley",
      setting: "street",
      feeling: "calm",
      context: "Riley is sitting in the sun on a quiet Sunday.",
      options: ["worried", "calm", "mad"],
      clue: "Riley’s face is relaxed with a small smile. Quiet time can feel calm.",
      say: "“It’s a nice day, isn’t it?”"
    }
  ];
  /** @returns {{right:boolean, message:string}} */
  function check(item, choice) {
    return choice === item.feeling
      ? { right: true, message: "Yes, " + item.name + " looks " + names[item.feeling].toLowerCase() + ". " + item.clue }
      : { right: false, message: "Look again. " + item.clue };
  }
  return { names, items, check };
})();
if (typeof module === "object" && module.exports) module.exports = feelingsKit;
globalThis.feelingsKit = feelingsKit;
