/** ethics-code.js — The nine parts of the national ethics code for direct support professionals (NADSP, revised June 2026),
 * explained in our own words, each with a short situation. Also which part each course practices, and how courses are grouped.
 * The code itself belongs to NADSP and is linked, not copied. Practice only. */
const ethicsCode = (() => {
  "use strict";
  /** One part of the ethics code, frozen: its name, what it asks, a situation, and a good answer and another answer, each with why. */
  const part = (id, name, about, text, good, goodWhy, other, otherWhy) =>
    Object.freeze({
      id,
      name,
      about,
      text,
      choices: [
        { label: good, why: goodWhy, fits: true },
        { label: other, why: otherWhy, fits: false }
      ]
    });
  const parts = Object.freeze([
    part(
      "advocacy",
      "Advocacy",
      "Help people speak up for themselves, and back them up when they ask.",
      "Rosa wants to ask if her friend can stay for dinner. She is nervous about asking the house manager.",
      "Help her practice what to say, and go with her if she wants",
      "Rosa speaks for herself, with support she chose.",
      "Ask the manager for her, so she doesn't have to",
      "That is kind, but it takes her voice away. Offer to practice together first."
    ),
    part(
      "privacy",
      "Confidentiality and Privacy",
      "Ask what may be shared and with whom. Keep the rest private.",
      "At the store, a neighbor asks you why Dana goes to the clinic.",
      "Say that is Dana's to share",
      "You were polite, and Dana's health stayed private.",
      "Give a short answer to be polite",
      "Even a short answer shares something private."
    ),
    part(
      "fairness",
      "Justice, Fairness, Equity, and Inclusion",
      "Notice what leaves people out, your own bias included, and help change it.",
      "The bowling league says people from your program can only play on Monday mornings.",
      "Ask Lee if he wants another night, and help him ask the league",
      "The rule is the barrier, not Lee.",
      "Go along with it. At least they can bowl",
      "A separate time is still being left out. Ask what Lee wants."
    ),
    part(
      "person",
      "Person-Centered Supports",
      "Start from what this person wants, and change the plan when they change.",
      "The plan says art class on Tuesdays. Jamie doesn't enjoy it anymore.",
      "Ask what Jamie would like, and bring it to the team",
      "The plan follows the person, not the other way around.",
      "Keep going until the next yearly meeting",
      "A plan can change when the person does. Don't wait for the meeting."
    ),
    part(
      "wellbeing",
      "Physical and Emotional Well-Being",
      "Support health and safety without taking choices away. Report harm.",
      "You see new bruises on Sam's arm. A coworker says Sam is just clumsy.",
      "Make sure Sam is safe, and report it right away",
      "You don't need proof, and you don't investigate.",
      "Watch for a few more days",
      "Waiting can let harm go on. Report what you saw."
    ),
    part(
      "professional",
      "Professionalism, Accountability and Growth",
      "Own your mistakes, keep learning and look after yourself.",
      "You forgot to write down an appointment, and Morgan missed it.",
      "Tell Morgan and your supervisor, and help fix it",
      "Being honest builds trust and helps prevent the next mistake.",
      "Say the clinic must have changed the time",
      "Blaming someone else hides the problem and hurts trust."
    ),
    part(
      "relationships",
      "Relationships and Social Roles",
      "Make room for friends, love and a place in the community.",
      "Casey wants to go on a second date. You don't care for the person Casey is seeing.",
      "Ask Casey how it went and what support would help",
      "Your opinion of the date is not the rule.",
      "Suggest that they stay friends instead",
      "That puts your view in place of Casey's."
    ),
    part(
      "respect",
      "Respect",
      "Learn who the person is, and use the words they choose.",
      "At a visit, the doctor talks only to you about Robin.",
      "Turn to Robin and say, “Robin can answer that”",
      "One small move puts Robin back in the conversation.",
      "Answer, so the visit stays on time",
      "It's faster, but Robin is left out of their own visit."
    ),
    part(
      "choice",
      "Self-Determination and Choice",
      "People decide, take risks and learn. You support. You don't control.",
      "Alex wants to use all of this month's spending money for a concert.",
      "Talk through the rest of the month, then respect the choice",
      "Learning from a choice is part of making it.",
      "Hold the money until Alex picks something smaller",
      "It's Alex's money. Information helps. Control doesn't."
    )
  ]);
  /** Course id -> the parts it practices. */
  const practices = Object.freeze({
    "person-centered": ["person", "choice", "respect"],
    communication: ["respect", "person"],
    behavior: ["wellbeing", "person"],
    teaching: ["person", "choice"],
    "job-coach": ["fairness", "relationships"],
    documentation: ["professional", "privacy"],
    reporting: ["wellbeing", "advocacy"],
    incidents: ["professional", "wellbeing"],
    medication: ["wellbeing", "professional"],
    boundaries: ["professional", "relationships"],
    mobility: ["respect", "fairness"],
    mealtime: ["wellbeing"],
    trauma: ["wellbeing", "respect"],
    privacy: ["privacy"],
    seizure: ["wellbeing"],
    "emergency-prep": ["wellbeing"],
    "fire-safety": ["wellbeing", "person"],
    "tech-help": ["privacy", "choice"],
    deescalation: ["wellbeing", "respect"],
    relationships: ["relationships", "choice"],
    culture: ["fairness", "respect"],
    aging: ["wellbeing", "respect"],
    autism: ["respect", "person"],
    sensory: ["person", "respect"],
    decisions: ["choice", "advocacy"],
    alternatives: ["choice", "advocacy"],
    inclusion: ["fairness", "relationships"],
    transport: ["wellbeing"],
    infection: ["wellbeing"],
    evv: ["professional"],
    grief: ["relationships", "wellbeing"],
    falls: ["wellbeing", "respect"],
    skin: ["wellbeing", "respect"],
    lifting: ["wellbeing", "professional"],
    hydration: ["wellbeing"],
    "mental-health": ["wellbeing", "advocacy"],
    pain: ["wellbeing", "advocacy"],
    families: ["relationships", "choice"],
    "assistive-tech": ["choice", "fairness"],
    "stepping-back": ["person", "professional"],
    "faith-culture": ["respect", "choice"],
    "social-media": ["privacy", "professional"],
    "working-alone": ["wellbeing", "professional"],
    "money-help": ["professional", "choice"],
    scams: ["respect", "advocacy"],
    "staff-changes": ["relationships", "person"],
    couples: ["relationships", "privacy"],
    "personal-care": ["privacy", "wellbeing"],
    "doctor-visits": ["advocacy", "wellbeing"],
    "support-plan": ["person", "advocacy"]
  });
  /** How the course list is grouped. Every course is in one group. */
  const groups = Object.freeze([
    ["Start here", ["person-centered", "communication", "boundaries", "privacy", "reporting", "incidents"]],
    [
      "Health and safety",
      [
        "personal-care",
        "doctor-visits",
        "medication",
        "seizure",
        "mealtime",
        "infection",
        "transport",
        "emergency-prep",
        "fire-safety",
        "mobility",
        "aging",
        "falls",
        "skin",
        "lifting",
        "hydration",
        "pain",
        "working-alone"
      ]
    ],
    [
      "Rights and choices",
      [
        "decisions",
        "alternatives",
        "relationships",
        "culture",
        "inclusion",
        "faith-culture",
        "assistive-tech",
        "tech-help",
        "families",
        "couples",
        "social-media",
        "scams"
      ]
    ],
    ["Feelings and behavior", ["behavior", "deescalation", "trauma", "sensory", "autism", "grief", "mental-health"]],
    [
      "Teaching, work and records",
      ["support-plan", "teaching", "job-coach", "documentation", "evv", "stepping-back", "money-help", "staff-changes"]
    ]
  ]);
  const find = id => parts.find(p => p.id === id) || null;
  return {
    source: ["NADSP · Code of ethics", "https://nadsp.org/resources/the-nadsp-code-of-ethics/"],
    parts,
    practices,
    groups,
    find,
    coursesFor: id => Object.keys(practices).filter(c => practices[c].includes(id))
  };
})();
if (typeof module === "object" && module.exports) module.exports = ethicsCode;
