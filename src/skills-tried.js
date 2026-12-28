/**
 * skills-tried.js — "Skills I've tried": what someone practiced in the work stories, in words they could use in an interview
 * (roadmap item 395). It reads the endings that are already kept and saves nothing. It is practice, not a certificate and not work experience.
 */
const skillsTried = (() => {
  "use strict";
  /** One skill shown in What I practiced, frozen: its picture, words, what to say in an interview, and the stories it comes from. */
  const s = (id, pic, text, say, ...stories) =>
    Object.freeze({ id, pic, text, say, stories: Object.freeze(stories.map(x => "skill-" + x)) });
  /** `text` is for the list. `say` is how it could sound in an interview. */
  const skills = Object.freeze([
    s(
      "ask",
      "🙋",
      "Asking for help",
      "I’ve practiced asking when I’m not sure.",
      "directions",
      "boss-confused",
      "wk-week",
      "office-copier",
      "wk-two",
      "fw-paper",
      "fw-handoff"
    ),
    s(
      "mistake",
      "🔧",
      "Fixing a mistake",
      "I’ve practiced saying so when I make a mistake, and fixing it.",
      "mistake",
      "wk-box",
      "laun-mix",
      "pk-label",
      "cp-save"
    ),
    s(
      "customer",
      "🛍️",
      "Helping customers",
      "I’ve practiced helping customers, also when they’re upset.",
      "customer",
      "wk-refund",
      "retail-find",
      "cw-customer",
      "gard-ask",
      "cf-oat",
      "th-seat2"
    ),
    s(
      "safe",
      "🦺",
      "Staying safe at work",
      "I’ve practiced stopping when something isn’t safe.",
      "safety",
      "heavy-box",
      "recy-stop",
      "recy-gear",
      "cust-chemicals",
      "land-gear",
      "prep-knife",
      "bk-tray",
      "dl-stairs",
      "cc-alone"
    ),
    s(
      "team",
      "🤝",
      "Working with other people",
      "I’ve practiced working things out with coworkers.",
      "coworker",
      "co-conflict",
      "co-lunch",
      "co-smalltalk",
      "wk-leave",
      "fw-twoboss"
    ),
    s("feedback", "💬", "Taking feedback", "I’ve practiced listening to feedback and asking about it.", "boss-feedback", "co-feedback"),
    s(
      "time",
      "🕘",
      "Being on time and calling in",
      "I’ve practiced calling when I’m late or sick.",
      "sick",
      "hosp-sick",
      "bus-late",
      "early"
    ),
    s(
      "plan",
      "📋",
      "Finishing a list",
      "I’ve practiced working through a list and passing on what’s left.",
      "cust-checklist",
      "food-rush",
      "pk-speed",
      "new-task",
      "cf-rush"
    ),
    s(
      "speak",
      "🗣️",
      "Speaking up for what I need",
      "I’ve practiced asking for changes that help me work.",
      "rights-accommodation",
      "wk-noise",
      "wk-shift",
      "boss-schedule",
      "wk-coach",
      "fw-talker",
      "fw-clock"
    ),
    s(
      "interview",
      "👔",
      "Answering interview questions",
      "I’ve practiced interviews, also the hard questions.",
      "interview",
      "wk-question",
      "application"
    ),
    s(
      "clean",
      "🧤",
      "Clean hands and clean work",
      "I’ve practiced keeping food and rooms clean.",
      "food-gloves",
      "cust-wet-floor",
      "prep-labels",
      "ac-clean",
      "retail-dates"
    ),
    s(
      "kind",
      "💛",
      "Being kind to people who are sad or worried",
      "I’ve practiced what to do when someone is upset.",
      "hosp-sad",
      "ac-nervous",
      "vol-shelter",
      "th-lost",
      "cc-sad"
    ),
    s("teach", "🧑‍🏫", "Showing someone how it’s done", "I’ve practiced showing a new coworker how to do a task.", "hp-new", "old-slower"),
    s("private", "🔒", "Keeping private things private", "I’ve practiced keeping names and papers private.", "cp-private", "office-mail")
  ]);
  /**
   * The skills with at least one finished story.
   * @param {Object<string,string[]>} found Endings by story id (storyEndings.load()).
   * @param {{id:string,title:string}[]} stories
   * @returns {{skill:object,titles:string[]}[]}
   */
  function from(found, stories) {
    const title = new Map(stories.map(x => [x.id, x.title]));
    return skills
      .map(skill => ({ skill, titles: skill.stories.filter(id => title.has(id) && found?.[id]?.length).map(id => title.get(id)) }))
      .filter(row => row.titles.length);
  }
  const NOTE = "This is practice in PracticeWorld. It isn’t a certificate, and it isn’t work experience.";
  return { skills, from, NOTE };
})();
if (typeof module === "object" && module.exports) module.exports = skillsTried;
