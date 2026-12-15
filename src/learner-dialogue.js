/**
 * learner-dialogue.js — Small learner-first authored graphs. Nodes are the other character's words; edges are the player's replies. Preserve role and reachable endings.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Small learner-first conversations. Every node is spoken by the same fictional character.
// Choices are the player's words. No scores, free-text retention, or mandatory completion.
const scenes={
 cafe:{title:"Visit the café",player:"Customer",person:"Morgan",other:"Café employee",start:"hello",nodes:{
 hello:{line:"Hi! What would you like to order?",choices:[["I'd like a sandwich, please.","drink"],["What food do you have?","menu"],["I'm just looking, thank you.","browse"]]},
 menu:{line:"We have sandwiches and fruit. What would you like?",choices:[["A sandwich, please.","drink"],["Fruit, please.","fruit"],["I'll decide later.","browse"]]},
 drink:{line:"A sandwich. Would you like a drink with that?",choices:[["Water, please.","water"],["No drink, thank you.","sandwich"],["What drinks do you have?","drinks"]]},
 drinks:{line:"We have water and tea. Which would you prefer?",choices:[["Water, please.","water"],["Tea, please.","tea"],["No drink, thank you.","sandwich"]]},
 fruit:{line:"Fruit. Would you like water too?",choices:[["Yes, please.","fruitWater"],["No, thank you.","fruitOnly"]]},
 water:{line:"A sandwich and water. Did I get that right?",choices:[["Yes, that's right.","ready"],["I'd like to change my order.","menu"]]},
 tea:{line:"A sandwich and tea. Did I get that right?",choices:[["Yes, that's right.","ready"],["I'd like to change my order.","menu"]]},
 sandwich:{line:"Just a sandwich, then. Is that right?",choices:[["Yes, please.","ready"],["I'd like to change my order.","menu"]]},
 fruitWater:{line:"Fruit and water. Is that right?",choices:[["Yes, please.","ready"],["I'd like to change my order.","menu"]]},
 fruitOnly:{line:"Just fruit. Is that right?",choices:[["Yes, please.","ready"],["I'd like to change my order.","menu"]]},
 ready:{line:"Thanks! You can choose a table or look around. This was a practice conversation, not a purchase.",choices:[["Thank you. See you later.","bye"],["I'd like to look at the menu again.","menu"]]},
 browse:{line:"Of course. Take your time. You don't have to buy anything.",choices:[["Could I see the menu?","menu"],["Thank you. I'll come back later.","bye"]]},
 bye:{line:"See you later!",choices:[]}}},
 friend:{title:"Talk with Morgan",player:"Neighbor",person:"Morgan",other:"Neighbor",start:"hello",nodes:{
 hello:{line:"Hello! Would you like to visit the park together?",choices:[["Yes, that sounds nice.","plan"],["What could we do there?","ideas"],["Not today, thank you.","declined"]]},
 ideas:{line:"We could walk, sit somewhere quiet, or look at the garden.",choices:[["I'd like to sit somewhere quiet.","quiet"],["I'd like to see the garden.","garden"],["Maybe another day.","declined"]]},
 plan:{line:"Would you rather walk or sit somewhere quiet?",choices:[["Let's walk.","walk"],["I'd like to sit somewhere quiet.","quiet"]]},
 quiet:{line:"There's a quiet bench near the garden. Would that work for you?",choices:[["Yes, that works.","done"],["I'd rather go on my own.","alone"]]},
 garden:{line:"Great. We can look at the plants together.",choices:[["That sounds good.","done"],["I'd rather go on my own.","alone"]]},
 walk:{line:"We can walk at your pace. Would you like to go now?",choices:[["Yes, let's go.","done"],["I'd like more time.","later"]]},
 declined:{line:"Of course. You can decide another time.",choices:[["Thanks for understanding.","bye"],["See you later.","bye"]]},
 alone:{line:"That's fine. Enjoy your time on your own.",choices:[["Thank you.","bye"]]},
 later:{line:"No problem. We can go whenever you're ready.",choices:[["Thank you.","bye"]]},
 done:{line:"Sounds good! We can change our plans whenever you want.",choices:[["Thanks, Morgan.","bye"],["I changed my mind.","declined"]]},
 bye:{line:"See you around!",choices:[]}}}
};
// Extended optional routes; original choices and endings remain available.
scenes.cafe.nodes.ready.choices.push(...[["Where can I sit?","seating"]]);
Object.assign(scenes.cafe.nodes, {
  "seating": {
    "line": "You can sit near the window or at a quiet table.",
    "choices": [
      [
        "By the window, please.",
        "table"
      ],
      [
        "A quiet table, please.",
        "quietTable"
      ],
      [
        "I'll take my order to go.",
        "takeaway"
      ]
    ]
  },
  "table": {
    "line": "There's a table by the window. Would you like help?",
    "choices": [
      [
        "Yes, please.",
        "assist"
      ],
      [
        "No, thanks.",
        "settled"
      ],
      [
        "I'd prefer a quiet table.",
        "quietTable"
      ]
    ]
  },
  "quietTable": {
    "line": "There's a quieter table over here.",
    "choices": [
      [
        "That works for me.",
        "settled"
      ],
      [
        "I'll take my order to go.",
        "takeaway"
      ]
    ]
  },
  "assist": {
    "line": "Of course. Tell me what kind of help you want.",
    "choices": [
      [
        "Please show me the table.",
        "settled"
      ],
      [
        "I can do it myself now.",
        "settled"
      ],
      [
        "I'd like to leave.",
        "bye"
      ]
    ]
  },
  "takeaway": {
    "line": "No problem. You can pretend to take your order with you.",
    "choices": [
      [
        "Thanks. Goodbye.",
        "bye"
      ],
      [
        "I've changed my mind.",
        "seating"
      ]
    ]
  },
  "settled": {
    "line": "Enjoy your visit! You can leave whenever you like.",
    "choices": [
      [
        "Thank you. Goodbye.",
        "bye"
      ],
      [
        "Can I see the menu again?",
        "menu"
      ]
    ]
  }
});
scenes.friend.nodes.done.choices.push(...[["What could we do at the park?","parkIdeas"]]);
Object.assign(scenes.friend.nodes, {
  "parkIdeas": {
    "line": "We could look for birds, visit the garden, or relax on a bench.",
    "choices": [
      [
        "Let's look for birds.",
        "birds"
      ],
      [
        "Let's visit the garden.",
        "flowers"
      ],
      [
        "Let's relax.",
        "bench"
      ]
    ]
  },
  "birds": {
    "line": "I can see a bird near the tree. Would you like to watch?",
    "choices": [
      [
        "Let's watch quietly.",
        "parkEnd"
      ],
      [
        "Let's try something else.",
        "parkIdeas"
      ],
      [
        "I'd like to go home.",
        "declined"
      ]
    ]
  },
  "flowers": {
    "line": "There are some colorful flowers here.",
    "choices": [
      [
        "Let's look at the flowers.",
        "parkEnd"
      ],
      [
        "I'd like to sit down.",
        "bench"
      ],
      [
        "I'm ready to leave.",
        "declined"
      ]
    ]
  },
  "bench": {
    "line": "We can sit here without talking.",
    "choices": [
      [
        "That sounds relaxing.",
        "parkEnd"
      ],
      [
        "I'd like some time alone.",
        "alone"
      ],
      [
        "Let's go somewhere else.",
        "parkIdeas"
      ]
    ]
  },
  "parkEnd": {
    "line": "Thanks for spending time together. What would you like to do now?",
    "choices": [
      [
        "Something else at the park.",
        "parkIdeas"
      ],
      [
        "I'd like to go home.",
        "declined"
      ],
      [
        "See you later.",
        "bye"
      ]
    ]
  }
});
// Additional role-stable, fictional community conversations.
Object.assign(scenes, {
  "bus": {
    "title": "Take the bus",
    "player": "Passenger",
    "person": "Morgan",
    "other": "Bus driver",
    "start": "hello",
    "nodes": {
      "hello": {
        "line": "Hi! Where would you like to go?",
        "choices": [
          [
            "To the park.",
            "park"
          ],
          [
            "Where does this bus go?",
            "route"
          ],
          [
            "I'll wait for another bus.",
            "bye"
          ]
        ]
      },
      "route": {
        "line": "This bus stops at the park and the library.",
        "choices": [
          [
            "The library, please.",
            "library"
          ],
          [
            "The park, please.",
            "park"
          ],
          [
            "I'll wait here.",
            "bye"
          ]
        ]
      },
      "park": {
        "line": "The park is two stops away. Would you like a reminder?",
        "choices": [
          [
            "Yes, please.",
            "reminder"
          ],
          [
            "I'll watch for the sign.",
            "ride"
          ],
          [
            "I've changed my mind.",
            "bye"
          ]
        ]
      },
      "library": {
        "line": "The library is the next stop. Would you like a reminder?",
        "choices": [
          [
            "Yes, please.",
            "reminder"
          ],
          [
            "I'll watch for the sign.",
            "ride"
          ],
          [
            "I'll go another time.",
            "bye"
          ]
        ]
      },
      "reminder": {
        "line": "Sure. I'll tell you when your stop is next.",
        "choices": [
          [
            "Thank you.",
            "ride"
          ],
          [
            "Where can I sit?",
            "seat"
          ]
        ]
      },
      "seat": {
        "line": "You can choose an open seat or stay near the front.",
        "choices": [
          [
            "I'll sit near the front.",
            "ride"
          ],
          [
            "I'll find another seat.",
            "ride"
          ],
          [
            "I'd rather not ride today.",
            "bye"
          ]
        ]
      },
      "ride": {
        "line": "We're moving now. Let me know if you need help.",
        "choices": [
          [
            "Please tell me when we arrive.",
            "arrive"
          ],
          [
            "I'm feeling overwhelmed.",
            "quiet"
          ],
          [
            "I'm ready to get off at the next stop.",
            "arrive"
          ]
        ]
      },
      "quiet": {
        "line": "We can use a quieter voice. You can get off at the next stop if you want.",
        "choices": [
          [
            "I'd like to get off.",
            "arrive"
          ],
          [
            "I'll stay on for now.",
            "arrive"
          ]
        ]
      },
      "arrive": {
        "line": "Here we are at the next stop.",
        "choices": [
          [
            "Thank you. Goodbye.",
            "bye"
          ],
          [
            "Can you show me the exit?",
            "exit"
          ]
        ]
      },
      "exit": {
        "line": "The door is over here. Take your time.",
        "choices": [
          [
            "Thanks.",
            "bye"
          ]
        ]
      },
      "bye": {
        "line": "Take care! This was a pretend bus ride.",
        "choices": []
      }
    }
  },
  "market": {
    "title": "Explore the market",
    "player": "Customer",
    "person": "Morgan",
    "other": "Market seller",
    "start": "hello",
    "nodes": {
      "hello": {
        "line": "Welcome! We have fruit, postcards and flowers.",
        "choices": [
          [
            "Can I see the fruit?",
            "fruit"
          ],
          [
            "I like the postcards.",
            "cards"
          ],
          [
            "I'm just browsing.",
            "browse"
          ]
        ]
      },
      "fruit": {
        "line": "Here are apples and oranges for two pretend dollars.",
        "choices": [
          [
            "I'd like an apple.",
            "budget"
          ],
          [
            "I'd like an orange.",
            "budget"
          ],
          [
            "I'll keep looking.",
            "browse"
          ]
        ]
      },
      "cards": {
        "line": "The postcards cost three pretend dollars each.",
        "choices": [
          [
            "I'll choose one.",
            "budget"
          ],
          [
            "Can I look at another stall?",
            "browse"
          ],
          [
            "No, thank you.",
            "bye"
          ]
        ]
      },
      "budget": {
        "line": "Would you like to practice paying, or keep looking?",
        "choices": [
          [
            "Let's practice paying.",
            "pay"
          ],
          [
            "I'll save my money.",
            "browse"
          ],
          [
            "I changed my mind.",
            "bye"
          ]
        ]
      },
      "pay": {
        "line": "You can pretend to pay here. No real money is used.",
        "choices": [
          [
            "Could I have a receipt?",
            "receipt"
          ],
          [
            "I don't need a receipt.",
            "bag"
          ],
          [
            "I'd like to cancel.",
            "cancel"
          ]
        ]
      },
      "receipt": {
        "line": "Here's your pretend receipt. Would you like a bag?",
        "choices": [
          [
            "Yes, please.",
            "packed"
          ],
          [
            "No bag, thanks.",
            "packed"
          ]
        ]
      },
      "bag": {
        "line": "Would you like a bag for your item?",
        "choices": [
          [
            "Yes, please.",
            "packed"
          ],
          [
            "No, thank you.",
            "packed"
          ]
        ]
      },
      "packed": {
        "line": "All set! Would you like to look around some more?",
        "choices": [
          [
            "I'll look around.",
            "browse"
          ],
          [
            "I'm finished shopping.",
            "bye"
          ]
        ]
      },
      "browse": {
        "line": "You're welcome to look without buying anything.",
        "choices": [
          [
            "Show me the postcards.",
            "cards"
          ],
          [
            "Show me the fruit.",
            "fruit"
          ],
          [
            "I'm ready to leave.",
            "bye"
          ]
        ]
      },
      "cancel": {
        "line": "Of course. You haven't made a real purchase.",
        "choices": [
          [
            "I'll keep looking.",
            "browse"
          ],
          [
            "Thank you. Goodbye.",
            "bye"
          ]
        ]
      },
      "bye": {
        "line": "Thanks for visiting the market!",
        "choices": []
      }
    }
  },
  "library": {
    "title": "Find something at the library",
    "player": "Visitor",
    "person": "Morgan",
    "other": "Librarian",
    "start": "hello",
    "nodes": {
      "hello": {
        "line": "Welcome! What would you like to explore?",
        "choices": [
          [
            "Books, please.",
            "books"
          ],
          [
            "Music, please.",
            "music"
          ],
          [
            "A quiet place.",
            "quiet"
          ]
        ]
      },
      "books": {
        "line": "We have picture books, comics and stories.",
        "choices": [
          [
            "I'd like a comic.",
            "borrow"
          ],
          [
            "I'd like a story.",
            "borrow"
          ],
          [
            "Can I look on my own?",
            "browse"
          ]
        ]
      },
      "music": {
        "line": "There are music books and listening activities.",
        "choices": [
          [
            "I'd like to listen.",
            "listen"
          ],
          [
            "Can I see a music book?",
            "borrow"
          ],
          [
            "Something else, please.",
            "hello"
          ]
        ]
      },
      "listen": {
        "line": "You can use headphones or choose a quiet activity.",
        "choices": [
          [
            "Headphones, please.",
            "activity"
          ],
          [
            "I'd rather read.",
            "books"
          ],
          [
            "Not today.",
            "bye"
          ]
        ]
      },
      "quiet": {
        "line": "There's a quiet reading corner.",
        "choices": [
          [
            "I'd like to sit there.",
            "activity"
          ],
          [
            "Can I look at books?",
            "books"
          ],
          [
            "I want to leave.",
            "bye"
          ]
        ]
      },
      "browse": {
        "line": "Of course. I'll be here if you need me.",
        "choices": [
          [
            "Can I borrow a book?",
            "borrow"
          ],
          [
            "I'll sit in the quiet corner.",
            "quiet"
          ],
          [
            "I'm finished.",
            "bye"
          ]
        ]
      },
      "borrow": {
        "line": "Would you like to practice borrowing a book?",
        "choices": [
          [
            "Yes, please.",
            "checkout"
          ],
          [
            "I'll read it here.",
            "activity"
          ],
          [
            "No, thank you.",
            "bye"
          ]
        ]
      },
      "checkout": {
        "line": "In this pretend library, you can borrow and return a book.",
        "choices": [
          [
            "When should I return it?",
            "return"
          ],
          [
            "I'll read here instead.",
            "activity"
          ],
          [
            "I changed my mind.",
            "bye"
          ]
        ]
      },
      "return": {
        "line": "You can practice returning it next week.",
        "choices": [
          [
            "Thank you.",
            "bye"
          ],
          [
            "Can I choose another book?",
            "books"
          ]
        ]
      },
      "activity": {
        "line": "Enjoy your time. You can stop whenever you want.",
        "choices": [
          [
            "I'll look at something else.",
            "hello"
          ],
          [
            "I'm ready to leave.",
            "bye"
          ]
        ]
      },
      "bye": {
        "line": "See you next time at the library!",
        "choices": []
      }
    }
  }
});

/**
 * Retrieve an authored role-stable dialogue graph.
 * @param {string} id Scene ID.
 * @returns {object} Graph definition; treat as read-only.
 */
function scene(id){if(!Object.hasOwn(scenes,id))throw Error("Unknown conversation");return scenes[id];}
/**
 * Start one dialogue at its opening node.
 * @param {string} id Scene ID.
 * @returns {object} Independent dialogue state.
 */
function start(id){const d=scene(id);return {id,node:d.start,paused:false,lastChoice:null};}
/**
 * Resolve the current other-character utterance and player choices.
 * @param {object} s Dialogue state.
 * @returns {object} Authored node; treat as read-only.
 */
function current(s){const n=scene(s.id).nodes[s.node];if(!n)throw Error("Unknown conversation node");return n;}
/**
 * Apply one selected reply or a voluntary pause/resume.
 * @param {object} s Current dialogue state.
 * @param {{type:string,index?:number}} a Action with optional reply index.
 * @returns {object} Next dialogue state; same scene and roles.
 */
function transition(s,a){if(a.type==="pause")return {...s,paused:true};if(a.type==="resume")return {...s,paused:false};if(s.paused)return s;if(a.type!=="choose"||!Number.isInteger(a.index))throw Error("Unknown action");const choice=current(s).choices[a.index];if(!choice)throw Error("Unknown choice");return {...s,node:choice[1],lastChoice:choice[0]};}
const api={scenes,scene,start,current,transition};if(typeof module!=="undefined")module.exports=api;else globalThis.learnerDialogue=api;
})();