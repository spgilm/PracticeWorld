/** staff-talks.js — Fifteen hard conversations for staff (roadmap item 185; seven of them are in staff-talks-more.js). Each one is about a person who gets support, and that
 * person can always be brought into it, and the best first answer can go two ways. `felt` is how a choice changes things for them; `said` is what they say at the end.
 * People and situations are made up. Translations: staff-lang-talks.js. */
const staffTalks = (() => {
  "use strict";
  // In the browser the other file is already here, and a top-level const is not on globalThis.
  const more = typeof staffTalksMore === "undefined" ? require("./staff-talks-more.js") : staffTalksMore;
  const first = [
    {
      id: "worried-parent",
      title: "A worried parent",
      setting: "home",
      person: "Sam",
      other: "Sofia",
      start: "start",
      nodes: {
        start: {
          text: "Sofia calls. “Is Sam eating? He looked thin on Sunday. Nobody tells me anything!” Sam is on the couch next to you.",
          choices: [
            {
              label: "“I hear you’re worried. Sam is right here. Let me ask him if he wants to talk.”",
              next: "in",
              feedback: "Sam nods and holds out his hand for the phone.",
              felt: 2,
              brings: true
            },
            {
              label: "“He’s fine. He skipped lunch twice this week, but he’s fine.”",
              next: "out",
              feedback: "Sam frowns. “That’s my business,” he says.",
              felt: -1
            }
          ]
        },
        in: {
          text: "Sam tells his mother he had a stomachache. She asks to talk to you again.",
          choices: [
            {
              label: "Ask Sam, “What is okay for me to tell her?”",
              next: "good",
              feedback: "“Tell her I’m seeing the nurse tomorrow,” Sam says.",
              felt: 2,
              brings: true
            },
            {
              label: "Thank her for calling, and say Sam can call her any time",
              next: "okay",
              feedback: "She sounds calmer. She still wonders what you’ll do about his stomach.",
              felt: 1
            }
          ]
        },
        out: {
          text: "Now both of them are upset. What do you do?",
          choices: [
            {
              label: "Tell Sam you’re sorry, and ask if he wants the phone",
              next: "okay",
              feedback: "Sam takes it. “Mom, I had a stomachache. I’m okay.”",
              felt: 2,
              brings: true
            },
            { label: "Finish the call quickly", next: "left", feedback: "Sofia hangs up. Sam goes to his room.", felt: -1 }
          ]
        },
        good: {
          text: "His mother has real news, and it came from Sam. The nurse visit is written down.",
          end: true,
          said: "“You asked me first. I liked that.”"
        },
        okay: {
          text: "Sam spoke for himself. Report the stomachache and the skipped lunches today.",
          end: true,
          said: "“I can talk to my own mom.”"
        },
        left: {
          text: "Sofia learned something private, and nobody asked Sam how he felt. Say sorry, and ask him now.",
          end: true,
          said: "“You talked about me like I wasn’t there.”"
        }
      }
    },
    {
      id: "speaks-for",
      title: "A coworker who speaks for someone",
      setting: "cafe",
      person: "Lee",
      other: "Dana",
      start: "start",
      nodes: {
        start: {
          text: "At the café, Lee is looking at the menu. Dana tells the worker, “He’ll have the soup. He always has the soup.”",
          choices: [
            {
              label: "Say, “Lee, are you ready, or do you need a minute?”",
              next: "in",
              feedback: "Lee keeps reading. “A minute,” he says.",
              felt: 2,
              brings: true
            },
            {
              label: "Say nothing. You don’t want to embarrass Dana",
              next: "out",
              feedback: "The soup comes. Lee pushes it away.",
              felt: -1
            }
          ]
        },
        in: {
          text: "Lee orders a grilled cheese. Later, Dana says, “I was just trying to help.”",
          choices: [
            {
              label: "“I know. He needs a little more time, and then he picks. Want to try it next time?”",
              next: "good",
              feedback: "Dana nods. “I never waited long enough to find out.”",
              felt: 1
            },
            { label: "“You should know better by now.”", next: "okay", feedback: "Dana is quiet for the rest of the shift.", felt: 0 }
          ]
        },
        out: {
          text: "Lee isn’t eating. What do you do?",
          choices: [
            {
              label: "Ask Lee, “Is this what you wanted?” and hand him the menu",
              next: "okay",
              feedback: "Lee points to the grilled cheese. You go to the counter together.",
              felt: 2,
              brings: true
            },
            { label: "Say, “Try a little. It’s good soup”", next: "left", feedback: "Lee takes one sip and puts the spoon down.", felt: -1 }
          ]
        },
        good: {
          text: "Lee ordered his own lunch, and Dana has a new habit to try.",
          end: true,
          said: "“I got to pick. It took a minute. That’s okay.”"
        },
        okay: {
          text: "Lee got the lunch he wanted. Talk with Dana kindly and in private, so it lasts.",
          end: true,
          said: "“Grilled cheese was better.”"
        },
        left: { text: "Lunch was quiet and easy for everyone except Lee.", end: true, said: "“Nobody asked me.”" }
      }
    },
    {
      id: "late-note",
      title: "A note that’s late",
      setting: "office",
      person: "Walt",
      other: "Pat",
      start: "start",
      nodes: {
        start: {
          text: "Pat, your supervisor, says, “You have no note about Walt’s fall last Tuesday. Write one now and date it Tuesday.”",
          choices: [
            {
              label: "“I’ll write it today, dated today, as a late entry. I’ll ask Walt what he remembers, too.”",
              next: "in",
              feedback: "Pat thinks. “You’re right. That’s cleaner.”",
              felt: 2,
              brings: true
            },
            { label: "Write it and date it Tuesday", next: "out", feedback: "You aren’t sure what time it was. You guess 6 PM.", felt: -1 }
          ]
        },
        in: {
          text: "Walt says, “I slipped by the sink. My hip still hurts.”",
          choices: [
            {
              label: "Quote Walt, report his hip to the nurse now, and mark the note as late",
              next: "good",
              feedback: "The nurse sees Walt this afternoon.",
              felt: 2,
              brings: true
            },
            {
              label: "Write only what you saw on Tuesday",
              next: "okay",
              feedback: "The note is honest. Walt’s hip isn’t in it yet.",
              felt: 0
            }
          ]
        },
        out: {
          text: "The next day, Walt says his hip hurts. The note says “no pain.”",
          choices: [
            {
              label: "Ask Walt what happened, then tell Pat the note has a wrong date and a guess in it",
              next: "okay",
              feedback: "It’s hard to say. Pat helps you fix it the right way, and the nurse sees Walt.",
              felt: 2,
              brings: true
            },
            { label: "Leave the note alone", next: "left", feedback: "The doctor reads “no pain” and doesn’t check his hip.", felt: -2 }
          ]
        },
        good: { text: "A late, honest note with Walt’s own words got him care.", end: true, said: "“They wrote down what I said.”" },
        okay: {
          text: "The record is true now. Walt’s own words and his sore hip belong in it, too.",
          end: true,
          said: "“Don’t forget my hip.”"
        },
        left: {
          text: "A false date is a false record, and Walt is the one it hurts.",
          end: true,
          said: "“I told them it hurt. The paper says it didn’t.”"
        }
      }
    },
    {
      id: "doctor",
      title: "A doctor who only talks to you",
      setting: "clinic",
      person: "Robin",
      other: "Priya",
      start: "start",
      nodes: {
        start: {
          text: "Dr. Priya looks at you and asks, “So, how has he been sleeping?” Robin is on the exam table.",
          choices: [
            {
              label: "Turn to Robin. “Robin, how have you been sleeping?”",
              next: "in",
              feedback: "Robin sits up. “Bad. My legs jump.”",
              felt: 2,
              brings: true
            },
            { label: "Answer. “Pretty well, I think.”", next: "out", feedback: "Robin looks at the floor.", felt: -1 }
          ]
        },
        in: {
          text: "The doctor asks you, “How long has that been going on?”",
          choices: [
            {
              label: "Say, “Robin can answer that,” and wait",
              next: "good",
              feedback: "The doctor turns her chair to face Robin.",
              felt: 2,
              brings: true
            },
            {
              label: "Ask Robin, “Is it okay if I share the sleep notes?”",
              next: "good",
              feedback: "Robin says yes. The notes show nine bad nights.",
              felt: 1,
              brings: true
            }
          ]
        },
        out: {
          text: "The doctor starts to leave. Robin says quietly, “My legs.”",
          choices: [
            {
              label: "“Doctor, Robin has something to tell you.”",
              next: "okay",
              feedback: "She sits back down. “What about your legs, Robin?”",
              felt: 2,
              brings: true
            },
            { label: "“We’ll call if there’s a problem.”", next: "left", feedback: "The visit ends in six minutes.", felt: -1 }
          ]
        },
        good: { text: "Robin leaves with a plan he heard and agreed to.", end: true, said: "“She talked to ME.”" },
        okay: {
          text: "Robin got his answer. Before the next visit, plan together who will say what.",
          end: true,
          said: "“I’m glad you stopped her.”"
        },
        left: {
          text: "A real problem went home untreated, because nobody asked Robin.",
          end: true,
          said: "“It was my doctor visit. I didn’t get to talk.”"
        }
      }
    },
    {
      id: "neighbor",
      title: "A neighbor’s complaint",
      setting: "street",
      person: "Jordan",
      other: "Ray",
      start: "start",
      nodes: {
        start: {
          text: "Ray from next door stops you. “That music last night! Can’t you people keep Jordan quiet?”",
          choices: [
            {
              label: "“That sounds like a rough night. Jordan lives here. Would you like to tell him yourself?”",
              next: "in",
              feedback: "Jordan comes to the door. “Was it my drums?” he asks.",
              felt: 2,
              brings: true
            },
            {
              label: "“Sorry. He has a disability. We’ll deal with him.”",
              next: "out",
              feedback: "Jordan is in the window. He heard you.",
              felt: -2
            }
          ]
        },
        in: {
          text: "Ray says he gets up at five for work. Jordan says, “I didn’t know that.”",
          choices: [
            {
              label: "Ask them both, “What time would work?”",
              next: "good",
              feedback: "They pick nine o’clock. Ray asks what song it was.",
              felt: 2,
              brings: true
            },
            {
              label: "Say, “No more drums after dinner, Jordan”",
              next: "okay",
              feedback: "Jordan’s shoulders drop. Ray looks awkward.",
              felt: -1
            }
          ]
        },
        out: {
          text: "Jordan asks, “Why did you tell him that?”",
          choices: [
            {
              label: "“I was wrong. That was yours to tell. What do you want to say to Ray?”",
              next: "okay",
              feedback: "Jordan writes Ray a note. “Drums stop at nine. From Jordan.”",
              felt: 2,
              brings: true
            },
            { label: "“I was just calming him down.”", next: "left", feedback: "Jordan puts the drums in the closet.", felt: -1 }
          ]
        },
        good: { text: "Two neighbors made a deal. You only opened the door.", end: true, said: "“Ray likes drums, too. He said so.”" },
        okay: {
          text: "The noise is settled. Jordan’s home still has to feel like Jordan’s home.",
          end: true,
          said: "“I can fix it myself if you tell me.”"
        },
        left: {
          text: "Private information went to a neighbor, and Jordan gave up something he loves.",
          end: true,
          said: "“Now he thinks I’m a problem.”"
        }
      }
    },
    {
      id: "nickname",
      title: "A coworker who talks down",
      setting: "home",
      person: "Walt",
      other: "Casey",
      start: "start",
      nodes: {
        start: {
          text: "Casey pats Walt on the head. “Did we finish our lunch, sweetie?” Walt is 71.",
          choices: [
            {
              label: "Ask Walt, “What would you like us to call you?”",
              next: "in",
              feedback: "“Walt,” he says. “Or Mr. Walt, if you’re selling something.”",
              felt: 2,
              brings: true
            },
            { label: "Laugh along. Casey means well", next: "out", feedback: "Walt turns his chair to the window.", felt: -1 }
          ]
        },
        in: {
          text: "In the hall, Casey says, “I call everyone sweetie. It’s just me.”",
          choices: [
            {
              label: "“I know you care about him. He just told us he likes Walt.”",
              next: "good",
              feedback: "Casey smiles. “Mr. Walt it is.”",
              felt: 1
            },
            {
              label: "“I’m going to report you.”",
              next: "okay",
              feedback: "Casey walks off. She uses his name, but stops chatting with him.",
              felt: -1
            }
          ]
        },
        out: {
          text: "Walt says, “I’m not a baby.”",
          choices: [
            {
              label: "“You’re right. Do you want to tell Casey, or should we do it together?”",
              next: "good",
              feedback: "Walt tells her himself. You stand next to him.",
              felt: 2,
              brings: true
            },
            { label: "“She was just being nice.”", next: "left", feedback: "Walt doesn’t say anything else that day.", felt: -1 }
          ]
        },
        good: { text: "Walt is Walt again, and Casey can still be warm.", end: true, said: "“Now she asks about my fishing.”" },
        okay: {
          text: "Casey stopped, but Walt lost some company. Start with what the person wants and go from there.",
          end: true,
          said: "“I didn’t want her in trouble. I just wanted my name.”"
        },
        left: {
          text: "Meaning well isn’t the same as doing well. Walt told you, and nothing changed.",
          end: true,
          said: "“I said it. Nobody listened.”"
        }
      }
    },
    {
      id: "money-relative",
      title: "A brother who asks for Drew’s bank card",
      setting: "home",
      person: "Drew",
      other: "Kwame",
      start: "start",
      nodes: {
        start: {
          text: "Kwame visits his brother Drew. In the kitchen he says to you, “Give me his bank card. He owes me forty dollars.”",
          choices: [
            {
              label: "“That’s Drew’s card. Let’s ask Drew.”",
              next: "in",
              feedback: "Drew comes in. “I paid you back. Remember? In the car.”",
              felt: 2,
              brings: true
            },
            { label: "Hand it over. He’s family", next: "out", feedback: "Drew finds the card gone. “Who has my card?”", felt: -2 }
          ]
        },
        in: {
          text: "Kwame isn’t sure. He says, “Just give me twenty, then.”",
          choices: [
            {
              label: "Ask Drew, “What do you want to do?”",
              next: "good",
              feedback: "“No,” Drew says. “I paid. But you can stay for dinner.”",
              felt: 2,
              brings: true
            },
            { label: "Tell Kwame to leave", next: "okay", feedback: "Kwame goes. Drew wanted him to stay for dinner.", felt: -1 }
          ]
        },
        out: {
          text: "You know who has it. What do you do?",
          choices: [
            {
              label: "Tell Drew the truth, help him call the bank, and report it",
              next: "okay",
              feedback: "The bank locks the card. Your supervisor starts a report.",
              felt: 2,
              brings: true
            },
            { label: "Say, “Maybe you lost it”", next: "left", feedback: "Drew looks for it all night. Eighty dollars are gone.", felt: -2 }
          ]
        },
        good: {
          text: "Drew kept his money and his brother. Write down what happened and tell your supervisor.",
          end: true,
          said: "“It’s my card. And he’s still my brother.”"
        },
        okay: {
          text: "Drew’s money is safe. When someone uses another person’s money, your state’s reporting rules may apply.",
          end: true,
          said: "“Next time, let me decide.”"
        },
        left: {
          text: "Hiding it made it worse. This has to be reported today.",
          end: true,
          said: "“I thought I could trust you with my stuff.”"
        }
      }
    },
    {
      id: "meeting",
      title: "The meeting that started without Taylor",
      setting: "office",
      person: "Taylor",
      other: "Morgan",
      start: "start",
      nodes: {
        start: {
          text: "It’s Taylor’s planning meeting. She isn’t here yet. Morgan says, “Let’s start. We’re deciding about her roommate.”",
          choices: [
            {
              label: "“This is Taylor’s meeting. Can we wait while I find her?”",
              next: "in",
              feedback: "Taylor is in the hall. “Nobody told me what room,” she says.",
              felt: 2,
              brings: true
            },
            {
              label: "Start. You can tell her later",
              next: "out",
              feedback: "Taylor walks in as they finish. “Finish what?” she asks.",
              felt: -2
            }
          ]
        },
        in: {
          text: "Taylor sits down. Everyone looks at the papers.",
          choices: [
            {
              label: "Ask Taylor where she would like to start",
              next: "good",
              feedback: "“I want to live with Nia,” she says. “We already talked about it.”",
              felt: 2,
              brings: true
            },
            { label: "Read her the plan so far", next: "okay", feedback: "Taylor listens. Her idea comes out at the very end.", felt: 0 }
          ]
        },
        out: {
          text: "Taylor reads the page. “I don’t even know her.”",
          choices: [
            {
              label: "“Taylor’s right. We should start over, with her.”",
              next: "okay",
              feedback: "Morgan turns the page over. “Okay. Taylor, who do you want to live with?”",
              felt: 2,
              brings: true
            },
            {
              label: "“Give her a chance. You might like her.”",
              next: "left",
              feedback: "Taylor signs the page without looking up.",
              felt: -1
            }
          ]
        },
        good: {
          text: "The plan starts with Taylor’s choice. The team’s job is to make it work.",
          end: true,
          said: "“It was MY meeting this time.”"
        },
        okay: {
          text: "Taylor’s voice is in the plan. Next time, plan the meeting with her before anyone sits down.",
          end: true,
          said: "“I got to say it. I had to wait, though.”"
        },
        left: {
          text: "A signature isn’t a choice. The plan isn’t Taylor’s yet.",
          end: true,
          said: "“They already decided. Why did I come?”"
        }
      }
    }
  ];
  /** Another way each talk can go. The best first answer gets a harder reply: `says` is what happens then and `text` is the next step.
   * With `stay` you keep the person in the talk. With `leave` you go on without them, and it ends with `end` (what it means, what they say).
   * `asked` is false when nobody has asked the person yet. */
  const another = {
    ...more.another,
    "worried-parent": {
      asked: true,
      says: "Sam shakes his head. “Not now,” he says.",
      text: "Sofia can hear him. “What are you two hiding from me?” she asks.",
      stay: [
        "“We’re not hiding anything. Sam will call you when he’s ready. I’ll tell him you’d love that.”",
        "okay",
        "That night, Sam calls her. “Mom, I had a stomachache. I’m okay.”"
      ],
      leave: ["“It’s only a stomachache. He didn’t want you to know.”", "Sam sits up. “I said not now!”"],
      end: [
        "Sam told you “not now,” and his news went out anyway. Say sorry, and ask what he wants next.",
        "“I said not now. You told her anyway.”"
      ]
    },
    "speaks-for": {
      asked: true,
      says: "Lee looks at Dana. He waits for her to answer.",
      text: "Dana smiles. “See? He wants me to do it.” There are people in line.",
      stay: ["Point to two pictures on the menu. “Lee, soup or grilled cheese?”", "in", "Lee puts his finger on the grilled cheese."],
      leave: ["“Okay, Dana, go ahead. People are waiting.”", "Dana orders the soup. Lee eats two spoons of it."],
      end: [
        "You asked Lee, but you didn’t wait. Some people need an easier question, not another person to answer it.",
        "“I was still thinking.”"
      ]
    },
    "late-note": {
      asked: false,
      says: "Pat frowns. “The inspector comes tomorrow. It has to say Tuesday.”",
      text: "Pat is your boss, and Pat is worried. Walt is just down the hall.",
      stay: [
        "“I can’t put a false date on it. Let’s ask Walt together, and mark it late.”",
        "in",
        "Pat sighs, then gets up. “Okay. Late is better than false.”"
      ],
      leave: ["Do what Pat says, just this once", "You write “Tuesday.” You never get to Walt’s room."],
      end: ["A boss can ask for a false date. You can still say no, and tell someone above them.", "“You said you would ask me. I waited.”"]
    },
    doctor: {
      asked: true,
      says: "Robin doesn’t say anything. The doctor looks at her watch.",
      text: "“We only have ten minutes,” she says to you. “Can you just tell me?”",
      stay: ["“Give him a moment, please. Robin, what happens at night?”", "in", "Robin rubs both of his legs. “They jump,” he says."],
      leave: ["Answer for him, so you don’t lose the time", "“He sleeps fine,” you say. Robin opens his mouth, then closes it."],
      end: [
        "The visit ended on time, but the doctor got the wrong answer. Being quiet can mean “I’m getting ready.”",
        "“I was going to tell her about my legs.”"
      ]
    },
    neighbor: {
      asked: false,
      says: "“I don’t want to talk to him,” says Ray. “I want you to fix it.”",
      text: "Jordan comes to the door. He can see that Ray is angry.",
      stay: [
        "“It’s his home, so I can’t fix it without him. Jordan, do you want to talk to Ray?”",
        "in",
        "“Okay,” says Jordan. “Was it my drums?”"
      ],
      leave: ["“I’ll take care of it, Ray. Jordan, go back inside.”", "Jordan goes in. He can hear the two of you talking."],
      end: [
        "Ray got a new rule for the drums, and the drummer wasn’t there. Go in and start again with Jordan.",
        "“It’s my house. You sent me inside.”"
      ]
    },
    nickname: {
      asked: true,
      says: "Walt looks at Casey, then at his plate. “It doesn’t matter,” he says.",
      text: "Casey laughs. “See? He likes it.” Walt isn’t laughing.",
      stay: ["Ask Walt again later, when Casey isn’t there", "in", "“Walt,” he says right away. “I didn’t want to hurt her feelings.”"],
      leave: ["Let it go. He said it doesn’t matter", "The next day it’s “honey.” Walt eats lunch in his room."],
      end: [
        "“It doesn’t matter” can mean “I don’t feel safe saying it here.” Ask again, in private.",
        "“It matters. I just didn’t want any trouble.”"
      ]
    },
    "money-relative": {
      asked: true,
      says: "Drew comes in and looks at the floor. “I don’t know,” he says.",
      text: "Kwame holds out his hand. “Come on, Drew. We’re family.” Drew reaches for his wallet.",
      stay: [
        "“Drew, you don’t have to decide now. Do you want to talk first, just us?”",
        "in",
        "In the hall, Drew says, “I paid him back in the car.” Then he tells Kwame himself."
      ],
      leave: ["Say nothing. It’s Drew’s money", "Kwame leaves with the card. Drew is quiet all evening."],
      end: [
        "It’s Drew’s money, but pressure isn’t a choice. Help Drew call the bank, and report it today.",
        "“I didn’t want to. I didn’t know how to say it.”"
      ]
    },
    meeting: {
      asked: true,
      says: "You find Taylor in her room. “I’m not going,” she says. “They never listen.”",
      text: "Six people are waiting down the hall. It’s still her right to say no.",
      stay: [
        "“What would make it a meeting you’d want to go to?”",
        "in",
        "“I talk first,” says Taylor. “And you sit next to me.” You go in together."
      ],
      leave: ["“Okay. I’ll tell them what you want.”", "You do your best. They ask questions that only Taylor can answer."],
      end: [
        "They made a plan with a guess in the middle of it. Ask to meet again, at a time and in a way Taylor picks.",
        "“You never asked me what I want.”"
      ]
    }
  };
  const talks = Object.freeze(
    /** One talk, with the first answer able to go another way: the person may answer differently, and that branch is added. */
    [...first, ...more.first].map(talk => {
      const way = another[talk.id],
        [opening, ...rest] = talk.nodes.start.choices,
        [label, next, feedback] = way.stay;
      return {
        ...talk,
        nodes: {
          ...talk.nodes,
          start: {
            ...talk.nodes.start,
            choices: [{ ...opening, or: [{ next: "another", feedback: way.says, felt: 1, brings: way.asked }] }, ...rest]
          },
          another: {
            text: way.text,
            choices: [
              { label, next, feedback, felt: 2, brings: true },
              { label: way.leave[0], next: "without", feedback: way.leave[1], felt: -3 }
            ]
          },
          without: { end: true, text: way.end[0], said: way.end[1] }
        }
      };
    })
  );
  /** What a pick led to. A pick is the number of the choice, or [number, way] when the same choice went another way. */
  function led(node, pick) {
    const [index, way = 0] = [].concat(pick),
      choice = node.choices[index];
    return way ? { ...choice, ...choice.or[way - 1] } : choice;
  }
  /** Which way a choice goes the next time: as written first, then the others in order. */
  const wayAfter = (choice, times) => times % (1 + (choice.or || []).length);
  const find = id => talks.find(t => t.id === id) || null;
  /** How the person feels after these picks: "good", "okay" or "left out". */
  function feeling(talk, picks) {
    let node = talk.start,
      sum = 0;
    // Follow the picks through the talk, adding up how each one felt to the person.
    for (const pick of picks) {
      const c = led(talk.nodes[node], pick);
      sum += c.felt;
      node = c.next;
    }
    return sum >= 3 ? "happy" : sum >= 0 ? "calm" : "sad";
  }
  /** True when any of these picks brought the person into the conversation. */
  function brought(talk, picks) {
    let node = talk.start;
    /** Follow the picks: true as soon as one of them brings the person in. */
    return picks.some(pick => {
      const c = led(talk.nodes[node], pick);
      node = c.next;
      return Boolean(c.brings);
    });
  }
  return { talks, find, feeling, brought, led, wayAfter };
})();
if (typeof module === "object" && module.exports) module.exports = staffTalks;
