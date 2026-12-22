/**
 * learner-dialogue.js — Small learner-first authored graphs. Nodes are the other character's words; edges are the player's replies. Preserve role and reachable endings.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Small learner-first conversations. Every node is spoken by the same fictional character.
  // Choices are the player's words. No scores, free-text retention, or mandatory completion.
  const scenes = {
    cafe: {
      title: "Visit the café",
      player: "Customer",
      person: "Morgan",
      other: "Café employee",
      start: "hello",
      nodes: {
        hello: {
          line: "Hi! What would you like to order?",
          choices: [
            ["I'd like a sandwich, please.", "drink"],
            ["What food do you have?", "menu"],
            ["I'm just looking, thank you.", "browse"]
          ]
        },
        menu: {
          line: "We have sandwiches and fruit. What would you like?",
          choices: [
            ["A sandwich, please.", "drink"],
            ["Fruit, please.", "fruit"],
            ["I'll decide later.", "browse"]
          ]
        },
        drink: {
          line: "A sandwich. Would you like a drink with that?",
          choices: [
            ["Water, please.", "water"],
            ["No drink, thank you.", "sandwich"],
            ["What drinks do you have?", "drinks"]
          ]
        },
        drinks: {
          line: "We have water and tea. Which would you prefer?",
          choices: [
            ["Water, please.", "water"],
            ["Tea, please.", "tea"],
            ["No drink, thank you.", "sandwich"]
          ]
        },
        fruit: {
          line: "Fruit. Would you like water too?",
          choices: [
            ["Yes, please.", "fruitWater"],
            ["No, thank you.", "fruitOnly"]
          ]
        },
        water: {
          line: "A sandwich and water. Did I get that right?",
          choices: [
            ["Yes, that's right.", "ready"],
            ["I'd like to change my order.", "menu"]
          ]
        },
        tea: {
          line: "A sandwich and tea. Did I get that right?",
          choices: [
            ["Yes, that's right.", "ready"],
            ["I'd like to change my order.", "menu"]
          ]
        },
        sandwich: {
          line: "Just a sandwich, then. Is that right?",
          choices: [
            ["Yes, please.", "ready"],
            ["I'd like to change my order.", "menu"]
          ]
        },
        fruitWater: {
          line: "Fruit and water. Is that right?",
          choices: [
            ["Yes, please.", "ready"],
            ["I'd like to change my order.", "menu"]
          ]
        },
        fruitOnly: {
          line: "Just fruit. Is that right?",
          choices: [
            ["Yes, please.", "ready"],
            ["I'd like to change my order.", "menu"]
          ]
        },
        ready: {
          line: "Thanks! You can choose a table or look around. This was a practice conversation, not a purchase.",
          choices: [
            ["Thank you. See you later.", "bye"],
            ["I'd like to look at the menu again.", "menu"]
          ]
        },
        browse: {
          line: "Of course. Take your time. You don't have to buy anything.",
          choices: [
            ["Could I see the menu?", "menu"],
            ["Thank you. I'll come back later.", "bye"]
          ]
        },
        bye: { line: "See you later!", choices: [] }
      }
    },
    friend: {
      title: "Talk with Morgan",
      player: "Neighbor",
      person: "Morgan",
      other: "Neighbor",
      start: "hello",
      nodes: {
        hello: {
          line: "Hello! Would you like to visit the park together?",
          choices: [
            ["Yes, that sounds nice.", "plan"],
            ["What could we do there?", "ideas"],
            ["Not today, thank you.", "declined"]
          ]
        },
        ideas: {
          line: "We could walk, sit somewhere quiet, or look at the garden.",
          choices: [
            ["I'd like to sit somewhere quiet.", "quiet"],
            ["I'd like to see the garden.", "garden"],
            ["Maybe another day.", "declined"]
          ]
        },
        plan: {
          line: "Would you rather walk or sit somewhere quiet?",
          choices: [
            ["Let's walk.", "walk"],
            ["I'd like to sit somewhere quiet.", "quiet"]
          ]
        },
        quiet: {
          line: "There's a quiet bench near the garden. Would that work for you?",
          choices: [
            ["Yes, that works.", "done"],
            ["I'd rather go on my own.", "alone"]
          ]
        },
        garden: {
          line: "Great. We can look at the plants together.",
          choices: [
            ["That sounds good.", "done"],
            ["I'd rather go on my own.", "alone"]
          ]
        },
        walk: {
          line: "We can walk at your pace. Would you like to go now?",
          choices: [
            ["Yes, let's go.", "done"],
            ["I'd like more time.", "later"]
          ]
        },
        declined: {
          line: "Of course. You can decide another time.",
          choices: [
            ["Thanks for understanding.", "bye"],
            ["See you later.", "bye"]
          ]
        },
        alone: { line: "That's fine. Enjoy your time on your own.", choices: [["Thank you.", "bye"]] },
        later: { line: "No problem. We can go whenever you're ready.", choices: [["Thank you.", "bye"]] },
        done: {
          line: "Sounds good! We can change our plans whenever you want.",
          choices: [
            ["Thanks, Morgan.", "bye"],
            ["I changed my mind.", "declined"]
          ]
        },
        bye: { line: "See you around!", choices: [] }
      }
    }
  };
  /**
   * Retrieve an authored role-stable dialogue graph.
   * @param {string} id Scene ID.
   * @returns {object} Graph definition; treat as read-only.
   */
  function scene(id) {
    if (!Object.hasOwn(scenes, id)) throw Error("Unknown conversation");
    return scenes[id];
  }
  /**
   * Start one dialogue at its opening node.
   * @param {string} id Scene ID.
   * @returns {object} Independent dialogue state.
   */
  function start(id) {
    const d = scene(id);
    return { id, node: d.start, paused: false, lastChoice: null };
  }
  /**
   * Resolve the current other-character utterance and player choices.
   * @param {object} s Dialogue state.
   * @returns {object} Authored node; treat as read-only.
   */
  function current(s) {
    const n = scene(s.id).nodes[s.node];
    if (!n) throw Error("Unknown conversation node");
    return n;
  }
  /**
   * Apply one selected reply or a voluntary pause/resume.
   * @param {object} s Current dialogue state.
   * @param {{type:string,index?:number}} a Action with optional reply index.
   * @returns {object} Next dialogue state; same scene and roles.
   */
  function transition(s, a) {
    if (a.type === "pause") return { ...s, paused: true };
    if (a.type === "resume") return { ...s, paused: false };
    if (s.paused) return s;
    if (a.type !== "choose" || !Number.isInteger(a.index)) throw Error("Unknown action");
    const choice = current(s).choices[a.index];
    if (!choice) throw Error("Unknown choice");
    return { ...s, node: choice[1], lastChoice: choice[0] };
  }
  const api = { scenes, scene, start, current, transition };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.learnerDialogue = api;
})();
