/** voting.js — Voting practice (roadmap item 151): the path from signing up to the sticker, and a pretend town ballot. No real parties, people or issues. */
const votingKit = (() => {
  "use strict";
  const q = (id, ask, about, ...answers) => Object.freeze({ id, ask, about, answers: Object.freeze(answers) });
  const ballot = Object.freeze([
    q(
      "mural",
      "Which picture should go on the park wall?",
      "Pick one, or skip it.",
      ["whale", "A blue whale", "🐋"],
      ["flowers", "A field of flowers", "🌻"],
      ["space", "Stars and planets", "🪐"]
    ),
    q("library", "Should the library open on Sundays?", "Pick yes or no, or skip it.", ["yes", "Yes", "✅"], ["no", "No", "❌"]),
    q(
      "bench",
      "What should the town build next?",
      "Pick one, or skip it.",
      ["swings", "Swings for all ages", "🎡"],
      ["benches", "More benches", "🪑"],
      ["path", "A smooth path for wheels", "🛣️"]
    ),
    q(
      "helper",
      "Who should lead the picnic?",
      "These are made-up people. Pick one, or skip it.",
      ["bea", "Bea Lindqvist", "👩"],
      ["tom", "Tom Okafor", "👨"],
      ["ida", "Ida Marsh", "👵"]
    )
  ]);
  /** What happens on the day, in order. */
  const steps = Object.freeze([
    {
      id: "register",
      title: "Sign up to vote",
      pic: "📝",
      text: "You sign up before voting day. In most places you do it online, by mail or in person.",
      tip: "Bring or type your name, your address and your ID, if your state asks for it."
    },
    {
      id: "place",
      title: "Find your place",
      pic: "🗺️",
      text: "Your voting place is near your home. Some people vote early or by mail.",
      tip: "Ask your election office if it has a ramp, a chair or curbside voting."
    },
    {
      id: "checkin",
      title: "Check in",
      pic: "👋",
      text: "You say your name. A worker finds you on the list.",
      tip: "You can say, “I’d like some help, please.”"
    },
    {
      id: "help",
      title: "Get help, if you want it",
      pic: "🤝",
      text: "You can bring someone to help you, or ask a worker. It can’t be your boss or someone from your union.",
      tip: "Your helper does what you say. You pick the answers."
    },
    {
      id: "machine",
      title: "Pick how to vote",
      pic: "🖥️",
      text: "There is paper, and there is a machine with big words, sound and buttons.",
      tip: "You can ask for the machine. You don’t have to say why."
    }
  ]);
  const start = () => ({ answers: {}, spoiled: 0, cast: false });
  /** Marks an answer on the practice ballot, or unmarks it when picked again. A cast ballot or an unknown answer changes nothing. */
  const pick = (state, question, answer) =>
    state.cast || !ballot.find(b => b.id === question)?.answers.some(a => a[0] === answer)
      ? state
      : { ...state, answers: { ...state.answers, [question]: state.answers[question] === answer ? undefined : answer } };
  /** Ask for a new ballot after a mistake on paper. */
  const fresh = state => (state.cast ? state : { answers: {}, spoiled: state.spoiled + 1, cast: false });
  const cast = state => ({ ...state, cast: true });
  /** The ballot read back: each question with its answer, or Skipped. */
  const review = state =>
    ballot.map(b => ({ ask: b.ask, answer: b.answers.find(a => a[0] === state.answers[b.id])?.[1] || "Skipped. That’s okay." }));
  return { ballot, steps, start, pick, fresh, cast, review };
})();
if (typeof module === "object" && module.exports) module.exports = votingKit;
