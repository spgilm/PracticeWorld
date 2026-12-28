/** setup-wizard.js — "Who's using this?": three picture questions that set reading level, choice
 * count and a few display options. Every combination maps to valid settings. */
const setupWizard = (() => {
  const KEY = "practiceworld.setup-wizard.v1";
  const questions = Object.freeze([
    {
      id: "who",
      title: "Who's here?",
      options: [
        ["me", "Just me", "🙂"],
        ["helper", "Me with a helper", "🤝"],
        ["staff", "I'm staff", "🪪"]
      ]
    },
    {
      id: "reading",
      title: "How do you like to read?",
      options: [
        ["pictures", "Pictures first", "🖼️"],
        ["short", "Short lines", "✏️"],
        ["full", "Full text", "📖"]
      ]
    },
    {
      id: "choices",
      title: "How many choices at once?",
      options: [
        ["2", "Two", "✌️"],
        ["4", "Four or more", "🖐️"]
      ]
    }
  ]);
  const defaults = { who: "me", reading: "full", choices: "4" };
  /** Turns answers into settings. Unknown answers fall back to the defaults. */
  function settingsFor(answers = {}) {
    const a = {};
    // Keep each answer that is one of its question's options, otherwise its default.
    for (const q of questions) a[q.id] = q.options.some(o => o[0] === answers[q.id]) ? answers[q.id] : defaults[q.id];
    return {
      role: a.who === "staff" ? "staff" : "player",
      reading: a.reading,
      choices: a.choices === "2" ? "2" : "all",
      display: { "big-buttons": a.reading === "pictures", "text-first": false },
      guide: a.who !== "staff",
      answers: a
    };
  }
  return { KEY, questions, defaults, settingsFor };
})();
if (typeof module === "object" && module.exports) module.exports = setupWizard;
else globalThis.setupWizard = setupWizard;
