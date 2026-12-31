/**
 * staff-notes.js — The Staff practice page: a short lesson with a quiz about who said what, and made-up notes to record.
 * Rules and words only. ui-staff-notes.js draws the page. It loads when a staff member opens it.
 */
const staffNotes = (() => {
  "use strict";
  // AccessFlow reporting-basics v1. Fixed authored content only.
  const sampleModule = {
    id: "reporting-basics",
    version: 1,
    title: "Member reporting basics",
    instructions:
      "A member's account retains its original source when staff review it. Unknown information is not the same as zero. Review these principles and complete the knowledge check.",
    videoUrl: "",
    passPercent: 80,
    questions: [
      {
        prompt: "A member tells you what they drank earlier. Which source is appropriate?",
        options: ["Direct staff observation", "Staff recorded member report", "Unknown source"],
        correct: 1
      },
      {
        prompt: "A member is not sure about a quantity. What should you record?",
        options: ["A guessed quantity", "Zero", "Unknown or leave the optional amount blank"],
        correct: 2
      },
      {
        prompt: "Does a staff review change a member report into direct observation?",
        options: ["No", "Yes", "Only after a quiz"],
        correct: 0
      }
    ]
  };
  /** Scores the sample quiz: how many are right and whether it passes. Practice only. */
  function grade(answers) {
    const { questions, passPercent } = sampleModule;
    if (
      answers.length !== questions.length ||
      questions.some((q, i) => !Object.hasOwn(q.options, answers[i]) || !Number.isInteger(answers[i]))
    ) {
      throw Error("Answer every question.");
    }
    const correct = questions.filter((q, i) => answers[i] === q.correct).length;
    return { correct, total: questions.length, passed: correct * 100 >= passPercent * questions.length };
  }

  // Closed vocabulary prevents free-text personal details from entering the demo.
  const sources = ["Member report", "Direct staff observation"];
  const examples = [
    [
      "Alex said they wanted a break.",
      "Alex said they wanted to continue.",
      "Alex said the room was too loud.",
      "Alex asked for headphones."
    ],
    ["Alex pointed to the break card.", "Alex selected a different activity.", "Alex put on headphones.", "Alex moved to the quiet area."]
  ];
  /** One practice record entry: the source, the example text and when it was recorded. Unknown choices throw. */
  function record(source, example, time) {
    if (!Number.isInteger(source) || !Number.isInteger(example) || !examples[source]?.[example]) throw Error("Choose a practice example.");
    return Object.freeze({ source: sources[source], text: examples[source][example], recordedAt: time.toISOString() });
  }
  return { sampleModule, grade, sources, examples, record };
})();
if (typeof module === "object" && module.exports) module.exports = staffNotes;
