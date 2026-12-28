/** staff-courses-care.js — Three staff courses about everyday support: personal care, visits to the doctor, and the support plan.
 * staff-academy.js calls add() with its own helpers. Sources read December 23, 2026.
 * Training practice only; not a certification, and not medical or legal advice. */
const staffCoursesCare = (() => {
  "use strict";
  const sources = {
    waCare: [
      "Washington State DDA · Personal care ethics",
      "https://dshs.wa.gov/sites/default/files/DDA/dda/documents/1163/Chapter%2012%20RSC%204%20Toolkit%20fundamentals.pdf"
    ],
    hseCare: [
      "Health Service Executive, Ireland · Personal and intimate care",
      "https://www.hse.ie/eng/services/list/4/disability/disability-quality-improvement/guiding-principles/provision-of-intimate-care.pdf"
    ],
    hhsVisit: [
      "HHS and DOJ · Health care and people with disabilities (telehealth guidance)",
      "https://www.hhs.gov/sites/default/files/guidance-on-nondiscrimination-in-telehealth.pdf"
    ],
    hhs504: [
      "HHS Office for Civil Rights · Section 504 fact sheet",
      "https://www.hhs.gov/civil-rights/for-individuals/disability/section-504-rehabilitation-act-of-1973/ocr-detailed-504-fact-sheet/index.html"
    ],
    cfrPlan: ["42 CFR 441.301 · Person-centered planning", "https://www.law.cornell.edu/cfr/text/42/441.301"],
    cmsPlan: [
      "Medicaid.gov · Person-centered service planning",
      "https://www.medicaid.gov/sites/default/files/2025-01/person-centrd-servc-plan-hcbs-req-best-pract-updated.pdf"
    ]
  };
  /** Adds the courses in this file to the academy, each with its scenario, check questions and sources. */
  function add({ course, q, end, mix }) {
    course(
      "personal-care",
      "Personal care with dignity",
      "home",
      ["Ray"],
      "Washing, dressing and using the toilet are private. The person is in charge of how it goes.",
      [
        "Ask before you touch, every time. A yes yesterday isn’t a yes today.",
        "Offer real choices: when, shower or bath, which soap, and who helps.",
        "Say what you’re going to do before you do it. Go slowly, and stop when the person says stop.",
        "Let people do the parts they can do. Hand over the washcloth and wait.",
        "Close the door and the curtain, and keep the person covered. Never talk about it in front of others.",
        "Check the water before the person gets in, the way your agency teaches it.",
        "Look for new marks, sores or pain. Write down what you see, and report it."
      ],
      null,
      {
        start: q(
          "It’s eight o’clock. The plan says that Ray has a shower now. Ray says, “Not now. Get out.”",
          ["Say okay, step out, and ask when would be good", "asked", "“After the news,” says Ray."],
          ["Tell him it’s on the schedule and turn on the water", "fix", "Ray holds on to the door. His voice gets loud."]
        ),
        asked: q(
          "After the news, Ray comes to the bathroom door.",
          ["Ask which parts he wants help with", "plan", "“My back and my feet,” he says. “I do the rest.”"],
          ["Ask who he wants to help him", "choice", "“Drew,” he says. “Not today. Tomorrow, with Drew.”"]
        ),
        fix: q(
          "Nobody is safe like this.",
          ["Turn off the water, step out, and say you’re sorry", "repair", "After ten minutes, Ray opens the door a little."],
          ["Ask a coworker to take over", "repair", "Drew knocks. “Want to wait?” he asks. Ray nods."]
        ),
        plan: end("Ray washed most of himself. The door was closed the whole time."),
        choice: end("One day without a shower isn’t an emergency. You write down what he said, in his words."),
        repair: end("You write down what happened and tell your supervisor. The plan now says, “Ray picks the time.”")
      },
      mix([
        [
          "Ray can wash his own face, but it takes a while. What do you do?",
          ["Give him the washcloth and wait", "Do it for him, so it’s faster", "Skip it today"],
          0,
          "Waiting is help, too. People keep the skills they use."
        ],
        [
          "You see a new bruise on Ray’s hip. What’s next?",
          ["Ask him about it, write down what you see, and report it", "Wait and see if it goes away", "Ask his roommate in the hall"],
          0,
          "Write what you see, not what you guess. Report it the same day."
        ],
        [
          "A coworker asks how Ray’s shower went. There are visitors in the room. What do you say?",
          ["“Let’s talk in private”", "“He needed a lot of help today”", "“Ask Ray”"],
          0,
          "What happens in the bathroom stays private."
        ]
      ]),
      ["waCare", "hseCare"]
    );

    course(
      "doctor-visits",
      "Going to the doctor with someone",
      "clinic",
      ["Nia"],
      "You’re there so the person can be heard. The visit belongs to them.",
      [
        "Before the visit, ask what the person wants to say and what worries them. Write down their questions together.",
        "Bring the medicine list, the insurance card, and notes about what changed and when.",
        "The doctor should talk to the patient. If the doctor talks to you, look at the person and let them answer.",
        "Say what you’ve seen, and don’t guess what it means. “She holds her side after dinner,” not “It’s her stomach.”",
        "Ask for what helps: plain words, a picture, more time or a quiet room. Clinics have to make reasonable changes.",
        "Know who can say yes to treatment. Often it’s the person. Staff never consent for someone.",
        "Before you leave, ask: What did you find? What do we do now? When should we call?"
      ],
      null,
      {
        start: q(
          "You’re at the clinic with Nia. The nurse looks at you and asks, “So, what’s wrong with her today?”",
          ["Look at Nia and wait", "asked", "“My side hurts,” says Nia."],
          ["Answer for her", "fix", "You say it’s probably her stomach. Nia looks at the floor."]
        ),
        asked: q(
          "“When does it hurt?” asks the nurse. Nia isn’t sure.",
          [
            "Ask Nia if you can say what you’ve seen",
            "plan",
            "She nods. “She holds her side after dinner. Four times this week,” you say."
          ],
          ["Ask for a picture of a body", "choice", "Nia points to one spot on her right side."]
        ),
        fix: q(
          "The nurse types “stomach.” That was your guess.",
          ["Say, “That was my guess. Nia, can you show us?”", "repair", "Nia points to her side. It isn’t her stomach."],
          ["Ask Nia if you got it right", "repair", "“No,” she says. “It’s here.”"]
        ),
        plan: end("Her words came first, and your notes helped. Now the doctor knows where to look."),
        choice: end("One picture said it faster than ten questions."),
        repair: end("The nurse changes the note. A wrong guess can send everybody the wrong way.")
      },
      mix([
        [
          "The doctor uses hard words, and Nia nods. What do you do?",
          ["Ask Nia if she’d like it in plain words", "Explain it to her later, in the car", "Nothing. She nodded"],
          0,
          "A nod can also mean, “I want this to be over.”"
        ],
        [
          "The doctor hands you a consent form for Nia. What do you do?",
          [
            "Say that you can’t consent for her, and ask who can",
            "Sign it, because you’re her staff",
            "Tell Nia to sign it without reading it"
          ],
          0,
          "Staff don’t consent for someone else. The plan says who decides."
        ],
        [
          "What do you write down after the visit?",
          ["What the doctor said, what changes, and when to call", "That it went fine", "What you think she has"],
          0,
          "The next shift only knows what’s on paper."
        ]
      ]),
      ["hhsVisit", "hhs504"]
    );

    course(
      "support-plan",
      "Working with the support plan",
      "office",
      ["Omar"],
      "The plan says what matters to the person and how you help. You use it every day. It isn’t a paper for a drawer.",
      [
        "The person leads the planning, picks who comes, and gets help to take part.",
        "A good plan says what’s important to the person, and what’s important for their health and safety. It needs both.",
        "Read the plan before your first shift. If you don’t understand something, ask.",
        "Do what the plan says, and write down how it went. Facts show the team what works.",
        "When the plan doesn’t fit anymore, say so. The person can ask for a change at any time.",
        "A limit on someone’s rights needs a reason, and it has to be in the plan. You can’t make up a rule of your own."
      ],
      null,
      {
        start: q(
          "Omar’s plan says, “Goes bowling on Tuesdays.” Today he says, “I hate bowling.”",
          ["Ask what he’d like to do instead", "asked", "“The library has a film club,” says Omar."],
          ["Take him bowling, because it’s in the plan", "fix", "Omar sits next to the shoes for two hours."]
        ),
        asked: q(
          "That’s a plan for tonight. What about next week?",
          ["Write it down, and tell the team today", "plan", "His coordinator calls Omar. They change the page together."],
          ["Ask Omar if he wants to tell the team himself", "choice", "He records a message: “No more bowling. Films!”"]
        ),
        fix: q(
          "The note says, “Went bowling. Goal met.” Omar didn’t bowl.",
          ["Write what really happened", "repair", "“He sat next to the shoes. He said that he hates bowling.”"],
          ["Ask Omar what he wants the team to know", "repair", "“I said no,” says Omar. You write it in his words."]
        ),
        plan: end("On Tuesday, Omar walks to film club. The plan caught up with him."),
        choice: end("The whole team heard it from Omar."),
        repair: end("A true note leads to a better plan. A nice note leads to two more years of bowling.")
      },
      mix([
        [
          "Who leads the planning meeting?",
          ["The person, with the help they want", "The one who knows the most rules", "Whoever has the most time"],
          0,
          "It’s their life. They also pick who comes."
        ],
        [
          "Your coworker says, “No phone after eight. House rule.” It isn’t in the plan. What do you do?",
          ["Don’t follow it, and tell your supervisor", "Follow it, so everyone does the same", "Hide the phone"],
          0,
          "A limit like that needs a reason, and it has to be in the plan."
        ],
        [
          "Omar can lock the front door by himself now. The plan says, “Staff lock the door.” What’s next?",
          ["Tell the team, so the plan can change", "Keep doing it for him, because it’s written down", "Let him do it, and tell nobody"],
          0,
          "The plan should show what he can do today."
        ]
      ]),
      ["cfrPlan", "cmsPlan"]
    );
  }
  return { sources, add };
})();
if (typeof module === "object" && module.exports) module.exports = staffCoursesCare;
