"use strict";
/** Interview studio content and plain-language answer feedback. Pure data and functions; nothing is sent anywhere. */
const interviewKit = (() => {
  const questions = [
    {
      id: "about",
      q: "Tell me about yourself.",
      tip: "Say one or two things you like to do and one thing you are good at.",
      starters: ["I am someone who ", "I like to ", "I am good at "]
    },
    {
      id: "why",
      q: "Why do you want to work here?",
      tip: "Say something you like about the place or the job.",
      starters: ["I like that this job ", "I want to work here because "]
    },
    {
      id: "strengths",
      q: "What are you good at?",
      tip: "Name a strength and give one example.",
      starters: ["I am good at ", "For example, "]
    },
    {
      id: "problem",
      q: "Tell me about a time you solved a problem.",
      tip: "Say what happened, what you did and how it ended.",
      starters: ["One time ", "When that happened, I "]
    },
    {
      id: "unsure",
      q: "What would you do if you didn’t know how to do a task?",
      tip: "Say you would ask for help or watch someone show you.",
      starters: ["I would ask ", "I would watch "]
    },
    {
      id: "hours",
      q: "What days and hours can you work?",
      tip: "Be clear about the days and times you can work.",
      starters: ["I can work on ", "I am free in the "]
    },
    {
      id: "team",
      q: "How do you get along with coworkers?",
      tip: "Give an example of being friendly or helpful.",
      starters: ["I am friendly. For example, ", "I like to help my team when "]
    },
    {
      id: "ask",
      q: "Do you have any questions for us?",
      tip: "Ask one question about the job.",
      starters: ["What does a usual day look like?", "Who would I work with?", "What should I wear to work?"]
    }
  ];
  const mock = ["about", "why", "strengths", "unsure", "ask"];
  const strengths = [
    "Hard-working",
    "On time",
    "Friendly",
    "Careful",
    "Good with my hands",
    "Good memory",
    "Follows directions",
    "Likes helping people",
    "Organized",
    "Patient",
    "Good with computers",
    "Strong",
    "Neat",
    "Calm"
  ];
  const prefs = [
    ["place", "Where I like to work", ["Inside", "Outside", "Both"]],
    ["pace", "How busy", ["Quiet", "Busy", "Either"]],
    ["people", "Working with", ["People", "On my own", "Both"]],
    ["time", "Best time to work", ["Mornings", "Afternoons", "Evenings", "Any time"]]
  ];
  const find = id => questions.find(q => q.id === id);

  /**
   * Friendly notes on a practice answer. Never scores the person.
   * @returns {{good:boolean, notes:string[]}}
   */
  function review(id, answer) {
    const text = String(answer || "").trim(),
      words = text ? text.split(/\s+/).length : 0,
      notes = [];
    if (!words) return { good: false, notes: ["Try saying one sentence. You can tap a starter."] };
    if (words < 5) notes.push("Add a little more. Try one example.");
    if (words > 120) notes.push("Try a shorter answer. Two or three sentences are easier to remember.");
    if (/\b(hate|boring|stupid|lazy|sucks?)\b/i.test(text)) notes.push("Keep it positive. Say what you like instead.");
    if (["strengths", "problem", "team"].includes(id) && words >= 5 && !/\b(for example|once|one time|when|because)\b/i.test(text))
      notes.push("Add an example, like “For example, …”.");
    if (id === "ask" && !text.includes("?")) notes.push("Ask a question, like “What does a usual day look like?”");
    if (id === "hours" && !/\b(mon|tue|wed|thu|fri|sat|sun|week|morning|afternoon|evening|night|any)/i.test(text))
      notes.push("Name the days or times you can work.");
    return { good: notes.length === 0, notes: notes.length ? notes : ["Good answer. It is clear and positive."] };
  }
  /** Keep only known strengths and preference values, and short job ideas. */
  function cleanProfile(o) {
    const src = o && typeof o === "object" ? o : {};
    const picked = Array.isArray(src.strengths) ? strengths.filter(s => src.strengths.includes(s)) : [];
    const choice = {};
    // Keep each answer about how I like to work when it is one of its options.
    for (const [key, , options] of prefs) if (options.includes(src.choice?.[key])) choice[key] = src.choice[key];
    return { strengths: picked, choice, jobs: typeof src.jobs === "string" ? src.jobs.slice(0, 200) : "" };
  }
  return { questions, mock, strengths, prefs, find, review, cleanProfile };
})();
if (typeof module === "object" && module.exports) module.exports = interviewKit;
globalThis.interviewKit = interviewKit;
