/**
 * adventures.js — Optional fictional everyday adventures. Each situation has explicit choices, reversible selection and voluntary skip/pause/exit.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Fictional, untimed practice adventures. No score, storage or participant identifiers.
  const adventures = [
    {
      id: "picnic",
      title: "Plan a park picnic",
      icon: "🧺",
      steps: [
        {
          prompt: "You have a free afternoon. What would you like to do?",
          choices: [
            ["Visit the park", "A picnic can be a relaxing way to spend time outside."],
            ["Invite a friend", "You can ask a friend and respect their answer."],
            ["Go on my own", "Time on your own is a valid choice."]
          ]
        },
        {
          prompt: "What would you like to bring?",
          choices: [
            ["Water and a snack", "Water and a snack can help you feel comfortable."],
            ["A book", "A book can be a fun activity."],
            ["Just myself", "You can decide what you need."]
          ]
        },
        {
          prompt: "The park is louder than expected. What works for you?",
          choices: [
            ["Find a quiet spot", "You can choose a calmer place."],
            ["Ask for help", "Asking for help is a useful skill."],
            ["Go home", "Changing your plan is okay."]
          ]
        }
      ]
    },
    {
      id: "market",
      title: "Visit the weekend market",
      icon: "🛍️",
      steps: [
        {
          prompt: "You see a stall you like. How would you start?",
          choices: [
            ["Say hello", "A greeting can start a conversation."],
            ["Point to an item", "Pointing is a valid way to communicate."],
            ["Look without talking", "You can browse without speaking."]
          ]
        },
        {
          prompt: "You have five pretend dollars. An item costs seven. What could you do?",
          choices: [
            ["Choose a cheaper item", "Choosing within your budget keeps spending manageable."],
            ["Save for another day", "Waiting is a useful money skill."],
            ["Ask about the price", "You can ask for more information before deciding."]
          ]
        },
        {
          prompt: "The seller offers something you do not want.",
          choices: [
            ["No, thank you", "You can decline an offer."],
            ["Shake my head", "A clear gesture can express your choice."],
            ["Leave the stall", "You do not have to buy anything."]
          ]
        }
      ]
    },
    {
      id: "library",
      title: "Find a new hobby",
      icon: "📚",
      steps: [
        {
          prompt: "At the library, what would you like to explore?",
          choices: [
            ["Music", "Music can be a hobby you enjoy."],
            ["Art", "Art offers many ways to express yourself."],
            ["Stories", "Stories can help you explore new interests."]
          ]
        },
        {
          prompt: "You cannot find what you want.",
          choices: [
            ["Ask the librarian", "You can ask a person for help."],
            ["Look at the signs", "Signs can help you find your way."],
            ["Try something else", "Changing your mind is fine."]
          ]
        },
        {
          prompt: "Someone invites you to a group activity.",
          choices: [
            ["Join the group", "You can try a new activity if you want."],
            ["Watch first", "Observing is a way to learn."],
            ["Decline", "You decide whether to join."]
          ]
        }
      ]
    },
    {
      id: "concert",
      title: "Catch a live show",
      icon: "🎧",
      steps: [
        {
          setting: "home",
          prompt: "Your favorite band is playing tonight. How will you join?",
          choices: [
            ["Take the bus", "You check the route to the venue. The last bus home leaves at 9."],
            ["Get a ride", "A friend offers a ride. You agree to meet outside the main entrance."],
            ["Watch from home", "You open the free livestream. You can control the sound and captions."]
          ]
        },
        {
          setting: "community",
          prompt: "The show starts soon. What would help you enjoy it?",
          choices: [
            ["Find a seat", "You find a seat with a clear view."],
            ["Ask for a quieter space", "Staff point out a quiet area."],
            ["Take a break", "You step away for a few minutes."]
          ]
        },
        {
          setting: "community",
          prompt: "The show is ending. What would you like to do?",
          choices: [
            ["Leave before the crowd", "You have room to move at your own pace."],
            ["Stay for the last song", "You enjoy the final song."],
            ["Ask for help leaving", "A staff member shows you the exit."]
          ]
        }
      ]
    }
  ];

  // Each route replaces a situation at the same position. A skipped decision uses the base scene.
  const routes = {
    concert: [
      {
        at: 1,
        from: 0,
        paths: [
          {
            setting: "bus",
            prompt: "The bus is late. The next one arrives in 15 minutes.",
            choices: [
              ["Wait for the next bus", "You arrive during the opening song."],
              ["Ask about another route", "The driver helps you find a direct bus."],
              ["Check the new arrival time", "The display says you will arrive before the main act."]
            ]
          },
          {
            setting: "community",
            person: "Sam",
            prompt: "Your friend texts that the main entrance is crowded. Where will you meet?",
            choices: [
              ["Meet by the ticket desk", "You both confirm the new meeting spot."],
              ["Keep the original plan", "Your friend waits at the main entrance."],
              ["Call to decide together", "You agree to meet by the sign outside."]
            ]
          },
          {
            setting: "home",
            prompt: "The singer is hard to hear on the livestream. What do you try?",
            choices: [
              ["Turn on captions", "The words appear below the video."],
              ["Try headphones", "You adjust the volume to a comfortable level."],
              ["Watch without sound", "You follow the lights and the musicians."]
            ]
          }
        ]
      },
      {
        at: 2,
        from: 0,
        paths: [
          {
            setting: "bus",
            prompt: "It’s 8:45. The stop is 10 minutes away. The last bus leaves at 9.",
            choices: [
              ["Walk to the stop now", "You arrive at 8:55 with five minutes to spare."],
              ["Stay and arrange a ride", "You confirm a ride home before staying for the encore."],
              ["Ask staff for directions", "Staff show you the way to the stop. You leave now and catch the bus."]
            ]
          },
          {
            setting: "community",
            person: "Sam",
            prompt: "Your friend wants to stay for the encore. You’re ready to go.",
            choices: [
              ["Ask to leave together", "Your friend agrees. You head out together."],
              ["Arrange my own ride", "You confirm your ride and tell your friend."],
              ["Wait in a quiet spot", "You agree on a meeting spot after the song."]
            ]
          },
          {
            setting: "home",
            prompt: "The show ends. A group chat asks for a photo of you watching.",
            choices: [
              ["Send a song title instead", "The group starts talking about favorite songs."],
              ["Say no to the photo", "You keep your photo private."],
              ["Close the chat", "You end the evening on your own time."]
            ]
          }
        ]
      }
    ],
    picnic: [
      {
        at: 1,
        from: 0,
        paths: [
          null,
          {
            person: "Sam",
            prompt: "Sam wants to join you. What will you pack?",
            choices: [
              ["Bring separate snacks", "You each choose your own food."],
              ["Pack a card game", "Sam brings a picnic blanket."],
              ["Ask Sam first", "Sam suggests bringing water."]
            ]
          },
          { prompt: "You have the afternoon to yourself. What would you like to bring?" }
        ]
      }
    ],
    market: [
      {
        at: 2,
        from: 1,
        paths: [
          {
            prompt: "You find a $4 item. You have $5. What do you do?",
            choices: [
              ["Buy it", "You have $1 left."],
              ["Keep my money", "You leave with all $5."],
              ["Ask for the total", "The seller confirms the price is $4."]
            ]
          },
          { prompt: "You decided to save your money. The seller offers another item." },
          { prompt: "The seller confirms the price is $7 and offers another item." }
        ]
      }
    ],
    library: [
      {
        at: 1,
        from: 0,
        paths: ["a music recording", "a drawing guide", "an audiobook"].map(item => ({
          prompt: "You’re looking for " + item + ". Where will you start?"
        }))
      }
    ]
  };
  function situation(s, index = s.index) {
    const d = get(s.id),
      rule = routes[s.id]?.find(r => r.at === index);
    const decision = rule && s.history.find(h => h.step === rule.from);
    const scene = decision && rule.paths[decision.choice];
    return { setting: { market: "store", picnic: "outdoor", library: "home" }[s.id], ...d.steps[index], ...scene };
  }
  function get(id) {
    const d = adventures.find(a => a.id === id);
    if (!d) throw Error("Unknown adventure");
    return d;
  }
  function start(id) {
    get(id);
    return { id, index: 0, history: [], feedback: null, paused: false, done: false };
  }
  function transition(s, a) {
    const d = get(s.id);
    if (a.type === "pause") return { ...s, paused: true };
    if (a.type === "resume") return { ...s, paused: false };
    if (s.paused) return s;
    if (a.type === "reset") return start(s.id);
    if (s.done) return s;
    if (a.type === "choose") {
      if (s.feedback !== null) return s;
      const c = situation(s).choices[a.index];
      if (!Number.isInteger(a.index) || !c) throw Error("Unknown choice");
      return { ...s, feedback: c[1], history: [...s.history, { step: s.index, choice: a.index }] };
    }
    if (a.type === "change") {
      if (s.feedback === null) return s;
      return { ...s, feedback: null, history: s.history.slice(0, -1) };
    }
    if (a.type === "next") {
      if (s.feedback === null) return s;
      return s.index === d.steps.length - 1 ? { ...s, done: true, feedback: null } : { ...s, index: s.index + 1, feedback: null };
    }
    if (a.type === "skip") {
      if (s.feedback !== null) return s;
      return s.index === d.steps.length - 1 ? { ...s, done: true } : { ...s, index: s.index + 1 };
    }
    throw Error("Unknown action");
  }
  const api = { adventures, get, start, transition, situation };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.adventureKit = api;
})();
