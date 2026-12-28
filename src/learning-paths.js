/** learning-paths.js — Three ordered paths through the staff academy: the first week, the first 90 days and lead staff
 * (roadmap item 182). Every course is in exactly one path. Progress comes from what this browser already keeps. */
const learningPaths = (() => {
  "use strict";
  /** One step of a learning path, frozen: its title, its courses and any tools. */
  const step = (title, courses, tools = []) =>
    Object.freeze({
      title,
      items: Object.freeze([...courses.map(id => ({ kind: "course", id })), ...tools.map(id => ({ kind: "tool", id }))])
    });
  const paths = Object.freeze(
    [
      {
        id: "first-week",
        title: "First week",
        about: "The person first, then safety. Seven courses and two tools.",
        steps: [
          step("Before you start", ["person-centered", "communication", "boundaries"]),
          step("Keeping people safe", ["reporting", "incidents", "privacy", "infection"]),
          step("Try it out", [], ["shift", "note"])
        ]
      },
      {
        id: "first-90",
        title: "First 90 days",
        about: "Health, support skills and rights, one month at a time.",
        steps: [
          step("Days 8 to 30: health and records", [
            "medication",
            "seizure",
            "mealtime",
            "hydration",
            "mobility",
            "lifting",
            "personal-care",
            "doctor-visits",
            "transport",
            "documentation",
            "evv",
            "working-alone"
          ]),
          step(
            "Days 31 to 60: support skills",
            [
              "support-plan",
              "behavior",
              "deescalation",
              "trauma",
              "sensory",
              "autism",
              "teaching",
              "stepping-back",
              "falls",
              "skin",
              "pain"
            ],
            ["observe", "plan", "desk"]
          ),
          step(
            "Days 61 to 90: rights and community",
            [
              "decisions",
              "relationships",
              "culture",
              "faith-culture",
              "inclusion",
              "families",
              "couples",
              "money-help",
              "scams",
              "social-media",
              "assistive-tech",
              "tech-help",
              "emergency-prep",
              "fire-safety"
            ],
            ["talks"]
          )
        ]
      },
      {
        id: "lead",
        title: "Lead staff",
        about: "Go deeper, set the tone and support your team.",
        steps: [
          step("Go deeper", ["aging", "grief", "staff-changes", "mental-health", "alternatives", "job-coach"]),
          step("Set the tone", [], ["ethics", "talks"]),
          step("Support your team", [], ["team", "huddle", "link", "sources"])
        ]
      }
    ].map(p => Object.freeze({ ...p, steps: Object.freeze(p.steps) }))
  );
  /** Tool id -> the name of its button in the academy. */
  const tools = Object.freeze({
    shift: "Practice shift",
    note: "Note coach",
    ethics: "Ethics code",
    talks: "Staff talks",
    observe: "Watch, then write",
    plan: "Build a teaching plan",
    team: "Team dashboard",
    huddle: "Training plan and huddles",
    desk: "Facts, notes and roles",
    sources: "Sources and reviews",
    link: "Create a practice link"
  });
  const find = id => paths.find(p => p.id === id) || null;
  const items = path => path.steps.flatMap(s => s.items);
  /** The ids of the courses in a path, in order. */
  const courses = path =>
    items(path)
      .filter(i => i.kind === "course")
      .map(i => i.id);
  /** What is done and what comes next. `done` is {courses:Set,tools:Set}. */
  function progress(path, done) {
    const all = items(path),
      isDone = i => Boolean((i.kind === "course" ? done.courses : done.tools)?.has(i.id));
    return { total: all.length, done: all.filter(isDone).length, next: all.find(i => !isDone(i)) || null, isDone };
  }
  return { paths, tools, find, items, courses, progress };
})();
if (typeof module === "object" && module.exports) module.exports = learningPaths;
