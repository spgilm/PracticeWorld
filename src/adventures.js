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
            ["Find a quiet spot", "You find a quiet bench under a tree."],
            ["Ask for help", "A park worker points out a quiet path."],
            ["Go home", "You leave the park and have some quiet time at home."]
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
            ["No, thank you", "The seller puts the offer away. You keep your money."],
            ["Shake my head", "The seller sees your answer and steps back."],
            ["Leave the stall", "You walk away without buying anything."]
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
            ["Join the group", "You try one activity with the group."],
            ["Watch first", "You watch from a nearby seat before deciding."],
            ["Decline", "You choose another part of the library to explore."]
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
      },
      {
        at: 2,
        from: 0,
        paths: [
          null,
          {
            setting: "outdoor",
            person: "Sam",
            prompt: "The park is crowded. Sam wants to stay, but you would like somewhere quieter.",
            choices: [
              ["Suggest a quieter bench", "Sam comes with you. You can talk without shouting."],
              ["Spend ten minutes apart", "You agree to meet at the park gate in ten minutes."],
              ["Head home", "Sam stays at the park. You agree to meet another day."]
            ]
          },
          {
            prompt: "The path to your favorite bench is closed. You have the afternoon to yourself.",
            choices: [
              ["Try the other path", "It leads to a bench near the pond."],
              ["Find a spot nearby", "You sit on the grass under a tree."],
              ["Go home", "You decide to spend the afternoon at home."]
            ]
          }
        ]
      }
    ],
    market: [
      {
        at: 1,
        from: 0,
        paths: [
          { prompt: "The seller says hello. You see a $7 item, and you have five pretend dollars." },
          { prompt: "The seller shows you the $7 price label. You have five pretend dollars." },
          { prompt: "You look around quietly. An item is marked $7, and you have five pretend dollars." }
        ]
      },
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
          {
            prompt: "You decided to save your money. The seller offers a $2 item.",
            choices: [
              ["Keep saving", "You leave with all $5."],
              ["Buy it if I want it", "You choose the item and have $3 left."],
              ["Ask to see it another day", "The seller tells you when the stall will be open again."]
            ]
          },
          {
            prompt: "The seller confirms the price is $7. Is there something else you would like?",
            choices: [
              ["Ask about items under $5", "The seller shows you a few things within your budget."],
              ["Save for this item", "You keep your $5 and can come back later."],
              ["Leave without buying", "You keep your money for something else."]
            ]
          }
        ]
      }
    ],
    library: [
      {
        at: 1,
        from: 0,
        /** One version of the step for each thing that can be looked for. */
        paths: ["a music recording", "a drawing guide", "an audiobook"].map(item => ({
          prompt: "You’re looking for " + item + ". Where will you start?"
        }))
      },
      {
        at: 2,
        from: 1,
        paths: [
          {
            person: "Robin",
            prompt: "Robin finds a book for you. A hobby group is about to start.",
            choices: [
              ["Ask what the group does", "Robin explains it. You decide whether to join later."],
              ["Try the group", "You join for one activity and leave when you want."],
              ["Read on my own", "Robin shows you a quiet reading seat."]
            ]
          },
          {
            prompt: "The signs lead to two shelves. A group is meeting near one of them.",
            choices: [
              ["Browse the quiet shelf", "You find something to try without joining the group."],
              ["Ask someone about the group", "They tell you when the group meets again."],
              ["Leave and return another time", "You keep the library in mind for another day."]
            ]
          },
          {
            prompt: "You find something different. You can take it home or stay for an activity.",
            choices: [
              ["Try it here", "You spend a few minutes trying something new."],
              ["Take it home", "You check out the item at the desk."],
              ["Decide another day", "You leave without choosing. Nothing is due back."]
            ]
          }
        ]
      }
    ]
  };

  // The same first choice can meet another person's needs, a wait, or bad luck.
  // Each alternate has its own middle and last scene, even if the middle is skipped.
  const alternatives = {
    picnic: {
      choice: 1,
      feedback: "“Not today,” says Sam. “I have an appointment.”",
      middle: {
        setting: "home",
        prompt: "Sam is busy. You still have a free afternoon.",
        choices: [
          ["Visit the park alone", "You decide to take a short walk."],
          ["Ask about another day", "Sam offers to check the calendar tomorrow."],
          ["Stay home today", "You put the picnic basket away."]
        ]
      },
      last: [
        {
          setting: "outdoor",
          prompt: "You reach the park. The sunny bench is taken.",
          choices: [
            ["Find another bench", "You enjoy a snack under a tree."],
            ["Walk for a while", "You see the pond and head home."],
            ["Go home", "You return home when you want."]
          ]
        },
        {
          setting: "home",
          prompt: "Sam will check the calendar tomorrow. What would you like to do now?",
          choices: [
            ["Put a reminder on my calendar", "You leave the date open until Sam replies."],
            ["Make a plan for myself", "You choose something you enjoy today."],
            ["Leave it for later", "There is no picnic date yet, and that is okay."]
          ]
        },
        {
          setting: "home",
          prompt: "You are at home. There is still time to do something you like.",
          choices: [
            ["Have a snack", "You enjoy a snack in your own space."],
            ["Read or listen to music", "You spend the afternoon with a favorite activity."],
            ["Rest", "You have a quiet afternoon."]
          ]
        }
      ],
      skipped: {
        setting: "home",
        prompt: "Sam cannot come today. Your afternoon plans are still open.",
        choices: [
          ["Make my own plan", "You choose a way to spend your afternoon."],
          ["Ask Sam another day", "You can check with Sam later."],
          ["Leave the plan open", "You do not have to decide now."]
        ]
      }
    },
    market: {
      choice: 0,
      feedback: "The seller waves but is helping another customer.",
      middle: {
        setting: "store",
        prompt: "The seller is busy. You have $5 and a price label is turned around.",
        choices: [
          ["Wait until the seller is free", "The seller tells you the item costs $4."],
          ["Look at other clearly marked items", "You find a $3 item you like."],
          ["Keep my money today", "You decide not to buy anything."]
        ]
      },
      last: [
        {
          prompt: "The item costs $4. You have $5.",
          choices: [
            ["Buy the item", "You leave with the item and $1."],
            ["Ask for a receipt", "The seller can give you a receipt if you buy it."],
            ["Decide not to buy", "You keep all $5."]
          ]
        },
        {
          prompt: "You found a $3 item. The seller is now free.",
          choices: [
            ["Buy it", "You leave with the item and $2."],
            ["Compare it with another item", "You look at both before deciding."],
            ["Keep my money", "You leave with all $5."]
          ]
        },
        {
          prompt: "You have not bought anything. The seller asks if you need help.",
          choices: [
            ["“No, thank you.”", "The seller respects your answer."],
            ["Ask when the market returns", "The seller says they will be here next weekend."],
            ["Leave the stall", "You keep your money and leave."]
          ]
        }
      ],
      skipped: {
        prompt: "The seller is free now. You still have $5.",
        choices: [
          ["Ask the price", "You learn the price before making a purchase."],
          ["Browse another stall", "You keep your money while you look."],
          ["Go home", "You leave without spending anything."]
        ]
      }
    },
    library: {
      choice: 0,
      feedback: "The music recording you want is checked out.",
      middle: {
        prompt: "Robin says the recording is due back next week.",
        person: "Robin",
        choices: [
          ["Ask to reserve it", "Robin puts the recording on your hold list."],
          ["Look for another recording", "You find music by a different artist."],
          ["Try a different hobby today", "You find a drawing guide."]
        ]
      },
      last: [
        {
          prompt: "The recording is on hold. Robin asks how you want to find out when it returns.",
          choices: [
            ["Check at the desk next week", "You plan to ask Robin on your next visit."],
            ["Ask about a library notice", "Robin explains the optional notice."],
            ["Cancel the hold", "Robin removes the hold. You can choose something else later."]
          ]
        },
        {
          prompt: "You have a different recording. There is a listening area near the desk.",
          choices: [
            ["Listen here", "You try one song at a volume you choose."],
            ["Borrow it", "You check the recording out."],
            ["Return it to the shelf", "You decide not to borrow anything today."]
          ]
        },
        {
          prompt: "The drawing guide is available. A group is trying sketching nearby.",
          choices: [
            ["Try sketching alone", "You choose a quiet space to draw."],
            ["Ask to watch the group", "The group welcomes you to watch."],
            ["Leave it for another day", "You can come back whenever you wish."]
          ]
        }
      ],
      skipped: {
        prompt: "The recording is still checked out. You can choose something else or wait.",
        choices: [
          ["Ask about the return date", "Robin says it is due next week."],
          ["Browse another shelf", "You look for a different activity."],
          ["Leave", "You can return to the library another day."]
        ]
      }
    },
    concert: {
      choice: 0,
      feedback: "A sign says the bus is canceled. The show begins in 30 minutes.",
      middle: {
        setting: "bus",
        prompt: "The sign lists a replacement shuttle and a free livestream for the show.",
        choices: [
          ["Ask about the shuttle", "The worker confirms a shuttle and a return trip."],
          ["Watch from home", "You return home and open the livestream."],
          ["Skip the show tonight", "You decide to head home."]
        ]
      },
      last: [
        {
          setting: "community",
          prompt: "You arrive by shuttle. The return shuttle leaves just after the last song.",
          choices: [
            ["Leave before the crowd", "You reach the shuttle stop early."],
            ["Ask staff where to wait", "You find the marked stop with time to spare."],
            ["Enjoy the last song", "You walk to the confirmed stop after the song."]
          ]
        },
        {
          setting: "home",
          prompt: "The livestream works. The sound is louder than you expected.",
          choices: [
            ["Turn the volume down", "You enjoy the show at a comfortable volume."],
            ["Turn on captions", "You watch with captions and the sound off."],
            ["Turn the show off", "You end the evening when you want."]
          ]
        },
        {
          setting: "home",
          prompt: "You are home. A friend texts to ask if you enjoyed the show.",
          choices: [
            ["Say the bus was canceled", "Your friend asks about trying another show."],
            ["Say I changed my plans", "Your friend respects your decision."],
            ["Reply another day", "You leave the message until you feel ready."]
          ]
        }
      ],
      skipped: {
        setting: "bus",
        prompt: "The bus is still canceled. You have not chosen how to spend the evening.",
        choices: [
          ["Ask about the shuttle", "You learn where and when it leaves."],
          ["Go home", "You choose to go home."],
          ["Ask about the next show", "You get information about another day."]
        ]
      }
    }
  };

  /** Pick the scene using only committed earlier decisions, with an explicit fallback for skipped steps. */
  function routeFor(s, index) {
    const first = s.history.find(h => h.step === 0);
    const alternate = alternatives[s.id];
    if (first?.way === 1 && index === 1) return { key: "another-middle", scene: alternate.middle };
    if (first?.way === 1 && index === 2) {
      const middle = s.history.find(h => h.step === 1);
      return { key: "another-" + (middle?.choice ?? "skip"), scene: alternate.last[middle?.choice] || alternate.skipped };
    }
    const rule = routes[s.id]?.find(r => r.at === index),
      decision = rule && s.history.find(h => h.step === rule.from),
      scene = decision && rule.paths[decision.choice];
    return scene ? { key: rule.from + "-" + decision.choice, scene } : { key: "base", scene: null };
  }
  /** The step to show now: its place and the version that fits what was chosen earlier. */
  function situation(s, index = s.index) {
    const d = get(s.id),
      { scene } = routeFor(s, index);
    return { setting: { market: "store", picnic: "outdoor", library: "library" }[s.id], ...d.steps[index], ...scene };
  }
  /** The adventure with this id. Unknown ids throw. */
  function get(id) {
    const d = adventures.find(a => a.id === id);
    if (!d) throw Error("Unknown adventure");
    return d;
  }
  /** An adventure at its start: the first step, nothing chosen. */
  function start(id) {
    get(id);
    return { id, index: 0, history: [], feedback: null, paused: false, done: false };
  }
  /** Whether the selected response can be explored another way before continuing. */
  function canTryAnother(s) {
    return !s.done && !s.paused && s.index === 0 && s.feedback !== null && s.history.at(-1)?.choice === alternatives[s.id]?.choice;
  }

  /** The real last decision determines the ending; skipping never invents a result. */
  function ending(s) {
    if (!s.done) return null;
    const last = s.history.find(h => h.step === s.index);
    if (!last) return { id: "done-skipped", text: "You left the last decision open. You can try again or stop." };
    const { key } = routeFor(s, s.index);
    return { id: "done-" + key + "-" + last.choice, text: situation(s).choices[last.choice][1] };
  }

  /** One step of an adventure: choose, change a choice, confirm, skip or pause. Pause and resume always work. */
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
    if (a.type === "another") {
      if (!canTryAnother(s)) return s;
      const last = s.history.at(-1),
        way = last.way === 1 ? 0 : 1;
      return {
        ...s,
        feedback: way ? alternatives[s.id].feedback : situation(s).choices[last.choice][1],
        history: [...s.history.slice(0, -1), { step: last.step, choice: last.choice, ...(way ? { way } : {}) }]
      };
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
  const api = { adventures, get, start, transition, situation, canTryAnother, ending };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.adventureKit = api;
})();
